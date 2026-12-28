"use client"
import {useEffect,useState} from "react"
import LivingDaniil from "./LivingDaniil"
import GuideVoice from "./GuideVoice"
import {mascotPose} from "./mascot-journey.mjs"
import {cleanCompanion,companionMood,COMPANION_KEY,COMPANION_EVENT,type Companion} from "./mascot-daily.mjs"
import {expressionForMood,expressionForPose} from "./mascot-expressions.mjs"
import {type ActivityId,type Progress} from "./activity-tools.mjs"
import {PLAY_KEY,playStyles,cleanPlay,playRecommendation,type PlayPrefs} from "./play-world.mjs"
import s from "./PlayWorld.module.css"


export default function DaniilPlay({progress,onPlay}:{progress:Progress;onPlay:(id:ActivityId)=>void}){
 const [prefs,setPrefs]=useState<PlayPrefs>(()=>cleanPlay(null)),[companion,setCompanion]=useState<Companion>(()=>cleanCompanion(null))
 const [revision,setRevision]=useState(0),[speaking,setSpeaking]=useState(false),[problem,setProblem]=useState(false)
 useEffect(()=>{
  function read(){try{setPrefs(cleanPlay(JSON.parse(localStorage.getItem(PLAY_KEY)||"null")));setCompanion(cleanCompanion(JSON.parse(localStorage.getItem(COMPANION_KEY)||"null")))}catch{setProblem(true)}}
  read();addEventListener("storage",read);addEventListener(COMPANION_EVENT,read)
  return()=>{removeEventListener("storage",read);removeEventListener(COMPANION_EVENT,read)}
 },[])
 function choose(id:PlayPrefs["style"]){
  const next=cleanPlay({style:id});setPrefs(next);setRevision(n=>n+1)
  try{localStorage.setItem(PLAY_KEY,JSON.stringify(next));setProblem(false)}catch{setProblem(true)}
 }
 const rec=playRecommendation(prefs,progress),mood=companionMood(companion)
 const text=mood.greeting+" "+rec.text
 return <section id="daniil-play" className={s.card} aria-labelledby="daniil-play-title" data-no-sound data-play-focused>
  <div className={s.header}><div><h2 id="daniil-play-title">Твоё приключение с Даниилом</h2><p>Выбери, чем хочешь заняться. Я сразу покажу идею игры.</p></div><a href="/#daniil-today">Настроить характер Даниила →</a></div>
  <div className={s.styles} role="group" aria-label="Любимый формат игры">{playStyles.map(style=><button type="button" key={style.id} onClick={()=>choose(style.id)} aria-pressed={prefs.style===style.id}><strong>{style.label}</strong><small>{style.description}</small></button>)}</div>
  <div className={s.scene} data-mood={mood.id}>
   <LivingDaniil fallback={mascotPose(rec.image)} gesture={mood.id==="calm"?expressionForMood(mood.id):expressionForPose(rec.image)} gestureKey={revision+"-"+rec.title} speaking={speaking} waveOnView={false}/>
   <div aria-live="polite"><small>Моя рекомендация</small><h3>{rec.title}</h3><p>{text}</p>{rec.id?<button className={s.primary} type="button" onClick={()=>onPlay(rec.id!)}>Играть вместе →</button>:<a className={s.primary} href={rec.href}>Войти в сад →</a>}</div>
  </div>
  <GuideVoice text={text} styleMood={companion.mood} onSpeakingChange={setSpeaking} showSettings={false} playLabel="▶ Послушать Даниила"/>
  <HeroChallenge/>
  <BibleAdventureMap/>
  <MercyAdventure/>
  <PeaceAdventure/>
 <ChronologyChallenge/>
  <ScriptureMatch/>
  <ContextDetective/>
  <ListeningAdventure/>
  <small>{problem?"Не удалось прочитать или сохранить настройки в браузере.":"Выбранный формат и отметки игр учитываются только на этом устройстве. Все игры остаются доступны."}</small>
 </section>
}


