"use client"

import {useEffect, useState} from "react"
import LivingDaniil from "./LivingDaniil"
import GuideVoice from "./GuideVoice"
import {mascotPose} from "./mascot-journey.mjs"
import s from "./LanternGame.module.css"

const symbols = ["Звезда", "Сердце", "Месяц", "Лист"]
const marks = ["★", "♥", "☾",
  <svg key="leaf" aria-hidden="true" width="1em" height="1em" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round">
    <path d="M7 25C-1 6 19 10 27 3C28 19 21 29 7 25ZM4 29L20 13M12 21L12 15M12 21L18 21"/>
  </svg>
]
const colors = ["#ffda78", "#ff9d9a", "#b8c5ff", "#83e1bf"]
const key = "christinyou:lanterns:v1"
const rounds = 5
const praise = ["Первый огонёк зажёгся!", "Уже два! Продолжим путь?", "Половина пути позади!", "Остался последний узор.", "Мы зажгли все пять огней!"]

function newPattern(length:number){
  const result:number[] = []
  while(result.length < length){
    const choices = [0,1,2,3].filter(id => id !== result[result.length-1])
    result.push(choices[Math.floor(Math.random()*choices.length)])
  }
  return result
}

function record(){
  const n = Number(localStorage.getItem(key))
  return Number.isInteger(n) && n >= 0 && n <= rounds ? n : 0
}

export default function LanternGame(){
  const [pattern,setPattern] = useState<number[]>([])
  const [step,setStep] = useState(0)
  const [show,setShow] = useState(true)
  const [hint,setHint] = useState(false)
  const [wrong,setWrong] = useState<number|null>(null)
  const [best,setBest] = useState(0)
  const [saved,setSaved] = useState(true)
  const [speaking,setSpeaking] = useState(false)
  useEffect(()=>{
    setPattern(newPattern(2))
    try { setBest(record()) } catch { setSaved(false) }
  },[])
  const round = Math.max(1,pattern.length-1)
  const won = !!pattern.length && step === pattern.length
  const finished = won && round === rounds
  const gesture = won ? "celebrate" : wrong!==null ? "encourage" : show ? "hello" : hint ? "think" : step ? "celebrate" : "quiet"
  const pose = {celebrate:6, encourage:3, hello:0, think:4, quiet:2}[gesture]
  const line = won ? praise[round-1] : show ? "Запомни огни слева направо. Когда будешь готов, спрячь узор." :
    hint ? "Сейчас нажми «"+symbols[pattern[step]]+"»." :
    wrong!==null ? "Попробуй другой фонарик. Верные огни я сохранил." :
    step ? "Верно! Какой огонёк дальше?" : "Твоя очередь! Нажми фонарики в том же порядке."
  function reset(next:number[]){
    setPattern(next); setShow(true); setStep(0); setWrong(null); setHint(false)
  }
  function choose(id:number){
    if(show || won || !pattern.length)return
    if(pattern[step]!==id){setWrong(id);return}
    setWrong(null);setHint(false);setStep(step+1)
    if(step+1===pattern.length){
      let high = Math.max(best,round)
      try {
        high = Math.max(high,record())
        localStorage.setItem(key,String(high));setSaved(true)
      } catch {setSaved(false)}
      setBest(high)
    }
  }
  const action = won ? finished ? "Играть заново" : "Следующий раунд →" : show ? "Спрятать узор" : "Посмотреть снова"
  return <div className={s.game} data-no-sound>
    <div className={s.row}><strong>Раунд {round} из {rounds}</strong><span>Лучший результат{saved?"":" за эту игру"} · {best}/5</span></div>
    <div className={s.sky}>
      <svg className={s.hills} viewBox="0 0 640 160" preserveAspectRatio="none" aria-hidden="true">
        <path fill="#6465a2" d="M0 94Q110 18 215 92T455 88T640 62V160H0Z"/>
        <path fill="#374878" d="M0 82Q96 140 270 98T540 94L640 64V160H0Z"/>
        <path fill="#192d54" d="M0 119Q134 70 308 136Q471 67 640 105V160H0Z"/>
        <path fill="#9889ae" d="M230 160Q380 140 304 125Q281 116 344 109Q306 118 347 126Q400 138 356 160Z"/>
      </svg>
      <div className={s.stars} aria-hidden="true">{Array.from({length:rounds},(_,i)=>
        <span key={i} data-lit={i<round-1+Number(won)}>✦</span>)}</div>
      <div className={s.host}>
        <LivingDaniil fallback={mascotPose(pose)} waveOnView={false} gesture={gesture} gestureKey={[round,step,wrong,show,hint].join("-")} speaking={speaking}/>
        <div className={s.bubble} role="status">{line}</div>
      </div>
      <div className={s.sequence} aria-label="Узор огней" role="group">
        {pattern.map((id,i)=>{
          const visible = show || i<step || (hint && i===step)
          return <span key={i} data-current={!show && i===step} style={{color:visible?colors[id]:undefined}}
            role="img" aria-label={(i+1)+". "+(visible?symbols[id]:"Скрыто")}>{visible?marks[id]:"·"}</span>
        })}
      </div>
      <div className={s.lights} role="group" aria-label="Выбери фонарик">
        {symbols.map((name,id)=><button type="button" key={name} disabled={show||won}
          aria-label={name} data-wrong={wrong===id} data-hint={hint&&pattern[step]===id}
          onClick={()=>choose(id)}>
          <span className={s.glass} style={{background:colors[id]}} aria-hidden="true">{marks[id]}</span>
          {name}
        </button>)}
      </div>
    </div>
    <div className={s.row}>
      <button type="button" disabled={!pattern.length} onClick={()=>{
        if(won)reset(newPattern(finished?2:pattern.length+1))
        else if(show)setShow(false)
        else reset(pattern)
      }}>{action}</button>
      {!show&&!won&&<button type="button" aria-pressed={hint} onClick={()=>{setWrong(null);setHint(!hint)}}>{hint?"Скрыть подсказку":"Подсказка Даниила"}</button>}
    </div>
    {finished&&<strong>Пять огней зажжены ✦ <a href="/activities?view=garden">Заглянуть в сад добра →</a></strong>}
    <GuideVoice text={show?line+" "+pattern.map(i=>symbols[i]).join(", "):line} onSpeakingChange={setSpeaking} showSettings={false} playLabel="▶ Послушать Даниила"/>
    <small>{saved?"Лучший раунд сохраняется на этом устройстве.":"Браузер не смог сохранить результат."} Играй в своём темпе.</small>
  </div>
}
