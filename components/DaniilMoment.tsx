"use client"
import LivingDaniil from "./LivingDaniil"
import {DIALOGUE_EVENT} from "./mascot-dialogue.mjs"
import s from "./DaniilGuide.module.css"
export default function DaniilMoment(){
 return <section className={s.moment} aria-labelledby="daniil-moment-title" style={{gridTemplateColumns:"clamp(64px,18vw,100px) minmax(0,1fr)",alignItems:"center",gap:12,padding:16,borderRadius:24,background:"var(--card)"}}>
 <LivingDaniil fallback="/img/daniil-original-hello.webp" waveOnView className={s.momentPortrait}/>
 <div style={{minWidth:0}}><h2 id="daniil-moment-title">Привет! Я Даниил</h2><p style={{margin:"6px 0 10px",lineHeight:1.5}}>Помогу тебе найти нужное на сайте.</p><button className="btn btn--outline" type="button" onClick={()=>window.dispatchEvent(new Event(DIALOGUE_EVENT))}>Помоги мне выбрать →</button></div>
 </section>
}
