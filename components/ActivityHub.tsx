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
export default function ActivityHub({initialView,initialGame}:{initialView:"games"|"creative"|"garden";initialGame?:string}){
 const [game,setGame]=useState<ActivityId|"lanterns"|null>(initialGame==="lanterns"?"lanterns":allTasks.find(g=>g.id===initialGame)?.id||null)
 const [progress,setProgress]=useState<Progress>({games:[],dates:[]}),[today,setToday]=useState(""),[message,setMessage]=useState(""),[hint,setHint]=useState(false),[reaction,setReaction]=useState(0)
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
 <DaniilPlay progress={progress} onPlay={select}/><BibleDetective/>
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
function BibleDetective(){
 const [index,setIndex]=useState(0),[choice,setChoice]=useState(""),[score,setScore]=useState(0),[hint,setHint]=useState(false),[finished,setFinished]=useState(false);
 const q=detectiveRounds[index];
 function restart(){setIndex(0);setChoice("");setScore(0);setHint(false);setFinished(false)}
 return <details className={s.panel}><summary style={{cursor:"pointer",fontWeight:700,fontSize:"1.15rem"}}>Библейский детектив · 6 загадок</summary><div style={{display:"grid",gap:12,marginTop:12}}><p>Расследуй события Писания вместе с Даниилом.</p>{finished?<div className={s.feedback} role="status"><h3>Расследование завершено!</h3><p>Верных ответов: {score} из {detectiveRounds.length}. Продолжай исследовать Слово.</p><button type="button" onClick={restart}>Играть снова</button></div>:<><p className={s.meta}>Улика {index+1} из {detectiveRounds.length}</p><progress aria-label="Прогресс детектива" value={index+1} max={detectiveRounds.length}/><h3>{q.clue}</h3><div className={s.options}>{q.choices.map(option=><button type="button" key={option} disabled={!!choice} className={choice?(option===q.answer?s.correct:option===choice?s.incorrect:""):""} onClick={()=>{setChoice(option);if(option===q.answer)setScore(n=>n+1)}}>{option}</button>)}</div>{!choice&&<button type="button" aria-expanded={hint} onClick={()=>setHint(v=>!v)}>{hint?"Скрыть подсказку":"Подсказка Даниила"}</button>}{hint&&!choice&&<p role="status">{q.hint}</p>}{choice&&<div className={s.feedback} role="status"><strong>{choice===q.answer?"Верно!":"Ответ: "+q.answer}</strong><p>Проверь в Библии: {q.ref}</p><div className={s.actions}><a href="/bible">Открыть Библию</a><button type="button" onClick={()=>{if(index===detectiveRounds.length-1)setFinished(true);else{setIndex(index+1);setChoice("");setHint(false)}}}>{index===detectiveRounds.length-1?"Завершить":"Следующая улика"}</button></div></div>}</>}</div></details>
}
