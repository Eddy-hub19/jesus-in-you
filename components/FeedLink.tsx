"use client"

import { useState } from "react"
export default function FeedLink({href,label}:{href:string;label:string}) {
  const [status,setStatus]=useState("")
  async function copy() {
    try {await navigator.clipboard.writeText(new URL(href,location.origin).href);setStatus("Ссылка скопирована. Вставьте её в RSS-ридер.")}
    catch {setStatus("Скопируйте адрес ссылки вручную.")}
  }
  return <div>
    <div className="chips"><a className="chip chip--sky" href={href} target="_blank" rel="noopener noreferrer">{label} ↗</a>
      <button className="chip" type="button" onClick={()=>void copy()}>Копировать RSS</button></div>
    <small role="status">{status}</small>
  </div>
}
