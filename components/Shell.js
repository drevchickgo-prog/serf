import Link from "next/link";
import { ENTITIES, ICONS } from "@/lib/entities";
import { ThemeToggle } from "@/components/ThemeToggle";
import { getCurrentRole } from "@/lib/auth";

export async function Shell({children,active,title}) {
  const links=Object.entries(ENTITIES);
  const role=await getCurrentRole();
  const roleNames={
    school_admin:["Администратор","Полный доступ"],
    school_teacher:["Учитель","Оценки и посещаемость"],
    school_viewer:["Наблюдатель","Только просмотр"]
  };
  const currentRole=roleNames[role] || ["Пользователь","Просмотр данных"];
  const avatarLetter=currentRole[0].charAt(0);
  return <div className="app-shell"><aside className="sidebar"><div className="brand"><div className="brand-mark">Ш</div><div><strong>Школьная система</strong><small>Панель управления</small></div></div><div className="nav-caption">МЕНЮ</div><nav className="navigation"><Link className={"nav-link "+(active==="Главная"?"active":"")} href="/"><span className="nav-icon">⌂</span>Главная</Link>{links.map(([key,item],i)=><Link className={"nav-link "+(active===item.title?"active":"")} href={"/admin/"+key} key={key}><span className="nav-icon">{ICONS[i]}</span>{item.title}</Link>)}</nav><div className="sidebar-bottom"><div className="admin-chip"><div className="avatar">{avatarLetter}</div><div><strong>{currentRole[0]}</strong><small>{currentRole[1]}</small></div></div><form method="POST" action="/api/logout"><button className="logout-button" type="submit">↪ Выйти из системы</button></form></div></aside><main className="main-area"><header className="topbar"><div className="breadcrumbs"><Link href="/">Главная</Link>{title!=="Главная"&&<><span>/</span>{title}</>}</div><div className="topbar-right"><ThemeToggle /><i className="status-dot"/>Система подключена</div></header><div className="page-content">{children}</div><footer className="footer"><span>Школьная информационная система</span><span>Административная панель</span></footer></main></div>;
}