const heroes=[
 {clue:"Бог поручил мне построить ковчег.",options:["Авраам","Ной","Моисей"],answer:1,hint:"Бытие 6:13–22",lesson:"Ной доверился Богу и исполнил Его поручение."},
 {clue:"Мои братья продали меня, но позднее я помог им во время голода.",options:["Иосиф","Давид","Илия"],answer:0,hint:"Бытие 45:1–8",lesson:"Иосиф простил братьев и увидел Божью заботу."},
 {clue:"Я осталась рядом с Ноеминью и пошла с ней в Вифлеем.",options:["Есфирь","Мария","Руфь"],answer:2,hint:"Руфь 1:15–18",lesson:"Верность и любовь Руфи проявились в её поступке."},
 {clue:"Я был рыбаком и стал одним из апостолов Иисуса.",options:["Павел","Пётр","Стефан"],answer:1,hint:"Матфея 4:18–20",lesson:"Иисус призвал Петра следовать за Ним."}
]
function HeroChallenge(){
 const [step,setStep]=useState(0),[choice,setChoice]=useState<number|null>(null),[hint,setHint]=useState(false)
 const finished=step===heroes.length,hero=heroes[Math.min(step,heroes.length-1)],correct=choice===hero.answer
 const gesture=finished||correct?"celebrate":choice!==null?"encourage":hint?"read":"discover"
 const line=finished?"Ты разгадал всех четырёх героев!":correct?hero.lesson:choice!==null?"Попробуй ещё раз. Я рядом!":hero.clue
 return <details style={{borderRadius:"28px 14px 28px 14px",border:"1px solid var(--line)",padding:"clamp(12px,3vw,20px)",background:"linear-gradient(130deg,color-mix(in srgb,var(--card),#9c91df 15%),var(--card))"}}>
  <summary style={{cursor:"pointer",fontWeight:700}}>Угадай библейского героя с Даниилом</summary>
  <div style={{marginTop:16}}>
   <div className={s.scene}><LivingDaniil fallback={mascotPose(finished||correct?6:choice!==null?3:hint?2:1)} gesture={gesture} gestureKey={step+":"+choice+":"+hint} waveOnView={false}/><div aria-live="polite"><small>{finished?"4 из 4 героев":"Герой "+(step+1)+" из "+heroes.length}</small><p>{line}</p></div></div>
   {!finished&&<><div className={s.styles} role="group" aria-label="Выбери героя">{hero.options.map((name,i)=><button type="button" key={name} onClick={()=>setChoice(i)} disabled={correct} aria-pressed={choice===i}>{name}</button>)}</div><button type="button" className={s.primary} onClick={()=>setHint(v=>!v)} aria-expanded={hint}>{hint?"Скрыть подсказку":"Подсказка из Писания"}</button>{hint&&<p>{hero.hint}</p>}{correct&&<button type="button" className={s.primary} onClick={()=>{setStep(n=>n+1);setChoice(null);setHint(false)}}>{step===heroes.length-1?"Завершить":"Следующий герой →"}</button>}</>}
   {finished&&<button type="button" className={s.primary} onClick={()=>{setStep(0);setChoice(null);setHint(false)}}>Сыграть снова</button>}
  </div>
 </details>
}
// An original fictional story, inspired by Scripture. Choices explore consequences,
// never measure faith or the user's spiritual worth.
type StoryId="start"|"welcome"|"carry"|"bridge"|"finish"
type StoryChoice={label:string;response:string;gesture:"celebrate"|"encourage"|"think"|"read";next:StoryId}
const mercyScenes:Record<Exclude<StoryId,"finish">,{title:string;description:string;reference:string;choices:StoryChoice[]}>= {
 start:{title:"На площади",description:"Мы с Даниилом пришли на городскую площадь. Новенький стоит в стороне, а пожилая женщина ищет помощь с тяжёлой сумкой. С чего начнём?",reference:"Луки 10:25–37",choices:[
  {label:"Поздороваться с новеньким",response:"Он улыбается и рассказывает, что никого здесь не знает. Внимание может стать началом дружбы.",gesture:"celebrate",next:"welcome"},
  {label:"Предложить помощь с сумкой",response:"Женщина благодарит тебя. Даниил напоминает: небольшое добро может сделать чей-то день легче.",gesture:"celebrate",next:"carry"}]},
 welcome:{title:"Новый знакомый",description:"Новенький рассказывает, что переживает из-за переезда. Он не знает, с кем поговорить.",reference:"Римлянам 12:15",choices:[
  {label:"Выслушать его",response:"Он смог рассказать о своих переживаниях. Иногда самое важное — дать человеку время и внимание.",gesture:"encourage",next:"bridge"},
  {label:"Предложить вместе познакомиться с другими",response:"Вы договорились пойти вместе. А если он ещё не готов, можно уважать его темп.",gesture:"think",next:"bridge"}]},
 carry:{title:"По дороге домой",description:"Женщина говорит, что часто устаёт. Она не просит решать всё за неё, но рада помощи.",reference:"Галатам 6:2",choices:[
  {label:"Спросить, чем ещё можно помочь",response:"Ты услышал её просьбу, не решая за неё. Забота начинается с уважения.",gesture:"encourage",next:"bridge"},
  {label:"Проводить до безопасного места",response:"Ты помог донести сумку и попрощался. Даже маленькое дело имеет значение.",gesture:"celebrate",next:"bridge"}]},
 bridge:{title:"Мост примирения",description:"На обратном пути двое друзей спорят. Каждый хочет быть услышанным. Что предложим?",reference:"Иакова 1:19; Ефесянам 4:32",choices:[
  {label:"Предложить выслушать друг друга",response:"Друзья сделали паузу и начали слушать. Примирение может начинаться с терпения.",gesture:"celebrate",next:"finish"},
  {label:"Спокойно предложить вернуться к разговору позже",response:"Вы дали друг другу время успокоиться. Иногда мудро не торопить трудный разговор.",gesture:"think",next:"finish"}]}
}
function MercyAdventure(){
 const [id,setId]=useState<StoryId>("start"),[step,setStep]=useState(1),[choice,setChoice]=useState<number|null>(null),[speaking,setSpeaking]=useState(false),[round,setRound]=useState(0)
 const finished=id==="finish",scene=id==="finish"?null:mercyScenes[id],selected=choice===null?null:scene?.choices[choice]
 const gesture=finished?"quiet":selected?.gesture??"discover"
 const line=finished?"Наше путешествие завершено. Вспомни один случай, когда ты можешь проявить милосердие сегодня. Если хочешь, поблагодари Бога в молитве.":selected?.response??scene?.description??""
 const pose=gesture==="quiet"?2:gesture==="celebrate"?6:gesture==="encourage"?3:gesture==="think"?4:gesture==="read"?2:1
 function advance(){if(!selected)return;setId(selected.next);setChoice(null);setStep(n=>Math.min(3,n+1))}
 function restart(){setId("start");setStep(1);setChoice(null);setRound(n=>n+1)}
 return <details style={{borderRadius:"28px 14px 28px 14px",border:"1px solid var(--line)",padding:"clamp(12px,3vw,20px)",background:"linear-gradient(145deg,color-mix(in srgb,var(--card),#c29ae1 15%),var(--card))"}}>
  <summary style={{cursor:"pointer",fontWeight:700}}>Дорога милосердия · интерактивная история</summary>
  <div style={{marginTop:16,display:"grid",gap:12}}>
   <div className={s.scene}><LivingDaniil fallback={mascotPose(pose)} gesture={gesture} gestureKey={round+":"+id+":"+choice} speaking={speaking} waveOnView={false}/><div aria-live="polite"><small>{finished?"Путешествие завершено":"Сцена "+step+" из 3"}</small><h3>{finished?"Минута тишины":scene?.title}</h3><p>{line}</p></div></div>
   <progress value={finished?3:step-1} max={3} aria-label="Прогресс путешествия" style={{width:"100%",accentColor:"var(--accent-ink)"}}/>
   {scene&&<><small>Писание для размышления: {scene.reference}</small><div className={s.styles} role="group" aria-label="Твой выбор">{scene.choices.map((option,i)=><button type="button" key={option.label} onClick={()=>setChoice(i)} aria-pressed={choice===i}>{option.label}</button>)}</div>{selected&&<button type="button" className={s.primary} onClick={advance}>{selected.next==="finish"?"Завершить путешествие":"Продолжить историю →"}</button>}</>}
   {finished&&<button type="button" className={s.primary} onClick={restart}>Пройти другой путь</button>}
   <GuideVoice text={line} onSpeakingChange={setSpeaking} showSettings={false} playLabel="▶ Послушать историю"/>
   <small>Вымышленная история по мотивам библейского учения. Выборы не оценивают твою веру.</small>
  </div>
 </details>
}
// A thematic route map, not a reconstruction of ancient geography or chronology.
const BibleRoutes=[
 {id:"jesus",title:"По следам Иисуса",intro:"Открой три евангельских события: призвание, доверие и жизнь в любви.",stops:[
  {id:"galilee",place:"Галилейское море",symbol:"≈",title:"Призвание рыбаков",ref:"Матфея 4:18–22",href:"/bible?book=40&chapter=4&verse=18",story:"Иисус увидел Петра и Андрея за работой и призвал их следовать за Ним.",question:"Что сделали рыбаки, услышав призыв Иисуса?",options:["Оставили сети и пошли за Ним","Попросили вернуться через год"],answer:0,lesson:"Они оставили сети и последовали за Иисусом. Ученичество начинается с ответа на Его призыв."},
  {id:"storm",place:"Озеро",symbol:"◈",title:"Буря на озере",ref:"Марка 4:35–41",href:"/bible?book=41&chapter=4&verse=35",story:"Ученики оказались в лодке во время сильной бури. Иисус был с ними.",question:"К кому обратились ученики за помощью?",options:["К людям на берегу","К Иисусу"],answer:1,lesson:"Ученики разбудили Иисуса, и Он утихомирил бурю. Даже когда нам страшно, мы можем обращаться к Нему."},
  {id:"jerusalem",place:"Иерусалим",symbol:"✦",title:"Урок служения",ref:"Иоанна 13:1–17",href:"/bible?book=43&chapter=13&verse=1",story:"За трапезой Иисус омыл ноги ученикам, показав им пример смирения.",question:"Чему Христос учит этим поступком?",options:["Искать почёт для себя","Служить друг другу"],answer:1,lesson:"Господь показал пример смиренного служения. Любовь проявляется в заботе о ближних."}]},
 {id:"disciples",title:"Первые ученики",intro:"Пройди три эпизода из книги Деяний: общение, помощь и благовестие.",stops:[
  {id:"pentecost",place:"Иерусалим",symbol:"✧",title:"День Пятидесятницы",ref:"Деяния 2:1–4, 42–47",href:"/bible?book=44&chapter=2&verse=1",story:"В день Пятидесятницы ученики были вместе и приняли дар Святого Духа.",question:"Чему посвящала себя первая община?",options:["Учению апостолов, общению и молитве","Соревнованиям за почёт"],answer:0,lesson:"Верующие пребывали в учении апостолов, общении, преломлении хлеба и молитвах. Церковь живёт в единстве."},
  {id:"temple",place:"У храма",symbol:"◇",title:"Помощь у ворот",ref:"Деяния 3:1–10",href:"/bible?book=44&chapter=3&verse=1",story:"Пётр и Иоанн встретили у ворот храма человека, который просил милостыню.",question:"Во имя кого Пётр призвал его встать и ходить?",options:["Во имя самого Петра","Во имя Иисуса Христа"],answer:1,lesson:"Пётр обратился к нему во имя Иисуса Христа. Слава за исцеление принадлежит Богу."},
  {id:"antioch",place:"Антиохия",symbol:"✺",title:"Посланные на служение",ref:"Деяния 13:1–4",href:"/bible?book=44&chapter=13&verse=1",story:"В Антиохийской церкви верующие служили Господу и постились. Святой Дух призвал Варнаву и Савла к особому делу.",question:"Как община проводила их на служение?",options:["С молитвой и возложением рук","Без участия общины"],answer:0,lesson:"Церковь молилась и отпустила Варнаву и Савла. Мы можем поддерживать служение других молитвой."}]},
 {id:"trust",title:"Путь доверия",intro:"Путешествие по Ветхому Завету: Бог призывает, а человек отвечает верой.",stops:[
  {id:"noah-ark",place:"Ковчег",symbol:"≈",title:"Ной строит ковчег",ref:"Бытие 6:13–22",href:"/bible?book=1&chapter=6&verse=13",story:"Бог предупредил Ноя о потопе и поручил построить ковчег. Ной получил конкретное поручение.",question:"Как Ной ответил на Божье поручение?",options:["Исполнил то, что Бог повелел","Отказался строить ковчег"],answer:0,lesson:"Ной сделал всё, что Бог повелел ему. Доверие Богу выражается в послушании."},
  {id:"abraham-call",place:"Харран",symbol:"✧",title:"Призвание Авраама",ref:"Бытие 12:1–4",href:"/bible?book=1&chapter=12&verse=1",story:"Бог призвал Аврама оставить свою землю и обещал показать ему новую землю. Он пошёл, как сказал Господь.",question:"Что сделал Аврам после Божьего призыва?",options:["Остался на прежнем месте","Отправился в путь"],answer:1,lesson:"Аврам отправился в путь по слову Господа. Вера опирается на Божье обещание."},
  {id:"moses-bush",place:"Хорив",symbol:"✺",title:"Горящий куст",ref:"Исход 3:1–12",href:"/bible?book=2&chapter=3&verse=1",story:"Моисей увидел горящий куст, который не сгорал. Бог призвал его вывести народ из Египта.",question:"Что Бог обещал Моисею, когда тот сомневался?",options:["Что будет с ним","Что Моисей справится без помощи"],answer:0,lesson:"Бог обещал быть с Моисеем. Нам не нужно полагаться только на собственные силы."}]},
 {id:"mercy",title:"Путь милосердия",intro:"Три евангельских урока: увидеть нужду ближнего, поделиться и проявить любовь на деле.",stops:[
  {id:"samaritan-road",place:"Дорога в Иерихон",symbol:"◇",title:"Добрый самарянин",ref:"Луки 10:25–37",href:"/bible?book=42&chapter=10&verse=25",story:"В притче Иисуса самарянин увидел раненого человека на дороге, остановился и позаботился о нём.",question:"Кто оказался ближним для раненого человека?",options:["Тот, кто проявил милость","Тот, кто прошёл мимо"],answer:0,lesson:"Самарянин проявил милость. Иисус учит нас любить ближнего не только словами, но и поступками."},
  {id:"bread-sharing",place:"Галилея",symbol:"✦",title:"Пять хлебов и две рыбы",ref:"Иоанна 6:1–13",href:"/bible?book=43&chapter=6&verse=1",story:"Множество людей пришло к Иисусу. У мальчика было пять хлебов и две рыбы; Иисус возблагодарил Бога и накормил людей.",question:"Что было у мальчика?",options:["Двенадцать хлебов","Пять хлебов и две рыбы"],answer:1,lesson:"Иисус позаботился о нуждах людей. Даже скромное приношение может быть использовано Богом."},
  {id:"zacchaeus-home",place:"Иерихон",symbol:"✧",title:"Встреча с Закхеем",ref:"Луки 19:1–10",href:"/bible?book=42&chapter=19&verse=1",story:"Иисус остановился у дерева, на котором сидел Закхей, и пришёл к нему в дом. Закхей захотел возместить причинённый вред.",question:"Как Закхей решил поступить с теми, кого обидел?",options:["Возместить причинённый вред","Сделать вид, что ничего не произошло"],answer:0,lesson:"Встреча со Христом изменила сердце Закхея. Покаяние проявляется в реальных поступках."}]}
,
 {id:"prophets",title:"Голоса пророков",intro:"Три истории о Божьем призыве, молитве и надежде на Него.",stops:[
  {id:"samuel-call",place:"Силом",symbol:"✧",title:"Призвание Самуила",ref:"1 Царств 3:1–10",href:"/bible?book=9&chapter=3&verse=1",story:"Самуил услышал голос Господа ночью. Илий помог ему понять, как ответить.",question:"Как Самуил должен был ответить Господу?",options:["Говори, Господи, ибо слышит раб Твой","Я не хочу слушать"],answer:0,lesson:"Самуил отвечал готовностью слушать. Мы можем внимательно и смиренно обращаться к Писанию."},
  {id:"elijah-horeb",place:"Хорив",symbol:"≈",title:"Илия на горе",ref:"3 Царств 19:9–18",href:"/bible?book=11&chapter=19&verse=9",story:"Илия пришёл к горе Хорив. Господь обратился к нему и дал дальнейшее поручение.",question:"Что услышал Илия после огня?",options:["Громкий шум колесниц","Веяние тихого ветра"],answer:1,lesson:"Господь не оставил Илию в одиночестве. Прочитай весь разговор и обрати внимание на новое поручение."},
  {id:"daniel-prayer",place:"При царе Дарии",symbol:"◇",title:"Молитва Даниила",ref:"Даниил 6:10–23",href:"/bible?book=27&chapter=6&verse=10",story:"Несмотря на царский указ, Даниил продолжал молиться Богу, как делал прежде.",question:"Что продолжал делать Даниил?",options:["Молиться и благодарить Бога","Отказался обращаться к Богу"],answer:0,lesson:"Даниил остался верен Богу. Верность не является способом заслужить Его любовь."}]},
 {id:"hope-gospel",title:"Встречи с воскресшим Христом",intro:"Три встречи, раскрывающие надежду воскресения и призыв свидетельствовать.",stops:[
  {id:"mary-garden",place:"Сад",symbol:"✿",title:"Мария у гробницы",ref:"Иоанна 20:11–18",href:"/bible?book=43&chapter=20&verse=11",story:"Мария Магдалина плакала у гробницы. Воскресший Иисус обратился к ней по имени.",question:"Что сообщила Мария ученикам?",options:["Что видела Господа","Что ушла, никого не встретив"],answer:0,lesson:"Мария свидетельствовала о встрече с воскресшим Господом."},
  {id:"emmaus-road",place:"Эммаус",symbol:"✦",title:"Дорога в Эммаус",ref:"Луки 24:13–35",href:"/bible?book=42&chapter=24&verse=13",story:"Два ученика шли в Эммаус, и Иисус объяснял им Писание.",question:"Что Христос объяснял ученикам на дороге?",options:["Правила земной торговли","Сказанное о Нём в Писании"],answer:1,lesson:"Воскресший Христос показал ученикам связь Писания с Собой."},
  {id:"thomas-confession",place:"Среди учеников",symbol:"✧",title:"Исповедание Фомы",ref:"Иоанна 20:24–29",href:"/bible?book=43&chapter=20&verse=24",story:"Фома встретил воскресшего Иисуса и ответил исповеданием веры.",question:"Кем Фома назвал Иисуса?",options:["Господом и Богом","Только учителем"],answer:0,lesson:"Фома исповедал Иисуса Господом и Богом. Прочитай также цель Евангелия в стихах 30–31."}]}
,{"id":"exodus","title":"Путь освобождения","intro":"Исследуй три события Исхода: избавление, Божью заботу и завет.","stops":[{"id":"exodus-sea","place":"У моря","symbol":"≈","title":"Переход через море","ref":"Исход 14:13–31","href":"/bible?book=2&chapter=14&verse=13","story":"Народ оказался перед морем, но Господь открыл путь.","question":"Кто избавил народ?","options":["Господь","Сам народ без помощи"],"answer":0,"lesson":"Повествование прославляет Божье избавление."},{"id":"exodus-manna","place":"Пустыня","symbol":"✧","title":"Манна","ref":"Исход 16:11–21","href":"/bible?book=2&chapter=16&verse=11","story":"В пустыне Господь дал народу пищу.","question":"Что народ собирал каждое утро?","options":["Золото","Манну"],"answer":1,"lesson":"Бог заботился о народе в пустыне."},{"id":"exodus-sinai","place":"Синай","symbol":"◇","title":"Завет","ref":"Исход 19:3–8","href":"/bible?book=2&chapter=19&verse=3","story":"Господь напомнил Израилю об избавлении и предложил завет.","question":"Что Бог напомнил народу?","options":["Как Он вывел их из Египта","Как они сами победили Египет"],"answer":0,"lesson":"Прочитай, как Божья инициатива предшествует ответу народа."}]},{"id":"acts-service","title":"Евангелие в пути","intro":"Три встречи из Деяний о распространении Евангелия.","stops":[{"id":"acts-philip","place":"Дорога к Газе","symbol":"✦","title":"Филипп и путешественник","ref":"Деяния 8:26–39","href":"/bible?book=44&chapter=8&verse=26","story":"Филипп встретил человека, читавшего пророка Исаию.","question":"О ком Филипп благовествовал?","options":["О себе","Об Иисусе"],"answer":1,"lesson":"Объяснение Писания ведёт к благой вести о Христе."},{"id":"acts-lydia","place":"Филиппы","symbol":"✿","title":"Лидия","ref":"Деяния 16:13–15","href":"/bible?book=44&chapter=16&verse=13","story":"Лидия слушала проповедь Павла у реки.","question":"Кто открыл её сердце?","options":["Господь","Торговцы"],"answer":0,"lesson":"Господь открыл сердце Лидии, а она проявила гостеприимство."},{"id":"acts-berea","place":"Верия","symbol":"✧","title":"Исследование Писания","ref":"Деяния 17:10–12","href":"/bible?book=44&chapter=17&verse=10","story":"В Верии люди приняли слово с усердием.","question":"Что они делали ежедневно?","options":["Исследовали Писания","Соревновались за награды"],"answer":0,"lesson":"Внимательное исследование Писания помогает проверять услышанное."}]}
,{"id":"wisdom","title":"Путь мудрости","intro":"Три истории о мудрости, верности и внимательном слушании.","stops":[{"id":"solomon-prayer","place":"Гаваон","symbol":"✧","title":"Просьба Соломона","ref":"3 Царств 3:5–14","href":"/bible?book=11&chapter=3&verse=5","story":"Господь явился Соломону во сне и предложил просить о даре.","question":"О чём просил Соломон?","options":["О разумном сердце","О множестве сокровищ"],"answer":0,"lesson":"Он просил мудрости для справедливого управления народом."},{"id":"ruth-field","place":"Вифлеем","symbol":"✿","title":"Руфь на поле","ref":"Руфь 2:8–12","href":"/bible?book=8&chapter=2&verse=8","story":"Вооз проявил заботу о Руфи, собиравшей колосья.","question":"Что Вооз предложил Руфи?","options":["Немедленно уйти","Оставаться на его поле"],"answer":1,"lesson":"Вооз проявил милость и обеспечил безопасные условия для Руфи."},{"id":"mary-listens","place":"Дом Марфы","symbol":"◇","title":"Мария слушает Иисуса","ref":"Луки 10:38–42","href":"/bible?book=42&chapter=10&verse=38","story":"Марфа приняла Иисуса в доме, а Мария слушала Его слово.","question":"Что делала Мария?","options":["Слушала слово Иисуса","Ушла из дома"],"answer":0,"lesson":"Иисус обратил внимание на ценность слушания Его слова."}]},{"id":"christ-teaching","title":"Уроки Учителя","intro":"Три образа из учения Иисуса о жизни ученика.","stops":[{"id":"salt-light","place":"Нагорная проповедь","symbol":"✦","title":"Свет миру","ref":"Матфея 5:14–16","href":"/bible?book=40&chapter=5&verse=14","story":"Иисус сравнивает учеников со светом.","question":"Кого должны прославлять люди, видя добрые дела учеников?","options":["Небесного Отца","Самих учеников"],"answer":0,"lesson":"Добрые дела направляют внимание к Отцу."},{"id":"house-rock","place":"Нагорная проповедь","symbol":"◇","title":"Дом на камне","ref":"Матфея 7:24–27","href":"/bible?book=40&chapter=7&verse=24","story":"Иисус сравнивает два дома и их основания.","question":"Кого Иисус сравнил с благоразумным строителем?","options":["Того, кто только слушает","Того, кто слушает и исполняет"],"answer":1,"lesson":"Ученичество включает исполнение слов Иисуса."},{"id":"vine-branches","place":"Беседа с учениками","symbol":"✿","title":"Лоза и ветви","ref":"Иоанна 15:1–8","href":"/bible?book=43&chapter=15&verse=1","story":"Иисус использует образ лозы и ветвей.","question":"Что необходимо ветви для плодоношения?","options":["Пребывать на лозе","Отделиться от лозы"],"answer":0,"lesson":"Плод связан с пребыванием во Христе, а не с независимостью от Него."}]}, {"id":"prayer-life","title":"Школа молитвы","intro":"Три евангельских эпизода о молитве Иисуса и Его учении.","stops":[{"id":"prayer-solitude","place":"Уединённое место","symbol":"☀","title":"Утро молитвы","ref":"Марка 1:35–39","href":"/bible?book=41&chapter=1&verse=35","story":"Иисус встал рано утром, вышел в пустынное место и молился.","question":"Зачем Иисус удалился в уединённое место?","options":["Чтобы помолиться","Чтобы искать почёт"],"answer":0,"lesson":"Евангелие показывает место молитвы в служении Иисуса."},{"id":"prayer-father","place":"Среди учеников","symbol":"✧","title":"Научи нас молиться","ref":"Луки 11:1–4","href":"/bible?book=42&chapter=11&verse=1","story":"Один из учеников попросил Иисуса научить их молиться.","question":"К кому Иисус учит обращаться в молитве?","options":["К самому себе","К Отцу"],"answer":1,"lesson":"Молитва обращена к Богу, а не к собственным достижениям."},{"id":"prayer-garden","place":"Гефсимания","symbol":"✿","title":"Молитва в саду","ref":"Матфея 26:36–46","href":"/bible?book=40&chapter=26&verse=36","story":"В Гефсимании Иисус молился Отцу перед страданиями.","question":"Чью волю Иисус просил исполнить?","options":["Волю Отца","Волю толпы"],"answer":0,"lesson":"Молитва Иисуса показывает доверие Отцу даже в страдании."}]},
{"id":"reconciliation","title":"Путь примирения","intro":"Три отрывка о прощении и любви к ближнему.","stops":[{"id":"reconcile-joseph","place":"Египет","symbol":"◇","title":"Иосиф и братья","ref":"Бытие 50:15–21","href":"/bible?book=1&chapter=50&verse=15","story":"После смерти Иакова братья Иосифа боялись возмездия.","question":"Как ответил Иосиф?","options":["Утешил их и обещал заботиться","Пообещал отомстить"],"answer":0,"lesson":"Иосиф отказался от мести и утешил братьев."},{"id":"reconcile-peter","place":"Среди учеников","symbol":"✦","title":"Вопрос Петра о прощении","ref":"Матфея 18:21–35","href":"/bible?book=40&chapter=18&verse=21","story":"Пётр спросил Иисуса, сколько раз прощать согрешившего брата.","question":"Чему учит ответ Иисуса?","options":["Ограничивать прощение семью случаями","Не вести счёт прощению"],"answer":1,"lesson":"Иисус призывает прощать от сердца. Прощение не требует игнорировать опасность или отказаться от границ."},{"id":"reconcile-philemon","place":"Послание","symbol":"✉","title":"Брат во Христе","ref":"Филимону 1:15–17","href":"/bible?book=57&chapter=1&verse=15","story":"Павел просит Филимона принять Онисима.","question":"Как Павел предлагает принять Онисима?","options":["Как возлюбленного брата","Как чужого человека"],"answer":0,"lesson":"Павел призывает увидеть в Онисиме брата во Христе."}]}
] as const
const ROUTE_PROGRESS="christinyou-daniil-bible-routes-v1"
function BibleAdventureMap(){
 const [routeIndex,setRouteIndex]=useState(0),[stopIndex,setStopIndex]=useState(0),[choice,setChoice]=useState<number|null>(null),[completed,setCompleted]=useState<string[]>([]),[speaking,setSpeaking]=useState(false),[revision,setRevision]=useState(0),[saved,setSaved]=useState(true),[expanded,setExpanded]=useState(false)
 useEffect(()=>{try{const value=JSON.parse(localStorage.getItem(ROUTE_PROGRESS)||"[]");if(Array.isArray(value))setCompleted(Array.from(new Set(value.filter((id):id is string=>typeof id==="string"&&BibleRoutes.some(route=>route.stops.some(stop=>stop.id===id))))))}catch{setSaved(false)}},[])
 const route=BibleRoutes[routeIndex],stop=route.stops[stopIndex],correct=choice===stop.answer,done=route.stops.filter(item=>completed.includes(item.id)).length
 const finished=done===route.stops.length
 const total=BibleRoutes.reduce((sum,item)=>sum+item.stops.length,0)
 const allDone=completed.length===total
 const gesture=correct?"celebrate":choice!==null?"encourage":"discover"
 const line=correct?stop.lesson:choice!==null?"Попробуй ещё раз! Можно открыть отрывок и прочитать его вместе.":stop.story
 function visit(index:number){setStopIndex(index);setChoice(null);setRevision(n=>n+1)}
 function selectRoute(index:number){setRouteIndex(index);visit(0)}
 function continueJourney(){const current=route.stops.findIndex(item=>!completed.includes(item.id));if(current>=0){visit(current);return}const nextRoute=BibleRoutes.findIndex(item=>item.stops.some(station=>!completed.includes(station.id)));if(nextRoute>=0){setRouteIndex(nextRoute);visit(BibleRoutes[nextRoute].stops.findIndex(item=>!completed.includes(item.id)))}}
 function answer(index:number){setChoice(index);if(index===stop.answer&&!completed.includes(stop.id)){const next=[...completed,stop.id];setCompleted(next);try{localStorage.setItem(ROUTE_PROGRESS,JSON.stringify(next));setSaved(true)}catch{setSaved(false)}}}
 function nextStop(){const next=route.stops.findIndex((item,i)=>i>stopIndex&&!completed.includes(item.id));const pending=route.stops.findIndex(item=>!completed.includes(item.id));visit(next>=0?next:pending>=0?pending:(stopIndex+1)%route.stops.length)}
 return <details onToggle={event=>setExpanded(event.currentTarget.open)} style={{borderRadius:"30px 16px 30px 16px",border:"1px solid var(--line)",padding:"clamp(12px,3vw,20px)",background:"linear-gradient(145deg,color-mix(in srgb,var(--card),#79bbad 14%),var(--card))"}}>
  <summary style={{cursor:"pointer",fontWeight:700}}>Карта библейских приключений</summary>
  {expanded&&<div style={{marginTop:16,display:"grid",gap:14}}>
   <div className={s.styles} role="group" aria-label="Выбери путешествие">{BibleRoutes.map((item,index)=><button type="button" key={item.id} aria-pressed={routeIndex===index} onClick={()=>selectRoute(index)}><strong>{item.title}</strong><small>{item.stops.filter(station=>completed.includes(station.id)).length} из {item.stops.length} остановок</small></button>)}</div>
   <div style={{display:"grid",gap:8,padding:12,borderRadius:18,background:"color-mix(in srgb,var(--accent),var(--card) 90%)"}}>
    <strong>Мой журнал путешествий · {completed.length} из {total} миссий</strong>
    <progress value={completed.length} max={total} aria-label="Общий прогресс путешествий" style={{width:"100%",accentColor:"var(--accent-ink)"}}/>
    {allDone?<p role="status">Ты открыл все миссии! Возвращайся к любимым историям и читай их в Библии.</p>:<button type="button" className={s.primary} onClick={continueJourney}>Продолжить путешествие →</button>}
   </div>
   <p>{route.intro}</p>
   <div style={{padding:"clamp(10px,2.5vw,20px)",borderRadius:24,border:"1px solid var(--line)",background:"radial-gradient(ellipse at 9% 12%,color-mix(in srgb,var(--accent),transparent 82%),transparent 65%),radial-gradient(ellipse at 90% 80%,#86bba52a,transparent 58%),var(--card)"}}>
    <small>Карта маршрута · {done} из {route.stops.length} открыто</small>
    <ol aria-label="Схема остановок" style={{display:"grid",gridTemplateColumns:"repeat(3,minmax(0,1fr))",gap:8,listStyle:"none",padding:0,margin:"14px 0 8px",position:"relative"}}>
     <li aria-hidden="true" style={{position:"absolute",left:"15%",right:"15%",top:20,borderTop:"3px dashed var(--line)",pointerEvents:"none"}}/>
     {route.stops.map((item,index)=>{const checked=completed.includes(item.id);return <li key={item.id} style={{minWidth:0,zIndex:1}}><button type="button" onClick={()=>visit(index)} aria-current={index===stopIndex?"step":undefined} aria-label={item.place+": "+item.title+(checked?", пройдено":"")} style={{width:"100%",display:"grid",justifyItems:"center",gap:6,minHeight:88,border:0,borderRadius:18,cursor:"pointer",padding:"4px 2px",color:"var(--ink)",background:index===stopIndex?"color-mix(in srgb,var(--accent),var(--card) 75%)":"transparent",overflowWrap:"anywhere"}}><span aria-hidden="true" style={{width:36,height:36,borderRadius:"50%",display:"grid",placeItems:"center",border:"2px solid "+(index===stopIndex?"var(--accent-ink)":"var(--line)"),background:"var(--card)",fontSize:"1.2rem",fontWeight:700}}>{checked?"✓":item.symbol}</span><strong style={{fontSize:"clamp(.72rem,2.5vw,.9rem)",lineHeight:1.2}}>{item.place}</strong></button></li>})}
    </ol>
    <progress value={done} max={route.stops.length} aria-label="Прогресс библейского маршрута" style={{width:"100%",accentColor:"var(--accent-ink)"}}/>
    <small>Тематическая схема событий, не точная географическая карта.</small>
   </div>
   <div className={s.scene}><LivingDaniil fallback={mascotPose(correct?6:choice!==null?3:1)} gesture={gesture} journeyPortrait gestureKey={revision+":"+route.id+":"+stop.id+":"+choice} speaking={speaking} waveOnView={false}/><div aria-live="polite"><small>{stop.ref}</small><h3>{stop.title}</h3><p>{line}</p></div></div>
   <div><a href={stop.href}>Открыть отрывок в Библии →</a></div>
   <strong>{stop.question}</strong><div className={s.styles} role="group" aria-label="Ответ на миссию">{stop.options.map((option,index)=><button type="button" key={option} onClick={()=>answer(index)} disabled={correct} aria-pressed={choice===index}>{option}</button>)}</div>
   {correct&&<button type="button" className={s.primary} onClick={nextStop}>{finished?"Выбрать следующую остановку":"К следующей миссии →"}</button>}
   {finished&&<p role="status">✓ Маршрут пройден! Можно вернуться к любому событию или выбрать другое путешествие.</p>}
   <GuideVoice text={line} onSpeakingChange={setSpeaking} showSettings={false} playLabel="▶ Послушать Даниила"/>
   <small>{saved?"Отметки сохраняются только на этом устройстве.":"Не удалось сохранить отметки: они доступны до перезагрузки."} Миссии помогают изучать Писание, а не оценивают твою веру.</small>
  </div>}
 </details>
}

