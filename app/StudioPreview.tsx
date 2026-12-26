"use client"
import {useState} from "react"
import {invitationExample,previewDescription,type PreviewContext,type PreviewKind,type PreviewPrefs} from "./studio-preview.mjs"
import s from "./StudioPreview.module.css"

export default function StudioPreview({prefs,context,kind,revision,canUndo,onUndo}:{prefs:PreviewPrefs;context:PreviewContext;kind:PreviewKind;revision:number;canUndo:boolean;onUndo:()=>void}){
 const [collapsed,setCollapsed]=useState(false)
 const invitation=invitationExample(prefs.invite)
 const description=previewDescription(kind,prefs,context)
 return <section className={s.preview} data-collapsed={collapsed} aria-label="Живой предпросмотр оформления">
  <div className={s.head}><strong>Живой предпросмотр</strong><div><button type="button" className={s.undo} disabled={!canUndo} onClick={onUndo} aria-label="Отменить последнее изменение стиля">↶ Отменить</button><button type="button" aria-expanded={!collapsed} aria-controls="studio-live-sample" onClick={()=>setCollapsed(v=>!v)}>{collapsed?"Показать":"Свернуть"}</button></div></div>
  {!collapsed&&<div id="studio-live-sample" className={s.body}>
   <div className={s.frame} data-pattern={prefs.pattern} data-shape={prefs.shape} data-format={prefs.format} data-font={prefs.font} data-decor={prefs.decoration} data-motion={!context.motionOff} data-holiday={context.holidayEnabled&&!!context.holiday}>
    <div className={s.miniPage}>
     <div className={s.top} aria-hidden="true"><span>♥</span><strong>Христос в тебе.</strong><span className={s.navMark}>☰</span></div>
     <div className={s.cards}>
      <div className={s.article} aria-label="Образец карточки"><span className={s.ornament} aria-hidden="true">✦</span><strong>Слово дня</strong><p>Жить из любви, шаг за шагом.</p><span className={s.sampleButton}>Читать →</span></div>
      <div className={s.guide} aria-label="Образец карточки помощника"><div key={"portrait-"+revision} className={s.portrait}><img src="/img/daniil-white-1.webp" width="40" height="40" alt=""/></div><div><strong>Даниил</strong><p>{kind==="invite"?invitation.sample:"Рад тебя видеть!"}</p></div></div>
     </div>
     <div className={s.holiday} aria-hidden="true">✦ Праздничные детали</div>
    </div>
   </div>
   <div className={s.meta}><div className={s.swatches} aria-label="Согласованные цветовые пары">{[0,1,2,3,4].map(i=><span key={i} style={{background:`var(--tone-${i},var(--card))`,color:`var(--tone-${i}-ink,var(--ink))`}}>Аа</span>)}</div><p className={s.description} role="status">{description}</p>{kind==="sound"&&context.sound&&<button type="button" className={s.sound}>Проверить звук ↗</button>}</div>
  </div>}
 </section>
}
