"use client"

import {useEffect,useRef,useState} from "react"
import styles from "./TikTokFeed.module.css"
const PROFILE = "https://www.tiktok.com/@godsgracewithme"
type Video={id:string;title:string;created:string;url:string}

export default function TikTokFeed({videos=[]}:{videos?:Video[]}) {
  const [loaded,setLoaded]=useState(false),[height,setHeight]=useState(0),[failed,setFailed]=useState(false)
  const frame=useRef<HTMLIFrameElement>(null)
  useEffect(()=>{
    if(!loaded)return
    function receive(e:MessageEvent){
      if(e.source!==frame.current?.contentWindow||e.origin!=="null"||e.data?.type!=="ci-tiktok-frame")return
      if(e.data.status==="error"){setFailed(true);setHeight(0)}
      else if(e.data.status==="ready"&&typeof e.data.height==="number"&&Number.isFinite(e.data.height)){
        setHeight(Math.min(900,Math.max(180,Math.ceil(e.data.height))));setFailed(false)
      }
    }
    const timer=setTimeout(()=>{if(!frame.current?.dataset.ready){setFailed(true);setHeight(0)}},18000)
    addEventListener("message",receive)
    return()=>{clearTimeout(timer);removeEventListener("message",receive)}
  },[loaded])
  useEffect(()=>{if(frame.current)frame.current.dataset.ready=height>0?"yes":""},[height])
  function toggle(){setLoaded(!loaded);setHeight(0);setFailed(false)}
  return <section className="blog" id="tiktok" aria-labelledby="tiktok-title"><div className="container">
    <div className="sec-head"><div><h2 id="tiktok-title">Видео TikTok<span className="dot">.</span></h2><p>Короткие проповеди, библейские размышления и видео о жизни со Христом.</p></div><a className="textlink" href={PROFILE} target="_blank" rel="noopener noreferrer">Все видео в TikTok →</a></div>
    <div className={styles.profile}>
      <div className={styles.identity}><img src="/img/daniil-white-2.webp" alt="" width="90" height="90"/><div><strong>@godsgracewithme</strong><p>Последние публичные видео из профиля</p></div><button className="btn btn--accent" type="button" onClick={toggle} aria-expanded={loaded}>{loaded?"Скрыть ленту":"Показать видео"}</button></div>
      {!loaded&&<small>По нажатию загружается официальный виджет TikTok; сервис может получать данные об устройстве.</small>}
      {loaded&&<div className={styles.embed}>
        {!height&&!failed&&<p role="status">Загружаем видеоленту…</p>}
        {failed&&<p role="status">Встроенная лента TikTok сейчас недоступна в этом браузере. <a className="textlink" href={PROFILE} target="_blank" rel="noopener noreferrer">Посмотреть профиль</a>.</p>}
        <iframe ref={frame} title="Последние видео TikTok @godsgracewithme" src="/tiktok-feed.html" sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox" allow="autoplay; fullscreen" referrerPolicy="no-referrer" style={{width:"100%",height,visibility:height?"visible":"hidden",border:0,display:"block",background:"transparent"}}/>
      </div>}
    </div>
    {videos.length>0&&<div className={styles.library}><h3>Видео из медиатеки</h3><div className={styles.cards}>{videos.map(v=><a key={v.id} className={styles.card} href={v.url} target="_blank" rel="noopener noreferrer" data-cursor="play"><span className={styles.art} aria-hidden="true">▶</span><strong>{v.title}</strong><small>{Number.isFinite(Date.parse(v.created))?new Date(v.created).toLocaleDateString("ru-RU",{timeZone:"Europe/Rome"})+" · ":""}Смотреть в TikTok ↗</small></a>)}</div></div>}
    <p className="ci-tiktok-library-link"><a className="textlink" href="/media?type=video">Все доступные видео в медиатеке →</a></p>
  </div></section>
}
