"use client"




import {useEffect,useRef,useState} from "react"
import LivingDaniil from "./LivingDaniil"
import GuideVoice from "./GuideVoice"
import {mascotPose} from "./mascot-journey.mjs"
import {BOOKS,type Place,type ReaderSize} from "./bible-navigation.mjs"
import s from "./BibleCompanion.module.css"




type Verse = Place & {text:string}
type Props = {
  open:boolean
  toggle:()=>void
  chosen?:Verse
  verses:Verse[]
  edition:string
  size:ReaderSize
  error:boolean
  select:(p:Place, scroll?:"verse"|null)=>void
}




const readings = [
  {title:"Основание",book:49,chapter:2,verse:20,from:19,to:22,
    question:"Кого Павел называет краеугольным камнем?",
    options:["Апостолов","Иисуса Христа","Пророков"],answer:1,
    hint:"В стихе 20 различаются основание и краеугольный камень. Прочитай вторую часть.",
    thought:"Вместе люди становятся домом. Кому ты мог бы помочь почувствовать себя своим?"},
  {title:"Любовь",book:43,chapter:15,verse:12,from:12,to:13,
    question:"Как Иисус призывает учеников любить друг друга?",
    options:["Как Он возлюбил их","Только в ответ на добро","Только на словах"],answer:0,
    hint:"Обрати внимание на сравнение в конце стиха 12.",
    thought:"Вспомни человека, которому сегодня пригодится твоя забота. Что для него можно сделать?"},
  {title:"Поступки",book:59,chapter:1,verse:22,from:22,to:25,
    question:"Что Иаков предлагает делать со словом, которое мы слышим?",
    options:["Только запоминать","Откладывать на потом","Исполнять его"],answer:2,
    hint:"Вернись к стиху 22. Чем исполнитель отличается от слушателя?",
    thought:"Какой небольшой поступок сегодня поможет тебе применить прочитанное?"},
  {title:"Сыновство",book:45,chapter:8,verse:15,from:14,to:17,
    question:"Какой Дух дан верующим вместо духа рабства?",
    options:["Дух усыновления","Дух страха","Дух соперничества"],answer:0,
    hint:"Прочитай стих 15: Павел противопоставляет страх и обращение к Отцу.",
    thought:"Благодаря Святому Духу мы можем обращаться к Богу как к Отцу. О чём ты хотел бы поговорить с Ним сегодня?"},
  {title:"Благодать",book:49,chapter:2,verse:8,from:8,to:10,
    question:"Чем, согласно Павлу, мы спасены через веру?",
    options:["Собственными заслугами","Благодатью Божьей","Человеческой мудростью"],answer:1,
    hint:"Обрати внимание на первые слова стиха 8, а затем прочитай стих 10.",
    thought:"Спасение — Божий дар; добрые дела следуют за новой жизнью во Христе. За что ты благодарен Богу?"},
  {title:"Мир",book:50,chapter:4,verse:6,from:6,to:7,
    question:"Что Павел советует делать, когда нас тревожат заботы?",
    options:["Скрывать чувства","Надеяться только на себя","Обращаться к Богу в молитве с благодарением"],answer:2,
    hint:"Посмотри, с чем Павел связывает прошения в стихе 6.",
    thought:"Мы можем приносить Богу свои заботы. Выбери одну и помолись о ней в своём темпе."},
  {title:"Новое творение",book:47,chapter:5,verse:17,from:17,to:21,question:"Кем становится человек во Христе?",options:["Новым творением","Своим собственным спасителем","Безгрешным по своим заслугам"],answer:0,hint:"Прочитай стих 17 и обрати внимание на выражение «во Христе».",thought:"Что означает для тебя новая жизнь во Христе?"},
  {title:"Молитва",book:40,chapter:6,verse:9,from:9,to:13,question:"Как Иисус учит обращаться к Богу?",options:["Как к далёкому судье","Как к Отцу","Как к безличной силе"],answer:1,hint:"Обрати внимание на начало молитвы в стихе 9.",thought:"Поблагодари Отца за возможность обращаться к Нему."},
  {title:"Плод Духа",book:48,chapter:5,verse:22,from:22,to:23,question:"Что Павел называет плодом Духа?",options:["Славу перед людьми","Самодостаточность","Любовь, радость и мир"],answer:2,hint:"Прочитай первые три качества в стихе 22.",thought:"О каком качестве ты хотел бы молиться сегодня?"},
  {title:"Единство",book:43,chapter:17,verse:21,from:20,to:23,question:"О чём Иисус молится для верующих?",options:["О превосходстве друг над другом","О единстве","Об отсутствии трудностей"],answer:1,hint:"Обрати внимание на выражение «да будут все едино».",thought:"Как можно сегодня сохранить единство с братьями и сёстрами?"},
  {title:"Надежда",book:60,chapter:1,verse:3,from:3,to:5,question:"Через какое событие Бог возродил нас к живой надежде?",options:["Воскресение Иисуса Христа","Наши успехи","Земное богатство"],answer:0,hint:"Прочитай конец стиха 3.",thought:"Как воскресение Христа меняет взгляд на будущее?"},
  {title:"Служение",book:41,chapter:10,verse:45,from:42,to:45,question:"Для чего пришёл Сын Человеческий?",options:["Чтобы Ему служили","Чтобы искать почести","Чтобы послужить и отдать жизнь"],answer:2,hint:"Прочитай стих 45 полностью.",thought:"Какой простой поступок служения возможен сегодня?"}
]
const topicArt = [
  {image:"/img/daniil-reading-still.webp",tone:"foundation"},
  {image:"/img/daniil-support-heart-still.webp",tone:"love"},
  {image:"/img/daniil-role-garden-still.webp",tone:"action"},
  {image:"/img/daniil-celebrate.webp",tone:"family"},
  {image:"/img/daniil-role-teacher-still.webp",tone:"grace"},
  {image:"/img/daniil-role-prayer-still.webp",tone:"peace"},
  {image:"/img/daniil-discover-still.webp",tone:"foundation"},
  {image:"/img/daniil-quiet-still.webp",tone:"peace"},
  {image:"/img/daniil-bible-meadow.webp",tone:"action"},
  {image:"/img/daniil-wave-still.webp",tone:"love"},
  {image:"/img/daniil-explorer-compass-still.webp",tone:"peace"},
  {image:"/img/daniil-card-ministry-still.webp",tone:"action"},
] as const
const related:Record<string,{title:string;place:Place}[]>={
  Основание:[{title:"Христос — основание",place:{book:46,chapter:3,verse:11}},{title:"Живые камни",place:{book:60,chapter:2,verse:5}}],
  Любовь:[{title:"Любовь в поступках",place:{book:62,chapter:3,verse:18}},{title:"Любовь Божья",place:{book:62,chapter:4,verse:19}}],
  Поступки:[{title:"Дом на камне",place:{book:40,chapter:7,verse:24}}],
  Сыновство:[{title:"Дети Божьи",place:{book:43,chapter:1,verse:12}},{title:"Дух Сына",place:{book:48,chapter:4,verse:6}}],
  Благодать:[{title:"Дар оправдания",place:{book:45,chapter:3,verse:24}}],
  Мир:[{title:"Мир Христа",place:{book:43,chapter:14,verse:27}}],
  "Новое творение":[{title:"Новая жизнь",place:{book:45,chapter:6,verse:4}}],
  Молитва:[{title:"Молитва с благодарением",place:{book:50,chapter:4,verse:6}}],
  "Плод Духа":[{title:"Пребывать во Христе",place:{book:43,chapter:15,verse:5}}],
  Единство:[{title:"Единство Духа",place:{book:49,chapter:4,verse:3}}],
  Надежда:[{title:"Бог надежды",place:{book:45,chapter:15,verse:13}}],
  Служение:[{title:"Пример Христа",place:{book:43,chapter:13,verse:15}}]
}
const progressKey="ci-bible-companion-progress-v1"
const label = (v:Place)=>BOOKS[v.book-1]+" "+v.chapter+":"+v.verse
const locationOf = (v:Place)=>({book:v.book,chapter:v.chapter,verse:v.verse})




export default function BibleCompanion(props:Props){
  const {chosen,open,toggle,error}=props
  const [completed,setCompleted]=useState<string[]>([])
  const [round,setRound]=useState(0)
  useEffect(()=>{try{const raw:unknown=JSON.parse(localStorage.getItem(progressKey)||"[]");if(Array.isArray(raw))setCompleted(readings.filter(r=>raw.includes(r.title)).map(r=>r.title))}catch{}},[])
  const saveProgress=(values:string[])=>{setCompleted(values);try{localStorage.setItem(progressKey,JSON.stringify(values))}catch{}}
  const markComplete=(title:string)=>{if(!completed.includes(title))saveProgress([...completed,title])}
  if(!open)return <div className={s.intro}>
    <LivingDaniil fallback={mascotPose(0)} gesture="hello" waveOnView={false}/>
    <div><h2>Открой Писание</h2><p>66 книг · два русских перевода</p>
      <button type="button" onClick={toggle} aria-expanded={false}>Читать с Даниилом →</button>
    </div>
  </div>
  return <div className={s.card} data-no-sound>
    <div className={s.row}><h2>Читаем с Даниилом</h2><button type="button" onClick={toggle} aria-expanded>Свернуть</button></div>
    <div style={{display:"grid",gap:5,minWidth:0}}>
      <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",gap:8,flexWrap:"wrap"}}>
        <strong>Пройдено тем: {completed.length} из {readings.length}</strong>
        {completed.length>0&&<button type="button" style={{minHeight:44}} onClick={()=>{saveProgress([]);setRound(n=>n+1)}}>Начать заново</button>}
      </div>
      <progress aria-label="Пройдено тем чтения" value={completed.length} max={readings.length} style={{width:"100%",accentColor:"var(--accent-ink)"}}/>
    </div>
    <div className={s.topics} role="group" aria-label="Темы чтения">
      {readings.map((r,i)=><button type="button" key={r.title} data-topic-tone={topicArt[i].tone} aria-pressed={!!chosen&&label(chosen)===label(r)} onClick={()=>props.select(locationOf(r))}>
        <span className={s.topicPortrait} aria-hidden="true"><img src={topicArt[i].image} alt="" width={64} height={64} loading="lazy" decoding="async"/></span>
        <span className={s.topicCopy}><span>{completed.includes(r.title)?"✓ ":""}{r.title}</span><small>{label(r)}</small></span></button>)}
    </div>
    <ReadingRoutes select={props.select}/>
    <BibleAtlas select={props.select}/><BibleEncyclopedia select={props.select}/><ScriptureTree select={props.select}/><DoctrineMap select={props.select}/><ChristTeaching select={props.select}/><ApostleWorkshop select={props.select}/><ChristTypes select={props.select}/><MessiahStudy select={props.select}/><MiraclesStudy select={props.select}/><PaulStudy select={props.select}/><SpiritStudy select={props.select}/><UnionStudy select={props.select}/><GreekStudy select={props.select}/><BibleConnections select={props.select}/>
    {chosen?.text?<Reading key={label(chosen)+props.edition+round} {...props} chosen={chosen} completed={completed} onComplete={markComplete}/>:<p role="status">{error?"Не удалось открыть главу. Выбери другую тему или повтори загрузку ниже.":chosen?"Здесь нет текста. Выбери соседний стих.":"Открываю отрывок…"}</p>}
  </div>
}




