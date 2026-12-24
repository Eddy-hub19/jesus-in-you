"use client"

import { useState, type ReactNode } from "react"
import styles from "./StoryScenes.module.css"

export default function StoryScenes({ scenes, full }: { scenes: ReactNode[]; full: ReactNode }) {
  const [mode,setMode]=useState(false),[index,setIndex]=useState(0)
  if(scenes.length<2)return <>{full}</>
  return <section className={styles.story} aria-label="Режим чтения истории">
    <div className={styles.switch}>
      <button type="button" className="chip" aria-pressed={!mode} onClick={()=>setMode(false)}>Весь текст</button>
      <button type="button" className="chip chip--sky" aria-pressed={mode} onClick={()=>{setIndex(0);setMode(true)}}>История по сценам</button>
    </div>
    {mode ? <div className={styles.panel}>
      <div className={styles.visual} aria-hidden="true"><span/><img src={"/img/daniil-white-"+(index%3)+".webp"} alt="" width="160" height="160"/></div>
      <div className={styles.scene}>
        <p className="label" aria-live="polite">Сцена {index+1} из {scenes.length}</p>
        <div className={styles.progress} aria-hidden="true"><span style={{width:(index+1)/scenes.length*100+"%"}}/></div>
        <div key={index}>{scenes[index]}</div>
        <div className={styles.controls}>
          <button type="button" className="chip" disabled={index===0} onClick={()=>setIndex(i=>i-1)}>← Назад</button>
          <button type="button" className="chip chip--sky" disabled={index===scenes.length-1} onClick={()=>setIndex(i=>i+1)}>Дальше →</button>
        </div>
      </div>
    </div> : full}
  </section>
}
