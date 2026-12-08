import { NextResponse } from "next/server";
import { query } from "@/lib/db";
import { isAdmin } from "@/lib/auth";
import { ENTITIES } from "@/lib/entities";

function publicUrl(request, path) {
  const forwardedHost = request.headers.get("x-forwarded-host")?.split(",")[0].trim();
  const host = forwardedHost || "serf-ubih.layero.app";
  const forwardedProto = request.headers.get("x-forwarded-proto")?.split(",")[0].trim();
  const protocol = forwardedProto === "http" ? "http" : "https";
  return new URL(path, protocol + "://" + host);
}
export async function POST(request, context) {
  if (!(await isAdmin())) return NextResponse.redirect(publicUrl(request, "/login"), 303);
  const { entity } = await context.params, def = ENTITIES[entity];
  if (!def) return new NextResponse("Раздел не найден", { status: 404 });
  const form = await request.formData(), action = String(form.get("_action") || "create");
  try {
    if (action === "delete") {
      const id=Number(form.get("id")); if(!Number.isInteger(id)||id<1)return new NextResponse("Некорректный ID",{status:400});
      await query("DELETE FROM "+def.table+" WHERE id=$1",[id]);
    } else {
      const values=def.fields.map(f=>{const v=form.get(f.name);return v===null||v===""?null:String(v);});
      for(let i=0;i<def.fields.length;i++){
        const f=def.fields[i],v=values[i];
        if(f.required&&!v)return NextResponse.redirect(publicUrl(request, "/admin/"+entity+"/new?error=required"),303);
        if(v&&f.max&&v.length>f.max)return new NextResponse("Слишком длинное значение: "+f.label,{status:400});
        if(v&&f.type==="number"&&(!Number.isInteger(Number(v))||Number(v)<(f.min||0)||(f.max&&Number(v)>f.max)))return new NextResponse("Некорректное число: "+f.label,{status:400});
        if(v&&f.values&&!Object.prototype.hasOwnProperty.call(f.values,v))return new NextResponse("Недопустимое значение",{status:400});
        if(v&&f.options){const [table]=f.options;if(!["teachers","rooms","classes","students","subjects"].includes(table))return new NextResponse("Недопустимый справочник",{status:400});const found=await query("SELECT id FROM "+table+" WHERE id=$1",[Number(v)]);if(!found.rowCount)return new NextResponse("Связанная запись не найдена",{status:400});}
      }
      if(action==="update"){const id=Number(form.get("id"));if(!Number.isInteger(id)||id<1)return new NextResponse("Некорректный ID",{status:400});const set=def.fields.map((f,i)=>f.name+"=$"+(i+1)).join(",");await query("UPDATE "+def.table+" SET "+set+" WHERE id=$"+(values.length+1),[...values,id]);}
      else {const names=def.fields.map(f=>f.name),placeholders=values.map((_,i)=>"$"+(i+1)).join(",");await query("INSERT INTO "+def.table+" ("+names.join(",")+") VALUES ("+placeholders+")",values);}
    }
    return NextResponse.redirect(publicUrl(request, "/admin/"+entity+"?saved=1"),303);
  } catch(error) { console.error("School data operation failed:",error.message); return NextResponse.redirect(publicUrl(request, "/admin/"+entity+"?error=database"),303); }
}