function Reading({chosen,verses,edition,size,select,completed,onComplete}:Props & {chosen:Verse;completed:string[];onComplete:(title:string)=>void}){
  const scene=useRef<HTMLDivElement>(null)
  function reveal(){requestAnimationFrame(()=>scene.current?.scrollIntoView({block:"start"}))}
  const [reflection,setReflection]=useState<number|null>(null)
  const prompts=["Что этот отрывок открывает о Боге?", "Как прочитанное связано с твоей жизнью сегодня?", "О чём ты хотел бы поговорить с Богом в молитве?"]
  const [note,setNote]=useState("")
  const [noteStatus,setNoteStatus]=useState("")
  const [showNote,setShowNote]=useState(false)
  const noteKey="ci-bible-note-v1:"+chosen.book+":"+chosen.chapter+":"+chosen.verse
  useEffect(()=>{try{setNote(localStorage.getItem(noteKey)||"")}catch{}},[noteKey])
  const saveNote=()=>{try{if(note.trim())localStorage.setItem(noteKey,note);else localStorage.removeItem(noteKey);setNoteStatus("Сохранено на этом устройстве.")}catch{setNoteStatus("Не удалось сохранить заметку.")}}
  const [context,setContext]=useState(false)
  const [showRelated,setShowRelated]=useState(false)
  const [ask,setAsk]=useState(false)
  const [answer,setAnswer]=useState<number|null>(null)
  const [speaking,setSpeaking]=useState(false)
  const topic=readings.find(r=>label(r)===label(chosen))
  const index=verses.findIndex(v=>v.verse===chosen.verse)
  const rows=context?topic?verses.filter(v=>v.verse>=topic.from&&v.verse<=topic.to):verses.slice(Math.max(index-1,0),index+2):[chosen]
  const right=!!topic&&answer===topic.answer
  const gesture=reflection!==null?(reflection===2?"quiet":"think"):right?"celebrate":answer!==null?"encourage":ask?"think":context?"discover":topic?.title==="Мир"?"quiet":"read"
  const pose={celebrate:6,encourage:3,think:4,discover:1,read:2,quiet:0}[gesture]
  const line=reflection!==null?prompts[reflection]:right?"Верно! "+topic.thought:answer!==null&&topic?topic.hint:
    ask?topic?.question||"Какое слово здесь привлекло твоё внимание? Что меняется, если прочитать соседние стихи?":
    context?"Посмотрим, как выделенный стих связан с остальным отрывком.":"Прочитаем вместе? Можно открыть контекст или обсудить стих."
  const start=topic?readings.indexOf(topic)+1:0
  const next=[...readings.slice(start),...readings.slice(0,start)].find(r=>!completed.includes(r.title))
  return <>
    <div ref={scene} className={s.scene} data-reading-state={gesture} style={{scrollMarginTop:115}}>
      <LivingDaniil speaking={speaking} fallback={mascotPose(pose)} waveOnView={false} gesture={gesture} supportPortrait journeyPortrait rolePortrait={topic?.title==="Мир"?"prayer":topic?.title==="Благодать"?"teacher":undefined} gestureKey={gesture+String(answer)+":"+String(reflection)}/>
      <div role="status">{line}</div>
    </div>
    <div className={s.passage} data-context={context?"open":"single"} data-size={size}>
      <strong>{label(chosen)} · {edition}</strong>
      {rows.map(v=><p key={v.verse} data-current={v.verse===chosen.verse}><sup>{v.verse}</sup> {v.text}</p>)}
    </div>
    <div className={s.actions}>
      {verses.length>1&&<button type="button" aria-expanded={context} onClick={()=>setContext(!context)}>{context?"Только стих":"Показать контекст"}</button>}
      <button type="button" aria-expanded={ask} onClick={()=>{setReflection(null);setAsk(!ask);setAnswer(null);reveal()}}>{ask?"К чтению":"Вопрос Даниила"}</button>
      <button type="button" aria-pressed={reflection!==null} onClick={()=>{setAsk(false);setAnswer(null);setReflection(reflection===null?0:null);reveal()}}>{reflection===null?"Размышлять с Даниилом":"Завершить размышление"}</button>
      {topic&&related[topic.title]&&<button type="button" aria-expanded={showRelated} onClick={()=>setShowRelated(v=>!v)}>{showRelated?"Скрыть связи":"Связанные места Писания"}</button>}
      <button type="button" aria-expanded={showNote} onClick={()=>setShowNote(v=>!v)}>Моя заметка</button>
      <button type="button" disabled={index<=0} onClick={()=>{if(index>0)select(locationOf(verses[index-1]))}}>← Стих</button>
      <button type="button" disabled={index<0||index>=verses.length-1} onClick={()=>{if(index>=0&&index<verses.length-1)select(locationOf(verses[index+1]))}}>Стих →</button>
      <button type="button" onClick={()=>select(locationOf(chosen),"verse")}>В главу ↓</button>
    </div>
    {showNote&&<div className={s.question}><label htmlFor="bible-personal-note">Личное размышление · {label(chosen)}</label><small>Хранится только в этом браузере, не отправляется на сайт. Не записывай чувствительные данные на общем устройстве.</small><textarea id="bible-personal-note" value={note} maxLength={4000} rows={4} onChange={e=>{setNote(e.target.value);setNoteStatus("")}} style={{width:"100%",padding:12,borderRadius:12,background:"var(--surface, transparent)",color:"inherit",font:"inherit",resize:"vertical"}}/><button type="button" onClick={saveNote}>Сохранить заметку</button><small role="status">{noteStatus}</small></div>}
    {showRelated&&topic&&<div className={s.question}><strong>Продолжи исследование</strong>{related[topic.title]?.map(r=><button type="button" key={label(r.place)} onClick={()=>select(r.place)}>{r.title} · {label(r.place)} →</button>)}</div>}
    {reflection!==null&&<div className={s.question} aria-label="Размышление над стихом">
      <div style={{display:"flex",alignItems:"center",gap:10}}><small>Шаг {reflection+1} из {prompts.length}</small><progress aria-label="Шаг размышления" value={reflection+1} max={prompts.length} style={{flex:1,minWidth:0,accentColor:"var(--accent-ink)"}}/></div>
      <p>Остановись на мгновение. Ответь про себя — ничего записывать или отправлять не нужно.</p>
      {reflection>0&&<button type="button" onClick={()=>{setReflection(n=>n===null?null:n-1);reveal()}}>← Предыдущий шаг</button>}
      <button type="button" onClick={()=>{setReflection(n=>n===null||n===prompts.length-1?null:n+1);reveal()}}>{reflection===prompts.length-1?"Вернуться к чтению":"Следующий шаг →"}</button>
    </div>}
    {ask&&topic&&<div className={s.question}>
      {answer!==null&&<strong>{topic.question}</strong>}
      {topic.options.map((option,i)=><button type="button" key={option} disabled={right&&answer!==i}
        aria-pressed={answer===i} onClick={()=>{setAnswer(i);if(i===topic.answer)onComplete(topic.title);reveal()}}>{answer===i?(right?"✓ ":"↻ "):""}{option}</button>)}
      {right&&next&&<button type="button" onClick={()=>{select(locationOf(next));document.getElementById("bible-companion")?.scrollIntoView({block:"start"})}}>Следующая тема · {next.title} →</button>}
      {right&&!next&&<p role="status">Ты прошёл все {readings.length} тем! Возвращайся к Писанию в своём темпе.</p>}
    </div>}
    <ResearchWorkshop chosen={chosen} select={select}/><SermonWorkshop chosen={chosen}/><WordWorkshop chosen={chosen} select={select}/><VersePairWorkshop chosen={chosen} select={select}/>
    <GuideVoice text={ask||reflection!==null?line:rows.map(v=>v.text).join(" ")} onSpeakingChange={setSpeaking} showSettings={false}
      playLabel={ask||reflection!==null?"▶ Послушать Даниила":"▶ Слушать отрывок"}/>
  </>
}

const journeys=[
 {title:"Служение Иисуса",stops:[{name:"Галилея · призвание",book:40,chapter:4,verse:18},{name:"Галилейское озеро · буря",book:41,chapter:4,verse:35},{name:"Иерусалим · омовение ног",book:43,chapter:13,verse:1}]},
 {title:"Путь Павла",stops:[{name:"Дамаск · обращение",book:44,chapter:9,verse:3},{name:"Антиохия · отправление",book:44,chapter:13,verse:1},{name:"Филиппы · молитва в темнице",book:44,chapter:16,verse:25},{name:"Рим · проповедь",book:44,chapter:28,verse:30}]},
 {title:"От обещания к исполнению",stops:[{name:"Обещание Аврааму",book:1,chapter:12,verse:3},{name:"Обещание нового завета",book:24,chapter:31,verse:31},{name:"Новый завет во Христе",book:42,chapter:22,verse:20},{name:"Благословение в вере",book:48,chapter:3,verse:14}]} ,{title:"Жизнь во Христе",stops:[{name:"Новое творение",book:47,chapter:5,verse:17},{name:"Дух усыновления",book:45,chapter:8,verse:15},{name:"Пребывать во Христе",book:43,chapter:15,verse:5}]},
 {title:"Молитва и надежда",stops:[{name:"Отче наш",book:40,chapter:6,verse:9},{name:"Молитва с благодарением",book:50,chapter:4,verse:6},{name:"Живая надежда",book:60,chapter:1,verse:3}]}
]
function ReadingRoutes({select}:{select:Props["select"]}){
 const [route,setRoute]=useState(0),[stop,setStop]=useState<number|null>(null);const journey=journeys[route];
 const [done,setDone]=useState<string[]>([]); const key="ci-bible-route-reading-v1";
 useEffect(()=>{try{const raw:unknown=JSON.parse(localStorage.getItem(key)||"[]");if(Array.isArray(raw))setDone(journeys.flatMap(j=>j.stops.map(v=>j.title+":"+v.name)).filter(k=>raw.includes(k)))}catch{}},[]);
 const completed=journey.stops.filter(v=>done.includes(journey.title+":"+v.name)).length;
 const toggleRead=(name:string)=>{const id=journey.title+":"+name;const values=done.includes(id)?done.filter(v=>v!==id):[...done,id];setDone(values);try{localStorage.setItem(key,JSON.stringify(values))}catch{}};
 return <details style={{border:"1px solid var(--line)",borderRadius:18,padding:12}}><summary style={{cursor:"pointer",fontWeight:700}}>Библейские путешествия и связи</summary><div style={{display:"grid",gap:12,marginTop:12}}><div className={s.actions} role="group" aria-label="Выбрать путешествие">{journeys.map((j,i)=><button type="button" key={j.title} aria-pressed={i===route} onClick={()=>{setRoute(i);setStop(null)}}>{j.title}</button>)}</div><progress aria-label="Прогресс чтения путешествия" value={completed} max={journey.stops.length}/><small>{completed} из {journey.stops.length} прочитано · только на этом устройстве</small><ol style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(min(100%,160px),1fr))",gap:10,padding:0,listStyle:"none"}}>{journey.stops.map((v,i)=><li key={v.name}><button type="button" aria-pressed={stop===i} onClick={()=>{setStop(i);select(locationOf(v))}} style={{width:"100%",minHeight:70,textAlign:"left",padding:12,borderRadius:14,border:"1px solid var(--line)",background:stop===i?"color-mix(in srgb,var(--card),var(--accent-ink) 12%)":"var(--card)",color:"inherit"}}><strong>{i+1}. {v.name}</strong><br/><small>{label(v)} →</small></button><label style={{display:"flex",alignItems:"center",gap:6,padding:6}}><input type="checkbox" checked={done.includes(journey.title+":"+v.name)} onChange={()=>toggleRead(v.name)}/> Прочитано</label></li>)}</ol><small>Схема выбранных событий и тем, не точная географическая карта и не полный исторический маршрут.</small><span role="status">{stop!==null?"Выбран отрывок: "+label(journey.stops[stop]):"Выбери остановку, чтобы открыть Писание."}</span></div></details>
}

