import { redirect } from "next/navigation";
import Link from "next/link";
import { isAdmin } from "@/lib/auth";
import { query } from "@/lib/db";
import { ENTITIES, ICONS } from "@/lib/entities";
import { formatDate } from "@/lib/dates";
import { Shell } from "@/components/Shell";

export default async function Dashboard() {
  if (!(await isAdmin())) redirect("/login");

  const stats = await Promise.all(Object.entries(ENTITIES).map(async ([key, item]) => {
    const result = await query("SELECT COUNT(*)::int AS count FROM " + item.table);
    return { key, title: item.title, count: result.rows[0].count };
  }));

  const recent = await query(
    "SELECT s.full_name, s.birth_date, c.name AS class_name " +
    "FROM students s LEFT JOIN classes c ON c.id = s.class_id " +
    "ORDER BY s.id DESC LIMIT 5"
  );

  return (
    <Shell active="Главная" title="Главная">
      <div className="page-heading">
        <div>
          <p className="eyebrow">ОБЗОР</p>
          <h1>Главная</h1>
          <p className="muted">Сводная информация о школьной базе данных.</p>
        </div>
      </div>

      <section className="stats-grid">
        {stats.map((item, index) => (
          <Link className="stat-card" href={"/admin/" + item.key} key={item.key}>
            <div className="stat-top">
              <span className="stat-label">{item.title}</span>
              <span className="stat-icon">{ICONS[index]}</span>
            </div>
            <div className="stat-value">{item.count.toLocaleString("ru-RU")}</div>
            <div className="stat-foot">Перейти к разделу →</div>
          </Link>
        ))}
      </section>

      <section className="content-card">
        <div className="card-heading">
          <div><h2>Недавно добавленные ученики</h2><p className="muted">Последние записи в базе данных</p></div>
          <Link className="button secondary small" href="/admin/students">Все ученики</Link>
        </div>
        {recent.rowCount === 0 ? (
          <div className="empty-state">В таблице учеников пока нет записей.</div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead><tr><th>ФИО</th><th>Дата рождения</th><th>Класс</th></tr></thead>
              <tbody>{recent.rows.map((row, index) => (
                <tr key={index}>
                  <td className="primary-cell">{row.full_name}</td>
                  <td>{formatDate(row.birth_date)}</td>
                  <td><span className="class-pill">{row.class_name || "Не указан"}</span></td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        )}
      </section>
    </Shell>
  );
}
