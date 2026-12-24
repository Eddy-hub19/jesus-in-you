"use client"

import { useState } from "react"
function lines(ctx:CanvasRenderingContext2D,text:string,width:number) {
  const result:string[]=[]
  for(const paragraph of text.split("\n")) {
    let line=""
    for(const word of paragraph.split(/\s+/).filter(Boolean)) {
      if(ctx.measureText(line ? line+" "+word:word).width>width && line){result.push(line);line=""}
      let rest=word
      while(ctx.measureText(rest).width>width && rest.length>1) {
        let n=1;while(n<rest.length && ctx.measureText(rest.slice(0,n+1)).width<=width)n++
        result.push(rest.slice(0,n));rest=rest.slice(n)
      }
      line=line?line+" "+rest:rest
    }
    result.push(line)
  }
  return result
}
const palettes = [
  ["#e4f0e2","#d7e5f5","#e6d5f3"],
  ["#f8e6d5","#f3d9dc","#e6d5f3"],
  ["#d4e9f9","#cbd9f4","#dfd2f0"]
]
export default function QuoteCardMaker({text,title}:{text:string;title:string}) {
  const [quote,setQuote]=useState(text.trim().slice(0,240)),[status,setStatus]=useState("")
  const [palette,setPalette]=useState(0),[portrait,setPortrait]=useState(false)
  function selection() {
    const value=window.getSelection()?.toString().trim() || ""
    const normalized=(s:string)=>s.replace(/\s+/g," ").trim()
    if(!value || !normalized(text).includes(normalized(value))) {setStatus("Выделите фразу в тексте материала или введите её вручную.");return}
    setQuote(value.slice(0,280));setStatus(value.length>280?"Взяты первые 280 символов.":"Фраза выбрана.")
  }
  async function save(share:boolean) {
    const canvas=document.createElement("canvas");canvas.width=1080;canvas.height=portrait?1350:1080
    const ctx=canvas.getContext("2d");if(!ctx){setStatus("Не удалось создать изображение.");return}
    const height=canvas.height, bg=ctx.createLinearGradient(0,0,1080,height)
    palettes[palette].forEach((c,i)=>bg.addColorStop(i/2,c))
    ctx.fillStyle=bg;ctx.fillRect(0,0,1080,height)
    ctx.strokeStyle="#657a8555";ctx.lineWidth=3
    for(let n=0;n<5;n++){ctx.beginPath();ctx.arc(1030,70,100+n*36,0,Math.PI*2);ctx.stroke()}
    ctx.fillStyle="#3c354c";ctx.font="bold 100px Georgia, serif";ctx.fillText("“",76,190)
    let size=52, rows:string[]=[]
    for(;size>=28;size-=2){ctx.font="600 "+size+"px Georgia, serif";rows=lines(ctx,quote.trim(),920);if(rows.length*size*1.3<=height-485)break}
    ctx.font="600 "+size+"px Georgia, serif";ctx.fillStyle="#302b3d"
    rows.forEach((line,i)=>ctx.fillText(line,80,265+i*size*1.3))
    ctx.fillStyle="#514b60";ctx.font="28px system-ui, sans-serif"
    ctx.fillText(lines(ctx,title.slice(0,100),900)[0] || "",80,height-155)
    ctx.font="bold 30px system-ui, sans-serif";ctx.fillText("Христос в тебе",80,height-85)
    const blob=await new Promise<Blob|null>(resolve=>canvas.toBlob(resolve,"image/png"))
    if(!blob){setStatus("Не удалось сохранить изображение.");return}
    if(share && navigator.canShare?.({files:[new File([blob],"christ-in-you.png",{type:"image/png"})]})) {
      try { await navigator.share({files:[new File([blob],"christ-in-you.png",{type:"image/png"})]});setStatus("Карточка отправлена.");return }
      catch {setStatus("Отправка отменена или недоступна.");return}
    }
    const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="christ-in-you-quote.png";a.click();setTimeout(()=>URL.revokeObjectURL(url),2000)
    setStatus(share?"Отправка файлов недоступна. Карточка скачивается.":"Карточка подготовлена к скачиванию.")
  }
  return <section style={{margin:"24px 0"}}><h2>Карточка цитаты</h2><p>Выберите фразу из материала или напишите её вручную.</p>
    <button type="button" className="chip" onMouseDown={e=>e.preventDefault()} onClick={selection}>Взять выделенный текст</button>
    <label>Текст карточки<textarea value={quote} onChange={e=>setQuote(e.target.value)} maxLength={280} rows={5} style={{display:"block",width:"100%",font:"inherit",padding:12,borderRadius:12}}/></label>
    <div className="chips"><button type="button" className="chip" aria-pressed={!portrait} onClick={()=>setPortrait(false)}>Квадрат</button><button type="button" className="chip" aria-pressed={portrait} onClick={()=>setPortrait(true)}>Портрет</button>
      {palettes.map((p,i)=><button key={i} type="button" className="chip" aria-label={"Палитра "+(i+1)} aria-pressed={palette===i} onClick={()=>setPalette(i)} style={{background:"linear-gradient(135deg,"+p.join(",")+")",color:"#302b3d",border:palette===i?"2px solid #405b78":undefined}}>{i+1}</button>)}
      <button type="button" className="chip chip--sky" disabled={!quote.trim()} onClick={()=>void save(false)}>Скачать PNG</button>
      <button type="button" className="chip" disabled={!quote.trim()} onClick={()=>void save(true)}>Поделиться</button>
    </div><p role="status">{status}</p>
  </section>
}