// Relative chronology and schematic regional locations; no disputed dates or boundaries.
const atlasPlaces=[
 {name:"Рим",region:"Италия",x:16,y:20,book:44,chapter:28,verse:16,note:"Павел прибывает в Рим."},
 {name:"Филиппы",region:"Македония",x:47,y:26,book:44,chapter:16,verse:12,note:"Павел и его спутники начинают служение в городе."},
 {name:"Антиохия",region:"Сирия",x:78,y:43,book:44,chapter:13,verse:1,note:"Церковь отправляет Варнаву и Павла на служение."},
 {name:"Дамаск",region:"Сирия",x:82,y:65,book:44,chapter:9,verse:3,note:"Павел встречает воскресшего Христа на дороге."},
 {name:"Галилея",region:"Земля Израиля",x:64,y:73,book:40,chapter:4,verse:18,note:"Иисус призывает рыбаков."},
 {name:"Капернаум",region:"Галилея",x:70,y:63,book:40,chapter:4,verse:13,note:"Иисус поселяется в Капернауме."},
 {name:"Вифлеем",region:"Иудея",x:69,y:91,book:42,chapter:2,verse:4,note:"Иосиф и Мария приходят в город Давида."},
 {name:"Иерусалим",region:"Земля Израиля",x:61,y:90,book:44,chapter:2,verse:1,note:"Пятидесятница и начало проповеди Церкви."}
];
const atlasTimeline=[
 {name:"Творение",book:1,chapter:1,verse:1,note:"Бог творит небо и землю."},
 {name:"Завет с Ноем",book:1,chapter:9,verse:11,note:"Бог заключает завет после потопа."},
 {name:"Призвание Авраама",book:1,chapter:12,verse:1,note:"Божье обещание Аврааму."},
 {name:"Иосиф открывается братьям",book:1,chapter:45,verse:5,note:"Иосиф говорит о Божьем промысле и сохранении жизни."},
 {name:"Исход из Египта",book:2,chapter:14,verse:21,note:"Бог избавляет народ из рабства."},
 {name:"Завет на Синае",book:2,chapter:19,verse:5,note:"Бог призывает Израиль хранить завет."},
 {name:"Вступление в землю обетованную",book:6,chapter:3,verse:17,note:"Израиль переходит Иордан."},
 {name:"Помазание Давида",book:9,chapter:16,verse:13,note:"Самуил помазывает Давида."},
 {name:"Освящение храма",book:11,chapter:8,verse:10,note:"Слава Господня наполняет храм."},
 {name:"Падение Иерусалима",book:12,chapter:25,verse:8,note:"Вавилонское войско разрушает город и храм."},
 {name:"Возвращение из плена",book:15,chapter:1,verse:3,note:"Кир разрешает возвратиться для восстановления храма."},
 {name:"Рождение Иисуса",book:42,chapter:2,verse:7,note:"Воплощение и рождение Спасителя."},
 {name:"Крещение Иисуса",book:40,chapter:3,verse:16,note:"Иисус принимает крещение; Дух Божий сходит, и звучит голос Отца."},
 {name:"Призвание учеников",book:40,chapter:4,verse:19,note:"Иисус призывает следовать за Ним."},
 {name:"Нагорная проповедь",book:40,chapter:5,verse:1,note:"Иисус учит учеников и народ о жизни Царства."},
 {name:"Исповедание Петра",book:40,chapter:16,verse:16,note:"Пётр исповедует Иисуса Христом, Сыном Бога Живого."},
 {name:"Преображение",book:40,chapter:17,verse:2,note:"Иисус преображается перед учениками."},
 {name:"Тайная вечеря",book:42,chapter:22,verse:19,note:"Иисус даёт ученикам хлеб и чашу в воспоминание о Нём."},
 {name:"Распятие",book:42,chapter:23,verse:33,note:"Иисус распят на месте, называемом Лобным."},
 {name:"Воскресение",book:42,chapter:24,verse:6,note:"Весть о воскресении Иисуса."},
 {name:"Вознесение",book:44,chapter:1,verse:9,note:"Иисус возносится на глазах учеников."},
 {name:"Пятидесятница",book:44,chapter:2,verse:1,note:"Сошествие Святого Духа."},
 {name:"Свидетельство Стефана",book:44,chapter:7,verse:55,note:"Стефан свидетельствует о славе Божией и Иисусе."},
 {name:"Обращение Савла",book:44,chapter:9,verse:3,note:"Воскресший Христос обращается к Савлу."},
 {name:"Послание на служение",book:44,chapter:13,verse:2,note:"Дух Святой призывает отделить Варнаву и Савла."},
 {name:"Собор в Иерусалиме",book:44,chapter:15,verse:6,note:"Апостолы и пресвитеры обсуждают принятие язычников."},
 {name:"Павел в Риме",book:44,chapter:28,verse:16,note:"Евангелие возвещается в Риме."}
];
function BibleAtlas({select}:{select:Props["select"]}){
 const [mode,setMode]=useState<"map"|"timeline">("map"),[active,setActive]=useState(0),[filter,setFilter]=useState("Все"),[query,setQuery]=useState("");
 const [readEvents,setReadEvents]=useState<string[]>([])
 const group=(book:number)=>book<=39?"Ветхий Завет":book<=43?"Евангелия":"Деяния";
 const list=(mode==="map"?atlasPlaces:atlasTimeline).filter(p=>(filter==="Все"||group(p.book)===filter)&&(mode==="map"||[p.name,p.note,label(p)].some(v=>v.toLowerCase().includes(query.trim().toLowerCase())))),entry=list[active]||list[0];
 const changeMode=(next:"map"|"timeline")=>{setMode(next);setFilter("Все");setQuery("");setActive(0)};
 return <details id="bible-atlas" style={{border:"1px solid var(--line)",borderRadius:20,padding:14}}><summary style={{cursor:"pointer",fontWeight:700}}>Библейский атлас и историческая шкала</summary><div style={{display:"grid",gap:12,marginTop:12}}><div className={s.actions} role="group" aria-label="Режим атласа"><button type="button" aria-pressed={mode==="map"} onClick={()=>changeMode("map")}>География</button><button type="button" aria-pressed={mode==="timeline"} onClick={()=>changeMode("timeline")}>Хронология</button></div><div className={s.actions} role="group" aria-label="Период">{(mode==="map"?["Все","Евангелия","Деяния"]:["Все","Ветхий Завет","Евангелия","Деяния"]).map(p=><button type="button" key={p} aria-pressed={filter===p} onClick={()=>{setFilter(p);setActive(0)}}>{p}</button>)}</div>{mode==="map"&&<div role="group" aria-label="Условная интерактивная карта" style={{height:260,position:"relative",borderRadius:18,overflow:"hidden",background:"linear-gradient(145deg,color-mix(in srgb,var(--card),#76b6d2 22%),color-mix(in srgb,var(--card),#bdba79 35%))"}}>{atlasPlaces.filter(p=>filter==="Все"||group(p.book)===filter).map((p,i)=><button type="button" key={p.name} aria-label={p.name} aria-pressed={i===active} onClick={()=>setActive(i)} style={{position:"absolute",left:p.x+"%",top:Math.min(p.y,85)+"%",transform:"translate(-50%,-50%)",background:i===active?"var(--accent-ink)":"var(--card)",color:i===active?"var(--bg)":"var(--ink)",border:"1px solid var(--line)",borderRadius:"50%",width:36,height:36,display:"grid",placeItems:"center",fontWeight:700}}>{i+1}</button>)}<small style={{position:"absolute",bottom:5,left:8}}>Средиземноморье · условная схема</small></div>}{mode==="timeline"&&<><label style={{display:"grid",gap:4}}>Найти событие<input type="search" value={query} onChange={e=>{setQuery(e.target.value);setActive(0)}} placeholder="Например: воскресение" style={{padding:10,borderRadius:10,border:"1px solid var(--line)",background:"var(--card)",color:"var(--ink)",minWidth:0}}/></label><small role="status">Событий: {list.length}</small><div><small>Изучено событий: {readEvents.length} из {atlasTimeline.length}</small><progress style={{width:"100%"}} aria-label="Изученные события" value={readEvents.length} max={atlasTimeline.length}/></div>{list.length>0?<progress value={active+1} max={list.length} aria-label="Место на исторической шкале" style={{width:"100%"}}/>:<p>События не найдены. Измени запрос или период.</p>}</>}<div className={s.actions} role="group" aria-label={mode==="map"?"Места":"События"}>{list.map((p,i)=><button type="button" key={p.name} aria-pressed={active===i} onClick={()=>setActive(i)}>{i+1}. {mode==="timeline"&&readEvents.includes(p.name)?"✓ ":""}{p.name}</button>)}</div>{entry&&<div className={s.question} aria-live="polite"><small>{group(entry.book)} · {active+1} из {list.length}</small><strong>{entry.name}</strong><p>{entry.note}</p>{mode==="timeline"&&<><p><strong>Вопрос для размышления:</strong> Как это событие связано с предыдущим и что говорит о Божьем действии?</p><label><input type="checkbox" checked={readEvents.includes(entry.name)} onChange={e=>setReadEvents(old=>e.target.checked?[...new Set([...old,entry.name])]:old.filter(name=>name!==entry.name))}/> Изучил событие</label><small>Отметки сохраняются только до закрытия страницы.</small></>}<button type="button" onClick={()=>select(locationOf(entry),"verse")}>Читать {label(entry)} →</button><div className={s.actions}><button type="button" disabled={active===0} onClick={()=>setActive(i=>i-1)}>← Назад</button><button type="button" disabled={active>=list.length-1} onClick={()=>setActive(i=>i+1)}>Далее →</button></div></div>}<small>{mode==="map"?"Положение условное, не используется для навигации и не отображает исторические границы.":"Выбранные события расположены в относительной последовательности библейского повествования, без спорных дат."}</small></div></details>
}

const encyclopedia=[
{"name":"Руфь","book":8,"chapter":1,"verse":16,"note":"Остаётся с Ноеминью и принимает её народ и Бога.","category":"Личности"},{"name":"Иосиф","book":1,"chapter":45,"verse":5,"note":"Открывается братьям в Египте и говорит о Божьем промысле.","category":"Личности"},{"name":"Самуил","book":9,"chapter":3,"verse":10,"note":"Отвечает на призыв Господа в Силоме.","category":"Личности"},{"name":"Есфирь","book":17,"chapter":4,"verse":16,"note":"Просит народ поститься перед её обращением к царю.","category":"Личности"},{"name":"Илия","book":11,"chapter":19,"verse":12,"note":"На Хориве слышит тихое веяние после сильных явлений.","category":"Личности"},{"name":"Даниил","book":27,"chapter":6,"verse":10,"note":"Продолжает молиться Богу несмотря на царский указ.","category":"Личности"},{"name":"Мария, мать Иисуса","book":42,"chapter":1,"verse":38,"note":"Отвечает согласием на весть ангела о рождении Иисуса.","category":"Личности"},{"name":"Иоанн Креститель","book":43,"chapter":1,"verse":29,"note":"Свидетельствует об Иисусе как об Агнце Божьем.","category":"Личности"},{"name":"Мария Магдалина","book":43,"chapter":20,"verse":18,"note":"Возвещает ученикам, что видела воскресшего Господа.","category":"Личности"},{"name":"Стефан","book":44,"chapter":7,"verse":59,"note":"Обращается к Господу Иисусу в конце свидетельства.","category":"Личности"},{"name":"Варнава","book":44,"chapter":11,"verse":23,"note":"Ободряет верующих в Антиохии оставаться верными Господу.","category":"Личности"},{"name":"Лидия","book":44,"chapter":16,"verse":14,"note":"Слушает проповедь Павла; Господь открывает её сердце.","category":"Личности"},
 {name:"Адам",category:"Личности",book:1,chapter:2,verse:7,note:"Первый человек в повествовании о творении."},
 {name:"Авраам",category:"Личности",book:1,chapter:12,verse:1,note:"Бог призывает Авраама оставить родную землю."},
 {name:"Моисей",category:"Личности",book:2,chapter:3,verse:10,note:"Призван вывести Израиль из Египта."},
 {name:"Давид",category:"Личности",book:9,chapter:16,verse:13,note:"Самуил помазывает Давида на царство."},
 {name:"Пётр",category:"Личности",book:40,chapter:4,verse:18,note:"Рыбак, призванный Иисусом стать Его учеником."},
 {name:"Павел",category:"Личности",book:44,chapter:9,verse:3,note:"Встречает воскресшего Христа на дороге в Дамаск."},
 {name:"Вифлеем",category:"Места",book:42,chapter:2,verse:4,note:"Город Давида, куда приходят Иосиф и Мария."},
 {name:"Иерусалим",category:"Места",book:44,chapter:2,verse:1,note:"Место событий Пятидесятницы."},
 {name:"Капернаум",category:"Места",book:40,chapter:4,verse:13,note:"Город, в котором поселился Иисус после ухода из Назарета."},
 {name:"Завет",category:"Темы",book:24,chapter:31,verse:31,note:"Через Иеремию Бог обещает новый завет."},
 {name:"Благодать",category:"Темы",book:49,chapter:2,verse:8,note:"Павел говорит о спасении как о даре Божьем, принимаемом верой."},
 {name:"Воскресение",category:"Темы",book:42,chapter:24,verse:6,note:"Весть о воскресении Иисуса у пустой гробницы."}
];
function BibleEncyclopedia({select}:{select:Props["select"]}){
 const [filter,setFilter]=useState("Все"),[query,setQuery]=useState(""),[testament,setTestament]=useState("Все");
 const norm=(value:string)=>value.toLocaleLowerCase("ru").replace(/ё/g,"е");
 const results=encyclopedia.filter(item=>(filter==="Все"||item.category===filter)&&(testament==="Все"||(testament==="Ветхий Завет"?item.book<=39:item.book>39))&&norm(item.name+" "+item.note).includes(norm(query.trim())));
 return <details style={{border:"1px solid var(--line)",borderRadius:20,padding:14}}><summary style={{cursor:"pointer",fontWeight:700}}>Библейская энциклопедия</summary><div style={{display:"grid",gap:12,marginTop:12}}><label>Поиск по справочнику<input type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Например, Моисей" style={{display:"block",width:"100%",padding:12,border:"1px solid var(--line)",borderRadius:12,background:"var(--card)",color:"inherit"}}/></label><div className={s.actions} role="group" aria-label="Категории">{["Все","Личности","Места","Темы"].map(category=><button type="button" key={category} aria-pressed={filter===category} onClick={()=>setFilter(category)}>{category}</button>)}</div><div className={s.actions} role="group" aria-label="Завет справочника">{["Все","Ветхий Завет","Новый Завет"].map(period=><button type="button" key={period} aria-pressed={testament===period} onClick={()=>setTestament(period)}>{period}</button>)}</div><small role="status">Найдено: {results.length}</small>{results.map(item=><div className={s.question} key={item.name}><strong>{item.name}</strong><small>{item.book<=39?"Ветхий Завет":"Новый Завет"} · {item.category}</small><p>{item.note}</p>{item.category==="Личности"&&<details><summary>Вопрос для размышления</summary><p>Что этот отрывок рассказывает о Божьем деянии и ответе человека? Прочитай контекст, прежде чем делать вывод.</p></details>}<button type="button" onClick={()=>select(locationOf(item),"verse")}>Читать {label(item)} →</button></div>)}{!results.length&&<p>Попробуй другое слово или категорию.</p>}<small>Начальный справочник: краткие пояснения, не замена чтению полного контекста.</small></div></details>
}

