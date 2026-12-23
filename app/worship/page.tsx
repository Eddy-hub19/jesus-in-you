import {Footer,Header,Sprite} from "@/components/Chrome"
import MentorNote from "@/components/MentorNote"

export const metadata={title:"Христианское прославление",description:"Песни прославления с вокалом и инструментальные гимны.",alternates:{canonical:"/worship"}}
const vocals=[
  {file:"amazing-vocal.ogg",title:"Amazing Grace",note:"Удивительная благодать · голос и гитара",author:"Rocks From The Garden",license:"Общественное достояние",source:"https://commons.wikimedia.org/wiki/File:Amazing_Grace_with_vocals_and_guitar_by_Rocks_From_The_Garden_-_20060603.ogg",lyrics:"Amazing grace! how sweet the sound,\nThat saved a wretch like me!\nI once was lost, but now am found,\nWas blind, but now I see."},
  {file:"praise-my-soul.ogg",title:"Praise, My Soul, the King of Heaven",note:"Хвали, душа моя, Царя небесного · церковный хор",author:"St. Paul's Episcopal Church, Indianapolis",license:"CC0",source:"https://commons.wikimedia.org/wiki/File:Praise,_my_soul,_the_King_of_heaven.ogg",lyrics:"Praise, my soul, the King of heaven;\nTo his feet thy tribute bring;\nRansomed, healed, restored, forgiven,\nWho like thee his praise should sing?"},
  {file:"let-saints.ogg",title:"Let Saints on Earth in Concert Sing",note:"Единство Церкви · церковный хор",author:"St. Paul's Episcopal Church, Indianapolis",license:"CC0",source:"https://commons.wikimedia.org/wiki/File:Let_saints_on_earth_in_concert_sing.ogg",lyrics:"Let saints on earth in concert sing\nWith those whose work is done;\nFor all the servants of our King\nIn heaven and earth are one."},
]
const tracks=[
  {file:"amazing.ogg",title:"Amazing Grace",note:"Удивительная благодать · фортепиано, 31 сек.",author:"Opus33",source:"https://commons.wikimedia.org/wiki/File:AmazingGraceFamiliarStyle.OGG"},
  {file:"joy.ogg",title:"Joy to the World",note:"Радость миру · фортепиано, 2 мин.",author:"Orthologist",source:"https://commons.wikimedia.org/wiki/File:Joy_to_the_World_(piano).ogg"},
  {file:"windham.ogg",title:"Windham",note:"Традиционный гимн · фортепиано",author:"Opus33",source:"https://commons.wikimedia.org/wiki/File:WindhamByDanielReadInDorianMode.ogg"},
]
export default function WorshipPage() {
  return <><Sprite/><Header base="/"/><main style={{maxWidth:880,margin:"auto",padding:"32px 18px 64px"}}>
    <h1>Христианское прославление</h1>
    <MentorNote pose="inspiration">Слушай песни с голосами или открой инструментальные версии. Записи можно скачать для личного прослушивания.</MentorNote>
    <h2>Песни с вокалом</h2>
    <div style={{display:"grid",gap:16}}>{vocals.map(t=><article key={t.file} style={{padding:20,border:"1px solid var(--line)",borderRadius:20,background:"var(--card)"}}>
      <h3>{t.title}</h3><p>{t.note}</p>
      <audio controls preload="none" src={"/worship/"+t.file} style={{width:"100%"}}/>
      <p><a className="chip" href={"/worship/"+t.file} download>Скачать OGG</a></p>
      <details><summary>Первый куплет на английском</summary><p style={{whiteSpace:"pre-line"}}>{t.lyrics}</p></details>
      <small>{t.author} · {t.license} · <a href={t.source} target="_blank" rel="noopener noreferrer">Источник и условия</a></small>
    </article>)}</div>
    <h2>Инструментальные мелодии</h2>
    <div style={{display:"grid",gap:16}}>{tracks.map(t=><article key={t.file} style={{padding:20,border:"1px solid var(--line)",borderRadius:20,background:"var(--card)"}}>
      <h2>{t.title}</h2><p>{t.note}</p>
      <audio controls preload="none" src={"/worship/"+t.file} style={{width:"100%"}}/>
      <p><a className="chip" href={"/worship/"+t.file} download>Скачать OGG</a></p>
      <small>Запись {t.author} · общественное достояние · <a href={t.source} target="_blank" rel="noopener noreferrer">Источник и условия</a></small>
    </article>)}</div>
    <p><a href="/media">Перейти в медиатеку →</a></p>
  </main><Footer base="/"/></>
}