// Bible story ordering: three short rounds, with feedback and references.
const timelineRounds=[
 {title:"От призвания к обетованию",ref:"Бытие 12:1–4; 15:1–6; 21:1–3",events:["Бог призвал Аврама выйти из его земли","Бог обещал Авраму наследника","У Авраама и Сарры родился Исаак"],order:[2,0,1]},
 {title:"Путь Моисея",ref:"Исход 3:1–12; 12:21–42; 14:21–31",events:["Бог призвал Моисея у горящего куста","Израиль вышел из Египта","Народ прошёл через море"],order:[1,2,0]},
 {title:"Евангельская история",ref:"Луки 2:1–20; 3:21–22; 24:1–12",events:["Рождение Иисуса в Вифлееме","Крещение Иисуса","Женщины нашли гроб пустым"],order:[2,1,0]}
] as const
function ChronologyChallenge(){
 const [round,setRound]=useState(0),[picked,setPicked]=useState<number[]>([]),[checked,setChecked]=useState(false),[revision,setRevision]=useState(0)
 const finished=round===timelineRounds.length,item=timelineRounds[Math.min(round,timelineRounds.length-1)],correct=checked&&picked.every((value,index)=>value===index)
 const message=finished?"Ты собрал все три истории! Открой указанные отрывки, чтобы прочитать их целиком.":correct?"Верно! События в правильном порядке.":checked?"Попробуй ещё раз: загляни в Писание и переставь события.":"Выбирай события по порядку — от первого к последнему."
 function reset(){setPicked([]);setChecked(false);setRevision(n=>n+1)}
 return <details style={{borderRadius:"28px 14px 28px 14px",border:"1px solid var(--line)",padding:"clamp(12px,3vw,20px)",background:"linear-gradient(130deg,color-mix(in srgb,var(--card),#87b6bd 16%),var(--card))"}}><summary style={{cursor:"pointer",fontWeight:700}}>Машина времени · собери историю</summary><div style={{display:"grid",gap:12,marginTop:16}}>
 <div className={s.scene}><LivingDaniil fallback={mascotPose(correct||finished?6:checked?3:1)} gesture={correct||finished?"celebrate":checked?"encourage":"discover"} gestureKey={round+":"+revision+":"+checked} waveOnView={false}/><div aria-live="polite"><h3>{finished?"Путешествие завершено":item.title}</h3><p>{message}</p></div></div>
 <progress value={round} max={timelineRounds.length} aria-label="Прогресс машины времени" style={{width:"100%",accentColor:"var(--accent-ink)"}}/>
 {!finished&&<><small>{item.ref}</small><ol style={{display:"grid",gap:6,paddingInlineStart:24}}>{picked.map(value=><li key={value}>{item.events[value]}</li>)}</ol><div className={s.styles} role="group" aria-label="События для упорядочивания">{item.order.map(value=><button type="button" key={value} disabled={picked.includes(value)||checked} onClick={()=>setPicked(old=>[...old,value])}>{item.events[value]}</button>)}</div><div style={{display:"flex",flexWrap:"wrap",gap:8}}><button type="button" className={s.primary} disabled={picked.length!==3||checked} onClick={()=>setChecked(true)}>Проверить порядок</button><button type="button" className={s.primary} disabled={!picked.length} onClick={reset}>Начать этот раунд заново</button>{correct&&<button type="button" className={s.primary} onClick={()=>{setRound(n=>n+1);reset()}}>Следующая история →</button>}</div></>}
 {finished&&<button type="button" className={s.primary} onClick={()=>{setRound(0);reset()}}>Сыграть снова</button>}</div></details>
}