const scriptureTrees=[
 {name:"Единение со Христом",root:{book:43,chapter:15,verse:5},branches:[{name:"Жизнь во Христе",book:48,chapter:2,verse:20,note:"Павел описывает жизнь верой в Сына Божьего."},{name:"Новое творение",book:47,chapter:5,verse:17,note:"Новая жизнь связана с пребыванием во Христе."},{name:"Упование славы",book:51,chapter:1,verse:27,note:"Павел говорит о тайне Христа в верующих."}]},
 {name:"Спасение и благодать",root:{book:49,chapter:2,verse:8},branches:[{name:"Оправдание",book:45,chapter:3,verse:24,note:"Спасение даруется через искупление во Христе."},{name:"Обновление",book:56,chapter:3,verse:5,note:"Спасение связано с милостью Божией и обновлением Духом."},{name:"Добрые дела",book:49,chapter:2,verse:10,note:"Добрые дела следуют за новой жизнью во Христе."}]},
 {name:"Дух Святой",root:{book:45,chapter:8,verse:14},branches:[{name:"Утешитель",book:43,chapter:14,verse:26,note:"Иисус обещает, что Дух будет учить учеников."},{name:"Усыновление",book:45,chapter:8,verse:15,note:"Верующие обращаются к Богу как к Отцу."},{name:"Плод Духа",book:48,chapter:5,verse:22,note:"Павел перечисляет плоды жизни в Духе."}]},
 {name:"Любовь и единство",root:{book:43,chapter:13,verse:34},branches:[{name:"Любовь в поступках",book:62,chapter:3,verse:18,note:"Иоанн призывает любить делом и истиной."},{name:"Одно тело",book:46,chapter:12,verse:12,note:"Множество членов образуют одно тело."},{name:"Единство Духа",book:49,chapter:4,verse:3,note:"Павел призывает хранить единство в мире."}]}
,
 {name:"Отец, Сын и Святой Дух",root:{book:40,chapter:28,verse:19},branches:[{name:"Единый Бог",book:5,chapter:6,verse:4,note:"Исповедание единства Бога — основание библейской веры."},{name:"Слово было Бог",book:43,chapter:1,verse:1,note:"Иоанн различает Слово и Бога, одновременно утверждая Божество Слова."},{name:"Дух истины",book:43,chapter:15,verse:26,note:"Иисус говорит о Духе, Который исходит от Отца и свидетельствует о Сыне."}]},
 {name:"Воплощение Христа",root:{book:43,chapter:1,verse:14},branches:[{name:"Образ Божий и образ раба",book:50,chapter:2,verse:6,note:"Павел призывает к смирению, указывая на добровольное уничижение Христа."},{name:"Подлинная человечность",book:58,chapter:2,verse:14,note:"Сын приобщился плоти и крови, чтобы разрушить власть смерти."},{name:"Полнота Божества",book:51,chapter:2,verse:9,note:"Павел свидетельствует о полноте Божества во Христе телесно."}]},
 {name:"Крест и воскресение",root:{book:46,chapter:15,verse:3},branches:[{name:"Примирение с Богом",book:47,chapter:5,verse:19,note:"Павел связывает примирение мира с действием Бога во Христе."},{name:"Победа над смертью",book:46,chapter:15,verse:20,note:"Воскресший Христос назван первенцем из умерших."},{name:"Новая жизнь",book:45,chapter:6,verse:4,note:"Крещение связано со смертью и воскресением Христа и обновлённой жизнью."}]},
 {name:"Церковь и служение",root:{book:49,chapter:4,verse:12},branches:[{name:"Апостольское учение",book:44,chapter:2,verse:42,note:"Первая община пребывала в учении, общении, преломлении хлеба и молитвах."},{name:"Различные дары",book:46,chapter:12,verse:4,note:"Различие даров не отменяет единства одного Духа."},{name:"Любовь как путь",book:46,chapter:13,verse:1,note:"Павел показывает, что духовные дары без любви не достигают своей цели."}]}
];
function ScriptureTree({select}:{select:Props["select"]}){
 const [topic,setTopic]=useState(0),[branch,setBranch]=useState<number|null>(null);
 const [reviewed,setReviewed]=useState<string[]>([]);
 const tree=scriptureTrees[topic],node=branch===null?null:tree.branches[branch];
 const branchKey=node?tree.name+":"+node.name:"";const count=tree.branches.filter(b=>reviewed.includes(tree.name+":"+b.name)).length;
 return <details id="scripture-tree" style={{border:"1px solid var(--line)",borderRadius:20,padding:14}}><summary style={{cursor:"pointer",fontWeight:700}}>Дерево связей Писания</summary><div style={{display:"grid",gap:12,marginTop:12}}><div className={s.actions} role="group" aria-label="Корневые темы">{scriptureTrees.map((item,i)=><button type="button" key={item.name} aria-pressed={topic===i} onClick={()=>{setTopic(i);setBranch(null)}}>{item.name}</button>)}</div><div style={{display:"grid",gap:8,justifyItems:"center",padding:12,border:"1px solid var(--line)",borderRadius:16,background:"var(--card)"}}><button type="button" onClick={()=>select(locationOf(tree.root),"verse")} style={{padding:12,borderRadius:12,border:"1px solid var(--line)",background:"var(--bg)",color:"inherit"}}><strong>{tree.name}</strong><br/>{label(tree.root)} →</button><span aria-hidden="true" style={{color:"var(--muted)"}}>│</span><div style={{width:"100%",display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(min(100%,130px),1fr))",gap:8,borderTop:"1px solid var(--line)",paddingTop:12}}>{tree.branches.map((item,i)=><button type="button" key={item.name} aria-pressed={branch===i} onClick={()=>setBranch(i)} style={{minHeight:70,padding:10,borderRadius:12,border:"1px solid var(--line)",background:branch===i?"color-mix(in srgb,var(--card),var(--accent-ink) 12%)":"var(--bg)",color:"inherit"}}><strong>{reviewed.includes(tree.name+":"+item.name)?"✓ ":""}{item.name}</strong><br/><small>{label(item)}</small></button>)}</div></div><progress aria-label="Изученные ветви темы" value={count} max={tree.branches.length}/><div className={s.question} aria-live="polite">{node?<><strong>{node.name} · {label(node)}</strong><p>{node.note}</p><button type="button" onClick={()=>select(locationOf(node),"verse")}>Читать отрывок →</button><label><input type="checkbox" checked={reviewed.includes(branchKey)} onChange={e=>{const checked=e.target.checked;setReviewed(old=>checked?[...old,branchKey]:old.filter(k=>k!==branchKey))}}/> Прочитал и обдумал отрывок</label><p>Как эта ветвь помогает понять корневую тему? Проверь вывод по контексту обеих глав.</p></>:<p>Выбери ветвь, чтобы увидеть связь с темой.</p>}</div><small>Тематическая подборка, не исчерпывающий перечень параллельных мест. Отметки сохраняются только до закрытия раздела.</small></div></details>
}

const bibleConnections=[
 {name:"Авраам и обещание",steps:[{name:"Призвание Авраама",book:1,chapter:12,verse:1,note:"Бог призывает Аврама выйти из его земли."},{name:"Вера Авраама",book:1,chapter:15,verse:6,note:"Аврам верит Господу."},{name:"Павел об Аврааме",book:45,chapter:4,verse:3,note:"Павел обращается к этому рассказу, объясняя оправдание верой."}]},
 {name:"Моисей и исход",steps:[{name:"Призвание Моисея",book:2,chapter:3,verse:10,note:"Бог посылает Моисея вывести Израиль."},{name:"Пасха",book:2,chapter:12,verse:13,note:"Знак крови связан с избавлением домов Израиля."},{name:"Христос — наша Пасха",book:46,chapter:5,verse:7,note:"Павел применяет образ Пасхи ко Христу."}]},
 {name:"Давид и Мессия",steps:[{name:"Обещание Давиду",book:10,chapter:7,verse:16,note:"Бог даёт обещание о доме и царстве Давида."},{name:"Благовещение",book:42,chapter:1,verse:32,note:"Ангел говорит Марии о престоле Давида."},{name:"Свидетельство Петра",book:44,chapter:2,verse:30,note:"Пётр связывает обещание Давиду с воскресением Христа."}]},
 {name:"Пётр: призвание и служение",steps:[{name:"Следуй за Мною",book:40,chapter:4,verse:19,note:"Иисус призывает рыбаков следовать за Ним."},{name:"Восстановление Петра",book:43,chapter:21,verse:17,note:"Воскресший Иисус поручает Петру заботиться о Его овцах."},{name:"Пятидесятница",book:44,chapter:2,verse:14,note:"Пётр обращается к собравшимся и свидетельствует о Христе."}]},
 {name:"Павел: от встречи к миссии",steps:[{name:"Встреча на дороге",book:44,chapter:9,verse:3,note:"Савл встречает воскресшего Господа."},{name:"Послание на служение",book:44,chapter:13,verse:2,note:"Дух Святой призывает Варнаву и Савла к делу."},{name:"Свидетельство о благодати",book:54,chapter:1,verse:15,note:"Павел говорит о цели пришествия Христа в мир."}]}
] as const
function BibleConnections({select}:{select:Props["select"]}){
 const [topic,setTopic]=useState(0),[step,setStep]=useState(0);const journey=bibleConnections[topic],current=journey.steps[step];
 return <details id="bible-connections" style={{border:"1px solid var(--line)",borderRadius:20,padding:14}}><summary style={{cursor:"pointer",fontWeight:700}}>Связи персонажей и событий</summary><div style={{display:"grid",gap:12,marginTop:12}}><p>Проследи библейскую историю через связанные места Писания. Это тематические маршруты, а не исчерпывающая хронология.</p><div className={s.actions} role="group" aria-label="Библейские маршруты">{bibleConnections.map((j,i)=><button type="button" key={j.name} aria-pressed={topic===i} onClick={()=>{setTopic(i);setStep(0)}}>{j.name}</button>)}</div><div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(min(100%,145px),1fr))",gap:8}}>{journey.steps.map((item,i)=><button key={item.name} type="button" aria-pressed={step===i} onClick={()=>setStep(i)} style={{border:"1px solid var(--line)",borderRadius:14,padding:12,background:step===i?"var(--peach)":"var(--card)",color:"var(--ink)",textAlign:"left",minHeight:70}}><strong>{i+1}. {item.name}</strong><br/><small>{label(item)}</small></button>)}</div><div aria-live="polite" style={{padding:14,borderRadius:14,background:"var(--card)",border:"1px solid var(--line)"}}><strong>{current.name}</strong><p>{current.note}</p><div className={s.actions}><button type="button" onClick={()=>select(locationOf(current),"verse")}>Читать {label(current)} →</button><button type="button" disabled={step===0} onClick={()=>setStep(n=>n-1)}>Назад</button><button type="button" disabled={step===journey.steps.length-1} onClick={()=>setStep(n=>n+1)}>Дальше</button></div></div></div></details>
}


const researchPrompts=[{title:"Наблюдение",question:"Кто говорит, кому и что происходит? Какие слова повторяются?"},{title:"Контекст",question:"Что говорится до и после? Какова основная мысль главы?"},{title:"Смысл",question:"Что текст открывает о Боге и Христе? Чем это подтверждается в самом тексте?"},{title:"Применение",question:"Как ответить верой, любовью и молитвой?"}];
function ResearchWorkshop({chosen,select}:{chosen:Place;select:Props["select"]}){
 const key="ci-bible-research-v1:"+chosen.book+":"+chosen.chapter+":"+chosen.verse;
 const [notes,setNotes]=useState<string[]>(["","","",""]),[status,setStatus]=useState("");
 useEffect(()=>{try{const raw:unknown=JSON.parse(localStorage.getItem(key)||"null");setNotes(researchPrompts.map((_,i)=>Array.isArray(raw)&&typeof raw[i]==="string"?raw[i].slice(0,2000):""))}catch{setNotes(researchPrompts.map(()=>""))}setVerified([]);setStatus("")},[key]);
 const count=notes.filter(x=>x.trim()).length;
 const [lens,setLens]=useState(0);
 const lenses=[{title:"Контекст",question:"Кто говорит, кому и почему? Что происходит до и после отрывка?",ref:"Луки 24:27",place:{book:42,chapter:24,verse:27}},{title:"Христос",question:"Как этот текст связан с личностью и делом Христа? Не навязывай тексту связь, которой в нём нет.",ref:"Иоанна 5:39",place:{book:43,chapter:5,verse:39}},{title:"Жизнь",question:"Что следует изменить в поступках или отношении к ближнему?",ref:"Иакова 1:22",place:{book:59,chapter:1,verse:22}},{title:"Проверка",question:"Как соседние стихи и другие места помогают проверить вывод?",ref:"Деяния 17:11",place:{book:44,chapter:17,verse:11}}];
 const [verified,setVerified]=useState<string[]>([]);
 const checks=["Прочитал отрывок в контексте","Отделил наблюдение от своего вывода","Проверил вывод по другим местам Писания","Сформулировал применение без осуждения"];
 const outline=["Исследование · "+label(chosen),...researchPrompts.map((p,i)=>p.title+"\n"+notes[i])].join("\n\n");
 const save=()=>{try{if(count)localStorage.setItem(key,JSON.stringify(notes));else localStorage.removeItem(key);setStatus("Сохранено только в этом браузере.")}catch{setStatus("Не удалось сохранить.")}};
 return <details style={{border:"1px solid var(--line)",borderRadius:18,padding:14}}><summary style={{cursor:"pointer",fontWeight:700}}>Мастерская исследования · {label(chosen)}</summary><div style={{display:"grid",gap:12,marginTop:12}}><p>Читай главу целиком и различай наблюдение, толкование и применение. Это твои заметки, не автоматическое толкование.</p><div className={s.question}><strong>Четыре взгляда на текст</strong><div className={s.actions} role="group" aria-label="Ракурс исследования">{lenses.map((item,i)=><button type="button" key={item.title} aria-pressed={lens===i} onClick={()=>setLens(i)}>{item.title}</button>)}</div><p aria-live="polite">{lenses[lens].question}</p><small>Методический ориентир, не параллельная ссылка к каждому стиху.</small><button type="button" onClick={()=>select(lenses[lens].place,"verse")}>Прочитать {lenses[lens].ref} →</button></div><button type="button" onClick={()=>select(locationOf(chosen),"verse")}>Открыть текст главы ↓</button><progress aria-label="Заполнено этапов исследования" value={count} max={4} style={{width:"100%",accentColor:"var(--accent-ink)"}}/>{researchPrompts.map((p,i)=><label key={p.title} className={s.question}><strong>{p.title}</strong><small>{p.question}</small><textarea rows={3} maxLength={2000} value={notes[i]} onChange={e=>{setNotes(old=>old.map((v,j)=>j===i?e.target.value:v));setVerified([]);setStatus("")}} style={{width:"100%",padding:10,borderRadius:12,background:"var(--card)",color:"inherit",font:"inherit",resize:"vertical"}}/></label>)}<div className={s.question}><strong>Проверка исследования</strong>{checks.map(check=><label key={check} style={{display:"flex",alignItems:"center",gap:10,minHeight:44}}><input type="checkbox" checked={verified.includes(check)} onChange={e=>setVerified(old=>e.target.checked?[...old,check]:old.filter(v=>v!==check))}/>{check}</label>)}<progress aria-label="Самопроверка исследования" value={verified.length} max={checks.length} style={{width:"100%"}}/><small role="status">Проверено: {verified.length} из {checks.length}. Это личная самопроверка, не оценка веры.</small></div><details><summary>Предпросмотр исследования</summary><textarea aria-label="Готовое исследование" readOnly value={outline} rows={8} style={{width:"100%",boxSizing:"border-box"}}/></details><small>Текст не отправляется на сервер. Не записывай личные данные на общем устройстве.</small><div className={s.actions}><button type="button" onClick={save}>Сохранить исследование</button><button type="button" disabled={!count} onClick={async()=>{try{await navigator.clipboard.writeText(outline);setStatus("Исследование скопировано.")}catch{setStatus("Скопируй текст вручную из предпросмотра.")}}}>Копировать исследование</button><button type="button" onClick={()=>{setNotes(["","","",""]);setVerified([]);setStatus("Черновик очищен. Для удаления сохранённых заметок нажми «Сохранить исследование».")}}>Очистить черновик</button></div><small role="status">{status}</small></div></details>
}

