import { redirect } from "next/navigation";
import Link from "next/link";
import { isAdmin } from "@/lib/auth";
import { query } from "@/lib/db";
import { ENTITIES, ICONS } from "@/lib/entities";

export default async function Dashboard() {
  if (!(await isAdmin())) redirect("/login");
  const stats = await Promise.all(Object.entries(ENTITIES).map(async ([key, item]) => {
    const result = await query("SELECT COUNT(*)::int AS count FROM " + item.table);
    return { key, title: item.title, count: result.rows[0].count };
  }));
  const recent = await query("SELECT s.full_name, s.birth_date, c.name AS class_name FROM students s LEFT JOIN classes c ON c.id=s.class_id ORDER BY s.id DESC LIMIT 5");
  return <Shell active="Главная" title="Главная"><div className="page-heading"><div><p className="eyebrow">ОБЗОР СИСТЕМЫ</p><h1>Главная панель</h1><p className="muted">Основная информация о школьной базе данных.</p></div></div>
    <section className="stats-grid">{stats.map((item,i)=><Link className="stat-card" href={"/admin/"+item.key} key={item.key}><div className="stat-top"><span className="stat-label">{item.title}</span><span className="stat-icon">{ICONS[i]}</span></div><div className="stat-value">{item.count.toLocaleString("ru-RU")}</div><div className="stat-foot">Открыть раздел →</div></Link>)}</section>
    <section className="content-card"><div className="card-heading"><div><h2>Последние добавленные ученики</h2><p className="muted">Пять последних записей в таблице students</p></div><Link className="button secondary small" href="/admin/students">Все ученики</Link></div>
      {recent.rowCount===0?<div className="empty-state">В таблице учеников пока нет записей.</div>:<div className="table-wrap"><table><thead><tr><th>ФИО</th><th>Дата рождения</th><th>Класс</th></tr></thead><tbody>{recent.rows.map((r,i)=><tr key={i}><td className="primary-cell">{r.full_name}</td><td>{formatDate(r.birth_date)}</td><td><span className="class-pill">{r.class_name||"Не указан"}</span></td></tr>)}</tbody></table></div>}
    </section></Shell>;
}

function formatDate(value){return value?new Date(value).toLocaleDateString("ru-RU"):"—";}
export function Shell({children,active,title}) {
  const links=Object.entries(ENTITIES);
  return <div className="app-shell"><aside className="sidebar"><div className="brand"><div className="brand-mark">Ш</div><div><strong>Школьная система</strong><small>Панель управления</small></div></div>
    <div className="nav-caption">МЕНЮ</div><nav className="navigation"><Link className={"nav-link "+(active==="Главная"?"active":"")} href="/"><span className="nav-icon">⌂</span>Главная</Link>{links.map(([key,item],i)=><Link className={"nav-link "+(active===item.title?"active":"")} href={"/admin/"+key} key={key}><span className="nav-icon">{ICONS[i]}</span>{item.title}</Link>)}</nav>
    <div className="sidebar-bottom"><div className="admin-chip"><div className="avatar">А</div><div><strong>Администратор</strong><small>Управление школой</small></div></div><form method="POST" action="/api/logout"><button className="logout-button" type="submit">↪ Выйти из системы</button></form></div>
  </aside><main className="main-area"><header className="topbar"><div className="breadcrumbs"><Link href="/">Главная</Link>{title!=="Главная"&&<><span>/</span>{title}</>}</div><div className="topbar-right"><i className="status-dot"/>Система подключена</div></header><div className="page-content">{children}</div><footer className="footer"><span>Школьная информационная система</span><span>Административная панель</span></footer></main></div>;
}