const scripturePairs=[
 {prompt:"Притча о милосердном самарянине",choices:["Луки 10","Иоанна 3","Матфея 1"],answer:0,href:"/bible?book=42&chapter=10&verse=25",note:"Иисус учит любить ближнего не только словами."},
 {prompt:"Иисус омывает ноги ученикам",choices:["Марка 1","Иоанна 13","Римлянам 8"],answer:1,href:"/bible?book=43&chapter=13&verse=1",note:"Христос показывает пример служения."},
 {prompt:"Плод Духа",choices:["Деяния 2","Луки 15","Галатам 5"],answer:2,href:"/bible?book=48&chapter=5&verse=22",note:"Павел описывает плод жизни в Духе."}
]
function ScriptureMatch(){
 const [index,setIndex]=useState(0),[choice,setChoice]=useState<number|null>(null);const done=index===scripturePairs.length,q=scripturePairs[Math.min(index,scripturePairs.length-1)],correct=choice===q.answer;
 return <details style={{borderRadius:24,border:"1px solid var(--line)",padding:16,background:"var(--card)"}}><summary style={{cursor:"pointer",fontWeight:700}}>Библейские связи · найди главу</summary><div style={{display:"grid",gap:12,marginTop:16}}><div className={s.scene}><LivingDaniil fallback={mascotPose(done||correct?6:1)} gesture={done||correct?"celebrate":choice!==null?"encourage":"think"} gestureKey={index+":"+choice} waveOnView={false}/><div aria-live="polite"><small>{done?"Все связи найдены":(index+1)+" из "+scripturePairs.length}</small><h3>{done?"Отличное путешествие!":q.prompt}</h3><p>{done?"Продолжай знакомиться с Писанием.":correct?q.note:choice!==null?"Не страшно, попробуем ещё раз!":"В какой главе находится этот отрывок?"}</p></div></div>{!done&&<><div className={s.styles} role="group" aria-label="Выбери главу">{q.choices.map((label,i)=><button type="button" key={label} disabled={correct} aria-pressed={choice===i} onClick={()=>setChoice(i)}>{label}</button>)}</div>{correct&&<><a href={q.href}>Открыть отрывок в Библии →</a><button type="button" className={s.primary} onClick={()=>{setIndex(i=>i+1);setChoice(null)}}>{index===scripturePairs.length-1?"Завершить":"Следующая связь →"}</button></>}</>}{done&&<button type="button" className={s.primary} onClick={()=>{setIndex(0);setChoice(null)}}>Начать заново</button>}</div></details>
}