function SermonWorkshop({chosen}:{chosen:Place}){
 const key="ci-sermon-v1:"+chosen.book+":"+chosen.chapter+":"+chosen.verse
 const headings=["Вступление и вопрос","Контекст Писания","Главная мысль о Христе","Практическое применение","Заключение и молитва"]
 const [audience,setAudience]=useState<"youth"|"church">("youth"),[topic,setTopic]=useState(""),[parts,setParts]=useState<string[]>(["","","","",""]),[status,setStatus]=useState("")
 const minutes=audience==="youth"?[4,6,9,7,4]:[5,10,15,10,5]
 useEffect(()=>{setAudience("youth");setTopic("");setParts(["","","","",""]);setStatus("");try{const saved=JSON.parse(localStorage.getItem(key)||"null");if(saved){setAudience(saved.audience==="church"?"church":"youth");setTopic(typeof saved.topic==="string"?saved.topic:"");setParts(headings.map((_,i)=>typeof saved.parts?.[i]==="string"?saved.parts[i]:""))}}catch{}},[key])
 const outline=[topic||"Конспект проповеди",label(chosen),audience==="youth"?"Молодёжь · 30 мин":"Церковь · 45 мин",...headings.map((h,i)=>h+" ("+minutes[i]+" мин)\n"+parts[i])].join("\n\n")
 return <details style={{padding:12,border:"1px solid var(--border, currentColor)",borderRadius:16}}><summary style={{cursor:"pointer",fontWeight:700}}>Мастерская проповеди · {label(chosen)}</summary><div style={{display:"grid",gap:12,marginTop:12}}><p>Исследуй контекст, сформулируй главную мысль и проверь выводы по Писанию. Конспект создаёшь ты.</p><label>Для кого<select value={audience} onChange={e=>{setAudience(e.target.value==="church"?"church":"youth");setStatus("")}} style={{width:"100%",minHeight:44}}><option value="youth">Молодёжь — 30 минут</option><option value="church">Церковь — 45 минут</option></select></label><label>Тема<input value={topic} onChange={e=>{setTopic(e.target.value);setStatus("")}} style={{width:"100%",minHeight:44}}/></label><div style={{display:"flex",height:10,borderRadius:6,overflow:"hidden"}} aria-hidden="true">{minutes.map((m,i)=><span key={i} style={{flex:m,background:"var(--accent-ink)",opacity:0.35+i*0.15,borderInlineEnd:"2px solid transparent"}}/>)}</div>{headings.map((h,i)=><label key={h}>{h} · {minutes[i]} мин<textarea rows={3} value={parts[i]} onChange={e=>{setParts(old=>old.map((p,j)=>j===i?e.target.value:p));setStatus("")}} style={{width:"100%",boxSizing:"border-box",resize:"vertical"}}/></label>)}<div className={s.row} style={{flexWrap:"wrap"}}><button type="button" onClick={()=>{try{localStorage.setItem(key,JSON.stringify({audience,topic,parts}));setStatus("Конспект сохранён на этом устройстве.")}catch{setStatus("Не удалось сохранить.")}}}>Сохранить</button><button type="button" onClick={async()=>{try{await navigator.clipboard.writeText(outline);setStatus("Конспект скопирован.")}catch{setStatus("Скопируй конспект из поля ниже вручную.")}}}>Копировать</button></div><details><summary>Предпросмотр конспекта</summary><textarea aria-label="Готовый конспект" readOnly value={outline} rows={10} style={{width:"100%",boxSizing:"border-box"}}/></details><small role="status">{status}</small><small>Без отправки на сервер. Проверяй толкование и источники перед проповедью.</small></div></details>
}

const wordCards=[{"word":"χάρις","latin":"charis","language":"Греческий","gloss":"благодать, милость","ref":"Ефесянам 2:8","place":{"book":49,"chapter":2,"verse":8},"question":"Как Павел связывает благодать, веру и спасение?"},{"word":"πίστις","latin":"pistis","language":"Греческий","gloss":"вера, доверие","ref":"Евреям 11:1","place":{"book":58,"chapter":11,"verse":1},"question":"Что говорится о вере в этой главе?"},{"word":"ἀγάπη","latin":"agapē","language":"Греческий","gloss":"любовь","ref":"1 Коринфянам 13:4","place":{"book":46,"chapter":13,"verse":4},"question":"Какими действиями описана любовь?"},{"word":"λόγος","latin":"logos","language":"Греческий","gloss":"слово, речь","ref":"Иоанна 1:1","place":{"book":43,"chapter":1,"verse":1},"question":"Что пролог Иоанна говорит о Слове?"},{"word":"שָׁלוֹם","latin":"shalom","language":"Еврейский","gloss":"мир, благополучие","ref":"Числа 6:26","place":{"book":4,"chapter":6,"verse":26},"question":"Как мир связан с благословением?"},{"word":"חֶסֶד","latin":"chesed","language":"Еврейский","gloss":"милость, верная любовь","ref":"Исход 34:6","place":{"book":2,"chapter":34,"verse":6},"question":"Какими словами Господь открывает Свой характер?"},{"word":"רוּחַ","latin":"ruach","language":"Еврейский","gloss":"дух, ветер, дыхание","ref":"Бытие 1:2","place":{"book":1,"chapter":1,"verse":2},"question":"Как употреблено слово в повествовании о творении?"},{"word":"אֱמוּנָה","latin":"emunah","language":"Еврейский","gloss":"верность, стойкость","ref":"Аввакум 2:4","place":{"book":35,"chapter":2,"verse":4},"question":"Как противопоставлены праведный и надменный?"}]
function WordWorkshop({chosen,select}:{chosen:Place;select:Props["select"]}){
 const [query,setQuery]=useState("");const [language,setLanguage]=useState("Все");const [selected,setSelected]=useState<string|null>(null)
 const current=wordCards.find(w=>w.word===selected);const norm=(s:string)=>s.normalize("NFD").replace(/\p{M}/gu,"").toLowerCase();const found=wordCards.filter(w=>(language==="Все"||w.language===language)&&norm([w.word,w.latin,w.gloss,w.ref].join(" ")).includes(norm(query.trim()))).sort((a,b)=>Number(b.place.book===chosen.book&&b.place.chapter===chosen.chapter)-Number(a.place.book===chosen.book&&a.place.chapter===chosen.chapter));
 return <details style={{padding:12,border:"1px solid var(--border,currentColor)",borderRadius:16}}><summary style={{cursor:"pointer",fontWeight:700}}>Мастерская библейских слов</summary><div style={{display:"grid",gap:10,marginTop:12}}><p>Небольшой учебный словарь. Значение слова зависит от употребления; один русский эквивалент не заменяет толкования в контексте.</p><label>Поиск слова<input value={query} onChange={e=>{setQuery(e.target.value);setSelected(null)}} placeholder="Например: благодать, logos" style={{width:"100%",minHeight:44,boxSizing:"border-box"}}/></label><div className={s.row} style={{flexWrap:"wrap"}}>{["Все","Греческий","Еврейский"].map(l=><button type="button" key={l} aria-pressed={language===l} onClick={()=>{setLanguage(l);setSelected(null)}}>{l}</button>)}</div><small role="status">Найдено: {found.length}</small><div className={s.topics}>{found.map(w=><button type="button" key={w.word} aria-pressed={selected===w.word} onClick={()=>setSelected(w.word)}><span lang={w.language==="Греческий"?"el":"he"} dir={w.language==="Еврейский"?"rtl":"ltr"} style={{fontSize:"1.4rem"}}>{w.word}</span><span>{w.latin} · {w.gloss}</span><small>{w.ref}</small></button>)}</div>{current&&<div aria-live="polite" style={{display:"grid",gap:8,padding:12,border:"1px solid var(--line)",borderRadius:12}}><strong>{current.word} · {current.latin}</strong><p>{current.gloss}. {current.question}</p><button type="button" onClick={()=>select(current.place)}>Читать {current.ref} →</button></div>}<small>Это начальная подборка, не морфологическая разметка текста и не полный лексикон.</small></div></details>
}

const versePairs=[
 {name:"Сын Божий",a:{book:43,chapter:1,verse:14},b:{book:58,chapter:1,verse:3},why:"Пролог Иоанна и начало Послания к Евреям свидетельствуют о Сыне",prompt:"Что каждый автор говорит о Сыне и Его отношении к Богу?"},
 {name:"Усыновление",a:{book:45,chapter:8,verse:15},b:{book:48,chapter:4,verse:6},why:"Павел связывает усыновление с действием Духа",prompt:"Как оба отрывка описывают обращение к Отцу?"},
 {name:"Один Дух, одно тело",a:{book:46,chapter:12,verse:13},b:{book:49,chapter:4,verse:4},why:"Единство верующих и разнообразие даров",prompt:"Как контекст двух глав связывает единство с отношением к другим людям?"},
 {name:"Новая жизнь",a:{book:45,chapter:6,verse:4},b:{book:51,chapter:3,verse:1},why:"Смерть и воскресение Христа как основание новой жизни",prompt:"К каким конкретным поступкам призывают авторы в этих главах?"},
 {name:"Лоза и плод",a:{book:43,chapter:15,verse:5},b:{book:48,chapter:5,verse:22},why:"Пребывание во Христе и плод Духа",prompt:"Как оба отрывка описывают источник плода?"},
 {name:"Обещание и исполнение",a:{book:23,chapter:7,verse:14},b:{book:40,chapter:1,verse:23},why:"Матфей связывает событие рождения Иисуса с пророчеством Исаии",prompt:"Как евангелист объясняет имя Еммануил?"},
 {name:"Вера и дела",a:{book:49,chapter:2,verse:8},b:{book:59,chapter:2,verse:17},why:"Благодать и проявление веры в поступках",prompt:"Какие разные вопросы рассматриваются в этих главах?"},
 {name:"Любовь к ближнему",a:{book:3,chapter:19,verse:18},b:{book:42,chapter:10,verse:27},why:"Заповедь любви и её место в разговоре Иисуса",prompt:"Что притча в Луки 10 помогает увидеть на практике?"},
 {name:"Воскресение и надежда",a:{book:43,chapter:11,verse:25},b:{book:46,chapter:15,verse:20},why:"Христос и надежда воскресения",prompt:"Как слова Иисуса связаны с утверждением Павла?"},
 {name:"Молитва и мир",a:{book:50,chapter:4,verse:6},b:{book:43,chapter:14,verse:27},why:"Молитва и мир, который даёт Христос",prompt:"Как контекст каждого отрывка раскрывает смысл мира?"}
];
function VersePairWorkshop({chosen,select}:{chosen:Place;select:Props["select"]}){
 const [query,setQuery]=useState(""); const [selected,setSelected]=useState("");
 const [observations,setObservations]=useState<Record<string,{first:string;second:string;conclusion:string}>>({});
 const matches=versePairs.filter(p=>[p.name,p.why,label(p.a),label(p.b)].join(" ").toLowerCase().includes(query.trim().toLowerCase()));
 const near=(p:typeof versePairs[number])=>[p.a,p.b].some(v=>v.book===chosen.book&&v.chapter===chosen.chapter);
 const sorted=[...matches].sort((a,b)=>Number(near(b))-Number(near(a))); const pair=sorted.find(p=>p.name===selected)||sorted[0];
 return <details style={{border:"1px solid var(--line)",borderRadius:18,padding:14}}><summary style={{cursor:"pointer",fontWeight:700}}>Сравнение связанных отрывков</summary><div style={{display:"grid",gap:12,marginTop:12}}><label>Найти тему или ссылку<input type="search" value={query} onChange={e=>{setQuery(e.target.value);setSelected("")}} style={{width:"100%",minHeight:44,boxSizing:"border-box"}} placeholder="Например: воскресение"/></label><div className={s.actions}>{sorted.map(p=><button type="button" key={p.name} aria-pressed={p.name===pair?.name} onClick={()=>setSelected(p.name)}>{p.name}{near(p)?" · рядом":""}</button>)}</div>{pair?<div className={s.question}><strong aria-live="polite">{pair.name}</strong><p>{pair.why}</p><div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(min(100%,150px),1fr))",gap:8}}>{[pair.a,pair.b].map((v,i)=><button type="button" key={i} onClick={()=>select(locationOf(v),"verse")} style={{minHeight:52}}>{label(v)} →</button>)}</div><p>{pair.prompt}</p><fieldset style={{display:"grid",gap:10,border:"1px solid var(--line)",borderRadius:12,padding:12,minWidth:0}}><legend>Лаборатория сравнения</legend>{([["first","Что говорит "+label(pair.a)+" в контексте?"],["second","Что говорит "+label(pair.b)+" в контексте?"],["conclusion","Что объединяет отрывки, а в чём они различаются?"]] as const).map(([field,prompt])=><label key={field}>{prompt}<textarea rows={3} maxLength={1500} value={observations[pair.name]?.[field]||""} onChange={e=>{const value=e.target.value;setObservations(old=>({...old,[pair.name]:{...(old[pair.name]??{first:"",second:"",conclusion:""}),[field]:value}}))}} style={{width:"100%",boxSizing:"border-box",resize:"vertical"}}/></label>)}<progress aria-label="Заполненные наблюдения" value={(["first","second","conclusion"] as const).filter(field=>Boolean(observations[pair.name]?.[field]?.trim())).length} max={3}/><small>Черновики отдельных тем остаются в памяти этой страницы и исчезнут при её закрытии.</small><button type="button" onClick={()=>setObservations(old=>({...old,[pair.name]:{first:"",second:"",conclusion:""}}))}>Очистить наблюдения этой темы</button></fieldset></div>:<p role="status">Нет подходящих связей в этой подборке.</p>}<small>Подборка из {versePairs.length} тематических параллелей для изучения, не полный список перекрёстных ссылок. Читай обе главы в контексте.</small></div></details>
}

