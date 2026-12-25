"use client"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import Link from "next/link"
import { navigateWithTransition, navigationCommitted } from "@/lib/view-navigation"
import QuickSearch from "./QuickSearch"
import { useEffect, useRef, useState } from "react"
import { appendVisit, localSiteUrl, parseVisits, visitOnPop, type Visit } from "@/lib/site-navigation"
import s from "./SiteDock.module.css"

const TRAIL="christinyou-navigation-trail-v1", POS="christinyou-navigation-positions-v1", SOUND="christinyou-interface-sound-v1"
const tabs=[
  {href:"/",label:"Главная",icon:"M3 10.5 12 3l9 7.5V21h-6v-7H9v7H3z"},
  {href:"/#nav-materials",label:"Материалы",icon:"M12 6c-3-2-6-2-9-1v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1Zm0 0v14"},
  {href:"/#nav-community",label:"Общение",icon:"M4 5h16v12H9l-5 4zm4 5h8m-8 3h5"},
]

function current(){return location.pathname+location.search+location.hash}
function readTrail():Visit[]{try{return parseVisits(JSON.parse(sessionStorage.getItem(TRAIL)||"[]"))}catch{return []}}
function putTrail(trail:Visit[]){try{sessionStorage.setItem(TRAIL,JSON.stringify(trail))}catch{}}
function positions():Record<string,number>{
  try{const x=JSON.parse(sessionStorage.getItem(POS)||"{}");return Object.fromEntries(Object.entries(x).filter(([k,v])=>localSiteUrl(k)&&typeof v==="number"&&Number.isFinite(v)&&v>=0)) as Record<string,number>}catch{return {}}
}
function saveY(url:string,y:number){
  if(!localSiteUrl(url))return
  try{const p=positions();delete p[url];p[url]=Math.max(0,y);sessionStorage.setItem(POS,JSON.stringify(Object.fromEntries(Object.entries(p).slice(-80))))}catch{}
}
function Icon({path}:{path:string}){return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={path}/></svg>}

