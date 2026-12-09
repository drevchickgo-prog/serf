import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { isAdmin } from "@/lib/auth";
import { query } from "@/lib/db";
import { ENTITIES, WEEKDAYS } from "@/lib/entities";
import { formatDate } from "@/lib/dates";
import { Shell } from "@/components/Shell";
import { DeleteForm } from "@/components/DeleteForm";

export default async function EntityPage({ params, searchParams }) {
  if (!(await isAdmin())) redirect("/login");

  const { entity } = await params;
  const s = await searchParams;
  const def = ENTITIES[entity];
  if (!def) notFound();

  const args = [];
  let sql = "SELECT t.*" + (def.select ? ", " + def.select : "") +
    " FROM " + def.table + " t " + (def.joins || "");

  if (s?.q && def.search.length) {
    sql += " WHERE (" + def.search.map((column) => {
      args.push("%" + String(s.q).slice(0, 100) + "%");
      return "t." + column + " ILIKE $" + args.length;
    }).join(" OR ") + ")";
  }

  if (def.groupBy) sql += " GROUP BY " + def.groupBy;

  sql += def.table === "classes"
    ? " ORDER BY substring(t.name from '^[0-9]+')::int, substring(t.name from '[А-Я]
  const result = await query(sql, args);

  return (
    <Shell active={def.title} title={def.title}>
      <div className="page-heading">
        <div>
          <p className="eyebrow">УПРАВЛЕНИЕ ДАННЫМИ</p>
          <h1>{def.title}</h1>
          <p className="muted">Просмотр, добавление, изменение и удаление записей.</p>
        </div>
        <Link className="button primary" href={"/admin/" + entity + "/new"}>＋ Добавить запись</Link>
      </div>
      {s?.saved && <div className="alert success">Изменения сохранены.</div>}
      {s?.error && <div className="alert error">Не удалось выполнить операцию. Проверьте связанные записи и ограничения базы данных.</div>}
      <section className="content-card">
        <div className="table-toolbar">
          <div><strong>{result.rowCount}</strong> записей</div>
          {def.search.length > 0 && (
            <form method="GET" className="search-form">
              <input type="search" name="q" defaultValue={s?.q || ""} placeholder="Поиск по таблице..." aria-label="Поиск" />
              <button className="button secondary small">Найти</button>
              {s?.q && <Link className="clear-search" href={"/admin/" + entity}>Сбросить</Link>}
            </form>
          )}
        </div>
        <div className="table-wrap">
          <table>
            <thead><tr>{def.columns.map((column) => <th key={column[0]}>{column[1]}</th>)}<th className="actions-heading">Действия</th></tr></thead>
            <tbody>
              {result.rows.length === 0 ? (
                <tr><td className="empty-cell" colSpan={def.columns.length + 1}>Записи не найдены.</td></tr>
              ) : result.rows.map((row) => (
                <tr key={row.id}>
                  {def.columns.map((column) => {
                    const key = column[0];
                    let value = row[key] ?? (key === "weekday_name" ? WEEKDAYS[row.weekday] : null);
                    if (["birth_date", "grade_date", "visit_date"].includes(key)) value = formatDate(value);
                    else if (value == null || value === "") value = "—";
                    return <td key={key}>{String(value)}</td>;
                  })}
                  <td><div className="row-actions">
                    <Link className="icon-action edit" href={"/admin/" + entity + "/" + row.id + "/edit"} aria-label="Изменить">✎</Link>
                    <DeleteForm entity={entity} id={row.id} />
                  </div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </Shell>
  );
}
) LIMIT 200"
    : " ORDER BY t.id DESC LIMIT 200";
  const result = await query(sql, args);

  return (
    <Shell active={def.title} title={def.title}>
      <div className="page-heading">
        <div>
          <p className="eyebrow">УПРАВЛЕНИЕ ДАННЫМИ</p>
          <h1>{def.title}</h1>
          <p className="muted">Просмотр, добавление, изменение и удаление записей.</p>
        </div>
        <Link className="button primary" href={"/admin/" + entity + "/new"}>＋ Добавить запись</Link>
      </div>
      {s?.saved && <div className="alert success">Изменения сохранены.</div>}
      {s?.error && <div className="alert error">Не удалось выполнить операцию. Проверьте связанные записи и ограничения базы данных.</div>}
      <section className="content-card">
        <div className="table-toolbar">
          <div><strong>{result.rowCount}</strong> записей</div>
          {def.search.length > 0 && (
            <form method="GET" className="search-form">
              <input type="search" name="q" defaultValue={s?.q || ""} placeholder="Поиск по таблице..." aria-label="Поиск" />
              <button className="button secondary small">Найти</button>
              {s?.q && <Link className="clear-search" href={"/admin/" + entity}>Сбросить</Link>}
            </form>
          )}
        </div>
        <div className="table-wrap">
          <table>
            <thead><tr>{def.columns.map((column) => <th key={column[0]}>{column[1]}</th>)}<th className="actions-heading">Действия</th></tr></thead>
            <tbody>
              {result.rows.length === 0 ? (
                <tr><td className="empty-cell" colSpan={def.columns.length + 1}>Записи не найдены.</td></tr>
              ) : result.rows.map((row) => (
                <tr key={row.id}>
                  {def.columns.map((column) => {
                    const key = column[0];
                    let value = row[key] ?? (key === "weekday_name" ? WEEKDAYS[row.weekday] : null);
                    if (["birth_date", "grade_date", "visit_date"].includes(key)) value = formatDate(value);
                    else if (value == null || value === "") value = "—";
                    return <td key={key}>{String(value)}</td>;
                  })}
                  <td><div className="row-actions">
                    <Link className="icon-action edit" href={"/admin/" + entity + "/" + row.id + "/edit"} aria-label="Изменить">✎</Link>
                    <DeleteForm entity={entity} id={row.id} />
                  </div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </Shell>
  );
}
