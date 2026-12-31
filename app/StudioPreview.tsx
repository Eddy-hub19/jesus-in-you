"use client"
import {useState,type CSSProperties} from "react"
import {invitationExample,previewDescription,type PreviewContext,type PreviewKind,type PreviewPrefs} from "./studio-preview.mjs"
import s from "./StudioPreview.module.css"

type LivePrefs=PreviewPrefs & {visual?:string;texture?:string;animate?:boolean;tempo?:number;gradientStart?:string;effectColor?:string;glow?:number;density?:number;depth?:number;angle?:number;scale?:number;livingLight?:boolean;lightTone?:string;lightPower?:number;lightTempo?:number;lightPulse?:boolean}

export default function StudioPreview({prefs,context,kind,revision,canUndo,onUndo}:{prefs:LivePrefs;context:PreviewContext;kind:PreviewKind;revision:number;canUndo:boolean;onUndo:()=>void}){
 const [collapsed,setCollapsed]=useState(false)
 const [device,setDevice]=useState<"auto"|"phone"|"desktop">("auto")
 const invitation=invitationExample(prefs.invite)
 const description=previewDescription(kind,prefs,context)
 return <section className={s.preview} data-collapsed={collapsed} aria-label="Живой предпросмотр оформления">
  <div className={s.head}><strong>Живой предпросмотр</strong><div><button type="button" className={s.undo} disabled={!canUndo} onClick={onUndo} aria-label="Отменить последнее изменение стиля">↶ Отменить</button><button type="button" aria-expanded={!collapsed} aria-controls="studio-live-sample" onClick={()=>setCollapsed(v=>!v)}>{collapsed?"Показать":"Свернуть"}</button></div></div>
  {!collapsed&&<div id="studio-live-sample" className={s.body}>
   <div role="group" aria-label="Размер образца страницы" style={{display:"flex",flexWrap:"wrap",gap:5}}>{([{id:"auto",label:"Авто"},{id:"phone",label:"Телефон"},{id:"desktop",label:"Компьютер"}] as const).map(d=><button type="button" className="ci-theme-toggle" key={d.id} aria-pressed={device===d.id} onClick={()=>setDevice(d.id)} style={{minHeight:36,fontSize:".78rem"}}>{d.label}</button>)}</div>
   <div className={s.frame} data-pattern={prefs.pattern} data-shape={prefs.shape} data-format={prefs.format} data-font={prefs.font} data-decor={prefs.decoration} data-motion={!context.motionOff} data-holiday={context.holidayEnabled&&!!context.holiday}>
    <div className={s.miniPage} style={device==="auto"?undefined:{width:device==="phone"?"min(100%, 220px)":"100%",padding:device==="phone"?6:0,border:device==="phone"?"2px solid var(--line)":undefined,borderRadius:device==="phone"?16:undefined,boxSizing:"border-box"}}>
     <div className={s.top} aria-hidden="true"><span>♥</span><strong>Христос в тебе.</strong><span className={s.navMark}>☰</span></div>
     <div className={s.cards} style={device==="phone"?{gridTemplateColumns:"minmax(0,1fr)"}:undefined}>
      <div className={s.article} aria-label="Образец карточки"><span className={s.ornament} aria-hidden="true">✦</span><strong>Слово дня</strong><p>Жить из любви, шаг за шагом.</p><span className={s.sampleButton}>Читать →</span></div>
      <div className={s.guide} aria-label="Образец карточки помощника"><div key={"portrait-"+revision} className={s.portrait}><img src="/img/daniil-white-1.webp" width="40" height="40" alt=""/></div><div><strong>Даниил</strong><p>{kind==="invite"?invitation.sample:"Рад тебя видеть!"}</p></div></div>
     </div>
     <div className={s.holiday} aria-hidden="true">✦ Праздничные детали</div>
    </div>
   </div>
   {device!=="auto"&&<small style={{color:"var(--muted-strong)"}}>{device==="phone"?"Компактный макет с карточками в один столбец.":"Широкий макет с карточками рядом."} Это образец, а не полный снимок устройства.</small>}
   <div className={s.meta}><div className={s.swatches} aria-label="Согласованные цветовые пары">{[0,1,2,3,4].map(i=><span key={i} style={{background:`var(--tone-${i},var(--card))`,color:`var(--tone-${i}-ink,var(--ink))`}}>Аа</span>)}</div><p className={s.description} role="status">{description}</p>{kind==="sound"&&context.sound&&<button type="button" className={s.sound}>Проверить звук ↗</button>}</div>
   <SceneLab prefs={prefs} context={context}/>
  </div>}
 </section>
}

const scenes = [
 {id:"home",label:"Главная",title:"Христос в тебе",text:"Слово дня и жизнь служения",action:"Читать дальше",reply:"Здесь можно познакомиться с сайтом и открыть Слово дня."},
 {id:"bible",label:"Библия",title:"Открываем Писание",text:"Читай, размышляй, возвращайся к прочитанному.",action:"Открыть главу",reply:"Выбери главу и не спеши. Дай себе время поразмышлять над Словом."},
 {id:"play",label:"Игровой мир",title:"Библейское путешествие",text:"Вспомни события и проверь свои знания.",action:"Начать задание",reply:"Готов к небольшому заданию? Главное — смысл, а не количество очков."},
] as const

