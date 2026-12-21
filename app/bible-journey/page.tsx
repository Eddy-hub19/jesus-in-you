"use client";
import {useEffect,useState} from "react";
import type {CSSProperties} from "react";
const events=[
 {name:"Сотворение мира",ref:"Бытие 1–2",era:"Ветхий Завет",detail:"Бог творит мир и человека по Своему образу."},
 {name:"Грехопадение",ref:"Бытие 3",era:"Ветхий Завет",detail:"Человек нарушает Божью заповедь; Бог обещает победу над змеем."},
 {name:"Потоп и завет с Ноем",ref:"Бытие 6–9",era:"Ветхий Завет",detail:"Бог сохраняет семью Ноя и устанавливает завет."},
 {name:"Призвание Авраама",ref:"Бытие 12:1–9",era:"Ветхий Завет",detail:"Авраам выходит по вере; Бог обещает благословение народам."},
 {name:"Иосиф в Египте",ref:"Бытие 37–50",era:"Ветхий Завет",detail:"Бог обращает зло во благо, сохраняя семью Иакова."},
 {name:"Исход из Египта",ref:"Исход 12–14",era:"Ветхий Завет",detail:"Бог освобождает Израиль из рабства."},
 {name:"Закон на Синае",ref:"Исход 19–20",era:"Ветхий Завет",detail:"Господь заключает завет с Израилем и даёт заповеди."},
 {name:"Вход в землю обетованную",ref:"Иисус Навин 3–4",era:"Ветхий Завет",detail:"Израиль переходит Иордан под руководством Иисуса Навина."},
 {name:"Помазание Давида",ref:"1 Царств 16",era:"Ветхий Завет",detail:"Бог избирает Давида; пророк Самуил помазывает его."},
 {name:"Храм Соломона",ref:"3 Царств 6–8",era:"Ветхий Завет",detail:"Соломон строит и посвящает храм Господу."},
 {name:"Падение Иерусалима",ref:"4 Царств 25",era:"Ветхий Завет",detail:"Иерусалим разрушен, народ переживает вавилонское пленение."},
 {name:"Возвращение из плена",ref:"Ездра 1–3",era:"Ветхий Завет",detail:"Возвращающиеся восстанавливают жертвенник и начинают строить храм."},
 {name:"Рождение Иисуса Христа",ref:"Луки 2:1–20",era:"Новый Завет",detail:"Сын Божий приходит в мир; пастухи слышат благую весть."},
 {name:"Крещение Иисуса",ref:"Матфея 3:13–17",era:"Новый Завет",detail:"Иисус принимает крещение, Отец свидетельствует о Сыне."},
 {name:"Нагорная проповедь",ref:"Матфея 5–7",era:"Новый Завет",detail:"Иисус учит о Царстве Божьем и жизни Его учеников."},
 {name:"Распятие Иисуса",ref:"Иоанна 19",era:"Новый Завет",detail:"Христос отдаёт Свою жизнь за грешников."},
 {name:"Воскресение Иисуса",ref:"Иоанна 20",era:"Новый Завет",detail:"Христос воскресает, ученики встречают воскресшего Господа."},
 {name:"Вознесение",ref:"Деяния 1:6–11",era:"Новый Завет",detail:"Иисус возносится, обещав силу Святого Духа."},
 {name:"Пятидесятница",ref:"Деяния 2",era:"Новый Завет",detail:"Святой Дух сходит на учеников, Церковь свидетельствует о Христе."},
 {name:"Обращение Савла",ref:"Деяния 9:1–22",era:"Новый Завет",detail:"Савл встречает воскресшего Иисуса и становится Его свидетелем."},
];
const days=[
 ["Бог любит меня","Рим. 8:31–39","Что этот отрывок говорит о Божьей любви?","Поблагодари Бога за Его любовь.","Запиши одну истину, которую хочешь помнить."],
 ["Благодать","Еф. 2:1–10","Чем дар спасения отличается от заслуги?","Поблагодари за спасение во Христе.","Окажи сегодня кому-нибудь бескорыстную помощь."],
 ["Новое творение","2 Кор. 5:14–21","Что значит жить для Христа?","Попроси Господа обновлять твоё мышление.","Выбери одно действие, согласующееся с новой жизнью."],
 ["Молитва","Мф. 6:5–13","Как Иисус учит обращаться к Отцу?","Помолись по образцу молитвы Господней.","Выдели спокойное время без отвлечений."],
 ["Прощение","Мф. 18:21–35","Почему Божья милость меняет отношение к другим?","Попроси Бога помочь простить и поступать мудро.","Подумай, какой безопасный шаг к миру возможен."],
 ["Плод Духа","Гал. 5:16–26","Какой плод Духа особенно важен в моей ситуации?","Попроси Духа Святого направлять тебя.","Прояви терпение или доброту в конкретной ситуации."],
 ["Служение любовью","Ин. 13:1–17","Чему учит пример Иисуса?","Попроси сердце, готовое служить.","Сделай доброе дело, не ожидая признания."],
 ["Надежда","Рим. 5:1–5","На чём основана наша надежда?","Поблагодари за мир с Богом.","Запиши источник надежды из отрывка."],
 ["Святость","1 Пет. 1:13–16","Как связано послушание с надеждой?","Попроси мудрости для своих решений.","Откажись от одного действия, которое мешает доброму выбору."],
 ["Единство","Еф. 4:1–6","Что помогает сохранять единство?","Помолись за свою церковь.","Поддержи одного человека словом ободрения."],
 ["Слово Божье","Пс. 118:9–16","Как хранить Слово в сердце?","Попроси понимания Писания.","Выучи один стих и повтори его вечером."],
 ["Мудрость","Иак. 1:5–8","Что Писание предлагает делать при недостатке мудрости?","Попроси мудрости без страха.","Перед важным решением сделай паузу для молитвы."],
 ["Свидетельство","1 Пет. 3:15–16","Как говорить о надежде с кротостью?","Помолись за людей, которым нужен Христос.","Поделись надеждой с уважением, если появится возможность."],
 ["Благодарность","1 Фес. 5:16–24","Как благодарность помогает замечать Божье действие?","Поблагодари Бога за пройденные дни.","Запиши три причины благодарности и один следующий шаг."],
];
const KEY="christinyou-marathon-v1";
const panel:CSSProperties={background:"#fffdf9",border:"1px solid #e8dfd3",borderRadius:20,padding:"clamp(16px,4vw,28px)",marginBottom:14};
const btn:CSSProperties={font:"inherit",border:"1px solid #d9cbb9",borderRadius:13,padding:"10px 14px",background:"#fffdf9",color:"#855139",cursor:"pointer",fontWeight:600};
const primary:CSSProperties={...btn,background:"#855139",color:"white"};
const mix=(xs:number[])=>{const a=[...xs];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
const initial=[15,3,18,0,9,12];
export default function Journey(){
 const [tab,setTab]=useState<"timeline"|"games"|"marathon">("timeline");const [era,setEra]=useState("Все");const [game,setGame]=useState<"order"|"reference">("order");const [round,setRound]=useState(initial);const [selected,setSelected]=useState<number[]>([]);const [checked,setChecked]=useState(false);const [question,setQuestion]=useState(0);const [choice,setChoice]=useState<number|null>(null);const [score,setScore]=useState(0);const [size,setSize]=useState(7);const [done,setDone]=useState<number[]>([]);const [day,setDay]=useState(0);const [status,setStatus]=useState("");
 useEffect(()=>{try{const data:unknown=JSON.parse(localStorage.getItem(KEY)??"[]");if(Array.isArray(data))setDone(data.filter((x):x is number=>typeof x==="number"&&Number.isInteger(x)&&x>=0&&x<days.length));}catch{setStatus("Не удалось прочитать прогресс.");}},[]);
 const correctOrder=[...round].sort((a,b)=>a-b);const orderCorrect=checked&&selected.every((x,i)=>x===correctOrder[i]);
 function newRound(){setRound(mix(events.map((_,i)=>i)).slice(0,6));setSelected([]);setChecked(false);}
 const target=(question*7+3)%events.length;const alternatives=[target,(target+5)%events.length,(target+11)%events.length];const options=[...alternatives.slice(question%3),...alternatives.slice(0,question%3)];
 function answer(i:number){if(choice!==null)return;setChoice(i);if(i===target)setScore(s=>s+1);}
 function nextQuestion(){setQuestion(q=>q+1);setChoice(null);}
 function toggleDay(){const next=done.includes(day)?done.filter(d=>d!==day):[...done,day];setDone(next);try{localStorage.setItem(KEY,JSON.stringify(next));setStatus("Прогресс сохранён.");}catch{setStatus("Не удалось сохранить прогресс; он останется до закрытия страницы.");}}
 return <main style={{maxWidth:960,margin:"0 auto",padding:"clamp(16px,4vw,44px)",color:"#332b27",lineHeight:1.55}}><a href="/#bible-tools" style={{color:"#855139"}}>← Изучать Библию</a><header style={{...panel,background:"linear-gradient(135deg,#f9e7d8,#e3ecde)",marginTop:24}}><h1 style={{fontSize:"clamp(30px,5vw,47px)",margin:"0 0 8px"}}>Библейское путешествие</h1><p>Познавай историю Писания, проверяй знания и применяй Слово в ежедневной жизни.</p></header>
 <nav aria-label="Разделы путешествия" style={{display:"flex",flexWrap:"wrap",gap:9,marginBottom:20}}>{([["timeline","События Библии"],["games","Библейские игры"],["marathon","Духовные марафоны"]] as const).map(([v,label])=><button type="button" key={v} aria-pressed={tab===v} onClick={()=>setTab(v)} style={tab===v?primary:btn}>{label}</button>)}</nav>
 {tab==="timeline"&&<section><h2>От сотворения до первой Церкви</h2><p>Основные события в повествовательном порядке. Даты не указаны там, где хронологическая датировка спорна.</p><div style={{display:"flex",flexWrap:"wrap",gap:8,marginBottom:16}}>{["Все","Ветхий Завет","Новый Завет"].map(v=><button type="button" key={v} aria-pressed={era===v} style={era===v?primary:btn} onClick={()=>setEra(v)}>{v}</button>)}</div>{events.filter(e=>era==="Все"||e.era===era).map(e=><article key={e.name} style={{...panel,borderLeft:"4px solid #71977b"}}><small>{e.era} · {e.ref}</small><h3 style={{color:"#855139",margin:"6px 0"}}>{e.name}</h3><p style={{margin:0}}>{e.detail}</p></article>)}</section>}
 {tab==="games"&&<section style={panel}><h2>Проверь свои знания</h2><div style={{display:"flex",gap:8,flexWrap:"wrap"}}><button type="button" style={game==="order"?primary:btn} aria-pressed={game==="order"} onClick={()=>setGame("order")}>Порядок событий</button><button type="button" style={game==="reference"?primary:btn} aria-pressed={game==="reference"} onClick={()=>setGame("reference")}>Где написано?</button></div>
 {game==="order"?<><p>Нажимай события от самого раннего к самому позднему.</p><ol>{selected.map(i=><li key={i}>{events[i].name}</li>)}</ol><div style={{display:"grid",gap:8}}>{round.filter(i=>!selected.includes(i)).map(i=><button type="button" key={i} style={btn} onClick={()=>setSelected(s=>[...s,i])}>{events[i].name}</button>)}</div><div style={{display:"flex",flexWrap:"wrap",gap:8,marginTop:16}}><button type="button" style={btn} disabled={checked||!selected.length} onClick={()=>setSelected(s=>s.slice(0,-1))}>Отменить последний выбор</button><button type="button" style={primary} disabled={selected.length!==round.length||checked} onClick={()=>setChecked(true)}>Проверить</button><button type="button" style={btn} onClick={newRound}>Новый раунд</button></div>{checked&&<div role="status" style={{marginTop:16}}><strong>{orderCorrect?"Верно!":"Сравни с правильным порядком:"}</strong><ol>{correctOrder.map(i=><li key={i}>{events[i].name} — {events[i].ref}</li>)}</ol></div>}</>:question>=10?<><h3>Результат: {score} из 10</h3><button type="button" style={primary} onClick={()=>{setQuestion(0);setScore(0);setChoice(null);}}>Играть снова</button></>:<><p>Вопрос {question+1} из 10 · Верно: {score}</p><h3>Где описано событие «{events[target].name}»?</h3><div style={{display:"grid",gap:8}}>{options.map(i=><button type="button" key={i} disabled={choice!==null} style={{...btn,background:choice!==null&&i===target?"#dbead8":choice===i?"#f9dfd9":"#fffdf9"}} onClick={()=>answer(i)}>{events[i].ref}</button>)}</div>{choice!==null&&<div role="status"><p>{choice===target?"Верно!":"Правильный ответ: "+events[target].ref}. {events[target].detail}</p><button type="button" style={primary} onClick={nextQuestion}>Далее →</button></div>}</>}
 </section>}
 {tab==="marathon"&&<section><h2>Духовный марафон: жизнь со Христом</h2><p>Выбери 7 или 14 дней чтения, молитвы, размышления и практического применения. Начинай в любой день, без чувства вины за пропуски.</p><div style={panel}><div style={{display:"flex",gap:8}}>{[7,14].map(n=><button key={n} type="button" style={size===n?primary:btn} aria-pressed={size===n} onClick={()=>{setSize(n);setDay(0);}}>{n} дней</button>)}</div><p>Пройдено: {done.filter(i=>i<size).length} из {size}</p><progress value={done.filter(i=>i<size).length} max={size} style={{width:"100%",accentColor:"#71977b"}} aria-label="Прогресс марафона"/><div style={{display:"flex",flexWrap:"wrap",gap:6,marginTop:14}}>{days.slice(0,size).map((d,i)=><button type="button" key={d[0]} aria-label={"День "+(i+1)+(done.includes(i)?", завершён":"")} aria-pressed={day===i} style={{...btn,background:day===i?"#f1dbc8":done.includes(i)?"#e2ecdf":"#fffdf9"}} onClick={()=>setDay(i)}>{i+1}{done.includes(i)?" ✓":""}</button>)}</div></div><article style={panel}><small>День {day+1}</small><h3 style={{color:"#855139",fontSize:25}}>{days[day][0]}</h3><p><strong>Чтение:</strong> {days[day][1]}</p><p><strong>Размышление:</strong> {days[day][2]}</p><p><strong>Молитва:</strong> {days[day][3]}</p><p><strong>Практика:</strong> {days[day][4]}</p><a href="/audio-bible" style={{color:"#855139",display:"inline-block",marginRight:12}}>Открыть Библию →</a><a href="/verse-memory" style={{color:"#855139"}}>Учить стих →</a><div style={{marginTop:18,display:"flex",gap:8,flexWrap:"wrap"}}><button type="button" style={primary} onClick={toggleDay}>{done.includes(day)?"✓ Завершён (снять отметку)":"Отметить день завершённым"}</button>{day<size-1&&<button type="button" style={btn} onClick={()=>setDay(d=>d+1)}>Следующий день →</button>}</div></article><p role="status">{status}</p><small>Прогресс хранится только в этом браузере. Два плана используют общие первые семь дней.</small></section>}
 </main>;
}