const peaceScenes=[
 {title:"Слова в групповом чате",description:"Друг резко ответил тебе в общем чате. Ты почувствовал обиду. Как поступишь?",ref:"Иакова 1:19–20",href:"/bible?book=59&chapter=1&verse=19",choices:[{label:"Взять паузу",response:"Ты не отвечаешь сразу. Пауза помогает отделить чувство обиды от того, что ты хочешь сказать.",gesture:"quiet"},{label:"Уточнить наедине",response:"Ты спрашиваешь друга, что он имел в виду, без обвинений. Но разговор может потребовать времени.",gesture:"think"}]},
 {title:"Разговор после недоразумения",description:"Друг готов поговорить. Как начать разговор?",ref:"Ефесянам 4:25–32",href:"/bible?book=49&chapter=4&verse=25",choices:[{label:"Сказать, что мне было больно",response:"Ты честно рассказываешь о своей реакции, не пытаясь унизить друга.",gesture:"encourage"},{label:"Сначала выслушать его",response:"Ты даёшь другу возможность объяснить свою сторону. Затем можешь спокойно рассказать о своей.",gesture:"think"}]},
 {title:"Что дальше?",description:"Один разговор не всегда разрешает всё. Что ты выберешь теперь?",ref:"Римлянам 12:17–21",href:"/bible?book=45&chapter=12&verse=17",choices:[{label:"Предложить примирение",response:"Ты делаешь шаг к миру, не требуя немедленного ответа. Примирение требует участия обеих сторон.",gesture:"encourage"},{label:"Сохранить уважительную дистанцию",response:"Ты отказываешься от мести, но оставляешь время и границы, если доверие ещё не восстановилось.",gesture:"quiet"}]}
] as const
function PeaceAdventure(){
 const [step,setStep]=useState(0),[choice,setChoice]=useState<number|null>(null),[path,setPath]=useState<string[]>([]),[round,setRound]=useState(0)
 const done=step===peaceScenes.length,scene=peaceScenes[Math.min(step,peaceScenes.length-1)],selected=choice===null?null:scene.choices[choice]
 const gesture=done?"quiet":selected?.gesture??"discover"
 return <details style={{borderRadius:24,border:"1px solid var(--line)",padding:16,background:"linear-gradient(145deg,color-mix(in srgb,var(--card),#9bbf9d 15%),var(--card))"}}><summary style={{cursor:"pointer",fontWeight:700}}>Мост мира · история твоих решений</summary><div style={{display:"grid",gap:12,marginTop:16}}>
 <div className={s.scene}><LivingDaniil fallback={mascotPose(gesture==="quiet"?2:gesture==="think"?4:3)} gesture={gesture} gestureKey={round+":"+step+":"+choice} waveOnView={false}/><div aria-live="polite"><h3>{done?"Путь завершён":scene.title}</h3><p>{done?"Мир во Христе не требует от тебя управлять чужими реакциями. Подумай, какой мирный шаг доступен тебе сегодня.":selected?.response??scene.description}</p></div></div>
 <progress value={step} max={peaceScenes.length} aria-label="Прогресс истории Мост мира" style={{width:"100%"}}/>
 {!done?<><a href={scene.href}>Читать {scene.ref} →</a><div className={s.styles} role="group" aria-label="Решение в истории Мост мира">{scene.choices.map((option,i)=><button type="button" key={option.label} aria-pressed={choice===i} onClick={()=>setChoice(i)}>{option.label}</button>)}</div><button type="button" className={s.primary} disabled={!selected} onClick={()=>{if(!selected)return;setPath(old=>[...old,selected.label]);setChoice(null);setStep(n=>n+1)}}>{step===peaceScenes.length-1?"Завершить историю":"Следующая сцена →"}</button></>:<><h4>Твои решения</h4><ol>{path.map((item,i)=><li key={i}>{item}</li>)}</ol><button type="button" className={s.primary} onClick={()=>{setStep(0);setChoice(null);setPath([]);setRound(n=>n+1)}}>Пройти другой путь</button><a href="/prayer">Перейти к молитве →</a></>}
 <small>Вымышленная ситуация для размышления. Без баллов и оценки веры. Выборы не сохраняются после закрытия страницы.</small></div></details>
}

