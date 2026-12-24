"use client"

import { useEffect, useState } from "react"
import { navigationGroups } from "@/lib/site-navigation"
import SectionIcon from "./SectionIcon"

const normalize=(s:string)=>s.toLocaleLowerCase("ru").replace(/ё/g,"е").trim()
const catalogue=navigationGroups.flatMap(g=>g.links.map(l=>({...l,group:g.title,description:g.description})))
export default function HomeNavigation() {
  const [query,setQuery]=useState("")
  const [active,setActive]=useState("")
  useEffect(()=>{
    const select=()=>{
      const hash=location.hash.slice(1)
      if(navigationGroups.some(g=>"nav-"+g.id===hash))setActive(hash.slice(4))
    }
    select();addEventListener("hashchange",select)
    const onPop=()=>select();addEventListener("popstate",onPop)
    return()=>{removeEventListener("hashchange",select);removeEventListener("popstate",onPop)}
  },[])
  const words=normalize(query).split(/\s+/).filter(Boolean)
  const matches=words.length?catalogue.filter(l=>words.every(w=>normalize(l.title+" "+l.group+" "+l.description).includes(w))).slice(0,6):[]
  return <section className="about ci-home-navigation" id="site-navigation" aria-labelledby="home-navigation-title">
    <div className="container">
      <header className="ci-navigation-heading"><h2 id="home-navigation-title">Что ты ищешь сегодня<span className="dot">?</span></h2>
      <form action="/search" method="get" role="search" className="ci-navigation-search">
        <label htmlFor="home-search" className="sr-only">Что вы ищете?</label>
        <input id="home-search" type="search" name="q" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Найти статью, книгу или тему" maxLength={100} minLength={2} required/>
        <button className="btn btn--dark" type="submit">Найти →</button>
      </form>
      {query.trim().length>=2&&<div aria-live="polite" className="ci-nav-matches">{matches.length?matches.map((l,i)=><a key={l.href+i} href={l.href}>{l.title} →</a>):<p>Нажмите «Найти», чтобы выполнить поиск по материалам.</p>}</div>}
      </header>
      <div className="ci-navigation-start"><a className="chip chip--sage" href="/?tour=1#site-tour">С чего начать?</a><a className="chip" href="/?verse=1">Стих и молитва дня</a></div>
      <nav className="ci-navigation-groups" aria-label="Каталог разделов">
      {navigationGroups.map(g=><details key={g.id} id={"nav-"+g.id} className="ci-nav-card" data-tone={g.tone} open={active===g.id} onToggle={e=>{if(e.currentTarget.open)setActive(g.id);else setActive(v=>v===g.id?"":v)}}>
        <summary><span className="ci-nav-icon"><SectionIcon kind={g.icon}/></span><span><strong>{g.title}</strong><small>{g.description}</small></span><span aria-hidden="true" className="ci-menu-chevron">⌄</span></summary>
        <div className="ci-menu-links">{g.links.map(l=><a key={l.href} href={l.href}>{l.title}<span aria-hidden="true">→</span></a>)}</div>
      </details>)}
      </nav>
    </div>
  </section>
}
