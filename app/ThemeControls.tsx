"use client";
import {useEffect,useState} from "react";
import {usePathname} from "next/navigation";
import {cleanStyle} from "@/components/activity-tools.mjs";
import SeasonalCelebration,{HOLIDAY_PREF} from "@/components/SeasonalCelebration";
const KEY="christinyou-theme-v1";
const MOTION_KEY="christinyou-motion-v1";
const rules = `
.ci-theme-bar{display:flex;justify-content:flex-end;align-items:center;flex-wrap:wrap;gap:6px;padding:6px 16px;min-height:44px;background:var(--bg);color:var(--ink);border-bottom:1px solid var(--line);font-size:14px}
.ci-theme-toggle{font:inherit;font-weight:600;min-height:34px;padding:5px 12px;border:1px solid var(--line);border-radius:999px;background:var(--card);color:var(--ink);cursor:pointer}
html[data-ci-theme=night]{color-scheme:dark;--bg:#181714;--card:#25231f;--line:#494239;--peach:#392e27;--peach-2:#513b30;--accent:#efa883;--accent-ink:#f2bc9c;--ink:#f4e9dc;--muted:#c0b3a5;--muted-strong:#d6c9bb;--shadow:0 8px 28px rgba(0,0,0,.24)}
html[data-ci-theme=night] body{background:var(--bg);color:var(--ink)}
html[data-ci-theme=night] .header{background:rgba(24,23,20,.96);border-color:var(--line)}
html[data-ci-theme=night] :is(.float,.qz__opt,.modal__close,.qa__ask textarea,.qa__ask input,.qa-dlg input,.qa-dlg textarea){background:var(--card);color:var(--ink);border-color:var(--line)}
html[data-ci-theme=night] :is(.btn--dark,.chatbar,.card:hover .go){background:#42362d;color:#fff4e8}
html[data-ci-theme=night] :is(.story__card:not([class*="story__card--"]),.story__card--peach,.post--t-peach){background:#322923;color:var(--ink);border-color:#574437}
html[data-ci-theme=night] :is(.story__card--sage,.post--t-sage){background:linear-gradient(135deg,#405a46,#293d30)}
html[data-ci-theme=night] :is(.story__card--sky,.post--t-sky,.chatcta__card){background:linear-gradient(135deg,#36536e,#23384a)}
html[data-ci-theme=night] :is(.story__card--coral,.post--t-coral){background:linear-gradient(135deg,#815041,#503329)}
html[data-ci-theme=night] :is(.prose,.post__text) blockquote{color:inherit}
html[data-ci-theme=night] .qz__opt.is-right{background:#304c37;color:#f1f8e9}
html[data-ci-theme=night] .qz__opt.is-wrong{background:#5b302c;color:#ffe9e2}
html[data-ci-theme=night] .more{background:#3a3028;border-color:#644b3c;color:var(--accent-ink)}
html[data-ci-theme=night] .more:hover{background:#49392e}
html[data-ci-theme=night] :is(main,header,article,section,div,p,span,small,h1,h2,h3,a,label,li,button):is([style*="color: rgb(51, 43, 39)"],[style*="color:#332b27" i],[style*="color: #332b27" i]),
html[data-ci-theme=night] :is(main,header,article,section,div,p,span,small,h1,h2,h3,a,label,li,button):is([style*="color: rgb(41, 36, 31)"],[style*="color:#29241f" i],[style*="color: #29241f" i]),
html[data-ci-theme=night] :is(main,header,article,section,div,p,span,small,h1,h2,h3,a,label,li,button):is([style*="color: rgb(46, 41, 37)"],[style*="color:#2e2925" i],[style*="color: #2e2925" i]){color:var(--ink)!important}
html[data-ci-theme=night] :is(a,button,h1,h2,h3,p,strong,span):is([style*="color: rgb(133, 81, 57)"],[style*="color:#855139" i],[style*="color: #855139" i]){color:var(--accent-ink)!important}
html[data-ci-theme=night] :is(p,small,span,div):is([style*="color: rgb(120, 101, 76)"],[style*="color:#78654c" i],[style*="color: #78654c" i]),html[data-ci-theme=night] :is(p,small,span,div):is([style*="color: rgb(117, 102, 92)"],[style*="color:#75665c" i],[style*="color: #75665c" i]){color:var(--muted-strong)!important}
html[data-ci-theme=night] :is(main,article,header,section,aside,div,button,a,input,select,textarea):is([style*="background: rgb(255, 253, 249)"],[style*="background:#fffdf9" i],[style*="background: #fffdf9" i]),
html[data-ci-theme=night] :is(main,article,header,section,aside,div,button,a,input,select,textarea):is([style*="background: rgb(255, 250, 242)"],[style*="background:#fffaf2" i],[style*="background: #fffaf2" i]),
html[data-ci-theme=night] :is(main,article,header,section,aside,div,button,a,input,select,textarea):is([style*="background: rgb(246, 239, 227)"],[style*="background:#f6efe3" i],[style*="background: #f6efe3" i]){background:var(--card)!important;border-color:var(--line)!important;color:var(--ink)!important}
html[data-ci-theme=night] :is(article,header,section,aside,div,button,a):is([style*="background: rgb(249, 231, 216)"],[style*="background:#f9e7d8" i],[style*="background: #f9e7d8" i]),
html[data-ci-theme=night] :is(article,header,section,aside,div,button,a):is([style*="background: rgb(241, 219, 200)"],[style*="background:#f1dbc8" i],[style*="background: #f1dbc8" i]),
html[data-ci-theme=night] :is(article,header,section,aside,div,button,a):is([style*="background: rgb(243, 217, 193)"],[style*="background:#f3d9c1" i],[style*="background: #f3d9c1" i]){background:#382c24!important;border-color:#594637!important;color:var(--ink)!important}
html[data-ci-theme=night] :is(article,header,section,aside,div,button,a):is([style*="background: rgb(225, 234, 220)"],[style*="background:#e1eadc" i],[style*="background: #e1eadc" i]),
html[data-ci-theme=night] :is(article,header,section,aside,div,button,a):is([style*="background: rgb(226, 236, 223)"],[style*="background:#e2ecdf" i],[style*="background: #e2ecdf" i]),
html[data-ci-theme=night] :is(article,header,section,aside,div,button,a):is([style*="background: rgb(219, 234, 216)"],[style*="background:#dbead8" i],[style*="background: #dbead8" i]){background:#293d2d!important;color:var(--ink)!important;border-color:#4c6a51!important}
html[data-ci-theme=night] :is(article,header,section,aside,div,button,a):is([style*="background: rgb(249, 223, 217)"],[style*="background:#f9dfd9" i],[style*="background: #f9dfd9" i]){background:#51322e!important;color:var(--ink)!important}
html[data-ci-theme=night] :is(header,article):is([style*="background: linear-gradient(135deg, rgb(249, 231, 216)"],[style*="background:linear-gradient(135deg,#f9e7d8" i],[style*="background: linear-gradient(135deg,#f9e7d8" i],[style*="background:linear-gradient(135deg, #f9e7d8" i],[style*="background: linear-gradient(135deg, #f9e7d8" i]),
html[data-ci-theme=night] :is(header,article):is([style*="background: linear-gradient(135deg, rgb(255, 245, 227)"],[style*="background:linear-gradient(135deg,#fff5e3" i],[style*="background: linear-gradient(135deg,#fff5e3" i],[style*="background:linear-gradient(135deg, #fff5e3" i],[style*="background: linear-gradient(135deg, #fff5e3" i]){background:linear-gradient(135deg,#3b2e26,#2c3b2e)!important;color:var(--ink)!important;border-color:var(--line)!important}
html[data-ci-theme=night] :is(input:not([type=checkbox]):not([type=radio]),select,textarea){background:var(--card)!important;color:var(--ink)!important;border-color:var(--line)!important}
html[data-ci-theme=night] :is(input,textarea)::placeholder{color:var(--muted)}
html[data-ci-theme=night] :focus-visible{outline-color:#f2bc9c}
`;
const PALETTE_KEY="christinyou-palette-v1", FORMAT_KEY="christinyou-format-v1", STUDIO="christinyou-studio-v2", SOUND="christinyou-interface-sound-v1", GUIDE="christinyou-guide-invites-v1"
const palettes=[
 ["classic","Персик","#d9714e","#fdf9f3","#181714"],["ocean","Океан","#3b769f","#f0f6fa","#17242f"],["forest","Шалфей","#4d795f","#f2f7f1","#18261e"],["lilac","Лаванда","#8965a7","#f7f3fc","#211b2c"],
 ["rose","Розовый сад","#b44971","#fff1f6","#321d29"],["amber","Медовый свет","#a16a18","#fff6e3","#31261a"],["mint","Мята","#247b70","#effaf6","#132d29"],["indigo","Звёздное небо","#5554a5","#f2f2ff","#191b35"],["wine","Гранат","#a43c47","#fff1ef","#321d25"],["stone","Лён","#79664f","#f5f2eb","#292621"],["sky","Утреннее небо","#247eaf","#eff9ff","#142a3b"],["mono","Графит","#565c68","#f5f6f7","#1d2027"]
] as const
const formats=[["classic","Обычный"],["compact","Компактный"],["reading","Для чтения"],["wide","Просторный"]] as const
const fonts=[["normal","Обычный"],["large","Крупный"],["xlarge","Очень крупный"]] as const
const shapes=[["soft","Мягкие"],["square","Строгие"],["round","Округлые"]] as const
const patterns=[["none","Чистый фон"],["dots","Точки"],["grid","Клетка"],["glow","Сияние"]] as const
const inviteOptions=[["normal","Иногда"],["often","Чаще"],["off","Выключить"]] as const
type Palette=typeof palettes[number][0]
type Format=typeof formats[number][0]
type Studio={palette:Palette;format:Format;accent:string;font:string;shape:string;pattern:string;decoration:boolean;invite:string}
const DEFAULT:Studio={palette:"classic",format:"classic",accent:"",font:"normal",shape:"soft",pattern:"none",decoration:true,invite:"normal"}
const evening=()=>{const hour=new Date().getHours();return hour>=19||hour<7}
function option<T extends readonly (readonly [string,...unknown[]])[]>(items:T,value:unknown,fallback:T[number][0]):T[number][0]{return items.find(item=>item[0]===value)?.[0]??fallback}
function validate(raw:unknown):Studio{
 const r=(raw&&typeof raw==="object"?raw:{}) as Partial<Studio>
 return {palette:option(palettes,r.palette,"classic"),format:option(formats,r.format,"classic"),accent:typeof r.accent==="string"&&/^#[a-f0-9]{6}$/i.test(r.accent)?r.accent:"",font:option(fonts,r.font,"normal"),shape:option(shapes,r.shape,"soft"),pattern:option(patterns,r.pattern,"none"),decoration:r.decoration!==false,invite:option(inviteOptions,r.invite,"normal")}
}
const rgb=(hex:string)=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16))
const mix=(a:string,b:string,t:number)=>"#"+rgb(a).map((v,i)=>Math.round(v+(rgb(b)[i]-v)*t).toString(16).padStart(2,"0")).join("")
const lum=(c:string)=>rgb(c).map(n=>n/255).map(n=>n<=.04045?n/12.92:((n+.055)/1.055)**2.4).reduce((sum,v,i)=>sum+v*[.2126,.7152,.0722][i],0)
const contrast=(a:string,b:string)=>(Math.max(lum(a),lum(b))+.05)/(Math.min(lum(a),lum(b))+.05)
function readable(color:string,backgrounds:string[],toward:string){let c=color;for(let i=0;i<30&&backgrounds.some(b=>contrast(c,b)<4.5);i++)c=mix(c,toward,.10);return c}
function applyStudio(p:Studio,night:boolean,management:boolean){
 const root=document.documentElement,d=root.dataset
 const settings=management?DEFAULT:p
 d.ciPalette=settings.palette;d.ciFormat=settings.format;d.ciFont=settings.font;d.ciShape=settings.shape;d.ciPattern=settings.pattern;d.ciDecor=settings.decoration?"on":"off"
 for(const prop of ["--studio-accent","--studio-link","--studio-button"])root.style.removeProperty(prop)
 if(settings.accent){
  const bg=getComputedStyle(root).getPropertyValue("--bg").trim(),card=getComputedStyle(root).getPropertyValue("--card").trim()
  const bases=[bg,card].filter(v=>/^#[0-9a-f]{6}$/i.test(v))
  root.style.setProperty("--studio-accent",settings.accent)
  root.style.setProperty("--studio-link",readable(settings.accent,bases,night?"#ffffff":"#000000"))
  root.style.setProperty("--studio-button",readable(settings.accent,["#ffffff"],"#000000"))
 }
}
const extraRules=palettes.slice(4).map(([id,,accent,light,dark])=>{
 const lcard=mix(light,"#ffffff",.72),dcard=mix(dark,"#ffffff",.065)
 return `html[data-ci-theme=light][data-ci-palette=${id}]{--bg:${light};--card:${lcard};--line:${mix(light,accent,.19)};--peach:${mix(light,accent,.12)};--peach-2:${mix(light,accent,.24)};--accent:${accent};--accent-ink:${readable(accent,[light,lcard],"#000000")};--ink:${mix(dark,"#000000",.2)};--muted-strong:${mix(dark,"#ffffff",.25)}}html[data-ci-theme=night][data-ci-palette=${id}]{--bg:${dark};--card:${dcard};--line:${mix(dark,"#ffffff",.23)};--peach:${mix(dark,accent,.27)};--peach-2:${mix(dark,accent,.42)};--accent:${mix(accent,"#ffffff",.45)};--accent-ink:${readable(mix(accent,"#ffffff",.4),[dark,dcard],"#ffffff")};--ink:#f7f4fa;--muted:#c9c4c9;--muted-strong:#e1dce4}`
}).join("\n")
const studioRules=extraRules+`
html[style*="--studio-accent"] body{--accent:var(--studio-accent);--accent-ink:var(--studio-link)}
html[style*="--studio-accent"] .btn--accent{background:var(--studio-button);color:white;box-shadow:none}
html[data-ci-theme][data-ci-palette]:not([data-ci-palette=classic]) .header{background:var(--bg)}
html[data-ci-format=wide] main .container{max-width:1440px}html[data-ci-format=wide] .homepage>section .container{max-width:1440px}
html[data-ci-font=large] main :is(p,li,blockquote,.prose,.article__prose){font-size:clamp(18px,1.4vw,20px);line-height:1.75}
html[data-ci-font=xlarge] main :is(p,li,blockquote,.prose,.article__prose){font-size:clamp(20px,1.7vw,23px);line-height:1.75}
html[data-ci-shape=square]{--r-card:10px}html[data-ci-shape=round]{--r-card:32px}
html[data-ci-shape=square] main :is(.card,.story__card,.post,.school-panel){border-radius:10px}html[data-ci-shape=round] main :is(.card,.story__card,.post,.school-panel){border-radius:32px}
html[data-ci-pattern=dots] body{background-image:radial-gradient(var(--line) 1px, transparent 1px);background-size:18px 18px}
html[data-ci-pattern=grid] body{background-image:linear-gradient(var(--line) 1px,transparent 1px),linear-gradient(90deg,var(--line) 1px,transparent 1px);background-size:32px 32px}
html[data-ci-pattern=glow] body{background-image:radial-gradient(ellipse at 15% 0%,var(--peach),transparent 58%);background-repeat:no-repeat}
html[data-ci-decor=off] :is(.hero-botanical__sprig,.hero-botanical__cross,.hero-orbit,.flow-divider,.ci-pattern,.float){display:none!important}
.ci-workshop{grid-column:1/-1;min-width:0;display:grid;gap:12px;padding:8px}.ci-studio{display:grid;gap:12px;grid-template-columns:repeat(2,minmax(0,1fr))}.ci-studio-preview{display:flex;align-items:center;gap:12px;padding:14px;border:1px solid var(--line);border-radius:var(--r-card);background:var(--bg);color:var(--ink)}.ci-studio-preview img{width:64px;height:64px;object-fit:contain;flex:none}.ci-studio-preview strong{display:block;font-size:1.1rem}.ci-studio-preview p{margin:2px 0;font-size:.81rem;color:var(--muted-strong)}.ci-studio-preview span{display:inline-block;margin-top:5px;padding:3px 10px;border-radius:999px;background:var(--peach);color:var(--accent-ink);font-weight:700}.ci-color-label{display:flex;align-items:center;gap:8px;font-weight:600;min-width:0}.ci-color-label input{width:48px;height:38px;border:1px solid var(--line);padding:3px;border-radius:10px;background:var(--card)}.ci-studio-note{font-size:.78rem;color:var(--muted-strong);margin:0}.ci-studio-actions{display:flex;gap:6px;flex-wrap:wrap}.ci-palette-choice i{background:var(--swatch)!important;width:16px;height:16px;border:1px solid var(--line)}.ci-appearance-panel{max-height:min(74dvh,780px);overflow:auto;overscroll-behavior:contain}.ci-studio label{min-width:0}.ci-appearance>summary:focus-visible{outline-offset:3px}@media(max-width:639px){.ci-studio{grid-template-columns:1fr}.ci-workshop{padding:0}.ci-appearance-panel{max-height:70dvh}.ci-studio-preview img{width:50px;height:50px}}
`
export default function ThemeControls(){
 const pathname=usePathname()
 const [holidayEnabled,setHolidayEnabled]=useState(true)
 useEffect(()=>{try{setHolidayEnabled(localStorage.getItem(HOLIDAY_PREF)!=="off")}catch{}},[])
 function toggleHoliday(){const next=!holidayEnabled;setHolidayEnabled(next);try{localStorage.setItem(HOLIDAY_PREF,next?"on":"off")}catch{}}
 const [night,setNight]=useState(false),[automatic,setAutomatic]=useState(false),[admin,setAdmin]=useState(false),[ready,setReady]=useState(false),[motionOff,setMotionOff]=useState(false),[sound,setSound]=useState(false),[settings,setSettings]=useState<Studio>(DEFAULT),[message,setMessage]=useState("")
 useEffect(()=>{
  const management=pathname.startsWith("/admin")||(pathname==="/media"&&new URLSearchParams(location.search).get("manage")==="1");setAdmin(management)
  let stored="light",off=false,p=DEFAULT
  try{stored=localStorage.getItem(KEY)||"light";off=localStorage.getItem(MOTION_KEY)==="off";p=validate({...JSON.parse(localStorage.getItem(STUDIO)||"{}"),palette:localStorage.getItem(PALETTE_KEY)||"classic",format:localStorage.getItem(FORMAT_KEY)||"classic",invite:localStorage.getItem(GUIDE)||"normal"});setSound(localStorage.getItem(SOUND)==="on")}catch{}
  const auto=stored==="auto",value=auto?evening():stored==="night";setAutomatic(auto);setNight(value);setMotionOff(off);setSettings(p)
  const d=document.documentElement.dataset;d.motion=off?"off":"on";d.ciTheme=!management&&value?"night":"light";setReady(true)
 },[pathname])
 useEffect(()=>{if(ready)applyStudio(settings,!admin&&night,admin)},[settings,night,admin,ready])
 useEffect(()=>{function sync(){try{const invite=localStorage.getItem(GUIDE);if(invite==="off"||invite==="normal"||invite==="often")setSettings(old=>old.invite===invite?old:{...old,invite})}catch{}}addEventListener("ci-guide-invites",sync);return()=>removeEventListener("ci-guide-invites",sync)},[])
 useEffect(()=>{if(!ready||admin||!automatic)return;const t=setInterval(()=>{const n=evening();setNight(n);document.documentElement.dataset.ciTheme=n?"night":"light"},60_000);return()=>clearInterval(t)},[ready,admin,automatic])
 function commit(p:Studio){const next=validate(p);setSettings(next);try{localStorage.setItem(STUDIO,JSON.stringify(next));localStorage.setItem(PALETTE_KEY,next.palette);localStorage.setItem(FORMAT_KEY,next.format);localStorage.setItem(GUIDE,next.invite);setMessage("Настройки сохранены на этом устройстве.")}catch{setMessage("Настройки действуют сейчас, но не удалось сохранить их в браузере.")}window.dispatchEvent(new Event("ci-guide-invites"))}
 useEffect(()=>{
  if(!ready||admin)return
  function openStudio(){const el=document.querySelector<HTMLDetailsElement>(".ci-appearance");if(el){el.open=true;el.scrollIntoView({block:"start"});el.querySelector("summary")?.focus({preventScroll:true})}}
  function applyShared(e:Event){const safe=cleanStyle((e as CustomEvent).detail);if(safe)commit(validate({...settings,...safe}))}
  addEventListener("ci-studio-open",openStudio);addEventListener("ci-studio-apply-style",applyShared)
  return()=>{removeEventListener("ci-studio-open",openStudio);removeEventListener("ci-studio-apply-style",applyShared)}
 },[ready,admin,settings])
 function toggle(){const next=!night;setNight(next);setAutomatic(false);document.documentElement.dataset.ciTheme=next?"night":"light";try{localStorage.setItem(KEY,next?"night":"light")}catch{}}
 function toggleAutomatic(){const next=!automatic;setAutomatic(next);if(next){const n=evening();setNight(n);document.documentElement.dataset.ciTheme=n?"night":"light"}try{localStorage.setItem(KEY,next?"auto":night?"night":"light")}catch{}}
 function toggleMotion(){const off=!motionOff;setMotionOff(off);document.documentElement.dataset.motion=off?"off":"on";try{localStorage.setItem(MOTION_KEY,off?"off":"on")}catch{}}
 function syncSound(){try{setSound(localStorage.getItem(SOUND)==="on")}catch{}}
 function toggleSound(){window.dispatchEvent(new Event("ci-dock-sound"));syncSound()}
 function shuffle(){const item=palettes[Math.floor(Math.random()*palettes.length)];const accent=palettes[Math.floor(Math.random()*palettes.length)][2];commit({...settings,palette:item[0],accent,pattern:patterns[Math.floor(Math.random()*patterns.length)][0]})}
 function savePreset(){try{localStorage.setItem(STUDIO+"-favorite",JSON.stringify(settings));setMessage("Твоя комбинация сохранена. Её можно вернуть в любой момент.")}catch{setMessage("Не удалось сохранить комбинацию.")}}
 function restorePreset(){try{const raw=localStorage.getItem(STUDIO+"-favorite");if(raw)commit(validate(JSON.parse(raw)));else setMessage("Сначала сохрани любимую комбинацию.")}catch{setMessage("Не удалось прочитать сохранённую комбинацию.")}}
 const field=(label:string,items:readonly (readonly [string,string])[],key:"font"|"shape"|"pattern"|"invite"|"format")=><fieldset><legend>{label}</legend><div className="ci-appearance-options">{items.map(([id,name])=><button type="button" className="ci-theme-toggle" aria-pressed={settings[key]===id} key={id} onClick={()=>commit({...settings,[key]:id})}>{name}</button>)}</div></fieldset>
 return <><style>{rules+studioRules}</style>{ready&&!admin&&<div className="ci-theme-bar ci-appearance-bar"><details className="ci-appearance" onToggle={syncSound}><summary><span aria-hidden="true" className="ci-appearance-dots"><i/><i/><i/></span> Студия оформления <span aria-hidden="true">⌄</span></summary><div className="ci-appearance-panel"><div className="ci-workshop">
 <div className="ci-studio-preview"><img src="/img/daniil-white-1.webp" width="64" height="64" alt=""/><div><strong>Создай свой стиль!</strong><p>Даниил: выбирай фон и акцент, а я помогу сделать сайт уютным. Это только твоё оформление.</p><span>Предпросмотр цветов</span></div></div>
 <fieldset><legend>Палитра · {palettes.length} вариантов</legend><div className="ci-appearance-options">{palettes.map(([id,name,color])=><button key={id} style={{"--swatch":color} as React.CSSProperties} type="button" className="ci-theme-toggle ci-palette-choice" aria-pressed={settings.palette===id} onClick={()=>commit({...settings,palette:id})}><i aria-hidden="true"/>{name}</button>)}</div></fieldset>
 <div className="ci-studio"><fieldset><legend>Собственный акцент</legend><label className="ci-color-label"><input aria-label="Цвет акцента" type="color" value={settings.accent||palettes.find(p=>p[0]===settings.palette)![2]} onChange={e=>commit({...settings,accent:e.target.value})}/> Выбрать любой цвет</label><button type="button" className="ci-theme-toggle" onClick={()=>commit({...settings,accent:""})}>Акцент палитры</button></fieldset><fieldset><legend>Свет и эффекты</legend><div className="ci-appearance-options"><button type="button" className="ci-theme-toggle" aria-pressed={night&&!automatic} onClick={toggle}>{night?"☀ Светлый режим":"☾ Ночной режим"}</button><button type="button" className="ci-theme-toggle" aria-pressed={automatic} onClick={toggleAutomatic}>◐ По времени</button><button type="button" className="ci-theme-toggle" aria-pressed={!motionOff} onClick={toggleMotion}>{motionOff?"Анимация выключена":"Анимация включена"}</button><button type="button" className="ci-theme-toggle" aria-pressed={sound} onClick={toggleSound}>{sound?"Звуки включены":"Звуки выключены"}</button><button type="button" className="ci-theme-toggle" aria-pressed={settings.decoration} onClick={()=>commit({...settings,decoration:!settings.decoration})}>Узоры и украшения</button><button type="button" className="ci-theme-toggle" aria-pressed={holidayEnabled} onClick={toggleHoliday}>Праздничное оформление</button></div></fieldset>
 {field("Формат",formats,"format")}{field("Размер текста",fonts,"font")}{field("Формы карточек",shapes,"shape")}{field("Фактура фона",patterns,"pattern")}{field("Приглашения Даниила",inviteOptions,"invite")}</div>
 <div className="ci-studio-actions"><button type="button" className="ci-theme-toggle" onClick={shuffle}>✧ Удиви меня</button><button type="button" className="ci-theme-toggle" onClick={savePreset}>♡ Сохранить стиль</button><button type="button" className="ci-theme-toggle" onClick={restorePreset}>Вернуть мой стиль</button><button type="button" className="ci-theme-toggle" onClick={()=>commit(DEFAULT)}>Стандартный стиль</button></div><p className="ci-studio-note" role="status">{message||"Твой выбор не влияет на других посетителей, админку и содержимое сайта."} Акцент текста автоматически корректируется для читаемости.</p>
 </div></div></details></div>}{ready&&<SeasonalCelebration enabled={holidayEnabled} management={admin} home={pathname==="/"}/>}</>
}
