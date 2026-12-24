"use client"

import { useState, useRef } from "react"
import { colorHistogram, colorDistance } from "@/lib/color-search.mjs"
type Candidate={src:string;href:string;title:string}
async function pixels(source:string) {
  const img=new Image()
  if(!source.startsWith("blob:")&&!source.startsWith("/"))img.crossOrigin="anonymous"
  await new Promise<void>((resolve,reject)=>{img.onload=()=>resolve();img.onerror=()=>reject(new Error("image"));img.src=source})
  const canvas=document.createElement("canvas");canvas.width=32;canvas.height=32
  const ctx=canvas.getContext("2d",{willReadFrequently:true})
  if(!ctx)return null
  ctx.drawImage(img,0,0,32,32)
  return colorHistogram(ctx.getImageData(0,0,32,32).data)
}
export default function VisualSearch({items}:{items:Candidate[]}) {
  const [results,setResults]=useState<Candidate[]>([]),[status,setStatus]=useState(""),[busy,setBusy]=useState(false)
  const run=useRef(0)
  async function search(file?:File) {
    if(!file)return
    if(!file.type.startsWith("image/")||file.size>10*1024*1024){setStatus("Выберите изображение до 10 МБ.");return}
    const id=++run.current,url=URL.createObjectURL(file)
    setBusy(true);setResults([]);setStatus("Сравниваем цвета…")
    try {
      const target=await pixels(url)
      if(!target)throw new Error("empty")
      const matches:{item:Candidate;distance:number}[]=[]
      // Process sequentially to limit concurrent image requests and canvas memory.
      for(const item of items.slice(0,40)) {
        if(id!==run.current)return
        try {const d=colorDistance(target,await pixels(item.src));if(Number.isFinite(d))matches.push({item,distance:d})}catch{}
      }
      if(id!==run.current)return
      setResults(matches.sort((a,b)=>a.distance-b.distance).slice(0,8).map(x=>x.item))
      setStatus(matches.length?"Похожие по цветам изображения.":"Не удалось сравнить изображения. Некоторые серверы запрещают чтение цветов.")
    }catch{if(id===run.current)setStatus("Не удалось прочитать изображение.")}
    finally{URL.revokeObjectURL(url);if(id===run.current)setBusy(false)}
  }
  return <section><h2>Поиск по цветам изображения</h2>
    <p>Выберите фото, чтобы найти похожую палитру обложек и фотографий сайта. Ваш файл остаётся на устройстве.</p>
    <label>Изображение до 10 МБ <input type="file" accept="image/*" onChange={e=>void search(e.target.files?.[0])}/></label>
    <p role="status">{status}</p>
    {busy&&<button type="button" className="chip" onClick={()=>{run.current++;setBusy(false);setStatus("Поиск остановлен.")}}>Остановить</button>}
    <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(min(100%,150px),1fr))",gap:12}}>
      {results.map((r,i)=><a key={r.href+":"+i} href={r.href} className="story__card" style={{padding:12,color:"inherit"}}>
        <img src={r.src} alt="" style={{width:"100%",height:120,objectFit:"cover",borderRadius:12}}/><p>{r.title} →</p>
      </a>)}
    </div>
  </section>
}
