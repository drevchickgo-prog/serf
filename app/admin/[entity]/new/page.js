import {notFound,redirect} from "next/navigation";
import Link from "next/link";
import {isAdmin} from "@/lib/auth";
import {query} from "@/lib/db";
import {ENTITIES} from "@/lib/entities";
import {Shell} from "@/components/Shell";
export default async function NewRecord({params,searchParams}) {
 if(!(await isAdmin()))redirect("/login");const {entity}=await params,s=await searchParams,def=ENTITIES[entity];if(!def)notFound();
 const options={};for(const f of def.fields){if(f.options){const[t,l]=f.options;const r=await query("SELECT id,"+l+" AS label FROM "+t+" ORDER BY "+l);options[f.name]=r.rows;}else if(f.values)options[f.name]=Object.entries(f.values).map(([id,label])=>({id,label}));}
 return <Shell active={def.title} title={def.title}><div className="page-heading"><div><p className="eyebrow">НОВАЯ ЗАПИСЬ</p><h1>Добавить запись</h1><p className="muted">Раздел: {def.title}. Данные сохраняются в Supabase PostgreSQL.</p></div></div><section className="content-card form-card">{s?.error && <div className="alert error">{s.error === "date" ? "Введите корректную дату в формате ДД.ММ.ГГГГ." : s.error === "required" ? "Заполните все обязательные поля." : "Проверьте заполнение полей и связанные записи."}</div>}<form method="POST" action={"/api/admin/"+entity} className="form-stack">{def.fields.map(f=><label key={f.name}><span>{f.label} {f.required&&<em>*</em>}</span>{f.type==="select"?<select name={f.name} required={f.required}><option value="">Выберите значение</option>{(options[f.name]||[]).map(o=><option key={o.id} value={o.id}>{o.label}</option>)}</select>:<input type={f.type} name={f.name} required={f.required} maxLength={f.max} min={f.min} max={f.type==="number"?f.max:undefined}/>}</label>)}<div className="form-actions"><button className="button primary">Добавить запись</button><Link className="button secondary" href={"/admin/"+entity}>Отмена</Link></div></form></section></Shell>;
}