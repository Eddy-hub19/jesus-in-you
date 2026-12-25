"use client"

import { useState } from "react"
export default function FeedLink({href,label}:{href:string;label:string}) {
  const [status,setStatus]=useState("")
  async function copy() {
    try {await navigator.clipboard.writeText(new URL(href,location.origin).href);setStatus("Ссылка скопирована. Добавьте её в приложение для чтения RSS-лент.")}
    catch {setStatus("Скопируйте адрес ссылки вручную.")}
  }
  return <div>
    <div style={{display:"flex",flexWrap:"wrap",gap:8,alignItems:"center",margin:"12px 0",minWidth:0}}><a className="chip chip--sky" href={href} target="_blank" rel="noopener noreferrer">{label} ↗</a>
      <button className="chip" type="button" onClick={()=>void copy()}>Копировать ссылку</button></div>
    <small role="status" style={{display:"block",overflowWrap:"anywhere",color:"var(--ink)"}}>{status}</small>
  </div>
}
