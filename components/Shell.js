import Link from "next/link";
import { ENTITIES, ICONS } from "@/lib/entities";
import { ThemeToggle } from "@/components/ThemeToggle";
import { getCurrentRole } from "@/lib/auth";

export async function Shell({ children, active, title }) {
  const links = Object.entries(ENTITIES);
  const role = await getCurrentRole();
  const roleNames = {
    school_admin: ["Администратор", "Полный доступ"],
    school_teacher: ["Учитель", "Оценки и посещаемость"],
    school_viewer: ["Наблюдатель", "Только просмотр"]
  };
  const currentRole = roleNames[role] || ["Пользователь", "Просмотр данных"];

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <Link href="/" className="brand">
          <div className="brand-mark">Ш</div>
          <div><strong>Школьная система</strong><small>Управление данными</small></div>
        </Link>

        <div className="nav-caption">РАБОЧЕЕ ПРОСТРАНСТВО</div>
        <nav className="navigation">
          <Link className={"nav-link " + (active === "Главная" ? "active" : "")} href="/">
            <span className="nav-icon">⌂</span><span>Главная</span>
          </Link>
          <div className="nav-caption nav-section-caption">РАЗДЕЛЫ</div>
          {links.map(([key, item], i) => (
            <Link className={"nav-link " + (active === item.title ? "active" : "")} href={"/admin/" + key} key={key}>
              <span className="nav-icon">{ICONS[i]}</span><span>{item.title}</span>
            </Link>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="admin-chip">
            <div className="avatar">{currentRole[0].charAt(0)}</div>
            <div><strong>{currentRole[0]}</strong><small>{currentRole[1]}</small></div>
          </div>
          <form method="POST" action="/api/logout">
            <button className="logout-button" type="submit"><span>↪</span> Выйти из системы</button>
          </form>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="breadcrumbs"><Link href="/">Школьная система</Link>{title !== "Главная" && <><span>/</span><strong>{title}</strong></>}</div>
          <div className="topbar-right"><span className="connection-label"><i className="status-dot" /> Подключено</span><ThemeToggle /></div>
        </header>
        <div className="page-content">{children}</div>
        <footer className="footer"><span>Школьная информационная система</span><span>© {new Date().getFullYear()}</span></footer>
      </main>
    </div>
  );
}
