"use client";
export function DeleteForm({entity,id}) {
  return <form method="POST" action={"/api/admin/"+entity} onSubmit={(event)=>{if(!window.confirm("Удалить эту запись?"))event.preventDefault();}}>
    <input type="hidden" name="_action" value="delete"/>
    <input type="hidden" name="id" value={id}/>
    <button className="icon-action delete" title="Удалить" aria-label="Удалить">×</button>
  </form>;
}
