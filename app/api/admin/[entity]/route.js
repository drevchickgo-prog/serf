import { NextResponse } from "next/server";
import { query } from "@/lib/db";
import { getCurrentRole, canManageEntity } from "@/lib/auth";
import { ENTITIES } from "@/lib/entities";
import { isValidDateInput } from "@/lib/dates";

function publicUrl(request, path) {
  const forwardedHost = request.headers.get("x-forwarded-host")?.split(",")[0].trim();
  const host = forwardedHost || "serf-ubih.layero.app";
  const forwardedProto = request.headers.get("x-forwarded-proto")?.split(",")[0].trim();
  const protocol = forwardedProto === "http" ? "http" : "https";
  return new URL(path, protocol + "://" + host);
}

export async function POST(request, context) {
  const { entity } = await context.params;
  const def = ENTITIES[entity];
  if (!def) return new NextResponse("Раздел не найден", { status: 404 });

  const role = await getCurrentRole();
  if (!canManageEntity(role, entity)) {
    return new NextResponse("Недостаточно прав для изменения данных.", { status: 403 });
  }

  const form = await request.formData();
  const action = String(form.get("_action") || "create");
  if (!["create", "update", "delete"].includes(action)) {
    return new NextResponse("Неизвестная операция", { status: 400 });
  }

  try {
    if (action === "delete") {
      const id = Number(form.get("id"));
      if (!Number.isSafeInteger(id) || id < 1) return new NextResponse("Некорректный ID", { status: 400 });
      const result = await query("DELETE FROM " + def.table + " WHERE id=$1", [id]);
      if (!result.rowCount) return NextResponse.redirect(publicUrl(request, "/admin/" + entity + "?error=notfound"), 303);
    } else {
      const values = def.fields.map((field) => {
        const value = form.get(field.name);
        return value === null || value === "" ? null : String(value).trim();
      });

      for (let index = 0; index < def.fields.length; index++) {
        const field = def.fields[index];
        const value = values[index];

        if (field.required && !value) {
          const destination = action === "update"
            ? "/admin/" + entity + "/" + String(form.get("id")) + "/edit?error=required"
            : "/admin/" + entity + "/new?error=required";
          return NextResponse.redirect(publicUrl(request, destination), 303);
        }
        if (value && field.max && value.length > field.max) {
          return new NextResponse("Слишком длинное значение: " + field.label, { status: 400 });
        }
        if (value && field.type === "number" &&
          (!Number.isSafeInteger(Number(value)) || Number(value) < (field.min || 0) ||
          (field.max !== undefined && Number(value) > field.max))) {
          return new NextResponse("Некорректное число: " + field.label, { status: 400 });
        }
        if (value && field.type === "date" && !isValidDateInput(value)) {
          const destination = action === "update"
            ? "/admin/" + entity + "/" + String(form.get("id")) + "/edit?error=date"
            : "/admin/" + entity + "/new?error=date";
          return NextResponse.redirect(publicUrl(request, destination), 303);
        }
        if (value && field.values && !Object.prototype.hasOwnProperty.call(field.values, value)) {
          return new NextResponse("Недопустимое значение: " + field.label, { status: 400 });
        }
        if (value && field.options) {
          const [table] = field.options;
          if (!["teachers", "rooms", "classes", "students", "subjects"].includes(table)) {
            return new NextResponse("Недопустимый справочник", { status: 400 });
          }
          const linked = await query("SELECT id FROM " + table + " WHERE id=$1", [Number(value)]);
          if (!linked.rowCount) return new NextResponse("Связанная запись не найдена: " + field.label, { status: 400 });
        }
      }

      if (action === "update") {
        const id = Number(form.get("id"));
        if (!Number.isSafeInteger(id) || id < 1) return new NextResponse("Некорректный ID", { status: 400 });
        const set = def.fields.map((field, index) => field.name + "=$" + (index + 1)).join(",");
        const updated = await query(
          "UPDATE " + def.table + " SET " + set + " WHERE id=$" + (values.length + 1),
          [...values, id]
        );
        if (!updated.rowCount) return NextResponse.redirect(publicUrl(request, "/admin/" + entity + "?error=notfound"), 303);
      } else {
        const names = def.fields.map((field) => field.name);
        const placeholders = values.map((_, index) => "$" + (index + 1)).join(",");
        await query("INSERT INTO " + def.table + " (" + names.join(",") + ") VALUES (" + placeholders + ")", values);
      }
    }

    return NextResponse.redirect(publicUrl(request, "/admin/" + entity + "?saved=1"), 303);
  } catch (error) {
    console.error("School data operation failed:", error.message);
    const destination = action === "update"
      ? "/admin/" + entity + "/" + String(form.get("id")) + "/edit?error=database"
      : "/admin/" + entity + "?error=database";
    return NextResponse.redirect(publicUrl(request, destination), 303);
  }
}