const doctrineNodes=[
 {name:"Христос",text:"Сын Божий, воплотившийся ради нашего спасения.",place:{book:43,chapter:1,verse:14},links:[{to:1,why:"Сын открывает Отца"},{to:2,why:"Смерть и воскресение Христа — основание спасения"},{to:3,why:"Дух прославляет Христа"}]},
 {name:"Отец",text:"Отец посылает Сына и даёт верующим усыновление.",place:{book:48,chapter:4,verse:4},links:[{to:0,why:"Отец посылает Сына"},{to:3,why:"Дух Сына взывает к Отцу"},{to:4,why:"Усыновление — дар Божий"}]},
 {name:"Спасение",text:"Спасение по благодати через веру, а не заслуги.",place:{book:49,chapter:2,verse:8},links:[{to:0,why:"Спасение во Христе"},{to:4,why:"Новая жизнь — следствие благодати"}]},
 {name:"Святой Дух",text:"Святой Дух действует в верующих и ведёт их к истине.",place:{book:43,chapter:16,verse:13},links:[{to:0,why:"Дух свидетельствует о Сыне"},{to:1,why:"Дух усыновления"},{to:4,why:"Плод Духа"},{to:5,why:"Один Дух объединяет тело Христово"}]},
 {name:"Новая жизнь",text:"Верующий призван жить любовью и пребывать во Христе.",place:{book:47,chapter:5,verse:17},links:[{to:2,why:"Новая жизнь — не награда за заслуги"},{to:3,why:"Жизнь в Духе"},{to:5,why:"Любовь к братьям и сёстрам"}]},
 {name:"Церковь",text:"Верующие составляют одно тело во Христе.",place:{book:46,chapter:12,verse:13},links:[{to:0,why:"Христос — глава Церкви"},{to:3,why:"Единство в одном Духе"},{to:4,why:"Служение ближнему"}]}
];
function DoctrineMap({select}:{select:Props["select"]}){
 const [active,setActive]=useState(0),[trail,setTrail]=useState<number[]>([0]);const node=doctrineNodes[active];
 function visit(index:number){setActive(index);setTrail(old=>old.at(-1)===index?old:[...old,index].slice(-8))}
 return <details id="doctrine-map" style={{padding:14,border:"1px solid var(--line)",borderRadius:18}}><summary style={{cursor:"pointer",fontWeight:700}}>Карта богословских связей</summary><div style={{display:"grid",gap:12,marginTop:12}}><p>Проследи, как темы Писания связаны со Христом. Это учебная карта, а не исчерпывающее изложение догматики.</p><div className={s.topics} role="group" aria-label="Темы богословской карты">{doctrineNodes.map((n,i)=><button type="button" key={n.name} aria-pressed={i===active} onClick={()=>visit(i)}><strong>{n.name}</strong><small>{i===active?"Выбрано":node.links.some(l=>l.to===i)?"Связанная тема":"Исследовать"}</small></button>)}</div><div className={s.question}><strong aria-live="polite">{node.name}</strong><p>{node.text}</p><button type="button" onClick={()=>select(node.place,"verse")}>Читать {label(node.place)} →</button><small>Связи с другими темами</small>{node.links.map(link=><button type="button" key={link.to} onClick={()=>visit(link.to)} style={{textAlign:"start",minHeight:44}}>{doctrineNodes[link.to].name} · {link.why} →</button>)}</div><DoctrineStudy active={active} select={select}/><small aria-live="polite">Маршрут: {trail.map(i=>doctrineNodes[i].name).join(" → ")}</small><div className={s.actions}><button type="button" disabled={trail.length<2} onClick={()=>{setActive(trail[trail.length-2]);setTrail(old=>old.slice(0,-1))}}>← Предыдущая тема</button><button type="button" onClick={()=>{setActive(0);setTrail([0])}}>Ко Христу</button></div><small>Читай главы целиком. Связи — тематические пояснения, не дословные цитаты.</small></div></details>
}

const doctrineStudy=[
 {refs:[{book:43,chapter:1,verse:1},{book:50,chapter:2,verse:6},{book:58,chapter:2,verse:14}],question:"Как эти тексты раскрывают Божество и подлинное человечество Христа?"},
 {refs:[{book:43,chapter:14,verse:9},{book:45,chapter:8,verse:15},{book:49,chapter:1,verse:3}],question:"Как Отец открывается через Сына и как верующие обращаются к Нему?"},
 {refs:[{book:45,chapter:3,verse:24},{book:45,chapter:5,verse:8},{book:56,chapter:3,verse:5}],question:"Что эти тексты говорят о Божьей инициативе, милости и оправдании?"},
 {refs:[{book:43,chapter:14,verse:16},{book:45,chapter:8,verse:26},{book:48,chapter:5,verse:22}],question:"Какие действия Святого Духа описаны в каждом отрывке?"},
 {refs:[{book:45,chapter:6,verse:4},{book:51,chapter:3,verse:1},{book:43,chapter:15,verse:5}],question:"Как воскресение и пребывание во Христе связаны с образом жизни верующего?"},
 {refs:[{book:49,chapter:4,verse:4},{book:46,chapter:12,verse:12},{book:44,chapter:2,verse:42}],question:"Как в этих главах раскрываются единство, общение и служение Церкви?"}
];
function DoctrineStudy({active,select}:{active:number;select:Props["select"]}){
 const [marked,setMarked]=useState<Record<number,number[]>>({}),[notes,setNotes]=useState<Record<number,string>>({});
 const entry=doctrineStudy[active],done=marked[active]??[];
 return <fieldset style={{display:"grid",gap:10,minWidth:0,border:"1px solid var(--line)",borderRadius:14,padding:12}}><legend>Углубить тему</legend><p>{entry.question}</p><progress aria-label="Прочитанные отрывки темы" value={done.length} max={entry.refs.length}/>{entry.refs.map((ref,i)=><div key={label(ref)} style={{display:"flex",flexWrap:"wrap",gap:8,alignItems:"center"}}><button type="button" onClick={()=>select(ref,"verse")}>{label(ref)} →</button><label style={{display:"flex",gap:8,alignItems:"center",minHeight:44}}><input type="checkbox" checked={done.includes(i)} onChange={e=>{const checked=e.target.checked;setMarked(old=>({...old,[active]:checked?[...(old[active]??[]),i]:(old[active]??[]).filter(n=>n!==i)}))}}/>Прочитал</label></div>)}<label>Мой вывод<textarea rows={3} maxLength={1500} value={notes[active]??""} onChange={e=>{const text=e.target.value;setNotes(old=>({...old,[active]:text}))}} style={{width:"100%",boxSizing:"border-box",resize:"vertical"}}/></label><small>У каждой темы свой черновик. Заметки и отметки остаются в памяти страницы; не отправляются на сервер.</small><button type="button" onClick={()=>{setMarked(old=>({...old,[active]:[]}));setNotes(old=>({...old,[active]:""}))}}>Очистить исследование темы</button></fieldset>
}

const christTeachings=[
 {name:"Блаженства",refs:[{book:40,chapter:5,verse:3},{book:40,chapter:5,verse:10}],question:"Что Иисус называет блаженством?",context:"Начало Нагорной проповеди раскрывает ценности Царства, отличные от человеческого успеха.",apply:"Где мне сегодня особенно нужна Божия милость?"},
 {name:"Любовь к врагам",refs:[{book:40,chapter:5,verse:44},{book:42,chapter:6,verse:35}],question:"Как любовь отражает милосердие Отца?",context:"Иисус призывает учеников не ограничивать любовь взаимностью.",apply:"За кого я могу помолиться, сохраняя разумные границы?"},
 {name:"Молитва Отцу",refs:[{book:40,chapter:6,verse:9},{book:42,chapter:11,verse:2}],question:"Какие прошения Иисус ставит в начале молитвы?",context:"В обеих главах молитва обращена к Отцу, а не к впечатлению окружающих.",apply:"Как я могу сделать сегодня паузу для молитвы?"},
 {name:"Служение",refs:[{book:41,chapter:10,verse:45},{book:43,chapter:13,verse:14}],question:"Как Христос объясняет величие через служение?",context:"В Марка 10 спор о первенстве получает ответ в примере Сына Человеческого; в Иоанна 13 Иисус омывает ноги ученикам.",apply:"Какой простой поступок любви я могу совершить?"},
 {name:"Пребывание во Христе",refs:[{book:43,chapter:15,verse:5},{book:43,chapter:15,verse:12}],question:"Как связаны пребывание, плод и любовь?",context:"Образ лозы и ветвей показывает зависимость учеников от Христа, а не самостоятельное достижение плода.",apply:"Где мне важно довериться Христу вместо попытки всё сделать самому?"}
];
function ChristTeaching({select}:{select:Props["select"]}){const [current,setCurrent]=useState(0),[revealed,setRevealed]=useState<number[]>([]),[notes,setNotes]=useState<Record<number,string>>({});const item=christTeachings[current];return <details id="christ-teaching" data-ci-study-workspace="true" style={{padding:14,border:"1px solid var(--line)",borderRadius:18}}><summary style={{cursor:"pointer",fontWeight:700}}>Мастерская учения Христа</summary><div style={{display:"grid",gap:12,marginTop:12}}><div className={s.topics} role="group" aria-label="Учение Христа">{christTeachings.map((topic,i)=><button type="button" key={topic.name} aria-pressed={i===current} onClick={()=>setCurrent(i)}>{topic.name}</button>)}</div><div className={s.question}><strong>{item.name}</strong><p>{item.question}</p><div className={s.actions}>{item.refs.map(ref=><button type="button" key={label(ref)} onClick={()=>select(ref,"verse")}>{label(ref)} →</button>)}</div><button type="button" aria-expanded={revealed.includes(current)} onClick={()=>setRevealed(old=>old.includes(current)?old.filter(i=>i!==current):[...old,current])}>{revealed.includes(current)?"Скрыть контекст":"Открыть контекст"}</button>{revealed.includes(current)&&<p>{item.context}</p>}<label>{item.apply}<textarea rows={3} maxLength={1500} value={notes[current]??""} onChange={e=>{const value=e.target.value;setNotes(old=>({...old,[current]:value}))}} style={{width:"100%",boxSizing:"border-box",resize:"vertical"}}/></label><button type="button" onClick={()=>setNotes(old=>({...old,[current]:""}))}>Очистить мой ответ</button></div><small>Пояснения — учебные пересказы, не цитаты. Ответы остаются только в памяти открытой страницы.</small></div></details>}

const apostleStudies=[
 {name:"Павел · благодать",refs:[{book:49,chapter:2,verse:8},{book:56,chapter:3,verse:5}],context:"Оба послания подчёркивают Божию инициативу в спасении, а не человеческие заслуги.",question:"Как спасение по благодати связано с добрыми делами в контексте этих глав?"},
 {name:"Павел · единство",refs:[{book:46,chapter:12,verse:12},{book:49,chapter:4,verse:1}],context:"Павел говорит об одном теле Христовом и разнообразии служения.",question:"Как смирение и взаимная забота помогают сохранять единство?"},
 {name:"Пётр · живая надежда",refs:[{book:60,chapter:1,verse:3},{book:60,chapter:2,verse:9}],context:"Первое послание Петра связывает надежду с воскресением Иисуса и призванием Божьего народа.",question:"Как надежда воскресения меняет понимание призвания верующих?"},
 {name:"Иоанн · любовь",refs:[{book:62,chapter:4,verse:9},{book:62,chapter:4,verse:19}],context:"Любовь верующих отвечает на любовь Бога, явленную в послании Сына.",question:"Как любовь Бога становится основанием любви к ближнему?"},
 {name:"Иаков · деятельная вера",refs:[{book:59,chapter:1,verse:22},{book:59,chapter:2,verse:14}],context:"Иаков обращается к исполнению слова и проверяет заявленную веру её плодами.",question:"Как услышанное слово отражается в повседневных поступках?"},
 {name:"Иуда · верность",refs:[{book:65,chapter:1,verse:3},{book:65,chapter:1,verse:20}],context:"Иуда призывает хранить веру, молиться в Святом Духе и ожидать милости Христа.",question:"Как верность истине соединяется с милостью к другим в заключении послания?"}
];
function ApostleWorkshop({select}:{select:Props["select"]}){const [current,setCurrent]=useState(0),[marks,setMarks]=useState<Record<number,number[]>>({}),[notes,setNotes]=useState<Record<number,string>>({});const item=apostleStudies[current],done=marks[current]??[];return <details id="apostle-workshop" data-ci-study-workspace="true" style={{padding:14,border:"1px solid var(--line)",borderRadius:18}}><summary style={{cursor:"pointer",fontWeight:700}}>Исследуем учение апостолов</summary><div style={{display:"grid",gap:12,marginTop:12}}><div className={s.topics} role="group" aria-label="Темы апостольских посланий">{apostleStudies.map((topic,i)=><button type="button" key={topic.name} aria-pressed={i===current} onClick={()=>setCurrent(i)}>{topic.name}{marks[i]?.length===topic.refs.length?" ✓":""}</button>)}</div><div className={s.question}><strong>{item.name}</strong><p>{item.context}</p><progress aria-label="Прочитанные апостольские отрывки" value={done.length} max={item.refs.length}/>{item.refs.map((ref,i)=><div key={label(ref)} style={{display:"flex",flexWrap:"wrap",gap:8,alignItems:"center"}}><button type="button" onClick={()=>select(ref,"verse")}>{label(ref)} →</button><label style={{display:"flex",gap:8,alignItems:"center",minHeight:44}}><input type="checkbox" checked={done.includes(i)} onChange={e=>{const checked=e.target.checked;setMarks(old=>({...old,[current]:checked?[...new Set([...(old[current]??[]),i])]:(old[current]??[]).filter(n=>n!==i)}))}}/>Прочитал отрывок</label></div>)}<label>{item.question}<textarea rows={3} maxLength={1500} value={notes[current]??""} onChange={e=>{const value=e.target.value;setNotes(old=>({...old,[current]:value}))}} style={{width:"100%",boxSizing:"border-box",resize:"vertical"}}/></label><button type="button" onClick={()=>{setMarks(old=>({...old,[current]:[]}));setNotes(old=>({...old,[current]:""}))}}>Очистить текущую тему</button></div><small>Пояснения — краткий учебный пересказ. Читай главы целиком. Отметки и заметки не отправляются на сервер и исчезнут при закрытии страницы.</small></div></details>}

