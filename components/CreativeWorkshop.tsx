"use client"
import {useState} from "react"
import {verses} from "./activity-tools.mjs"
import s from "./ActivityHub.module.css"
const palettes=[{name:"Тепло",bg:"#f9e3cf",ink:"#40291e",accent:"#a04e35"},{name:"Лаванда",bg:"#e9e1fa",ink:"#35264d",accent:"#694b85"},{name:"Шалфей",bg:"#e1eee0",ink:"#244235",accent:"#42694e"},{name:"Океан",bg:"#e0eff8",ink:"#173a55",accent:"#31638a"}]
const ideas=["Дизайн и оформление","Новая библейская игра","Удобство и доступность","Тема для материалов","Иллюстрация или творчество"]
function wrap(ctx:CanvasRenderingContext2D,value:string,width:number){
 const lines:string[]=[];let line=""
 for(const word of value.split(/\s+/)){const next=line?line+" "+word:word;if(ctx.measureText(next).width<=width){line=next;continue}if(line){lines.push(line);line=""}for(const c of word){if(ctx.measureText(line+c).width>width&&line){lines.push(line);line=""}line+=c}}
 if(line)lines.push(line);return lines
}
function CardMaker(){
 const [verse,setVerse]=useState(0),[note,setNote]=useState(""),[color,setColor]=useState(0),[portrait,setPortrait]=useState(false),[status,setStatus]=useState("")
 const v=verses[verse],p=palettes[color],quote=v.parts.join(" ")
 async function download(){
 try{const c=document.createElement("canvas");c.width=1080;c.height=portrait?1350:1080;const ctx=c.getContext("2d");if(!ctx)throw Error()
 ctx.fillStyle=p.bg;ctx.fillRect(0,0,c.width,c.height);ctx.strokeStyle=p.accent;ctx.lineWidth=4;ctx.strokeRect(46,46,c.width-92,c.height-92)
 ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillStyle=p.accent;ctx.font="bold 60px Georgia";ctx.fillText("✦",540,130)
 ctx.fillStyle=p.ink;ctx.font="bold 54px Georgia";const lines=wrap(ctx,"«"+quote+"»",880);ctx.font="30px sans-serif";const personal=note.trim()?wrap(ctx,note.trim(),870):[];const total=lines.length*68+72+personal.length*42+(personal.length?46:0);let y=(c.height-total)/2+34
 ctx.fillStyle=p.ink;ctx.font="bold 54px Georgia";for(const line of lines){ctx.fillText(line,540,y);y+=68}ctx.fillStyle=p.accent;ctx.font="bold 32px sans-serif";ctx.fillText(v.ref+" · Синодальный перевод",540,y+12);y+=82
 if(personal.length){ctx.fillStyle=p.ink;ctx.font="30px sans-serif";for(const line of personal){ctx.fillText(line,540,y);y+=42}}
 ctx.fillStyle=p.accent;ctx.font="bold 30px sans-serif";ctx.fillText("Христос в тебе",540,c.height-100)
 const blob=await new Promise<Blob|null>(resolve=>c.toBlob(resolve,"image/png"));if(!blob)throw Error();const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="christ-in-you-card.png";a.click();setTimeout(()=>URL.revokeObjectURL(url),2000);setStatus("Открытка готова к скачиванию.")
 }catch{setStatus("Не удалось создать файл. Попробуй другой браузер.")}
 }
 return <section className={s.panel}><h2>Открытка с ободрением</h2><p>Выбери стих, добавь собственное пожелание и сохрани изображение.</p><div className={s.editor}><div className={s.fields}><label>Стих<select value={verse} onChange={e=>setVerse(+e.target.value)}>{verses.map((v,i)=><option value={i} key={v.ref}>{v.ref}</option>)}</select></label><label>Твоё пожелание (не цитата Писания)<textarea value={note} maxLength={140} rows={3} onChange={e=>setNote(e.target.value)} placeholder="Пусть этот день будет наполнен надеждой…"/></label><label>Палитра<select value={color} onChange={e=>setColor(+e.target.value)}>{palettes.map((p,i)=><option key={p.name} value={i}>{p.name}</option>)}</select></label><label>Формат<select value={String(portrait)} onChange={e=>setPortrait(e.target.value==="true")}><option value="false">Квадрат</option><option value="true">Вертикальный</option></select></label><button onClick={download}>Скачать PNG</button><small role="status">{status}</small></div><div className={s.cardPreview} style={{background:p.bg,color:p.ink,aspectRatio:portrait?"4/5":"1"}}><span style={{color:p.accent}}>✦</span><blockquote>«{quote}»</blockquote><strong style={{color:p.accent}}>{v.ref} · Синодальный перевод</strong>{note&&<p>{note}</p>}<small>Христос в тебе</small></div></div></section>
}
export default function CreativeWorkshop(){
 const [category,setCategory]=useState(ideas[0]),[idea,setIdea]=useState("")
 return <div className={s.workshop}>
 <CardMaker/>
 <section className={s.panel}><h2>Стань соавтором идей</h2><p>Что бы ты хотел увидеть на сайте? Предложи свою идею лично Даниилу. Иллюстрацию можно приложить к письму. Публикация возможна только после проверки.</p><div className={s.fields}><label>Направление<select value={category} onChange={e=>setCategory(e.target.value)}>{ideas.map(x=><option key={x}>{x}</option>)}</select></label><label>Твоя идея<textarea value={idea} onChange={e=>setIdea(e.target.value)} rows={4} maxLength={1000} placeholder="Расскажи, что можно улучшить…"/></label><button disabled={idea.trim().length<5} onClick={()=>{location.href="mailto:hristosvtebe2003@gmail.com?subject="+encodeURIComponent("Мастерская: "+category)+"&body="+encodeURIComponent(idea.trim())}}>Подготовить письмо</button><small>Письмо откроется в твоём почтовом приложении. Ничего не отправляется автоматически. Общего голосования пока нет.</small></div></section>
 </div>
}