const contextRounds=[
 {name:"Вера и добрые дела",ref:"Ефесянам 2:8–10",href:"/bible?book=49&chapter=2&verse=8",choices:["Спасение — дар благодати","Добрые дела являются плодом новой жизни","Мы покупаем спасение делами","Вера исключает заботу о ближних"],answers:[0,1],note:"Павел различает основание спасения и добрые дела, для которых мы созданы во Христе."},
 {name:"Один организм, многие члены",ref:"1 Коринфянам 12:12–27",href:"/bible?book=46&chapter=12&verse=12",choices:["Все должны иметь одинаковые дары","Разные члены принадлежат одному телу","Каждый член может сказать, что не нуждается в других","Члены тела заботятся друг о друге"],answers:[1,3],note:"Павел описывает единство тела и взаимную заботу при разнообразии членов."},
 {name:"Жизнь в любви",ref:"Иоанна 15:9–17",href:"/bible?book=43&chapter=15&verse=9",choices:["Христос призывает пребывать в Его любви","Любовь зависит от популярности","Любовь к ближнему необязательна","Иисус призывает учеников любить друг друга"],answers:[0,3],note:"Заповедь любви связана с любовью Иисуса к ученикам."},
 {name:"Живая надежда",ref:"1 Петра 1:3–9",href:"/bible?book=60&chapter=1&verse=3",choices:["Испытания невозможны для верующих","Надежда связана с воскресением Иисуса","Испытания могут проверять веру","Наследие верующих зависит от общественного признания"],answers:[1,2],note:"Пётр связывает надежду с воскресением Христа и говорит о вере среди испытаний."}
] as const
function ContextDetective(){
 const [index,setIndex]=useState(0),[picked,setPicked]=useState<number[]>([]),[checked,setChecked]=useState(false),[revision,setRevision]=useState(0)
 const done=index===contextRounds.length,item=contextRounds[Math.min(index,contextRounds.length-1)],correct=checked&&picked.length===2&&item.answers.every(a=>picked.includes(a));
 const reset=()=>{setPicked([]);setChecked(false);setRevision(n=>n+1)}
 return <details className={s.contextGame}><summary>Библейский исследователь · найди подтверждение</summary><div className={s.contextBody}><div className={s.scene}><LivingDaniil fallback={mascotPose(done||correct?6:checked?3:4)} gesture={done||correct?"celebrate":checked?"encourage":"think"} gestureKey={index+":"+revision+":"+checked} waveOnView={false}/><div aria-live="polite"><h3>{done?"Исследование завершено":item.name}</h3><p>{done?"Возвращайся к прочитанным главам, чтобы увидеть ещё больше связей.":correct?item.note:checked?"Сравни выбранные утверждения с отрывком и попробуй снова.":"Выбери два утверждения, которые подтверждает отрывок."}</p></div></div><progress aria-label="Прогресс исследования контекста" value={index} max={contextRounds.length}/>{!done?<><a className={s.link} href={item.href}>Читать {item.ref} →</a><div className={s.styles} role="group" aria-label="Утверждения об отрывке">{item.choices.map((choice,i)=><button type="button" key={choice} aria-pressed={picked.includes(i)} disabled={checked||(!picked.includes(i)&&picked.length>=2)} onClick={()=>setPicked(old=>old.includes(i)?old.filter(x=>x!==i):[...old,i])}>{choice}</button>)}</div><small>Выбрано: {picked.length} из 2</small><div className={s.contextActions}><button type="button" className={s.primary} disabled={checked||picked.length!==2} onClick={()=>setChecked(true)}>Проверить по контексту</button>{checked&&!correct&&<button type="button" className={s.primary} onClick={reset}>Попробовать снова</button>}{correct&&<button type="button" className={s.primary} onClick={()=>{setIndex(n=>n+1);reset()}}>{index===contextRounds.length-1?"Завершить исследование":"Следующий отрывок →"}</button>}</div></>:<button type="button" className={s.primary} onClick={()=>{setIndex(0);reset()}}>Исследовать заново</button>}<small>Учебная игра: проверяет понимание текста, а не духовный уровень человека.</small></div></details>
}

