"use client";
import { useEffect, useState } from "react";
import type { CSSProperties } from "react";
type InstallEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: "accepted" | "dismissed" }> };
const panel: CSSProperties = { background: "#fffdf9", border: "1px solid #e8dfd3", borderRadius: 22, padding: "clamp(16px,4vw,30px)", marginBottom: 16 };
export default function InstallPage() {
  const [event,setEvent] = useState<InstallEvent|null>(null);
  const [installed,setInstalled] = useState(false);
  const [status,setStatus] = useState("");
  useEffect(()=>{
    const standalone = window.matchMedia("(display-mode: standalone)");
    const update=()=>setInstalled(standalone.matches || Boolean((navigator as Navigator & {standalone?: boolean}).standalone));
    const onPrompt=(e: Event)=>{e.preventDefault();setEvent(e as InstallEvent);};
    const onInstall=()=>{setInstalled(true);setEvent(null);setStatus("Приложение установлено.");};
    update();standalone.addEventListener("change",update);window.addEventListener("beforeinstallprompt",onPrompt);window.addEventListener("appinstalled",onInstall);
    return ()=>{standalone.removeEventListener("change",update);window.removeEventListener("beforeinstallprompt",onPrompt);window.removeEventListener("appinstalled",onInstall);};
  },[]);
  async function prompt(){if(!event)return;try{await event.prompt();const result=await event.userChoice;setStatus(result.outcome==="accepted"?"Запрос на установку принят.":"Можно установить позже через меню браузера.");}catch{setStatus("Воспользуйся инструкцией ниже.");}finally{setEvent(null);}}
  return <main style={{maxWidth:820,margin:"0 auto",padding:"clamp(16px,4vw,44px)",color:"#332b27",lineHeight:1.55}}>
    <a href="/" style={{color:"#855139"}}>← На главную</a>
    <header style={{...panel,background:"#f9e7d8",marginTop:20}}><img src="/icon.png" width={76} height={76} alt="" style={{borderRadius:18,marginBottom:15}}/><h1 style={{fontSize:"clamp(28px,5vw,46px)"}}>Христос в тебе — на твоём устройстве</h1><p>Добавь сайт на главный экран, чтобы открывать Библию, избранное и духовные материалы одним нажатием.</p>{installed?<p><strong>Сайт уже открыт как приложение.</strong></p>:event&&<button type="button" onClick={prompt} style={{padding:"12px 20px",border:0,borderRadius:14,background:"#855139",color:"white"}}>Установить приложение</button>}<p role="status">{status}</p></header>
    <article style={panel}><h2>iPhone и iPad</h2><ol><li>Открой сайт в Safari.</li><li>Нажми «Поделиться».</li><li>Выбери «На экран Домой» и подтверди добавление. Если доступен пункт «Открыть как веб-приложение», включи его.</li></ol></article>
    <article style={panel}><h2>Android</h2><ol><li>Открой сайт в Chrome.</li><li>В меню браузера выбери «Установить приложение» или «Добавить на главный экран».</li><li>Подтверди установку.</li></ol></article>
    <article style={panel}><h2>Компьютер</h2><p>В Chrome или Edge найди значок установки возле адресной строки либо пункт установки в меню браузера. На macOS Safari можно выбрать «Файл» → «Добавить в Dock».</p></article>
    <article style={panel}><h2>Что важно знать</h2><p>Это веб-приложение, а не отдельная программа из App Store. Для загрузки страниц нужен интернет. Push-уведомления и полноценный офлайн-режим пока не предусмотрены. Локальные записи и прогресс могут не переноситься между браузерами и установленным приложением.</p></article>
    <a href="/" style={{color:"#855139"}}>Вернуться к сайту →</a>
  </main>;
}
