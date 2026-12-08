import { NextResponse } from "next/server";
import { query } from "@/lib/db";
import { isAdmin } from "@/lib/auth";
import { ENTITIES } from "@/lib/entities";

export async function POST(request, context) {
  if (!(await isAdmin())) return NextResponse.redirect(new URL("/login", request.url), 303);
  const { entity } = await context.params;
  const definition = ENTITIES[entity];
  if (!definition) return new NextResponse("Раздел не найден", { status: 404 });
  const form = await request.formData();
  const action = String(form.get("_action") || "create");
  try {
    if (action === "delete") {
      const id = Number(form.get("id"));
      if (!Number.isInteger(id) || id < 1) return new NextResponse("Некорректный ID", { status: 400 });
      await query("DELETE FROM " + definition.table + " WHERE id = $1", [id]);
    } else {
      const values = definition.fields.map(field => {
        const value = form.get(field.name);
        return value === null || value === "" ? null : String(value);
      });
      for (let i = 0; i < definition.fields.length; i++) {
        const field = definition.fields[i], value = values[i];
        if (field.required && !value) return NextResponse.redirect(new URL("/admin/" + entity + "/new?error=required", request.url), 303);
        if (value && field.max && value.length > field.max) return new NextResponse("Слишком длинное значение: " + field.label, { status: 400 });
        if (value && field.type === "number" && (!Number.isInteger(Number(value)) || Number(value) < (field.min || 0) || (field.max && Number(value) > field.max))) return new NextResponse("Некорректное число: " + field.label, { status: 400 });
        if (value && field.values && !Object.prototype.hasOwnProperty.call(field.values, value)) return new NextResponse("Недопустимое значение", { status: 400 });
        if (value && field.options) {
          const [table] = field.options;
          if (!["teachers","rooms","classes","students","subjects"].includes(table)) return new NextResponse("Недопустимый справочник", { status: 400 });
          const exists = await query("SELECT id FROM " + table + " WHERE id = $1", [Number(value)]);
          if (!exists.rowCount) return new NextResponse("Связанная запись не найдена", { status: 400 });
        }
      }
      if (action === "update") {
        const id = Number(form.get("id"));
        if (!Number.isInteger(id) || id < 1) return new NextResponse("Некорректный ID", { status: 400 });
        const set = definition.fields.map((field, i) => field.name + " = $" + (i + 1)).join(", ");
        await query("UPDATE " + definition.table + " SET " + set + " WHERE id = $" + (values.length + 1), [...values, id]);
      } else {
        const names = definition.fields.map(field => field.name);
        const placeholders = values.map((_, i) => "$" + (i + 1)).join(", ");
        await query("INSERT INTO " + definition.table + " (" + names.join(", ") + ") VALUES (" + placeholders + ")", values);
      }
    }
    return NextResponse.redirect(new URL("/admin/" + entity + "?saved=1", request.url), 303);
  } catch (error) {
    console.error("School data operation failed:", error.message);
    return NextResponse.redirect(new URL("/admin/" + entity + "?error=database", request.url), 303);
  }
}