const christTypes=[
 {name:"Адам и Христос",old:{book:1,chapter:3,verse:17},nt:{book:45,chapter:5,verse:14},context:"Павел прямо называет Адама образом будущего. Он противопоставляет непослушание одного послушанию Христа.",question:"Как Павел объясняет различие между действием греха и даром благодати?"},
 {name:"Пасхальный агнец",old:{book:2,chapter:12,verse:5},nt:{book:46,chapter:5,verse:7},context:"Исход описывает Пасху Израиля. Павел называет Христа нашей Пасхой и призывает общину к искренности и истине.",question:"Как образ Пасхи связан с призывом Павла к новой жизни?"},
 {name:"Медный змей",old:{book:4,chapter:21,verse:8},nt:{book:43,chapter:3,verse:14},context:"Иисус сопоставляет вознесение змея в пустыне с вознесением Сына Человеческого.",question:"Как в беседе с Никодимом раскрывается связь веры и вечной жизни?"},
 {name:"Манна",old:{book:2,chapter:16,verse:15},nt:{book:43,chapter:6,verse:32},context:"В Евангелии от Иоанна Иисус говорит о подлинном хлебе с небес и называет Себя хлебом жизни.",question:"В чём различие между манной в пустыне и хлебом жизни?"},
 {name:"Мелхиседек",old:{book:1,chapter:14,verse:18},nt:{book:58,chapter:7,verse:1},context:"Послание к Евреям рассматривает Мелхиседека в связи со священством Христа и его непреходящим характером.",question:"Почему автор подчёркивает превосходство священства Христа?"},
 {name:"Знамение Ионы",old:{book:32,chapter:2,verse:1},nt:{book:40,chapter:12,verse:40},context:"Иисус сравнивает пребывание Ионы во чреве рыбы с пребыванием Сына Человеческого в сердце земли. Это связь, названная Самим Иисусом.",question:"Как знамение Ионы связано с призывом к покаянию в этой главе?"}
];
function ChristTypes({select}:{select:Props["select"]}){const [current,setCurrent]=useState(0),[marks,setMarks]=useState<Record<number,number[]>>({}),[notes,setNotes]=useState<Record<number,string>>({}),[show,setShow]=useState<number[]>([]);const item=christTypes[current],done=marks[current]??[];return <details id="christ-types" data-ci-study-workspace="true" style={{padding:14,border:"1px solid var(--line)",borderRadius:18}}><summary style={{cursor:"pointer",fontWeight:700}}>Прообразы Христа в Писании</summary><div style={{display:"grid",gap:12,marginTop:12}}><p>Исследуй связи, которые обозначены в самом Новом Завете. Сначала прочитай оба текста в контексте глав.</p><div className={s.topics} role="group" aria-label="Прообразы Христа">{christTypes.map((topic,i)=><button type="button" key={topic.name} aria-pressed={i===current} onClick={()=>setCurrent(i)}>{topic.name}{marks[i]?.length===2?" ✓":""}</button>)}</div><div className={s.question}><strong>{item.name}</strong><progress aria-label="Прочитанные отрывки прообраза" value={done.length} max={2}/><div style={{display:"grid",gap:8,gridTemplateColumns:"repeat(auto-fit,minmax(min(100%,160px),1fr))"}}>{[item.old,item.nt].map((ref,i)=><div key={label(ref)} style={{display:"grid",gap:8,padding:12,border:"1px solid var(--line)",borderRadius:12,minWidth:0}}><small>{i===0?"Ветхий Завет":"Новый Завет"}</small><button type="button" onClick={()=>select(ref,"verse")}>{label(ref)} →</button><label><input type="checkbox" checked={done.includes(i)} onChange={e=>{const checked=e.target.checked;setMarks(old=>({...old,[current]:checked?[...new Set([...(old[current]??[]),i])]:(old[current]??[]).filter(n=>n!==i)}))}}/> Прочитал</label></div>)}</div><button type="button" aria-expanded={show.includes(current)} onClick={()=>setShow(old=>old.includes(current)?old.filter(i=>i!==current):[...old,current])}>{show.includes(current)?"Скрыть связь":"Показать связь со Христом"}</button>{show.includes(current)&&<p>{item.context}</p>}<label>{item.question}<textarea rows={3} maxLength={1500} value={notes[current]??""} onChange={e=>{const value=e.target.value;setNotes(old=>({...old,[current]:value}))}} style={{width:"100%",boxSizing:"border-box",resize:"vertical"}}/></label><button type="button" onClick={()=>{setMarks(old=>({...old,[current]:[]}));setNotes(old=>({...old,[current]:""}));setShow(old=>old.filter(i=>i!==current))}}>Очистить этот прообраз</button></div><small>Пояснения — учебные пересказы, не цитаты. Личные заметки и отметки остаются в памяти открытой страницы.</small></div></details>}

const messiahPairs=[
 {name:"Рождение Еммануила",old:{book:23,chapter:7,verse:14},nt:{book:40,chapter:1,verse:23},context:"Матфей связывает рождение Иисуса с пророчеством Исаии. Прочитай также исторический контекст Исаии 7."},
 {name:"Страдающий Раб",old:{book:23,chapter:53,verse:5},nt:{book:60,chapter:2,verse:24},context:"Пётр связывает страдания Христа и исцеление от греха с образом страдающего Раба Исаии."},
 {name:"Разделение одежд",old:{book:19,chapter:21,verse:19},nt:{book:43,chapter:19,verse:24},context:"Иоанн указывает на исполнение слов псалма при распятии. Нумерация псалмов в переводах может различаться."},
 {name:"Воскресение",old:{book:19,chapter:15,verse:10},nt:{book:44,chapter:2,verse:31},context:"В день Пятидесятницы Пётр объясняет слова Давида в связи с воскресением Христа. Здесь указана синодальная нумерация псалмов."},
 {name:"Господь одесную Бога",old:{book:19,chapter:109,verse:1},nt:{book:58,chapter:1,verse:13},context:"Автор Послания к Евреям применяет слова псалма к Сыну, показывая Его превосходство над ангелами."}
];
function MessiahStudy({select}:{select:Props["select"]}){
 const [index,setIndex]=useState(0),[choices,setChoices]=useState<Record<number,number>>({}),[revealed,setRevealed]=useState<number[]>([]);const item=messiahPairs[index];const selected=choices[index];const show=revealed.includes(index);const options=[(index+2)%messiahPairs.length,index,(index+4)%messiahPairs.length];if(index%2===0)options.reverse();
 return <details id="messiah-study" data-ci-study-workspace="true" className="ci-v145-panel"><summary>Мессианские пророчества и их исполнение</summary><div className={s.question}><p>Прочитай пророчество, затем найди новозаветный отрывок, который связывает его со Христом.</p><div className={s.topics} role="group" aria-label="Мессианские пророчества">{messiahPairs.map((x,i)=><button type="button" key={x.name} aria-pressed={i===index} onClick={()=>setIndex(i)}>{x.name}{choices[i]===i?" ✓":""}</button>)}</div><progress aria-label="Найденные связи" value={messiahPairs.filter((_,i)=>choices[i]===i).length} max={messiahPairs.length}/><button type="button" onClick={()=>select(item.old,"verse")}>Пророчество: {label(item.old)} →</button><div className={s.topics} role="group" aria-label="Выбери исполнение">{options.map(i=><button type="button" key={i} aria-pressed={selected===i} onClick={()=>setChoices(old=>({...old,[index]:i}))}>{label(messiahPairs[i].nt)}</button>)}</div><p role="status">{selected===undefined?"Выбери один отрывок.":selected===index?"Связь найдена! Сверь её с контекстом.":"Попробуй ещё раз или открой пояснение."}</p><button type="button" aria-expanded={show} onClick={()=>setRevealed(old=>show?old.filter(i=>i!==index):[...old,index])}>{show?"Скрыть пояснение":"Показать пояснение"}</button>{(show||selected===index)&&<><p>{item.context}</p><button type="button" onClick={()=>select(item.nt,"verse")}>Открыть исполнение: {label(item.nt)} →</button></>}<button type="button" onClick={()=>{setChoices({});setRevealed([]);setIndex(0)}}>Начать исследование заново</button><small>Пояснения — учебные пересказы. Сравни контекст обеих глав и нумерацию в своём переводе.</small></div></details>
}

const miracles=[
 {name:"Вода в вино",type:"Знамения",event:{book:43,chapter:2,verse:1},meaning:{book:43,chapter:2,verse:11},note:"Иоанн связывает первое знамение с явлением славы Иисуса и верой учеников.",question:"Что знамение открывает об Иисусе?"},
 {name:"Исцеление расслабленного",type:"Исцеления",event:{book:41,chapter:2,verse:1},meaning:{book:41,chapter:2,verse:10},note:"Иисус показывает власть Сына Человеческого прощать грехи.",question:"Как связаны прощение и исцеление в этом повествовании?"},
 {name:"Укрощение бури",type:"Знамения",event:{book:41,chapter:4,verse:35},meaning:{book:41,chapter:4,verse:41},note:"Ученики поражены властью Иисуса над ветром и морем.",question:"Какой вопрос ученики задают о личности Иисуса?"},
 {name:"Насыщение народа",type:"Знамения",event:{book:43,chapter:6,verse:1},meaning:{book:43,chapter:6,verse:35},note:"В последующей беседе Иисус называет Себя хлебом жизни.",question:"Чем отличается физическая пища от обещания Христа?"},
 {name:"Слепорождённый",type:"Исцеления",event:{book:43,chapter:9,verse:1},meaning:{book:43,chapter:9,verse:35},note:"Повествование ведёт от исцеления к встрече и исповеданию веры во Христа.",question:"Как меняется понимание исцелённого человека?"},
 {name:"Воскрешение Лазаря",type:"Жизнь",event:{book:43,chapter:11,verse:38},meaning:{book:43,chapter:11,verse:25},note:"Иисус открывает Себя как воскресение и жизнь.",question:"Что слова Христа означают в контексте беседы с Марфой?"}
];
function MiraclesStudy({select}:{select:Props["select"]}){const [open,setOpen]=useState(false);return <details id="miracles-study" className="ci-v145-panel" data-ci-study-workspace="true" onToggle={e=>setOpen(e.currentTarget.open)}><summary>Чудеса Иисуса — исследование Евангелий</summary>{open&&<MiraclesWorkspace select={select}/>}</details>}
function MiraclesWorkspace({select}:{select:Props["select"]}){
 const [filter,setFilter]=useState("Все"),[index,setIndex]=useState(0),[done,setDone]=useState<number[]>([]),[notes,setNotes]=useState<Record<number,string>>({}); const item=miracles[index];
 return <div className={s.question}><p>Прочитай событие и его контекст, затем исследуй, что оно открывает о Христе.</p><div className={s.topics} role="group" aria-label="Виды чудес">{["Все","Знамения","Исцеления","Жизнь"].map(f=><button type="button" key={f} aria-pressed={filter===f} onClick={()=>{setFilter(f);setIndex(miracles.findIndex(m=>f==="Все"||m.type===f))}}>{f}</button>)}</div><div className={s.topics} role="group" aria-label="Чудеса Иисуса">{miracles.map((m,i)=>(filter==="Все"||m.type===filter)&&<button type="button" key={m.name} aria-pressed={index===i} onClick={()=>setIndex(i)}>{m.name}{done.includes(i)?" ✓":""}</button>)}</div><progress aria-label="Изученные чудеса" value={done.length} max={miracles.length}/><strong>{item.name}</strong><button type="button" onClick={()=>select(item.event,"verse")}>Событие: {label(item.event)} →</button><button type="button" onClick={()=>select(item.meaning,"verse")}>Контекст и смысл: {label(item.meaning)} →</button><p>{item.note}</p><label>{item.question}<textarea rows={3} maxLength={1500} value={notes[index]??""} onChange={e=>{const value=e.target.value;setNotes(old=>({...old,[index]:value}))}} style={{width:"100%",boxSizing:"border-box",resize:"vertical"}}/></label><button type="button" aria-pressed={done.includes(index)} onClick={()=>setDone(old=>old.includes(index)?old.filter(i=>i!==index):[...old,index])}>{done.includes(index)?"Снять отметку":"Отметить прочитанным"}</button><p role="status">Изучено: {done.length} из {miracles.length}</p><small>Пояснения — пересказы. Чудеса не являются обещанием одинакового земного исхода для каждого. Заметки и отметки временные, до закрытия раздела.</small></div>
}

const paulStudies=[
 {name:"Оправдание и мир",group:"Спасение",main:{book:45,chapter:5,verse:1},related:{book:45,chapter:3,verse:24},note:"Павел связывает оправдание верой с миром с Богом через Иисуса Христа.",question:"На чём основан мир с Богом?"},
 {name:"Усыновление",group:"Новая жизнь",main:{book:45,chapter:8,verse:14},related:{book:48,chapter:4,verse:4},note:"Дух усыновления и посланный Сын раскрывают дар принадлежности Отцу.",question:"Как Павел противопоставляет рабство и сыновство?"},
 {name:"Жизнь во Христе",group:"Новая жизнь",main:{book:48,chapter:2,verse:20},related:{book:51,chapter:3,verse:1},note:"Новая жизнь верующего связана со смертью и воскресением Христа.",question:"Как эта истина меняет понимание собственной жизни?"},
 {name:"Благодать и дела",group:"Спасение",main:{book:49,chapter:2,verse:8},related:{book:56,chapter:3,verse:4},note:"Спасение является даром Божьим; добрые дела — плод новой жизни.",question:"Как различить основание спасения и его плод?"},
 {name:"Тело Христово",group:"Церковь",main:{book:46,chapter:12,verse:12},related:{book:49,chapter:4,verse:11},note:"Разнообразие членов и даров служит единству тела Христова.",question:"Как различие даров может служить единству?"},
 {name:"Личность Христа",group:"Христос",main:{book:50,chapter:2,verse:5},related:{book:51,chapter:1,verse:15},note:"Павел говорит о славе Сына, Его смирении и господстве.",question:"Что эти отрывки открывают о Христе?"}
];
function PaulStudy({select}:{select:Props["select"]}){const [open,setOpen]=useState(false);return <details id="paul-study" data-ci-study-workspace="true" className="ci-v145-panel" onToggle={e=>setOpen(e.currentTarget.open)}><summary>Послания Павла — тематическое исследование</summary>{open&&<PaulWorkspace select={select}/>}</details>}
function PaulWorkspace({select}:{select:Props["select"]}){const [index,setIndex]=useState(0),[filter,setFilter]=useState("Все"),[done,setDone]=useState<number[]>([]),[notes,setNotes]=useState<Record<number,string>>({});const item=paulStudies[index];return <div className={s.question}><p>Исследуй два связанных места Писания и сравни их контекст.</p><div className={s.topics} role="group" aria-label="Темы Павла">{["Все","Спасение","Новая жизнь","Церковь","Христос"].map(f=><button type="button" key={f} aria-pressed={filter===f} onClick={()=>{setFilter(f);setIndex(paulStudies.findIndex(x=>f==="Все"||x.group===f))}}>{f}</button>)}</div><div className={s.topics} role="group" aria-label="Уроки Павла">{paulStudies.map((x,i)=>(filter==="Все"||x.group===filter)&&<button type="button" key={x.name} aria-pressed={index===i} onClick={()=>setIndex(i)}>{x.name}{done.includes(i)?" ✓":""}</button>)}</div><progress aria-label="Изученные темы Павла" value={done.length} max={paulStudies.length}/><strong>{item.name}</strong><button type="button" onClick={()=>select(item.main,"verse")}>Основной текст: {label(item.main)} →</button><button type="button" onClick={()=>select(item.related,"verse")}>Связанный текст: {label(item.related)} →</button><p>{item.note}</p><label>{item.question}<textarea rows={3} maxLength={1500} style={{width:"100%",boxSizing:"border-box"}} value={notes[index]??""} onChange={e=>{const value=e.target.value;setNotes(old=>({...old,[index]:value}))}}/></label><button type="button" aria-pressed={done.includes(index)} onClick={()=>setDone(old=>old.includes(index)?old.filter(i=>i!==index):[...old,index])}>{done.includes(index)?"Снять отметку":"Отметить прочитанным"}</button><p role="status">Изучено: {done.length} из {paulStudies.length}</p><a href="/activities#early-church">Практика: жизнь первой Церкви →</a><small>Пояснения являются пересказом; записи временные и не сохраняются после закрытия.</small></div>}