// Fictional learning story; the references are the source for reflection, not a score.
const listeningStory=[
 {title:"Перед встречей",text:"Даниил приходит в молодёжную группу. Двое друзей не понимают друг друга. Один хочет сразу высказать своё мнение, другой замыкается.",ref:"Иакова 1:19",href:"/bible?book=59&chapter=1&verse=19",choices:[{label:"Сначала выслушать обоих",reply:"Оба получают возможность рассказать, что их беспокоит."},{label:"Предложить короткую паузу",reply:"После паузы друзья готовы спокойнее поговорить."}]},
 {title:"В кругу друзей",text:"Один друг признаёт, что сказал резкие слова. Он не знает, как теперь начать разговор.",ref:"Ефесянам 4:32",href:"/bible?book=49&chapter=4&verse=32",choices:[{label:"Предложить искренне попросить прощения",reply:"Он решает признать свою ошибку и не требовать немедленного ответа."},{label:"Предложить поговорить наедине",reply:"Друзья выбирают спокойное место, где могут услышать друг друга."}]},
 {title:"После встречи",text:"Разговор закончен. Друзья ещё не решили всех вопросов, но готовы продолжать общение.",ref:"Римлянам 12:18",href:"/bible?book=45&chapter=12&verse=18",choices:[{label:"Дать им время",reply:"Ты уважаешь их темп и не требуешь мгновенного результата."},{label:"Предложить поддержку на следующей встрече",reply:"Ты остаёшься открытым для помощи, если она понадобится."}]}
]
function ListeningAdventure(){
 const [step,setStep]=useState(0),[choice,setChoice]=useState<number|null>(null),[trail,setTrail]=useState<string[]>([])
 const done=step>=listeningStory.length,item=listeningStory[Math.min(step,listeningStory.length-1)],selected=choice===null?null:item.choices[choice]
 const line=done?"Что ты узнал о терпении, прощении и любви к ближнему? Вернись к Писанию и подумай об одном конкретном шаге.":selected?.reply??item.text
 return <details className={s.contextGame}><summary>Путь внимания · история с Даниилом</summary><div className={s.contextBody}>
 <div className={s.scene}><LivingDaniil fallback={mascotPose(done?2:choice===null?4:3)} gesture={done?"quiet":choice===null?"think":"encourage"} gestureKey={step+":"+choice} waveOnView={false}/><div><h3>{done?"Время размышления":item.title}</h3><p aria-live="polite">{line}</p></div></div><progress aria-label="Прогресс истории внимания" value={step} max={listeningStory.length}/>
 {!done?<><a href={item.href}>Читать {item.ref} →</a><div className={s.styles} role="group" aria-label="Выбор в истории внимания">{item.choices.map((option,i)=><button type="button" key={option.label} aria-pressed={choice===i} onClick={()=>setChoice(i)}>{option.label}</button>)}</div><button type="button" className={s.primary} disabled={!selected} onClick={()=>{if(!selected)return;setTrail(old=>[...old,selected.label]);setStep(n=>n+1);setChoice(null)}}>{step===listeningStory.length-1?"Завершить историю":"Продолжить →"}</button></>:<><ol>{trail.map((label,i)=><li key={i}>{label}</li>)}</ol><a href="/prayer">Перейти к молитве →</a><button type="button" className={s.primary} onClick={()=>{setStep(0);setChoice(null);setTrail([])}}>Начать историю заново</button></>}
 <small>Вымышленная история. Здесь нет оценки духовной зрелости или веры.</small></div></details>
}