function SceneLab({prefs,context}:{prefs:LivePrefs;context:PreviewContext}){
 const [open,setOpen]=useState(false),[scene,setScene]=useState<(typeof scenes)[number]["id"]>("home"),[plain,setPlain]=useState(false),[reply,setReply]=useState(false),[wave,setWave]=useState(0),[intensity,setIntensity]=useState(100)
 const intensityFactor=intensity/100
 const item=scenes.find(x=>x.id===scene)||scenes[0]
 const effects=!plain&&prefs.decoration,still=context.motionOff
 const visual=effects?prefs.visual||"none":"none"
 const tokens={"--ci-fx-tempo":(prefs.tempo??24)+"s","--ci-gradient-start":prefs.gradientStart||"var(--accent)","--ci-fx-color":prefs.effectColor||"var(--accent)","--ci-fx-glow":(prefs.glow??55)/100*intensityFactor,"--ci-fx-dots":(prefs.density??45)/100*intensityFactor,"--ci-fx-depth":(prefs.depth??12)+"deg","--ci-fx-angle":(prefs.angle??135)+"deg","--ci-fx-scale":(prefs.scale??70)+"px",display:"block",minHeight:0,padding:12,animation:still?"none":undefined} as CSSProperties
 const button:CSSProperties={minHeight:36,whiteSpace:"normal",fontSize:".78rem"}
 return <details onToggle={e=>setOpen(e.currentTarget.open)} style={{borderTop:"1px solid var(--line)",paddingTop:7,minWidth:0}} data-ci-scene-lab="229">
  <summary style={{cursor:"pointer",fontWeight:650,fontSize:".84rem"}}>Проверить живую сцену</summary>
  {open&&<div style={{display:"grid",gap:8,marginTop:8,minWidth:0}}>
   <div role="group" aria-label="Раздел для предпросмотра" style={{display:"flex",flexWrap:"wrap",gap:4}}>
    {scenes.map(x=><button type="button" className="ci-theme-toggle" style={button} key={x.id} aria-pressed={x.id===scene} onClick={()=>{setScene(x.id);setReply(false)}}>{x.label}</button>)}
   </div>
   <button type="button" className="ci-theme-toggle" style={button} aria-pressed={plain} onClick={()=>setPlain(v=>!v)}>{plain?"Без эффектов · вернуть эффекты":"С эффектами · сравнить без них"}</button>
   <div style={{display:"grid",gap:4}}><label htmlFor="ci-scene-intensity" style={{fontWeight:650,fontSize:".78rem"}}>Интенсивность света и частиц: {intensity}%</label><input id="ci-scene-intensity" type="range" min={0} max={100} step={5} value={intensity} disabled={!effects} onChange={e=>setIntensity(Number(e.currentTarget.value))} style={{width:"100%",accentColor:"var(--accent)"}}/><button type="button" className="ci-theme-toggle" style={button} disabled={intensity===100} onClick={()=>setIntensity(100)}>Вернуть исходную интенсивность</button><small>Пробная настройка только для этой сцены.</small></div>
   <div className="ci-fx-sample" data-visual={visual} data-texture={prefs.texture||"ribbon"} data-animate={!still&&prefs.animate?"on":"off"} style={tokens} aria-label="Образец выбранной страницы">
    {effects&&prefs.livingLight&&<div aria-hidden="true" style={{position:"absolute",inset:0,pointerEvents:"none",opacity:(prefs.lightPower??72)/100*intensityFactor,background:"radial-gradient(ellipse at 12% 18%, color-mix(in srgb, "+(({warm:"#e5af62",cool:"#82b9e8",rose:"#e7a5b7"} as Record<string,string>)[prefs.lightTone||""]||"var(--accent)")+" 40%, transparent), transparent 70%)",animation:!still&&prefs.lightPulse?"ci-fx-flow "+(prefs.lightTempo??20)+"s ease-in-out infinite alternate":undefined}} className="ci-draft-light"/>}
    {visual==="particles"&&<div className="ci-fx-stars" aria-hidden="true">{Array.from({length:Math.max(0,Math.min(25,Math.round((prefs.density??45)*intensityFactor/4)))},(_,i)=><i key={i} style={{left:(i*79+14)%100+"%",top:(i*43+9)%100+"%",animationDelay:-(i%7)+"s",animation:still?"none":undefined}}/>)}</div>}
    <div className="ci-fx-sample-card" style={{padding:10,margin:"0 auto",width:prefs.format==="reading"?"78%":"100%",maxWidth:"100%",boxSizing:"border-box",borderRadius:prefs.shape==="square"?4:prefs.shape==="round"?24:12,fontSize:prefs.font==="xlarge"?"1.1rem":prefs.font==="large"?"1rem":".85rem",transform:still?"none":undefined}}>
     <strong>{item.title}</strong><small>{item.text}</small><span style={{color:"var(--accent-ink)",fontWeight:650}}>{item.action} →</span>
    </div>
    <div className={s.frame} data-motion={!still} data-shape={prefs.shape} style={{position:"relative",zIndex:1,marginTop:8}}>
     <div className={s.guide}><div className={s.portrait} key={wave}><img src="/img/daniil-white-1.webp" width="40" height="40" alt=""/></div><div><strong>Даниил</strong><p role="status">{reply?item.reply:prefs.invite==="off"?"Автоматические подсказки выключены. Можно обратиться ко мне вручную.":"Хочешь, покажу, что здесь можно сделать?"}</p></div></div>
     <button type="button" className="ci-theme-toggle" style={{...button,marginTop:5,width:"100%"}} onClick={()=>{setReply(v=>!v);setWave(v=>v+1)}}>{reply?"Вернуться к приветствию":"Спросить Даниила"}</button>
    </div>
   </div>
   <small style={{color:"var(--muted-strong)",fontSize:".72rem"}}>Это интерактивный образец: сравнение не меняет сохранённую тему, а ответы Даниила демонстрационные.</small>
  </div>}
 </details>
}
