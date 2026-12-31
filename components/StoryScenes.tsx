"use client"

import { useEffect, useRef, useState, type ReactNode } from "react"
import styles from "./StoryScenes.module.css"

const poses=[0,3,4,2,5,1]
export default function StoryScenes({ scenes, full, storyId, compact=false }: { scenes: ReactNode[]; full: ReactNode; storyId?: string; compact?: boolean }) {
  const [mode,setMode]=useState(false),[index,setIndex]=useState(0),[finished,setFinished]=useState(false),[restored,setRestored]=useState(false)
  const heading=useRef<HTMLHeadingElement>(null), key=useRef("")
  const total=scenes.length
  useEffect(()=>{
    key.current="ci-story-scenes-v2:"+location.pathname+(storyId?":"+storyId:"")
    try{const saved=JSON.parse(localStorage.getItem(key.current)||"null");if(saved&&saved.total===total&&Number.isInteger(saved.index)&&saved.index>=0&&saved.index<total){setIndex(saved.index);setMode(saved.mode===true);setFinished(saved.finished===true&&saved.index===total-1)}}catch{}
    setRestored(true)
  },[total,storyId])
  useEffect(()=>{if(restored&&key.current)try{localStorage.setItem(key.current,JSON.stringify({total,index,mode,finished}))}catch{}},[restored,total,index,mode,finished])
  function go(next:number){
    setIndex(Math.max(0,Math.min(total-1,next)));setFinished(false)
    requestAnimationFrame(()=>{heading.current?.focus({preventScroll:true});heading.current?.scrollIntoView({block:"start",behavior:"instant"})})
  }
  function start(reset=false){if(reset){setIndex(0);setFinished(false)}setMode(true)}
  if(total<2)return <>{full}</>
  const pose=finished?5:index===0?0:index===total-1?1:poses[index%poses.length]
  return <section className={styles.story} aria-label="Режим чтения истории">
    {!compact&&<div className={styles.intro}><div><strong>Как хочешь прочитать эту историю?</strong><p>Читай одним текстом или отправься в путешествие по небольшим сценам. Можно остановиться и продолжить позже на этом устройстве.</p></div><img src="/img/daniil-original-hello.webp" width="84" height="84" alt=""/></div>}
    <div className={styles.switch}>
      <button type="button" className={styles.option} aria-pressed={!mode} onClick={()=>setMode(false)}>Весь текст</button>
      <button type="button" className={styles.option} aria-pressed={mode} onClick={()=>start()}>{!mode&&index>0?"Продолжить по сценам":"История по сценам"}</button>
      {index>0&&<button type="button" className={styles.restart} onClick={()=>start(true)}>Сначала</button>}
    </div>
    {mode ? <div className={styles.panel}>
      <div className={styles.visual} aria-hidden="true"><span/><img key={pose} src={"/img/daniil-original-"+(["hello","think","quiet","guide","read","celebrate"][Number(pose)%6]||"hello")+".webp"} alt="" width="160" height="160"/></div>
      <div className={styles.scene}>
        <div className={styles.sceneTop}><h2 ref={heading} tabIndex={-1} aria-live="polite">{finished?"История прочитана!":`Сцена ${index+1} из ${total}`}</h2><span>{Math.round((index+1)/total*100)}%</span></div>
        <div className={styles.progress} role="progressbar" aria-label="Прогресс чтения" aria-valuemin={0} aria-valuemax={total} aria-valuenow={index+1}><span style={{width:(index+1)/total*100+"%"}}/></div>
        <div className={styles.chapters} aria-label="Перейти к сцене">{scenes.map((_,i)=><button type="button" key={i} aria-label={`Сцена ${i+1}`} aria-current={index===i&&!finished?"step":undefined} className={i<=index?styles.visited:undefined} onClick={()=>go(i)}>{i+1}</button>)}</div>
        {finished?<div className={styles.ending}><h3>Спасибо, что прошёл этот путь вместе со мной.</h3><p>Что в этой истории особенно коснулось твоего сердца? Можешь вернуться к любимой сцене, продолжить знакомство со свидетельствами или рассказать свою историю.</p><div className={styles.endLinks}><a href="/my-testimonies">Другие мои свидетельства</a><a href="/#testimonies">Поделиться свидетельством</a></div><button type="button" className={styles.option} onClick={()=>go(0)}>Прочитать снова</button></div>:<>
          <div className={styles.content} key={index}>{scenes[index]}</div>
          <div className={styles.controls}>
            <button type="button" className={styles.option} disabled={index===0} onClick={()=>go(index-1)}>← Назад</button>
            {index===total-1?<button type="button" className={styles.next} onClick={()=>{setFinished(true);requestAnimationFrame(()=>heading.current?.scrollIntoView({block:"start",behavior:"instant"}))}}>Завершить ✓</button>:<button type="button" className={styles.next} onClick={()=>go(index+1)}>Дальше →</button>}
          </div>
        </>}
      </div>
    </div> : full}
  </section>
}
