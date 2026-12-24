export type Visit = {url:string; y:number}
export function localSiteUrl(value:string) {
  return /^\/(?!\/)[^\s\\]*$/.test(value) && value.length<1000
}
export function appendVisit(trail:Visit[],url:string,y=0):Visit[] {
  if(!localSiteUrl(url))return trail
  if(trail.at(-1)?.url===url)return trail
  return [...trail,{url,y:Math.max(0,Number.isFinite(y)?y:0)}].slice(-60)
}
export function visitOnPop(trail:Visit[],url:string):Visit[] {
  const index=trail.findLastIndex(v=>v.url===url)
  return index>=0?trail.slice(0,index+1):appendVisit(trail,url)
}
export function parseVisits(value:unknown):Visit[] {
  if(!Array.isArray(value))return []
  return value.filter((v):v is Visit=>!!v&&typeof v.url==="string"&&localSiteUrl(v.url)&&typeof v.y==="number"&&Number.isFinite(v.y)&&v.y>=0).slice(-60)
}

// One catalogue for the header, navigation cards, menu and local suggestions.
export const navigationGroups = [
  {id:"about",title:"Обо мне и служение",description:"Знакомство, история и мой путь",icon:"person",tone:"coral",links:[
    {href:"/#about",title:"Обо мне"},{href:"/#story",title:"Моя история"},{href:"/ministry",title:"Моё служение"},{href:"/ministry-hub",title:"Портфолио служения"},{href:"/my-testimonies",title:"Мои свидетельства"},{href:"/ministry-hub#timeline",title:"Хронология служения"},
  ]},
  {id:"materials",title:"Библиотека",description:"Статьи, книги и библейские темы",icon:"book",tone:"sky",links:[
    {href:"/b/otkroveniya",title:"Откровения от Духа"},{href:"/blog",title:"Блог и статьи"},{href:"/books",title:"Книги"},{href:"/topics",title:"Карта тем и коллекции"},{href:"/sermons",title:"Серии проповедей"},{href:"/archive",title:"Архив служения"},{href:"/word",title:"Слово и молитва дня"},{href:"/saved",title:"Моя библиотека · избранное"},{href:"/bible-search",title:"Поиск по Библии"},{href:"/bible-lexicon",title:"Библейский словарь"},{href:"/reading-plans",title:"Планы чтения"},
  ]},
  {id:"media",title:"Медиа",description:"Видео, фото, аудио и прославление",icon:"path",tone:"gold",links:[
    {href:"/media",title:"Медиатека"},{href:"/gallery",title:"Фотогалерея"},{href:"/#tiktok",title:"Видео TikTok"},{href:"/audio-journey",title:"Аудиоистория служения"},{href:"/worship",title:"Прославление"},{href:"/audio-bible",title:"Аудио-Библия"},{href:"/visual-search",title:"Визуальный поиск"},
  ]},
  {id:"community",title:"Сообщество",description:"Вопросы, молитва и общение",icon:"testimony",tone:"sage",links:[
    {href:"/questions",title:"Вопросы и обсуждения"},{href:"/questions#prayers",title:"Молитвенные нужды"},{href:"/community-testimonies",title:"Свидетельства сообщества"},{href:"/#testimonies",title:"Поделиться свидетельством"},{href:"/#community-chat",title:"Чат и социальные сети"},{href:"/journal",title:"Личный молитвенный дневник"},{href:"/feeds",title:"Подписки RSS"},
  ]},
  {id:"contact",title:"Связаться",description:"Приглашения, поддержка и помощь",icon:"contact",tone:"plum",links:[
    {href:"/contact",title:"Связаться с Даниилом"},{href:"/invite",title:"Пригласить на служение"},{href:"/#connect-ministry",title:"Контакты и молитва"},{href:"/#support",title:"Поддержать проект"},{href:"/guide",title:"Помощник по материалам"},{href:"/?tour=1#site-tour",title:"Знакомство с сайтом"},{href:"/install",title:"Установить сайт как приложение"},{href:"/search",title:"Поиск по сайту"},
  ]}
] as const