export default function SiteDock() {
  const pathname=usePathname(),router=useRouter(),search=useSearchParams().toString()
  const url=useRef(""), pending=useRef<{url:string;y:number}|null>(null), pop=useRef(false), restoring=useRef(false)
  const [canBack,setCanBack]=useState(false),[sound,setSound]=useState(false)
  const soundRef=useRef(false),audio=useRef<AudioContext|null>(null)
  const admin=pathname.startsWith("/admin")||pathname.startsWith("/api")||(pathname==="/media"&&search.split("&").includes("manage=1"))
  function tone(navigate=false) {
    if(!soundRef.current)return
    if(Array.from(document.querySelectorAll<HTMLMediaElement>("audio,video")).some(m=>!m.paused&&!m.ended))return
    try {
      const ctx=audio.current??new AudioContext();audio.current=ctx
      if(ctx.state==="suspended")void ctx.resume().catch(()=>{})
      const now=ctx.currentTime
      const notes=navigate?[523.25,659.25]:[587.33]
      notes.forEach((f,i)=>{
        const osc=ctx.createOscillator(),gain=ctx.createGain(),start=now+i*.045
        osc.type="sine";osc.frequency.value=f;gain.gain.setValueAtTime(.0001,start)
        gain.gain.exponentialRampToValueAtTime(.035,start+.012);gain.gain.exponentialRampToValueAtTime(.0001,start+.095)
        osc.connect(gain);gain.connect(ctx.destination);osc.start(start);osc.stop(start+.1)
        osc.onended=()=>{osc.disconnect();gain.disconnect()}
      })
    }catch{}
  }
  function save(){if(url.current&&!restoring.current)saveY(url.current,window.scrollY)}
  function restore(target:string,y:number){
    restoring.current=true
    const apply=()=>window.scrollTo({top:y,behavior:"instant"})
    requestAnimationFrame(()=>requestAnimationFrame(apply))
    window.setTimeout(()=>{apply();restoring.current=false},120)
  }
  function observeRoute(){
    const next=current()
    if(url.current===next)return
    const trail=readTrail()
    const wasPop=pop.current
    const updated=wasPop?visitOnPop(trail,next):appendVisit(trail,next)
    putTrail(updated);setCanBack(updated.length>1)
    url.current=next;pop.current=false
    const requested=pending.current
    if(requested?.url===next){pending.current=null;restore(next,requested.y)}
    else if(wasPop){restore(next,positions()[next]??0)}
  }
  useEffect(()=>{
    try{soundRef.current=localStorage.getItem(SOUND)==="on";setSound(soundRef.current)}catch{}
    const next=current(),trail=readTrail()
    const nav=performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming|undefined
    const back=nav?.type==="back_forward"
    const internalReferrer=!!document.referrer&&new URL(document.referrer).origin===location.origin
    const base=nav?.type==="navigate"&&!internalReferrer&&trail.at(-1)?.url!==next?[]:trail
    const updated=back?visitOnPop(base,next):appendVisit(base,next)
    putTrail(updated);setCanBack(updated.length>1);url.current=next
    const old=history.scrollRestoration;history.scrollRestoration="manual"
    if(back&&positions()[next]!==undefined)restore(next,positions()[next])
    let timer:ReturnType<typeof setTimeout>|undefined
    const scroll=()=>{if(!timer)timer=setTimeout(()=>{timer=undefined;save()},250)}
    const onPop=()=>{pop.current=true;window.setTimeout(()=>observeRoute(),0)}
    const hash=()=>observeRoute()
    const click=(e:MouseEvent)=>{
      if(location.pathname.startsWith("/admin")||new URLSearchParams(location.search).get("manage")==="1")return
      const el=(e.target as Element|null)?.closest("a,button")
      if(!el||el.closest("[data-no-sound],dialog[open] [data-no-sound]")||el.hasAttribute("disabled"))return
      if(el instanceof HTMLAnchorElement){
        if(e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||el.target||el.hasAttribute("download"))return
        const u=new URL(el.href,location.href)
        if(u.origin===location.origin){save();tone(true)}
      }else tone(false)
    }
    const navigate=(e:MouseEvent)=>{
      if(location.pathname.startsWith("/admin")||new URLSearchParams(location.search).get("manage")==="1")return
      if(e.defaultPrevented||e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return
      const a=(e.target as Element|null)?.closest("a")
      if(!(a instanceof HTMLAnchorElement)||a.target||a.hasAttribute("download"))return
      const u=new URL(a.href,location.href)
      if(u.origin!==location.origin||(u.pathname===location.pathname&&(!u.search||u.search===location.search))||/^\/(api|admin)(\/|$)/.test(u.pathname)||/\.[a-z0-9]+$/i.test(u.pathname))return
      // These explicit actions initialize page-level experiences on load.
      // Let the browser navigate normally when they were not handled in place.
      if(u.pathname==="/"&&(u.searchParams.get("tour")==="1"||u.searchParams.has("quiz")||u.searchParams.get("verse")==="1"))return
      if(u.pathname==="/media"&&u.searchParams.get("manage")==="1")return
      e.preventDefault();save();navigateWithTransition(router,u.pathname+u.search+u.hash)
    }
    const hide=()=>save()
    const show=(e:PageTransitionEvent)=>{if(e.persisted){const y=positions()[current()];if(y!==undefined)restore(current(),y)}}
    addEventListener("pageshow",show)
    addEventListener("scroll",scroll,{passive:true});addEventListener("popstate",onPop)
    addEventListener("hashchange",hash);addEventListener("pagehide",hide);document.addEventListener("click",click,true);window.addEventListener("click",navigate)
    return ()=>{if(timer)clearTimeout(timer);removeEventListener("scroll",scroll);removeEventListener("popstate",onPop);removeEventListener("hashchange",hash);removeEventListener("pagehide",hide);removeEventListener("pageshow",show);document.removeEventListener("click",click,true);window.removeEventListener("click",navigate);history.scrollRestoration=old}
  // Event handlers use refs for the current route and sound preference.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  },[])
  useEffect(()=>{
    navigationCommitted()
    const next=current()
    if(next!==url.current)observeRoute()
    const w=window as Window & {initChristSite?:()=>void}
    w.initChristSite?.()
  // eslint-disable-next-line react-hooks/exhaustive-deps
  },[pathname,search])
  function tab(href:string){
    save()
    const next=href
    if(current()===next){restore(next,0);return}
    pending.current={url:next,y:positions()[next]??0}
    navigateWithTransition(router,next,{scroll:false})
  }
  function back(){
    tone(true);save()
    if(readTrail().length>1&&history.length>1){history.back();return}
    pending.current={url:"/",y:0}
    if(current()==="/")restore("/",0)
    else router.replace("/",{scroll:false})
  }
  function toggleSound(){
    const next=!soundRef.current;soundRef.current=next;setSound(next)
    try{localStorage.setItem(SOUND,next?"on":"off")}catch{}
    if(next)tone(false)
  }
  useEffect(()=>{
    const goBack=()=>back(),changeSound=()=>toggleSound()
    addEventListener("ci-dock-back",goBack);addEventListener("ci-dock-sound",changeSound)
    return()=>{removeEventListener("ci-dock-back",goBack);removeEventListener("ci-dock-sound",changeSound)}
  },[pathname,search])
  if(admin||pathname==="/academy")return null
  return <nav className={s.dock+" ci-site-dock"} aria-label="Быстрая навигация">
    <button type="button" className={s.action+" ci-dock-utility"} onClick={back} data-no-sound aria-label={canBack?"Назад к предыдущему месту":"На главную"}><Icon path="M19 12H5m7-7-7 7 7 7"/><span>Назад</span></button>
    {tabs.map(t=><Link className="ci-dock-destination" key={t.href} href={t.href} aria-current={t.href==="/"?pathname==="/"? "page":undefined:t.label==="Материалы"&&/^\/(blog|books|topics|sermons|saved|b|archive|word|bible-)/.test(pathname)?"page":t.label==="Общение"&&/^\/(questions|community-testimonies|journal)/.test(pathname)?"page":undefined} onClick={e=>{if(t.href!=="/"||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;e.preventDefault();tab(t.href)}}><Icon path={t.icon}/><span>{t.label}</span></Link>)}
    <QuickSearch navigate={href=>{save();navigateWithTransition(router,href)}}/>
    <button type="button" className={s.action+" ci-dock-menu"} aria-label="Все разделы" aria-controls="burger-panel" onClick={()=>{if(document.getElementById("burger-panel"))dispatchEvent(new Event("ci-open-menu"));else router.push("/#site-navigation")}}><Icon path="M4 6h16M4 12h16M4 18h16"/><span>Меню</span></button>
    <button type="button" className={s.action+" ci-dock-utility"} onClick={toggleSound} data-no-sound aria-pressed={sound} aria-label={sound?"Выключить звуки интерфейса":"Включить звуки интерфейса"}>
      <Icon path={sound?"M3 9h4l5-4v14l-5-4H3zM16 8q5 4 0 8m2-11q8 7 0 14":"M3 9h4l5-4v14l-5-4H3zM16 9l5 6m0-6-5 6"}/><span>Звук</span>
    </button>
  </nav>
}
