"use client"
import {useEffect,useRef,useState} from "react"
import {allTasks, dailyTask,dateKey,cleanProgress,completeProgress,PROGRESS_KEY,people,verses,timelines,pairs,scrambledIndices,correctSequence,shuffle,type ActivityId,type Progress} from "./activity-tools.mjs"
import ScriptureChallenge from "./ScriptureChallenge"
import CreativeWorkshop from "./CreativeWorkshop"
import DaniilPlay from "./DaniilPlay"
import DaniilGarden from "./DaniilGarden"
import LanternGame from "./LanternGame"
import ParableGame from "./ParableGame"
import LivingDaniil from "./LivingDaniil"
import type {ExpressionId} from "./mascot-expressions.mjs"
import {gameHints,GARDEN_URL} from "./play-world.mjs"
import s from "./ActivityHub.module.css"




const symbols:Record<ActivityId,string>={person:"✦",verse:"✎",timeline:"⌛",memory:"✧",reference:"⌕",speaker:"❝",parable:"✿"}
const descriptions:Record<ActivityId,string>={person:"8 вопросов о людях Библии",verse:"Восстанови фрагменты Писания",timeline:"Расположи события в верном порядке",memory:"Открой 12 карт и найди 6 пар",reference:"5 загадок о книгах Библии",speaker:"5 загадок о словах героев Писания",parable:"4 вопроса о притчах Иисуса"}
const gameScenes:Record<ActivityId|"lanterns",{portrait:string;gesture:ExpressionId;theme:string}>={
 lanterns:{portrait:"/img/daniil-quiet-still.webp",gesture:"quiet",theme:"lantern"},
 person:{portrait:"/img/daniil-explorer-compass-still.webp",gesture:"discover",theme:"journey"},
 verse:{portrait:"/img/daniil-reading-still.webp",gesture:"read",theme:"book"},
 timeline:{portrait:"/img/daniil-map-still.webp",gesture:"discover",theme:"journey"},
 memory:{portrait:"/img/daniil-thinking-still.webp",gesture:"think",theme:"memory"},
 reference:{portrait:"/img/daniil-role-teacher-still.webp",gesture:"read",theme:"book"},
 speaker:{portrait:"/img/daniil-support-heart-still.webp",gesture:"encourage",theme:"memory"},
 parable:{portrait:"/img/daniil-role-teacher-still.webp",gesture:"read",theme:"story"},
}
function GameArt({id,symbol}:{id:ActivityId|"lanterns";symbol:string}){return <span className={s.gameArt} aria-hidden="true"><img src={gameScenes[id].portrait} alt="" width={104} height={104} loading="lazy" decoding="async"/><span className={s.glyph}>{symbol}</span></span>}
type Done=(id:ActivityId)=>void
function PersonGame({done}:{done:Done}){
 const [index,setIndex]=useState(0),[choice,setChoice]=useState(""),[score,setScore]=useState(0),[finished,setFinished]=useState(false)
 const q=people[index]
 if(finished)return <div className={s.feedback}><h3>Путешествие пройдено!</h3><p>Верных ответов: {score} из {people.length}. Возвращайся к Писанию и пробуй снова.</p><button onClick={()=>{setIndex(0);setChoice("");setScore(0);setFinished(false)}}>Играть снова</button></div>
 return <><p className={s.meta}>Вопрос {index+1} из {people.length}</p><progress value={index+1} max={people.length}/><h3>{q.question}</h3><div className={s.options}>{q.choices.map(c=><button key={c} disabled={!!choice} className={choice?(c===q.answer?s.correct:c===choice?s.incorrect:""):""} onClick={()=>{setChoice(c);if(c===q.answer)setScore(n=>n+1)}}>{c}</button>)}</div>{choice&&<div className={s.feedback} role="status"><strong>{choice===q.answer?"Верно!":"Правильный ответ: "+q.answer}</strong><p>{q.detail} · {q.ref}</p><button onClick={()=>{if(index===people.length-1){setFinished(true);done("person")}else{setIndex(index+1);setChoice("")}}}>{index===people.length-1?"Завершить":"Следующий вопрос"}</button></div>}</>
}
function SequenceGame({mode,done}:{mode:"verse"|"timeline";done:Done}){
 const rounds=mode==="verse"?verses.map(v=>({parts:v.parts,ref:v.ref,note:v.note})):timelines.map(t=>({parts:t.map(x=>x.name),ref:t.map(x=>x.ref).join(" · "),note:"Открой эти главы и проследи историю."}))
 const [index,setIndex]=useState(0),[chosen,setChosen]=useState<number[]>([]),[order,setOrder]=useState(()=>scrambledIndices(rounds[0].parts.length,()=>0)),[check,setCheck]=useState<boolean|null>(null)
 const r=rounds[index]
 return <><p className={s.meta}>Раунд {index+1} из {rounds.length} {mode==="verse"?"· Синодальный перевод":""}</p><h3>{mode==="verse"?"Собери стих: "+r.ref:"Расположи от раннего события к позднему"}</h3><div className={s.sequence} aria-live="polite">{chosen.length?chosen.map((n,i)=><button key={n} disabled={check===true} onClick={()=>{setChosen(a=>a.filter(x=>x!==n));setCheck(null)}}>{i+1}. {r.parts[n]}</button>):<span>Выбирай карточки снизу по порядку.</span>}</div><div className={s.options}>{order.filter(n=>!chosen.includes(n)).map(n=><button key={n} onClick={()=>{setChosen(a=>[...a,n]);setCheck(null)}}>{r.parts[n]}</button>)}</div><div className={s.actions}><button disabled={chosen.length!==r.parts.length||check===true} onClick={()=>{const ok=correctSequence(chosen,r.parts.length);setCheck(ok);if(ok)done(mode)}}>Проверить</button><button disabled={!chosen.length} onClick={()=>{setChosen([]);setCheck(null)}}>Начать заново</button></div>{check!==null&&<div className={s.feedback} role="status"><strong>{check?"Получилось!":"Почти! Попробуй переставить карточки."}</strong>{check&&<><p>{r.note} · {r.ref}</p><button onClick={()=>{const n=(index+1)%rounds.length;setIndex(n);setChosen([]);setCheck(null);setOrder(scrambledIndices(rounds[n].parts.length))}}>Следующий раунд</button></>}</div>}</>
}
function MemoryGame({done}:{done:Done}){
 const [order,setOrder]=useState([0,9,4,7,2,11,6,1,10,3,8,5]),[open,setOpen]=useState<number[]>([]),[matched,setMatched]=useState<number[]>([]),[note,setNote]=useState("")
 const n=pairs.length
 function flip(i:number){if(open.includes(i)||matched.includes(i%n)||open.length===2)return;if(!open.length){setOpen([i]);return}const first=open[0];if(first%n===i%n){const next=[...matched,i%n];setMatched(next);setOpen([]);setNote(pairs[i%n].name+" — "+pairs[i%n].ref);if(next.length===n)done("memory")}else{setOpen([first,i]);setNote("Не пара. Запомни карточки и попробуй снова.")}}
 return <><p className={s.meta}>Найдено пар: {matched.length} из {n}</p><h3>Найди героя и связанный с ним образ</h3><div className={s.memory}>{order.map((i,pos)=>{const found=matched.includes(i%n),visible=found||open.includes(i);return <button key={i} className={found?s.correct:visible?s.revealed:""} disabled={found||open.includes(i)||open.length===2} aria-label={visible?(i<n?pairs[i%n].name:pairs[i%n].symbol):"Закрытая карточка "+(pos+1)} onClick={()=>flip(i)}>{visible?(i<n?pairs[i%n].name:pairs[i%n].symbol):"✦"}</button>})}</div><p role="status">{note||"Открой две карточки."}</p>{open.length===2&&<button onClick={()=>setOpen([])}>Следующая попытка</button>}{matched.length===n&&<div className={s.feedback}><strong>Все пары найдены!</strong><button onClick={()=>{setOrder(shuffle(order));setOpen([]);setMatched([]);setNote("")}}>Играть снова</button></div>}</>
}
const WORLD_KEY="christinyou-game-world-v43";
const worldExtras=["detective","emmaus","paul","exodus","peter"] as const;
type WorldExtra=typeof worldExtras[number];
function readWorld():WorldExtra[]{try{const raw:unknown=JSON.parse(localStorage.getItem(WORLD_KEY)||"[]");return Array.isArray(raw)?worldExtras.filter(id=>raw.includes(id)):[]}catch{return []}}
const worldMissions=[{name:"Первые открытия",ids:["person","verse","timeline"]},{name:"Исследователь Слова",ids:["memory","reference","speaker","parable"]},{name:"Путешественник",ids:["detective","emmaus","paul"]},{name:"Путь веры",ids:["exodus","peter"]}];
const worldNames:Record<string,string>={...Object.fromEntries(allTasks.map(g=>[g.id,g.title])),detective:"Библейский детектив",emmaus:"Дорога в Эммаус",paul:"Путь апостола Павла",exodus:"Исход из Египта",peter:"Путь апостола Петра"};
function GameWorld({progress,extras,onPlay}:{progress:Progress;extras:WorldExtra[];onPlay:Done}){
 const completed=new Set<string>([...progress.games,...extras]);const total=worldMissions.flatMap(m=>m.ids).filter(id=>completed.has(id)).length;
 const level=total===12?5:total>=10?4:total>=7?3:total>=3?2:1;
 return <section className={s.panel} id="game-world"><h2>Мир библейских миссий</h2><p>Уровень {level} · {total} из 12 уникальных заданий</p><progress aria-label="Прогресс игрового мира" max={12} value={total} style={{width:"100%"}}/><div style={{display:"grid",gap:12,marginTop:12}}>{worldMissions.map(m=><div key={m.name} style={{border:"1px solid var(--line)",borderRadius:16,padding:12}}><h3>{m.name} · {m.ids.filter(id=>completed.has(id)).length}/{m.ids.length}</h3><div className={s.actions}>{m.ids.map(id=>{const task=allTasks.find(g=>g.id===id);return task?<button key={id} type="button" onClick={()=>onPlay(task.id)}>{completed.has(id)?"✓ ":""}{worldNames[id]}</button>:<a key={id} href={id==="detective"?"#bible-detective":"#bible-expedition"} onClick={()=>{const target=document.getElementById(id==="detective"?"bible-detective":"bible-expedition");if(target instanceof HTMLDetailsElement)target.open=true;if(id!=="detective")window.dispatchEvent(new CustomEvent("ci-expedition-select",{detail:id}))}}>{completed.has(id)?"✓ ":""}{worldNames[id]}</a>})}</div>{m.ids.every(id=>completed.has(id))&&<p role="status">✦ Значок миссии получен!</p>}</div>)}</div><small>Уровни отмечают только пройденные задания, не веру или духовную зрелость. Результаты остаются на устройстве.</small></section>
}
export default function ActivityHub({initialView,initialGame}:{initialView:"games"|"creative"|"garden";initialGame?:string}){
 const [game,setGame]=useState<ActivityId|"lanterns"|null>(initialGame==="lanterns"?"lanterns":allTasks.find(g=>g.id===initialGame)?.id||null)
 const [progress,setProgress]=useState<Progress>({games:[],dates:[]}),[today,setToday]=useState(""),[message,setMessage]=useState(""),[hint,setHint]=useState(false),[reaction,setReaction]=useState(0)
 const [extras,setExtras]=useState<WorldExtra[]>([]);
 useEffect(()=>{const read=()=>setExtras(readWorld());read();addEventListener("storage",read);return()=>removeEventListener("storage",read)},[]);
 function completeExtra(id:WorldExtra){const next=worldExtras.filter(item=>item===id||extras.includes(item)||readWorld().includes(item));setExtras(next);try{localStorage.setItem(WORLD_KEY,JSON.stringify(next))}catch{}}
 const panel=useRef<HTMLElement>(null)
 useEffect(()=>{
  if(initialGame==="lanterns"||initialGame&&allTasks.some(g=>g.id===initialGame))requestAnimationFrame(()=>panel.current?.scrollIntoView({block:"start"}))
  setToday(dateKey())
  function read(){try{setProgress(cleanProgress(JSON.parse(localStorage.getItem(PROGRESS_KEY)||"{}")))}catch{}}
  function sync(e:StorageEvent){if(e.key===PROGRESS_KEY||e.key===null)read()}
  read();addEventListener("storage",sync)
  const t=setInterval(()=>setToday(dateKey()),60000)
  return()=>{clearInterval(t);removeEventListener("storage",sync)}
 },[])
 function select(id:ActivityId|"lanterns"){setGame(id);setMessage("");setHint(false);requestAnimationFrame(()=>{panel.current?.scrollIntoView({block:"start"});panel.current?.focus({preventScroll:true})})}
 function done(id:ActivityId){
  let base=progress
  try{const saved=cleanProgress(JSON.parse(localStorage.getItem(PROGRESS_KEY)||"{}"));base=cleanProgress({games:[...base.games,...saved.games],dates:[...base.dates,...saved.dates]})}catch{}
  const next=completeProgress(base,id,dateKey());setProgress(next);setReaction(n=>n+1)
  setMessage(base.games.includes(id)?"Отлично! Продолжай исследовать Слово.":"Новый значок за практику!")
  try{localStorage.setItem(PROGRESS_KEY,JSON.stringify(next))}catch{setMessage("Отлично! В этом браузере не удалось сохранить значок.")}
 }
 const task=today?dailyTask(today):null
 return <main className={s.hub}>
 <header className={s.hero}><div><a className={s.back} href="/">← На главную</a><h1>{initialView==="creative"?"Творческая мастерская":initialView==="garden"?"Сад добра":"Путешествие с Даниилом"}</h1><p>{initialView==="creative"?"Создавай, оформляй и делись добрыми идеями.":initialView==="garden"?"Создай уголок радости вместе со мной.":"Играй, открывай Писание и исследуй библейские истории вместе со мной."}</p></div>{initialView==="creative"||initialView==="garden"?<LivingDaniil className={s.heroArt} rolePortrait={initialView==="creative"?"artist":"garden"} fallback="/img/daniil-celebrate.webp" waveOnView={false}/>:<LivingDaniil className={s.heroArt} fallback="/img/daniil-explorer-compass-still.webp" gesture="discover" journeyPortrait waveOnView={false}/>}</header>
 <nav className={s.tabs} aria-label="Игры и творчество"><a aria-current={initialView==="games"?"page":undefined} href="/activities">✦ Игровая зона</a><a aria-current={initialView==="creative"?"page":undefined} href="/activities?view=creative">✎ Мастерская</a><a aria-current={initialView==="garden"?"page":undefined} href={GARDEN_URL}>🌱 Сад добра</a></nav>
 {initialView==="creative"?<CreativeWorkshop/>:initialView==="garden"?<DaniilGarden/>:<>
 <DaniilPlay progress={progress} onPlay={select}/><GameWorld progress={progress} extras={extras} onPlay={select}/><BibleDetective onComplete={()=>completeExtra("detective")}/><BibleExpedition onComplete={i=>completeExtra((["emmaus","paul","exodus","peter"] as const)[i]||"emmaus")}/>
 {task&&<section className={s.daily}><div><span className={s.meta}>Вызов дня</span><h2>{task.title}</h2><p>{progress.dates.includes(today)?"Сегодня уже выполнено. Можно сыграть снова!":task.text}</p></div><button onClick={()=>select(task.id)}>{progress.dates.includes(today)?"✓ Повторить":"Принять вызов →"}</button></section>}
 <div className={s.grid} data-game-gallery>
 <button type="button" className={s.tile} data-game-scene="lantern" onClick={()=>select("lanterns")} aria-pressed={game==="lanterns"}>
   <GameArt id="lanterns" symbol="☾"/><span className={s.gameCopy}><strong>Фонарики Даниила</strong><span>Повтори узор огней по памяти</span><span className={s.tileLink}>Играть →</span></span>
 </button>
 {allTasks.map(g=><button type="button" className={s.tile} data-game-scene={gameScenes[g.id].theme} key={g.id} onClick={()=>select(g.id)} aria-pressed={game===g.id}><GameArt id={g.id} symbol={symbols[g.id]}/><span className={s.gameCopy}><strong>{g.title}</strong><span>{descriptions[g.id]}</span><span className={s.tileLink}>Играть →</span></span></button>)}</div>
 {game&&<section className={s.panel} aria-labelledby="activity-game-title" tabIndex={-1} ref={panel} data-play-focused><div className={s.heading}><h2 id="activity-game-title">{game==="lanterns"?"Фонарики Даниила":allTasks.find(g=>g.id===game)?.title}</h2><button onClick={()=>{setGame(null);setMessage("");setHint(false)}}>Закрыть игру</button></div>
 {game==="lanterns"?<LanternGame/>:<>
 <div className={s.gameCompanion}><LivingDaniil fallback={gameScenes[game].portrait} gesture={hint?"think":gameScenes[game].gesture} gestureKey={`${game}:${hint}`} journeyPortrait={gameScenes[game].gesture==="discover"} supportPortrait={gameScenes[game].gesture==="encourage"} rolePortrait={game==="reference"||game==="parable"?"teacher":undefined} waveOnView={false}/><div><button type="button" aria-expanded={hint} onClick={()=>setHint(x=>!x)}>{hint?"Скрыть подсказку":"Даниил, помоги с игрой"}</button>{hint&&<p role="status">{gameHints[game]}</p>}</div></div>{game==="person"?<PersonGame done={done}/>:game==="memory"?<MemoryGame done={done}/>:game==="parable"?<ParableGame done={done}/>:game==="reference"||game==="speaker"?<ScriptureChallenge key={game} mode={game} done={done}/>:<SequenceGame key={game} mode={game} done={done}/>}
 </>} {message&&<div className={s.celebrate} role="status"><LivingDaniil fallback="/img/daniil-celebrate.webp" gesture="celebrate" gestureKey={reaction} waveOnView={false}/><p>{message}</p></div>}</section>}
 <section className={s.panel}><h2>Моя коллекция достижений</h2><p>Значки отмечают участие в играх, а не духовную ценность человека. Сохраняются на этом устройстве.</p><div className={s.badges}>{allTasks.map(g=><div key={g.id} className={progress.games.includes(g.id)?s.earned:s.locked}><span aria-hidden="true">{progress.games.includes(g.id)?"✦":"○"}</span><strong>{g.title}</strong><small>{progress.games.includes(g.id)?"Получен":"Ещё не получен"}</small></div>)}</div></section>
 <section className={s.panel}><h2>Продолжим путь?</h2><div className={s.actions}><a href={GARDEN_URL}>Сад добра →</a><a href="/#daniil-quests">Мини-квесты →</a><a href="/?quiz=open">Библейская викторина →</a><a href="/bible-journey">Библейское путешествие →</a><a href="/verse-memory">Запоминание стихов →</a><a href="/bible">Открыть Библию →</a></div></section>
 </>}
 </main>
}

