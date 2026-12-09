import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { isAdmin } from "@/lib/auth";
import { query } from "@/lib/db";
import { ENTITIES } from "@/lib/entities";
import { dateForInput } from "@/lib/dates";
import { Shell } from "@/components/Shell";

export default async function EditRecord({ params, searchParams }) {
  if (!(await isAdmin())) redirect("/login");

  const { entity, id } = await params;
  const def = ENTITIES[entity];
  if (!def) notFound();

  const numericId = Number(id);
  if (!Number.isSafeInteger(numericId) || numericId < 1) notFound();

  const found = await query("SELECT * FROM " + def.table + " WHERE id=$1", [numericId]);
  if (!found.rowCount) notFound();

  const record = found.rows[0];
  const options = {};
  for (const field of def.fields) {
    if (field.options) {
      const [table, label] = field.options;
      const order = table === "classes" ? "substring(" + label + " from '^[0-9]+')::int, substring(" + label + " from '[А-Я]
      options[field.name] = result.rows;
    } else if (field.values) {
      options[field.name] = Object.entries(field.values).map(([value, label]) => ({ id: value, label }));
    }
  }

  const queryParams = await searchParams;
  return (
    <Shell active={def.title} title={def.title}>
      <div className="page-heading">
        <div><p className="eyebrow">РЕДАКТИРОВАНИЕ</p><h1>Изменить запись</h1><p className="muted">Раздел: {def.title}. ID записи: {id}.</p></div>
      </div>
      <section className="content-card form-card">
        {queryParams?.error && <div className="alert error">{queryParams.error === "date" ? "Введите корректную дату в формате ДД.ММ.ГГГГ." : queryParams.error === "required" ? "Заполните все обязательные поля." : "Не удалось сохранить изменения. Проверьте введённые данные."}</div>}
        <form method="POST" action={"/api/admin/" + entity} className="form-stack">
          <input type="hidden" name="_action" value="update" />
          <input type="hidden" name="id" value={id} />
          {def.fields.map((field) => (
            <label key={field.name}>
              <span>{field.label} {field.required && <em>*</em>}</span>
              {field.type === "select" ? (
                <select name={field.name} required={field.required} defaultValue={String(record[field.name] ?? "")}>
                  <option value="">Выберите значение</option>
                  {(options[field.name] || []).map((option) => <option key={option.id} value={option.id}>{option.label}</option>)}
                </select>
              ) : (
                <input
                  type={field.type}
                  name={field.name}
                  required={field.required}
                  defaultValue={field.type === "date" ? dateForInput(record[field.name]) : record[field.name] ?? ""}
                  maxLength={field.max}
                  min={field.min}
                  max={field.type === "number" ? field.max : undefined}
                />
              )}
            </label>
          ))}
          <div className="form-actions">
            <button className="button primary">Сохранить изменения</button>
            <Link className="button secondary" href={"/admin/" + entity}>Отмена</Link>
          </div>
        </form>
      </section>
    </Shell>
  );
}
)" : label;
      const result = await query("SELECT id," + label + " AS label FROM " + table + " ORDER BY " + order);
      options[field.name] = result.rows;
    } else if (field.values) {
      options[field.name] = Object.entries(field.values).map(([value, label]) => ({ id: value, label }));
    }
  }

  const queryParams = await searchParams;
  return (
    <Shell active={def.title} title={def.title}>
      <div className="page-heading">
        <div><p className="eyebrow">РЕДАКТИРОВАНИЕ</p><h1>Изменить запись</h1><p className="muted">Раздел: {def.title}. ID записи: {id}.</p></div>
      </div>
      <section className="content-card form-card">
        {queryParams?.error && <div className="alert error">{queryParams.error === "date" ? "Введите корректную дату в формате ДД.ММ.ГГГГ." : queryParams.error === "required" ? "Заполните все обязательные поля." : "Не удалось сохранить изменения. Проверьте введённые данные."}</div>}
        <form method="POST" action={"/api/admin/" + entity} className="form-stack">
          <input type="hidden" name="_action" value="update" />
          <input type="hidden" name="id" value={id} />
          {def.fields.map((field) => (
            <label key={field.name}>
              <span>{field.label} {field.required && <em>*</em>}</span>
              {field.type === "select" ? (
                <select name={field.name} required={field.required} defaultValue={String(record[field.name] ?? "")}>
                  <option value="">Выберите значение</option>
                  {(options[field.name] || []).map((option) => <option key={option.id} value={option.id}>{option.label}</option>)}
                </select>
              ) : (
                <input
                  type={field.type}
                  name={field.name}
                  required={field.required}
                  defaultValue={field.type === "date" ? dateForInput(record[field.name]) : record[field.name] ?? ""}
                  maxLength={field.max}
                  min={field.min}
                  max={field.type === "number" ? field.max : undefined}
                />
              )}
            </label>
          ))}
          <div className="form-actions">
            <button className="button primary">Сохранить изменения</button>
            <Link className="button secondary" href={"/admin/" + entity}>Отмена</Link>
          </div>
        </form>
      </section>
    </Shell>
  );
}
