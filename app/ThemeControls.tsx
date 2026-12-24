"use client";
import {useEffect,useState} from "react";
import {usePathname} from "next/navigation";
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
const PALETTE_KEY="christinyou-palette-v1", FORMAT_KEY="christinyou-format-v1"
const palettes=[["classic","Персиковая"],["ocean","Морская"],["forest","Шалфей"],["lilac","Лаванда"]] as const
const formats=[["classic","Обычный"],["compact","Компактный"],["reading","Для чтения"]] as const
type Palette=typeof palettes[number][0]
type Format=typeof formats[number][0]
const evening=()=>{const hour=new Date().getHours();return hour>=19||hour<7}
export default function ThemeControls(){
 const pathname=usePathname()
 const [night,setNight]=useState(false),[automatic,setAutomatic]=useState(false),[admin,setAdmin]=useState(false),[ready,setReady]=useState(false),[motionOff,setMotionOff]=useState(false)
 const [palette,setPalette]=useState<Palette>("classic"),[format,setFormat]=useState<Format>("classic")
 useEffect(()=>{
  const management=pathname.startsWith("/admin")||(pathname==="/media"&&new URLSearchParams(location.search).get("manage")==="1")
  setAdmin(management)
  let stored="light",off=false,p:Palette="classic",f:Format="classic"
  try{
   stored=localStorage.getItem(KEY)||"light";off=localStorage.getItem(MOTION_KEY)==="off"
   p=palettes.find(([key])=>key===localStorage.getItem(PALETTE_KEY))?.[0]??"classic"
   f=formats.find(([key])=>key===localStorage.getItem(FORMAT_KEY))?.[0]??"classic"
  }catch{}
  const auto=stored==="auto",value=auto?evening():stored==="night"
  setAutomatic(auto);setNight(value);setMotionOff(off);setPalette(p);setFormat(f)
  const d=document.documentElement.dataset
  d.motion=off?"off":"on";d.ciTheme=!management&&value?"night":"light"
  d.ciPalette=management?"classic":p;d.ciFormat=management?"classic":f;setReady(true)
 },[pathname])
 useEffect(()=>{
  if(!ready||admin||!automatic)return
  const timer=setInterval(()=>{const current=evening();setNight(current);document.documentElement.dataset.ciTheme=current?"night":"light"},60_000)
  return()=>clearInterval(timer)
 },[ready,admin,automatic])
 function toggle(){const next=!night;setNight(next);setAutomatic(false);document.documentElement.dataset.ciTheme=next?"night":"light";try{localStorage.setItem(KEY,next?"night":"light")}catch{}}
 function toggleAutomatic(){const next=!automatic;setAutomatic(next);if(next){const current=evening();setNight(current);document.documentElement.dataset.ciTheme=current?"night":"light"}try{localStorage.setItem(KEY,next?"auto":night?"night":"light")}catch{}}
 function toggleMotion(){const off=!motionOff;setMotionOff(off);document.documentElement.dataset.motion=off?"off":"on";try{localStorage.setItem(MOTION_KEY,off?"off":"on")}catch{}}
 function choosePalette(p:Palette){setPalette(p);document.documentElement.dataset.ciPalette=p;try{localStorage.setItem(PALETTE_KEY,p)}catch{}}
 function chooseFormat(f:Format){setFormat(f);document.documentElement.dataset.ciFormat=f;try{localStorage.setItem(FORMAT_KEY,f)}catch{}}
 return <><style>{rules}</style>{ready&&!admin&&<div className="ci-theme-bar ci-appearance-bar">
  <details className="ci-appearance"><summary><span aria-hidden="true" className="ci-appearance-dots"><i/><i/><i/></span> Оформление сайта <span aria-hidden="true">⌄</span></summary>
   <div className="ci-appearance-panel">
    <fieldset><legend>Тема</legend><div className="ci-appearance-options"><button type="button" className="ci-theme-toggle" aria-pressed={night&&!automatic} onClick={toggle}>{night?"☀ Светлый режим":"☾ Ночной режим"}</button><button type="button" className="ci-theme-toggle" aria-pressed={automatic} onClick={toggleAutomatic} title="Тёмная тема с 19:00 до 07:00 по местному времени">◐ По времени</button><button type="button" className="ci-theme-toggle" aria-pressed={motionOff} onClick={toggleMotion}>{motionOff?"Включить эффекты":"Без анимации"}</button></div></fieldset>
    <fieldset><legend>Цветовая палитра</legend><div className="ci-appearance-options">{palettes.map(([key,label])=><button type="button" className="ci-theme-toggle ci-palette-choice" data-palette={key} aria-pressed={palette===key} key={key} onClick={()=>choosePalette(key)}><i aria-hidden="true"/>{label}</button>)}</div></fieldset>
    <fieldset><legend>Формат страницы</legend><div className="ci-appearance-options">{formats.map(([key,label])=><button type="button" className="ci-theme-toggle" aria-pressed={format===key} key={key} onClick={()=>chooseFormat(key)}>{label}</button>)}</div></fieldset>
   </div>
  </details>
 </div>}</>;
}
