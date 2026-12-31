"use client"
import {useEffect,useState} from "react"
import {usePathname} from "next/navigation"
import {isPublicHref} from "@/lib/public-scope.mjs"
export default function PersonalGuide(){
 const pathname=usePathname()||"/"
 const [open,setOpen]=useState(false)
 useEffect(()=>{const handler=()=>setOpen(true);window.addEventListener("ci-daniil-open",handler);return()=>window.removeEventListener("ci-daniil-open",handler)},[])
 if(pathname.startsWith("/admin")||!isPublicHref(pathname))return null
 const pose=pathname.startsWith("/blog")||pathname.startsWith("/books")?"read":pathname.startsWith("/my-testimonies")?"quiet":pathname.startsWith("/about")?"think":pathname.startsWith("/ministry")?"guide":"hello"
 return <div className="personal-guide">
  {open&&<div className="personal-guide-panel" role="region" aria-label="Даниил — проводник"><strong>Куда хочешь перейти?</strong><a href="/about" onClick={()=>setOpen(false)}>Мой путь с Богом →</a><a href="/my-testimonies" onClick={()=>setOpen(false)}>Мои свидетельства →</a><a href="/blog" onClick={()=>setOpen(false)}>Блог →</a><a href="/contact" onClick={()=>setOpen(false)}>Связаться →</a></div>}
  <button type="button" aria-label={open?"Закрыть проводника":"Открыть проводника по сайту"} aria-expanded={open} onClick={()=>setOpen(v=>!v)}><img className="personal-pose" key={pose} src={"/img/daniil-original-"+pose+".webp"} alt="" width={60} height={60} decoding="async" loading="lazy"/></button>
 </div>
}
