import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { getCurrentRole, canManageEntity } from "@/lib/auth";
import { query } from "@/lib/db";
import { ENTITIES } from "@/lib/entities";
import { Shell } from "@/components/Shell";

export default async function NewRecord({ params, searchParams }) {
  const role = await getCurrentRole();
  if (!role) redirect("/login");

  const { entity } = await params;
  const queryParams = await searchParams;
  const def = ENTITIES[entity];
  if (!def) notFound();
  if (!canManageEntity(role, entity)) {
    return (
      <Shell active={def.title} title={def.title}>
        <section className="content-card access-card">
          <div className="access-icon">⌕</div>
          <p className="eyebrow">НЕДОСТАТОЧНО ПРАВ</p>
          <h1>Добавление недоступно</h1>
          <p className="muted">Ваша роль позволяет просматривать данные, но не добавлять новые записи в этом разделе.</p>
          <Link className="button secondary" href={"/admin/" + entity}>Вернуться к таблице</Link>
        </section>
      </Shell>
    );
  }

  const options = {};
  for (const field of def.fields) {
    if (field.options) {
      const [table, label] = field.options;
      const result = await query(
        "SELECT id, " + label + " AS label FROM " + table + " ORDER BY id"
      );
      options[field.name] = result.rows;
    } else if (field.values) {
      options[field.name] = Object.entries(field.values).map(([value, label]) => ({
        id: value,
        label
      }));
    }
  }

  return (
    <Shell active={def.title} title={def.title}>
      <div className="page-heading">
        <div>
          <p className="eyebrow">НОВАЯ ЗАПИСЬ</p>
          <h1>Добавить запись</h1>
          <p className="muted">Раздел: {def.title}. Данные сохраняются в Supabase PostgreSQL.</p>
        </div>
      </div>
      <section className="content-card form-card">
        {queryParams?.error && (
          <div className="alert error">
            {queryParams.error === "date"
              ? "Введите корректную дату в формате ДД.ММ.ГГГГ."
              : queryParams.error === "required"
                ? "Заполните все обязательные поля."
                : "Проверьте заполнение полей и связанные записи."}
          </div>
        )}
        <form method="POST" action={"/api/admin/" + entity} className="form-stack">
          {def.fields.map((field) => (
            <label key={field.name}>
              <span>
                {field.label} {field.required && <em>*</em>}
              </span>
              {field.type === "multiselect" ? (
                <select name={field.name} multiple size={Math.min(Math.max((options[field.name] || []).length, 3), 8)}>
                  {(options[field.name] || []).map((option) => (
                    <option key={option.id} value={option.id}>{option.label}</option>
                  ))}
                </select>
              ) : field.type === "select" ? (
                <select name={field.name} required={field.required}>
                  <option value="">Выберите значение</option>
                  {(options[field.name] || []).map((option) => (
                    <option key={option.id} value={option.id}>
                      {option.label}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  type={field.type}
                  name={field.name}
                  required={field.required}
                  maxLength={field.max}
                  min={field.min}
                  max={field.type === "number" ? field.max : undefined}
                />
              )}
            </label>
          ))}
          <div className="form-actions">
            <button className="button primary">Добавить запись</button>
            <Link className="button secondary" href={"/admin/" + entity}>
              Отмена
            </Link>
          </div>
        </form>
      </section>
    </Shell>
  );
}
