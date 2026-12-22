import {Footer,Header,Sprite} from "@/components/Chrome"
import MentorNote from "@/components/MentorNote"

export const metadata={title:"Христианские мелодии — Христос в тебе",description:"Инструментальные версии традиционных гимнов для слушания и скачивания."}
const tracks=[
  {file:"amazing.ogg",title:"Amazing Grace",note:"Удивительная благодать · фортепиано, 31 сек.",author:"Opus33",source:"https://commons.wikimedia.org/wiki/File:AmazingGraceFamiliarStyle.OGG"},
  {file:"joy.ogg",title:"Joy to the World",note:"Радость миру · фортепиано, 2 мин.",author:"Orthologist",source:"https://commons.wikimedia.org/wiki/File:Joy_to_the_World_(piano).ogg"},
  {file:"windham.ogg",title:"Windham",note:"Традиционный гимн · фортепиано",author:"Opus33",source:"https://commons.wikimedia.org/wiki/File:WindhamByDanielReadInDorianMode.ogg"},
]
export default function WorshipPage() {
  return <><Sprite/><Header base="/"/><main style={{maxWidth:880,margin:"auto",padding:"32px 18px 64px"}}>
    <h1>Христианские мелодии</h1>
    <MentorNote pose="inspiration">Послушай традиционные гимны. Записи можно скачать и слушать без интернета.</MentorNote>
    <div style={{display:"grid",gap:16}}>{tracks.map(t=><article key={t.file} style={{padding:20,border:"1px solid var(--line)",borderRadius:20,background:"var(--card)"}}>
      <h2>{t.title}</h2><p>{t.note}</p>
      <audio controls preload="none" src={"/worship/"+t.file} style={{width:"100%"}}/>
      <p><a className="chip" href={"/worship/"+t.file} download>Скачать OGG</a></p>
      <small>Запись {t.author} · общественное достояние · <a href={t.source} target="_blank" rel="noopener noreferrer">Источник и условия</a></small>
    </article>)}</div>
    <p><a href="/media">Перейти в медиатеку →</a></p>
  </main><Footer base="/"/></>
}
