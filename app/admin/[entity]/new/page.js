import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { isAdmin } from "@/lib/auth";
import { query } from "@/lib/db";
import { ENTITIES } from "@/lib/entities";
import { Shell } from "@/app/page";

export default async function NewRecord({params,searchParams}) {
  if(!(await isAdmin()))redirect("/login");
  const {entity}=await params, sp=await searchParams, def=ENTITIES[entity];
  if(!def)notFound();
  const options=await loadOptions(def);
  return <RecordForm entity={entity} def={def} options={options} error={sp?.error}/>;
}
async function loadOptions(def){const result={};for(const field of def.fields){if(field.options){const [table,label]=field.options;const rows=await query("SELECT id, "+label+" AS label FROM "+table+" ORDER BY "+label);result[field.name]=rows.rows;}else if(field.values){result[field.name]=Object.entries(field.values).map(([id,label])=>({id,label}));}}return result;}
function RecordForm({entity,def,options,error}){return <Shell active={def.title} title={def.title}><div className="page-heading"><div><p className="eyebrow">НОВАЯ ЗАПИСЬ</p><h1>Добавить запись</h1><p className="muted">Раздел: {def.title}. Данные сохраняются в Supabase PostgreSQL.</p></div></div><section className="content-card form-card">{error&&<div className="alert error">Проверьте заполнение полей.</div>}<form method="POST" action={"/api/admin/"+entity} className="form-stack">{def.fields.map(f=><label key={f.name}><span>{f.label} {f.required&&<em>*</em>}</span>{f.type==="select"?<select name={f.name} required={f.required}><option value="">Выберите значение</option>{(options[f.name]||[]).map(o=><option key={o.id} value={o.id}>{o.label}</option>)}</select>:<input type={f.type} name={f.name} required={f.required} maxLength={f.max} min={f.min} max={f.type==="number"?f.max:undefined}/>}</label>)}<div className="form-actions"><button className="button primary">Добавить запись</button><Link className="button secondary" href={"/admin/"+entity}>Отмена</Link></div></form></section></Shell>;}