const detectiveRounds=[
 {clue:"Здесь народ перешёл через реку, прежде чем подойти к Иерихону.",choices:["Иордан","Нил","Евфрат"],answer:"Иордан",hint:"Эта река протекает у восточной границы земли Израиля.",ref:"Иисус Навин 3:14–17"},
 {clue:"В этом городе ученики впервые стали называться христианами.",choices:["Рим","Антиохия","Вифлеем"],answer:"Антиохия",hint:"В городе служили Варнава и Савл.",ref:"Деяния 11:25–26"},
 {clue:"По дороге к этому городу два ученика разговаривали с воскресшим Иисусом.",choices:["Эммаус","Иерихон","Дамаск"],answer:"Эммаус",hint:"Рассказ находится в конце Евангелия от Луки.",ref:"Луки 24:13–35"},
 {clue:"В этой местности народ получил манну после выхода из Египта.",choices:["Пустыня Син","Галилея","Самария"],answer:"Пустыня Син",hint:"Событие описано в книге Исход.",ref:"Исход 16:1–15"},
 {clue:"В этом городе Павел и Сила молились в темнице.",choices:["Филиппы","Ефес","Коринф"],answer:"Филиппы",hint:"Именно здесь произошло землетрясение в темнице.",ref:"Деяния 16:12, 25–26"},
 {clue:"Здесь Иисус превратил воду в вино на свадебном пире.",choices:["Назарет","Кана Галилейская","Вифания"],answer:"Кана Галилейская",hint:"Первое знамение в Евангелии от Иоанна.",ref:"Иоанна 2:1–11"}
];
function BibleDetective({onComplete}:{onComplete:()=>void}){
 const [index,setIndex]=useState(0),[choice,setChoice]=useState(""),[score,setScore]=useState(0),[hint,setHint]=useState(false),[finished,setFinished]=useState(false);
 const q=detectiveRounds[index];
 function restart(){setIndex(0);setChoice("");setScore(0);setHint(false);setFinished(false)}
 return <details className={s.panel} id="bible-detective"><summary style={{cursor:"pointer",fontWeight:700,fontSize:"1.15rem"}}>Библейский детектив · 6 загадок</summary><div style={{display:"grid",gap:12,marginTop:12}}><p>Расследуй события Писания вместе с Даниилом.</p>{finished?<div className={s.feedback} role="status"><h3>Расследование завершено!</h3><p>Верных ответов: {score} из {detectiveRounds.length}. Продолжай исследовать Слово.</p><button type="button" onClick={restart}>Играть снова</button></div>:<><p className={s.meta}>Улика {index+1} из {detectiveRounds.length}</p><progress aria-label="Прогресс детектива" value={index+1} max={detectiveRounds.length}/><h3>{q.clue}</h3><div className={s.options}>{q.choices.map(option=><button type="button" key={option} disabled={!!choice} className={choice?(option===q.answer?s.correct:option===choice?s.incorrect:""):""} onClick={()=>{setChoice(option);if(option===q.answer)setScore(n=>n+1)}}>{option}</button>)}</div>{!choice&&<button type="button" aria-expanded={hint} onClick={()=>setHint(v=>!v)}>{hint?"Скрыть подсказку":"Подсказка Даниила"}</button>}{hint&&!choice&&<p role="status">{q.hint}</p>}{choice&&<div className={s.feedback} role="status"><strong>{choice===q.answer?"Верно!":"Ответ: "+q.answer}</strong><p>Проверь в Библии: {q.ref}</p><div className={s.actions}><a href="/bible">Открыть Библию</a><button type="button" onClick={()=>{if(index===detectiveRounds.length-1){setFinished(true);onComplete()}else{setIndex(index+1);setChoice("");setHint(false)}}}>{index===detectiveRounds.length-1?"Завершить":"Следующая улика"}</button></div></div>}</>}</div></details>
}