const spiritLessons=[
 {name:"Личность Святого Духа",main:{book:43,chapter:14,verse:16},related:{book:44,chapter:13,verse:2},note:"Дух Святой — не безличная сила: Он учит, говорит и призывает. Иисус обещает другого Утешителя.",question:"Какие действия Духа раскрывают Его личность?"},
 {name:"Божественность",main:{book:44,chapter:5,verse:3},related:{book:40,chapter:28,verse:19},note:"Дух Святой — истинный Бог, единосущный Отцу и Сыну. Христианская вера исповедует одного Бога в трёх Лицах.",question:"Как эти тексты помогают отличать единство Бога от смешения Лиц?"},
 {name:"Рождение свыше",main:{book:43,chapter:3,verse:5},related:{book:56,chapter:3,verse:5},note:"Новая жизнь — дар Божьей благодати, а не результат человеческих заслуг.",question:"Что в этих отрывках говорит о Божьей инициативе?"},
 {name:"Усыновление",main:{book:45,chapter:8,verse:14},related:{book:48,chapter:4,verse:6},note:"Дух свидетельствует о нашем усыновлении и обращает сердце к Отцу через Христа.",question:"Как усыновление меняет понимание молитвы?"},
 {name:"Дары и служение",main:{book:46,chapter:12,verse:4},related:{book:46,chapter:12,verse:27},note:"Различные дары служат общему благу единого Тела Христова, а не соревнованию между верующими.",question:"Как употреблять дары ради ближних?"},
 {name:"Плод Духа",main:{book:48,chapter:5,verse:22},related:{book:49,chapter:5,verse:18},note:"Плод Духа проявляется в преображённой жизни, любви и верности Христу.",question:"Какой практический шаг любви можно сделать сегодня?"}
];
function SpiritStudy({select}:{select:Props["select"]}){const [open,setOpen]=useState(false);return <details id="spirit-study" className="ci-v145-panel" onToggle={e=>setOpen(e.currentTarget.open)}><summary>Святой Дух — шесть исследований</summary>{open&&<SpiritWorkspace select={select}/>}</details>}
function SpiritWorkspace({select}:{select:Props["select"]}){const [index,setIndex]=useState(0),[done,setDone]=useState<number[]>([]),[notes,setNotes]=useState<Record<number,string>>({});const item=spiritLessons[index];return <div className={s.question}><p>Личность, Божество и действие Духа в свете Писания.</p><div className={s.topics} role="group" aria-label="Темы о Святом Духе">{spiritLessons.map((x,i)=><button type="button" key={x.name} aria-pressed={index===i} onClick={()=>setIndex(i)}>{x.name}{done.includes(i)?" ✓":""}</button>)}</div><progress aria-label="Изученные темы о Святом Духе" value={done.length} max={spiritLessons.length}/><strong>{item.name}</strong><button type="button" onClick={()=>select(item.main,"verse")}>Основной текст: {label(item.main)} →</button><button type="button" onClick={()=>select(item.related,"verse")}>Связанный текст: {label(item.related)} →</button><p>{item.note}</p><label>{item.question}<textarea rows={3} maxLength={1500} style={{width:"100%",boxSizing:"border-box"}} value={notes[index]??""} onChange={e=>{const value=e.target.value;setNotes(old=>({...old,[index]:value}))}}/></label><button type="button" aria-pressed={done.includes(index)} onClick={()=>setDone(old=>old.includes(index)?old.filter(i=>i!==index):[...old,index])}>{done.includes(index)?"Снять отметку":"Отметить прочитанным"}</button><p role="status">Изучено: {done.length} из {spiritLessons.length}</p><small>Пояснения — богословский пересказ, не цитаты. Заметки и отметки временные.</small></div>}

const unionLessons=[
 {name:"Во Христе",term:"ἐν Χριστῷ — во Христе",main:{book:49,chapter:1,verse:3},related:{book:47,chapter:5,verse:17},note:"Павел описывает благословения и новую жизнь верующего через принадлежность Христу. Единение не означает исчезновения человеческой личности.",question:"Какие благословения Павел связывает со Христом?"},
 {name:"Сораспятие и новая жизнь",term:"συνεσταύρωμαι — я распят вместе",main:{book:48,chapter:2,verse:20},related:{book:45,chapter:6,verse:4},note:"Жизнь верующего определяется смертью и воскресением Христа. Благодать освобождает от необходимости оправдывать себя собственными заслугами и призывает к новой жизни.",question:"Как Павел связывает веру, крест и жизнь?"},
 {name:"Пребывание",term:"μένω — пребывать, оставаться",main:{book:43,chapter:15,verse:4},related:{book:62,chapter:2,verse:28},note:"Образ лозы и ветвей выражает зависимость ученика от Христа и плодотворность живого общения с Ним.",question:"Откуда, согласно образу лозы, происходит плод?"},
 {name:"Усыновление",term:"υἱοθεσία — усыновление",main:{book:45,chapter:8,verse:15},related:{book:48,chapter:4,verse:4},note:"Благодаря Сыну верующие получают усыновление по благодати. Это не тождественно вечному сыновству Христа по природе.",question:"Как дар усыновления связан с Духом и обращением к Отцу?"},
 {name:"Единое Тело",term:"σῶμα — тело",main:{book:46,chapter:12,verse:12},related:{book:49,chapter:4,verse:15},note:"Единение со Христом имеет церковное измерение: верующие призваны к взаимной заботе и созиданию единого Тела под Главой — Христом.",question:"Как разнообразие членов служит единству тела?"},
 {name:"Причастность по благодати",term:"κοινωνός — участник, причастник",main:{book:61,chapter:1,verse:4},related:{book:47,chapter:3,verse:18},note:"Причастность Божьей жизни — дар благодати и преображение человека, а не превращение творения в Бога по сущности. Христос остаётся Господом и Спасителем.",question:"Как Пётр связывает обетования, избавление от растления и жизнь веры?"}
];
function UnionStudy({select}:{select:Props["select"]}){const [open,setOpen]=useState(false);return <details id="union-study" className="ci-v145-panel" data-ci-study-workspace="true" onToggle={e=>setOpen(e.currentTarget.open)}><summary>Единение со Христом — библейская мастерская</summary>{open&&<UnionWorkspace select={select}/>}</details>}
function UnionWorkspace({select}:{select:Props["select"]}){const [index,setIndex]=useState(0),[terms,setTerms]=useState(false),[done,setDone]=useState<number[]>([]),[notes,setNotes]=useState<Record<number,string>>({});const item=unionLessons[index];return <div className={s.question}><p>Шесть тем для изучения единения со Христом. Читай обе главы и различай сам текст, толкование и применение.</p><div className={s.topics} role="group" aria-label="Темы единения со Христом">{unionLessons.map((x,i)=><button type="button" key={x.name} aria-pressed={i===index} onClick={()=>{setIndex(i);setTerms(false)}}>{x.name}{done.includes(i)?" ✓":""}</button>)}</div><progress aria-label="Изученные темы единения" max={unionLessons.length} value={done.length}/><strong>{item.name}</strong><button type="button" onClick={()=>select(item.main,"verse")}>Основной текст: {label(item.main)} →</button><button type="button" onClick={()=>select(item.related,"verse")}>Сопоставить: {label(item.related)} →</button><button type="button" aria-expanded={terms} onClick={()=>setTerms(v=>!v)}>{terms?"Скрыть греческий термин":"Открыть греческий термин"}</button>{terms&&<div><strong>{item.term}</strong><p>Краткая словарная подсказка; значение уточняется по контексту, не только по отдельному слову.</p></div>}<p>{item.note}</p><label>{item.question}<textarea rows={3} maxLength={1500} value={notes[index]??""} onChange={e=>{const value=e.target.value;setNotes(old=>({...old,[index]:value}))}} style={{width:"100%",boxSizing:"border-box"}}/></label><button type="button" aria-pressed={done.includes(index)} onClick={()=>setDone(old=>old.includes(index)?old.filter(i=>i!==index):[...old,index])}>{done.includes(index)?"Снять отметку":"Отметить изученным"}</button><p role="status">Изучено: {done.length} из {unionLessons.length}</p><small>Пояснения — краткий богословский пересказ, не цитаты Отцов Церкви. Записи временные.</small></div>}

const greekWords=[
 {word:"χάρις",latin:"charis",meaning:"благодать, милость",group:"Спасение",place:{book:49,chapter:2,verse:8},context:"Павел говорит о спасении как Божьем даре, а не о человеческой заслуге."},
 {word:"πίστις",latin:"pistis",meaning:"вера, доверие, верность",group:"Спасение",place:{book:45,chapter:5,verse:1},context:"В этом месте Павел связывает оправдание верой с миром с Богом через Иисуса Христа."},
 {word:"μετάνοια",latin:"metanoia",meaning:"покаяние, перемена ума",group:"Новая жизнь",place:{book:44,chapter:20,verse:21},context:"Павел свидетельствует о покаянии перед Богом и вере в Господа Иисуса."},
 {word:"ἀγάπη",latin:"agape",meaning:"любовь",group:"Новая жизнь",place:{book:46,chapter:13,verse:4},context:"Павел описывает любовь через терпение, доброту и другие признаки, а не только через чувство."},
 {word:"κοινωνία",latin:"koinonia",meaning:"общение, участие, причастность",group:"Церковь",place:{book:44,chapter:2,verse:42},context:"Первая община пребывает в апостольском учении, общении, преломлении хлеба и молитвах."},
 {word:"ἐκκλησία",latin:"ekklesia",meaning:"собрание, церковь",group:"Церковь",place:{book:46,chapter:12,verse:28},context:"В этом контексте Павел говорит о людях и служениях, поставленных Богом в Церкви."},
 {word:"λόγος",latin:"logos",meaning:"слово, речь",group:"Христос",place:{book:43,chapter:1,verse:1},context:"В прологе Иоанна Слово — личное обозначение Того, Кто был у Бога и был Богом; смысл раскрывается всем прологом."},
 {word:"κύριος",latin:"kyrios",meaning:"господин, Господь",group:"Христос",place:{book:50,chapter:2,verse:11},context:"Исповедание Иисуса Христа Господом находится в завершении гимна о Его уничижении и возвышении."}
];
function GreekStudy({select}:{select:Props["select"]}){const [open,setOpen]=useState(false);return <details id="greek-workshop" className="ci-v145-panel" data-ci-study-workspace="true" onToggle={e=>setOpen(e.currentTarget.open)}><summary>Мастерская греческих слов</summary>{open&&<GreekWorkspace select={select}/>}</details>}
function GreekWorkspace({select}:{select:Props["select"]}){const [query,setQuery]=useState(""),[group,setGroup]=useState("Все"),[expanded,setExpanded]=useState<string[]>([]);const normalize=(v:string)=>v.normalize("NFD").replace(/\p{M}/gu,"").toLocaleLowerCase().trim();const list=greekWords.filter(x=>(group==="Все"||x.group===group)&&normalize(x.word+" "+x.latin+" "+x.meaning).includes(normalize(query)));return <div className={s.question}><p>Ищи греческое слово, латинскую транслитерацию или русский перевод. Сравни словарное значение с конкретным отрывком.</p><label>Поиск греческого слова<input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Например: agape, любовь" style={{width:"100%",boxSizing:"border-box"}}/></label><div className={s.topics} role="group" aria-label="Категории греческих слов">{["Все","Спасение","Новая жизнь","Церковь","Христос"].map(x=><button type="button" key={x} aria-pressed={group===x} onClick={()=>setGroup(x)}>{x}</button>)}</div><p role="status">Найдено слов: {list.length}</p>{list.map(x=><div key={x.word}><button type="button" aria-expanded={expanded.includes(x.word)} onClick={()=>setExpanded(old=>old.includes(x.word)?old.filter(y=>y!==x.word):[...old,x.word])}><span lang="el">{x.word}</span> · {x.latin} — {x.meaning}</button>{expanded.includes(x.word)&&<div><p>{x.context}</p><button type="button" onClick={()=>select(x.place,"verse")}>Читать {label(x.place)} →</button></div>}</div>)}{!list.length&&<p>Попробуй другой запрос или категорию.</p>}<button type="button" onClick={()=>{setQuery("");setGroup("Все");setExpanded([])}}>Сбросить поиск</button><small>Это вводный глоссарий, не полный лексикон. Приведены словарные формы; в тексте формы могут отличаться. Контекст определяет значение.</small></div>}
