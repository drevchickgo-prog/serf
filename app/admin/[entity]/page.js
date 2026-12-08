import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { isAdmin } from "@/lib/auth";
import { query } from "@/lib/db";
import { ENTITIES, WEEKDAYS } from "@/lib/entities";
import { Shell } from "@/app/page";

export default async function EntityPage({params,searchParams}) {
  if (!(await isAdmin())) redirect("/login");
  const {entity}=await params, search=await searchParams, def=ENTITIES[entity];
  if(!def) notFound();
  const values=["id",...def.columns.map(c=>c[0]).filter(c=>c!=="id"&&c!=="weekday_name")];
  const select=["t.*",...(def.select?[def.select]:[])].join(", ");
  let sql="SELECT "+select+" FROM "+def.table+" t "+(def.joins||"");
  const args=[];
  if(search?.q&&def.search.length){sql+=" WHERE ("+def.search.map((col,i)=>{args.push("%"+search.q+"%");return "t."+col+" ILIKE $"+args.length;}).join(" OR ")+")";}
  sql+=" ORDER BY t.id DESC LIMIT 200";
  const result=await query(sql,args);
  return <Shell active={def.title} title={def.title}><div className="page-heading"><div><p className="eyebrow">УПРАВЛЕНИЕ ДАННЫМИ</p><h1>{def.title}</h1><p className="muted">Просмотр, добавление, изменение и удаление записей.</p></div><Link className="button primary" href={"/admin/"+entity+"/new"}>＋ Добавить запись</Link></div>
    {search?.saved&&<div className="alert success">Изменения сохранены.</div>}{search?.error&&<div className="alert error">Не удалось выполнить операцию. Проверьте связанные записи и ограничения базы данных.</div>}
    <section className="content-card"><div className="table-toolbar"><div><strong>{result.rowCount}</strong> записей</div>{def.search.length>0&&<form method="GET" className="search-form"><input type="search" name="q" defaultValue={search?.q||""} placeholder="Поиск по таблице..." aria-label="Поиск"/><button className="button secondary small">Найти</button>{search?.q&&<Link className="clear-search" href={"/admin/"+entity}>Сбросить</Link>}</form>}</div>
    <div className="table-wrap"><table><thead><tr>{def.columns.map(c=><th key={c[0]}>{c[1]}</th>)}<th className="actions-heading">Действия</th></tr></thead><tbody>
      {result.rows.length===0?<tr><td className="empty-cell" colSpan={def.columns.length+1}>Записи не найдены.</td></tr>:result.rows.map(row=><tr key={row.id}>{def.columns.map(c=><td key={c[0]}>{renderValue(c[0],row[c[0]]??(c[0]==="weekday_name"?WEEKDAYS[row.weekday]:null))}</td>)}<td><div className="row-actions"><Link className="icon-action edit" href={"/admin/"+entity+"/"+row.id+"/edit"} aria-label="Изменить">✎</Link><form method="POST" action={"/api/admin/"+entity}><input type="hidden" name="_action" value="delete"/><input type="hidden" name="id" value={row.id}/><button className="icon-action delete" title="Удалить" onClick={(e)=>{if(!confirm("Удалить эту запись?"))e.preventDefault();}}>×</button></form></div></td></tr>)}
    </tbody></table></div></section></Shell>;
}
function renderValue(key,value){if(value===null||value===undefined||value==="")return "—";if(["birth_date","grade_date","visit_date"].includes(key))return new Date(value).toLocaleDateString("ru-RU");return String(value);}