const expeditionPaths=[
 {name:"Дорога в Эммаус",description:"Три остановки по рассказу Луки.",steps:[{title:"На дороге",story:"Два ученика идут из Иерусалима и беседуют о случившемся.",question:"Кто приблизился к ним?",options:["Пётр","Иисус","Павел"],answer:1,ref:"Луки 24:13–16",hint:"Они не сразу узнали Его.",explanation:"Воскресший Иисус Сам приблизился и пошёл вместе с ними."},{title:"Открывая Писание",story:"Путники объясняют, почему они опечалены.",question:"Что Иисус начинает объяснять?",options:["Писания о Себе","Путь в Рим","Правила торговли"],answer:0,ref:"Луки 24:25–27",hint:"Он обращается к Моисею и пророкам.",explanation:"Иисус объясняет им сказанное о Нём в Писаниях."},{title:"За столом",story:"Ученики приглашают путника остаться с ними.",question:"Когда они узнают Его?",options:["При входе в город","На рассвете","При преломлении хлеба"],answer:2,ref:"Луки 24:28–35",hint:"Это происходит во время трапезы.",explanation:"Их глаза открываются, когда Иисус преломляет хлеб."}]},
 {name:"Путь апостола Павла",description:"Три события из книги Деяний.",steps:[{title:"Начало нового пути",story:"Савл отправляется в Дамаск.",question:"Кого он встречает?",options:["Варнаву","Воскресшего Иисуса","Тимофея"],answer:1,ref:"Деяния 9:1–6",hint:"Савл слышит голос с неба.",explanation:"Иисус обращается к Савлу на дороге."},{title:"В Антиохии",story:"Пророки и учители служат Господу.",question:"Кого отделяют на порученное дело?",options:["Варнаву и Савла","Петра и Иоанна","Филиппа и Стефана"],answer:0,ref:"Деяния 13:1–3",hint:"Один из них был спутником Павла.",explanation:"Церковь посылает Варнаву и Савла после молитвы."},{title:"В Филиппах",story:"Павел и Сила находятся в темнице.",question:"Что они делают?",options:["Пишут письмо","Готовят путешествие","Молятся и поют Богу"],answer:2,ref:"Деяния 16:25–26",hint:"Другие узники слушают их.",explanation:"Они молятся и воспевают Бога даже в заключении."}]},
 {name:"Исход из Египта",description:"Три остановки о Божьем избавлении.",steps:[{title:"Горящий куст",story:"Моисей пасёт овец и видит куст, который горит, но не сгорает.",question:"Кто обращается к Моисею?",options:["Фараон","Господь","Аарон"],answer:1,ref:"Исход 3:1–6",hint:"Моисей снимает обувь на святом месте.",explanation:"Бог призывает Моисея."},{title:"Пасхальная ночь",story:"Израильтяне готовятся покинуть Египет.",question:"Что было знаком на дверях?",options:["Кровь агнца","Ветвь","Масло"],answer:0,ref:"Исход 12:7–13",hint:"Знак связан с пасхальной жертвой.",explanation:"Кровь была знаком на домах Израиля."},{title:"Переход через море",story:"Народ оказывается перед морем.",question:"Что происходит после того, как Моисей простёр руку?",options:["Появляется лодка","Народ возвращается","Воды расступаются"],answer:2,ref:"Исход 14:21–22",hint:"Народ проходит по суше.",explanation:"Господь открывает путь через море."}]},
 {name:"Путь апостола Петра",description:"Три события от призвания до свидетельства.",steps:[{title:"У моря",story:"Иисус видит Симона и Андрея за работой.",question:"Что Иисус предлагает им?",options:["Следовать за Ним","Построить дом","Стать царями"],answer:0,ref:"Матфея 4:18–20",hint:"Они оставляют сети.",explanation:"Иисус призывает их стать ловцами человеков."},{title:"В Кесарии Филипповой",story:"Иисус спрашивает учеников, за кого они Его почитают.",question:"Что исповедует Пётр?",options:["Он только пророк","Он Христос, Сын Бога живого","Он царь Рима"],answer:1,ref:"Матфея 16:15–17",hint:"Ответ Петра говорит о личности Иисуса.",explanation:"Пётр исповедует Иисуса Христом, Сыном Бога живого."},{title:"Пятидесятница",story:"После сошествия Святого Духа собирается множество людей.",question:"Кто встаёт вместе с одиннадцатью?",options:["Моисей","Павел","Пётр"],answer:2,ref:"Деяния 2:14",hint:"Это один из первых учеников Иисуса.",explanation:"Пётр начинает свидетельствовать перед народом."}]}
];
function BibleExpedition({onComplete}:{onComplete:(index:number)=>void}){
 const [path,setPath]=useState<number|null>(null),[step,setStep]=useState(0),[choice,setChoice]=useState<number|null>(null),[hint,setHint]=useState(false),[completed,setCompleted]=useState(false);
 function start(index:number|null){setPath(index);setStep(0);setChoice(null);setHint(false);setCompleted(false)}
 useEffect(()=>{const pick=(e:Event)=>{const index=["emmaus","paul","exodus","peter"].indexOf((e as CustomEvent).detail);if(index>=0)start(index)};window.addEventListener("ci-expedition-select",pick);return()=>window.removeEventListener("ci-expedition-select",pick)},[])
 const quest=path===null?null:expeditionPaths[path],scene=quest?.steps[step];
 return <details className={s.panel} id="bible-expedition"><summary style={{cursor:"pointer",fontWeight:700,fontSize:"1.15rem"}}>Приключения с Даниилом</summary><div style={{display:"grid",gap:12,marginTop:12}}>{!quest?<><p>Выбери путешествие по библейскому повествованию.</p><div className={s.options}>{expeditionPaths.map((item,i)=><button type="button" key={item.name} onClick={()=>start(i)}><strong>{item.name}</strong><br/><small>{item.description}</small></button>)}</div></>:<><div className={s.actions}><button type="button" onClick={()=>start(null)}>Все маршруты</button></div><h3>{quest.name}</h3>{completed?<div className={s.feedback} role="status"><strong>Маршрут пройден · {quest.steps.length} остановки</strong><p>Вспомни, что открылось тебе в повествовании.</p><a href="/bible">Прочитать Библию →</a><button type="button" onClick={()=>start(path)}>Повторить маршрут</button></div>:scene&&<><progress aria-label="Прогресс путешествия" value={step} max={quest.steps.length}/><p className={s.meta}>Остановка {step+1} из {quest.steps.length}</p><GameArt id="timeline" symbol="✦"/><h4>{scene.title}</h4><p>{scene.story}</p><strong>{scene.question}</strong><div className={s.options}>{scene.options.map((option,i)=><button type="button" key={option} disabled={choice===scene.answer} className={choice===i?(i===scene.answer?s.correct:s.incorrect):""} onClick={()=>setChoice(i)}>{option}</button>)}</div>{choice!==scene.answer&&<button type="button" aria-expanded={hint} onClick={()=>setHint(v=>!v)}>{hint?"Скрыть подсказку":"Подсказка Даниила"}</button>}{hint&&choice!==scene.answer&&<p>{scene.hint}</p>}{choice!==null&&<div role="status" className={s.feedback}>{choice===scene.answer?<><strong>Остановка открыта!</strong><p>{scene.explanation} · {scene.ref}</p><button type="button" onClick={()=>{if(step===quest.steps.length-1){setCompleted(true);if(path!==null)onComplete(path)}else{setStep(n=>n+1);setChoice(null);setHint(false)}}}>{step===quest.steps.length-1?"Завершить путь":"Следующая остановка"}</button></>:<p>Попробуй ещё раз или воспользуйся подсказкой.</p>}</div>}</>}</>}</div></details>
}
