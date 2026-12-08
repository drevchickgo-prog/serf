import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { isAdmin } from "@/lib/auth";
import { query } from "@/lib/db";
import { ENTITIES } from "@/lib/entities";
import { Shell } from "@/app/page";

export default async function EditRecord({params}) {
  if(!(await isAdmin()))redirect("/login");
  const {entity,id}=await params, def=ENTITIES[entity];
  if(!def)notFound();
  const found=await query("SELECT * FROM "+def.table+" WHERE id=$1",[Number(id)]);
  if(!found.rowCount)notFound();
  const record=found.rows[0], options={};
  for(const field of def.fields){if(field.options){const [table,label]=field.options;const rows=await query("SELECT id, "+label+" AS label FROM "+table+" ORDER BY "+label);options[field.name]=rows.rows;}else if(field.values){options[field.name]=Object.entries(field.values).map(([value,label])=>({id:value,label}));}}
  return <Shell active={def.title} title={def.title}><div className="page-heading"><div><p className="eyebrow">РЕДАКТИРОВАНИЕ</p><h1>Изменить запись</h1><p className="muted">Раздел: {def.title}. ID записи: {id}.</p></div></div><section className="content-card form-card"><form method="POST" action={"/api/admin/"+entity} className="form-stack"><input type="hidden" name="_action" value="update"/><input type="hidden" name="id" value={id}/>{def.fields.map(f=><label key={f.name}><span>{f.label} {f.required&&<em>*</em>}</span>{f.type==="select"?<select name={f.name} required={f.required}><option value="">Выберите значение</option>{(options[f.name]||[]).map(o=><option key={o.id} value={o.id} selected={String(record[f.name]??"")===String(o.id)}>{o.label}</option>)}</select>:<input type={f.type} name={f.name} required={f.required} defaultValue={record[f.name] instanceof Date?record[f.name].toISOString().slice(0,10):record[f.name]??""} maxLength={f.max} min={f.min} max={f.type==="number"?f.max:undefined}/>}</label>)}<div className="form-actions"><button className="button primary">Сохранить изменения</button><Link className="button secondary" href={"/admin/"+entity}>Отмена</Link></div></form></section></Shell>;
}
