// Public navigation suggestions only; no personal information or remote tracking.
const moment=(id, title,text,label,href,image,scopes)=>({id,title,text,label,href,image,scopes})
export const moments=[
  moment("quiz","Бросаю тебе дружеский вызов!","Проверим знания Библии? Ошибаться можно — главное учиться.","Открыть викторину","/?quiz=open",6,["welcome","reading","library"]),
  moment("daily","Минутка со Словом","Давай прочитаем Слово дня и поразмышляем над ним.","Читать Слово дня","/word",4,["welcome","community","reading","media"]),
  moment("bible","Откроем Библию вместе?","Выбери главу и отметь стих, к которому захочешь вернуться.","Открыть Библию","/bible",4,["reading","library"]),
  moment("prayer","Помолимся друг за друга?","Можно оставить молитвенную нужду или поддержать другого человека.","Молитвенные нужды","/questions#prayers",3,["community","welcome","ministry"]),
  moment("story","У меня есть история для тебя!","Познакомься с личными свидетельствами Даниила. Читай в своём темпе.","Мои свидетельства","/my-testimonies",1,["welcome","ministry","media"]),
  moment("faith","Хочешь узнать, во что я верю?","Посмотри, на каких основаниях строится учение этого служения.","Во что я верю","/faith",4,["welcome","reading","ministry"]),
  moment("telegram","Давай заглянем в блог","В отдельной ленте собраны доступные публикации Telegram.","Читать Telegram-блог","/blog?source=telegram",2,["media","welcome","library"]),
  moment("video","А теперь — немного видео!","Загляни в раздел видео TikTok. Доступность встроенной ленты зависит от браузера.","Смотреть видео","/media?type=video&source=tiktok#tiktok",0,["media","ministry"]),
  moment("books","Что почитаем сегодня?","Загляни на книжную полку и выбери материал для чтения.","Мои книги","/books",4,["reading","library"]),
  moment("gallery","Хочешь посмотреть, как проходит служение?","В фотогалерее можно познакомиться с настоящими моментами встреч.","Открыть галерею","/gallery",1,["ministry","media"]),
  moment("themes","Есть тема, которая тебя волнует?","На карте тем собраны связанные материалы, чтобы было проще начать.","Карта тем","/topics",3,["library","reading","community"]),
  moment("contact","Давай познакомимся лично","Если хочешь написать Даниилу или пригласить на служение, открой контакты.","Связаться","/contact",1,["ministry","community"]),
  moment("timeline","Отправимся в путешествие?","Посмотри хронологию служения и связанные с ней материалы.","История служения","/ministry-hub#timeline",0,["ministry","welcome"]),
  moment("sermons","Есть время послушать Слово?","Открой проповеди и выбери интересную для тебя тему.","Проповеди","/sermons",4,["library","media","reading"]),
  moment("games","Отправимся на библейское приключение?","Угадывай героев, собирай стихи и открывай пары. Играй в своём темпе.","Игровая зона","/activities",6,["welcome","library","reading"]),
  moment("creative","Давай сотворим что-нибудь красивое!","Оформи сайт по-своему, создай открытку или предложи новую идею.","Творческая мастерская","/activities?view=creative",6,["welcome","community","media"]),
  moment("daily-challenge","Готов к дружескому вызову дня?","Каждый день новая игра из нашей подборки. Значки отмечают участие, а не духовную ценность.","Принять вызов","/activities",6,["welcome","community","library"])
]
const byId=id=>moments.find(m=>m.id===id)
export const mascotSections={
  "/#home-start":byId("story"),
  "/#blog":byId("telegram"),
  "/#tiktok":byId("video"),
  "/#daily-word":byId("daily"),
  "/#connect-ministry":byId("contact"),
  "/#home-directory":byId("themes"),
  "/#home-ministry":byId("timeline"),
  "/#home-community":byId("prayer"),
  "/#home-library":byId("books"),
  "/#home-support":byId("contact")
}
const clean=path=>path.split(/[?#]/)[0].replace(/\/$/,"")||"/"
const group=(path,section="")=>{
  path=clean(path)
  if(path==="/"){
    if(["blog","tiktok","daily-word"].includes(section))return "media"
    if(["home-ministry","connect-ministry","home-support","story","ministry"].includes(section))return "ministry"
    if(section==="home-library"||section==="home-directory")return "library"
    if(section==="home-community")return "community"
    return "welcome"
  }
  if(["/blog","/media","/gallery","/audio-journey","/worship","/feeds"].includes(path))return "media"
  if(["/questions","/community-testimonies","/contact","/invite"].includes(path))return "community"
  if(["/about","/faith","/my-testimonies","/ministry","/ministry-hub"].includes(path))return "ministry"
  if(["/word","/bible","/books"].includes(path)||path.startsWith("/read/"))return "reading"
  return "library"
}
export function mascotContext(path, section="", source=""){
  const p=clean(path)
  if(p==="/activities")return source==="creative"?{...byId("creative"),text:"Создавай открытки, выбирай любимые ссылки и делись своим оформлением. Все настройки остаются личными.",label:"Перейти к играм",href:"/activities"}:{...byId("games"),text:"Выбери игру или вызов дня. Прогресс сохраняется только на этом устройстве.",label:"Открыть мастерскую",href:"/activities?view=creative"}
  if(p==="/blog"&&source==="telegram")return {...byId("telegram"),title:"Telegram-блог",text:"Здесь можно прочитать доступные посты Telegram. Для остальных статей открой полный блог.",label:"Все публикации",href:"/blog"}
  if(p==="/media"&&source==="tiktok")return {...byId("video"),title:"Видео TikTok",text:"Здесь доступна встроенная лента профиля и опубликованные видеоматериалы. Если встраивание не работает, можно открыть профиль.",label:"Вся медиатека",href:"/media"}
  return mascotSections[p+"#"+section]
}
// Automatic interruptions are reserved for public overview pages, not articles,
// readers, private accounts, learning, or administrative work.
export function autoMomentAllowed(path){
  return ["/","/about","/faith","/guide","/books","/blog","/topics","/my-testimonies","/media","/word","/questions","/community-testimonies","/ministry","/ministry-hub","/gallery","/sermons","/worship","/audio-journey","/feeds"].includes(clean(path))
}
export function chooseMoment(path,section="",seen=[],random=Math.random,preferred=[]){
  const area=group(path,section), here=clean(path)
  const eligible=moments.filter(m=>clean(m.href)!==here||(here==="/"&&m.id==="quiz"))
  const fresh=eligible.filter(m=>!seen.includes(m.id))
  const pool=fresh.length?fresh:eligible.filter(m=>m.id!==seen.at(-1))
  const personal=pool.filter(m=>preferred.includes(m.id))
  const relevant=personal.length?personal:pool
  const nearby=relevant.filter(m=>m.scopes.includes(area))
  const choices=nearby.length?nearby:relevant
  return choices[Math.min(choices.length-1,Math.floor(Math.max(0,random())*choices.length))]
}

// A mascot never animates while the tab/portrait is not visible or motion
// is disabled by the visitor, system, or primary pointer capability.
export function canAnimateMascot({enabled,visible,pageVisible}){
 return Boolean(enabled&&visible&&pageVisible)
}
// On large screens, arrive from the edge opposite the movable guide button.
// Keep the familiar left edge on mobile, away from the floating heart.
export function invitationSide(x,width){
 return Number.isFinite(x)&&Number.isFinite(width)&&width>=640&&x<width/2?"right":"left"
}

// Voluntary, private discovery routes. The visitor marks familiarity themselves;
// this is not a measurement of faith, prayer, or spiritual growth.
export const ADVENTURE_KEY="christinyou-daniil-adventure-v1"
export const ADVENTURE_URL="/#daniil-adventure"
const stop=(id,title,text,label,href,image)=>({id,title,text,label,href,image})
export const adventureRoutes=[
 {id:"discover",title:"Первое знакомство",description:"Даниил, вера и служение",image:0,stops:[
  stop("about","Давай познакомимся!","Начни с истории Даниила: узнай, кто он и чем живёт.","Познакомиться","/about",0),
  stop("faith","Во что я верю","Узнай, на чём основано учение служения и какую роль в нём занимает Христос.","Открыть основания веры","/faith",4),
  stop("story","Истории Божьей благости","Выбери одно свидетельство и почитай его в своём темпе.","Мои свидетельства","/my-testimonies",3)]},
 {id:"word",title:"Слово и молитва",description:"Спокойное время со Словом",image:4,stops:[
  stop("daily","Минутка со Словом","Прочитай стих дня и подумай, о чём он говорит тебе.","Читать Слово дня","/word",4),
  stop("bible","Откроем Библию вместе?","Выбери книгу и главу. Можно отметить стих, к которому захочешь вернуться.","Открыть Библию","/bible",4),
  stop("prayer","Помолимся друг за друга?","Здесь можно попросить о молитве или поддержать кого-то. Делись только тем, чем хочешь поделиться.","Молитвенные нужды","/questions#prayers",3)]},
 {id:"play",title:"Библейское приключение",description:"Викторины, игры и вызовы",image:6,stops:[
  stop("quiz","Бросаю тебе дружеский вызов!","Проверим знания Библии? Ошибаться можно, главное — учиться.","Открыть викторину","/?quiz=open",6),
  stop("games","Герои и события","Попробуй одну из библейских игр: собери стих или угадай героя.","Игровая зона","/activities",5),
  stop("themes","Откроем новую тему","Выбери на карте тем то, что хочется узнать глубже.","Карта тем","/topics",4)]},
 {id:"create",title:"Творческая прогулка",description:"Твори, выбирай и делись",image:5,stops:[
  stop("workshop","Давай сотворим что-нибудь красивое!","В мастерской можно оформить открытку и настроить собственное пространство.","Творческая мастерская","/activities?view=creative",5),
  stop("gallery","Галерея служения","Посмотри фотографии настоящих встреч и моментов служения.","Открыть галерею","/gallery",1),
  stop("community","Слово ободрения","Почитай свидетельства сообщества. Если хочешь, поделись своим — публикации проверяются.","Свидетельства сообщества","/community-testimonies",3)]}
]
// A personal walk uses public destinations only. Existing route IDs and progress
// remain compatible with v5/v6; personal progress is isolated from built-in routes.
export const ADVENTURE_EVENT="ci-daniil-adventure-change"
export const PERSONAL_ROUTE_ID="personal"
export const adventureCatalog=[...adventureRoutes.flatMap(r=>r.stops),
 stop("audio","Послушаем Слово","Открой аудио-Библию и выбери удобный темп. Без обязательной озвучки.","Аудио-Библия","/audio-bible",2),
 stop("sermons","Время послушать Слово","Познакомься с доступными проповедями и выбери подходящую тему.","Проповеди","/sermons",4),
 stop("books","На книжной полке","Открой доступные книги и сохрани то, к чему хочется вернуться.","Книги","/books",4),
 stop("timeline","История служения","Познакомься с хронологией и материалами о служении.","История служения","/ministry-hub#timeline",1),
 stop("blog","Читаем новые материалы","Выбери публикацию в блоге или открой Telegram-ленту.","Блог","/blog",2),
 stop("contact","Связаться с Даниилом","Здесь можно написать служителю или обратиться за помощью по сайту.","Контакты","/contact",0)
]
export const MAX_PERSONAL_STOPS=4
export function cleanPersonal(raw){
 return Array.isArray(raw)?[...new Set(raw.filter(id=>typeof id==="string"&&adventureCatalog.some(s=>s.id===id)))].slice(0,MAX_PERSONAL_STOPS):[]
}
function personalRoute(ids){return {id:PERSONAL_ROUTE_ID,title:"Моё путешествие",description:"Твои выбранные остановки",image:5,stops:cleanPersonal(ids).map(id=>adventureCatalog.find(s=>s.id===id))}}
function routeById(id,custom=[]){return id===PERSONAL_ROUTE_ID&&custom.length?personalRoute(custom):adventureRoutes.find(r=>r.id===id)}
export function cleanAdventure(raw){
 const value=raw&&typeof raw==="object"&&!Array.isArray(raw)?raw:{}
 const custom=cleanPersonal(value.custom),routes=custom.length?[...adventureRoutes,personalRoute(custom)]:adventureRoutes
 const progress={}
 for(const route of routes){
  const entries=value.progress?.[route.id]
  if(Array.isArray(entries))progress[route.id]=route.stops.map(s=>s.id).filter(id=>entries.includes(id))
 }
 return {route:routeById(value.route,custom)?.id??null,progress,...(custom.length?{custom}:{})}
}
export function getAdventureRoute(raw,id){const value=cleanAdventure(raw);return routeById(id===undefined?value.route:id,value.custom||[])||null}
export function recommendAdventure(interest){return interest==="word"||interest==="learning"?"word":interest==="play"?"play":interest==="community"?"create":"discover"}
export function personalDraft(raw,interest){
 const value=cleanAdventure(raw)
 const suggestions=interest==="word"?["daily","bible","audio","prayer"]:interest==="learning"?["bible","books","sermons","themes"]:interest==="play"?["quiz","games","workshop"]:interest==="community"?["community","prayer","story"]:["about","faith","story"]
 return value.custom||cleanPersonal(suggestions)
}
export function togglePersonal(raw,id){const current=cleanPersonal(raw);if(!adventureCatalog.some(s=>s.id===id))return current;return current.includes(id)?current.filter(x=>x!==id):current.length<MAX_PERSONAL_STOPS?[...current,id]:current}
export function savePersonal(raw,ids){
 const value=cleanAdventure(raw),custom=cleanPersonal(ids)
 if(!custom.length)return value
 return cleanAdventure({...value,custom,route:PERSONAL_ROUTE_ID})
}
export function selectAdventure(raw,id){
 const value=cleanAdventure(raw)
 return {...value,route:routeById(id,value.custom||[])?.id??null}
}
export function markAdventureStop(raw,routeId,stopId){
 const value=cleanAdventure(raw),route=routeById(routeId,value.custom||[])
 if(!route||!route.stops.some(s=>s.id===stopId))return value
 return cleanAdventure({...value,progress:{...value.progress,[routeId]:[...(value.progress[routeId]||[]),stopId]}})
}
export function resetAdventureRoute(raw,routeId){
 const value=cleanAdventure(raw)
 if(!routeById(routeId,value.custom||[]))return value
 return {...value,progress:{...value.progress,[routeId]:[]}}
}
export function nextAdventureStop(route,progress){return route.stops.findIndex(s=>!(progress[route.id]||[]).includes(s.id))}
// Match only the actual route destinations; queries identify specific activities.
// This does not read page content, record visits, or automatically mark progress.
export function matchAdventureStop(route,location){
 if(!route||typeof location!=="string"||!location.startsWith("/")||location.startsWith("//"))return null
 let here;try{here=new URL(location,"https://local.invalid")}catch{return null}
 return route.stops.find(s=>{
  const target=new URL(s.href,"https://local.invalid")
  if(target.pathname!==here.pathname)return false
  if([...target.searchParams].some(([k,v])=>here.searchParams.get(k)!==v))return false
  if(target.pathname==="/activities"&&!target.searchParams.has("view")&&here.searchParams.get("view")==="creative")return false
  if(target.hash&&target.hash!==here.hash)return false
  return true
 })||null
}
export function mascotPose(image){
 return image===6?"/img/daniil-celebrate.webp":"/academy/mentor-"+Math.max(0,Math.min(5,image))+".webp"
}
