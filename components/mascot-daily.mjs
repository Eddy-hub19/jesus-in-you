// Explicit preferences only. No account data, behavioural tracking or network requests.
export const COMPANION_KEY="christinyou-daniil-companion-v1"
export const DAILY_KEY="christinyou-daniil-today-v1"
export const COMPANION_EVENT="ci-daniil-companion"
export const DAILY_URL="/#daniil-today"
export const companionMoods=[
 {id:"calm",label:"Спокойный",description:"Мягко, без спешки",greeting:"Давай найдём тихую минутку.",prefix:"В своём темпе.",previewImage:4,previewTitle:"Тихая минутка",rate:.9,pitch:1},
 {id:"friendly",label:"Дружелюбный",description:"Тёплый и общительный",greeting:"Рад, что ты здесь! Что откроем вместе?",prefix:"",previewImage:0,previewTitle:"Рад тебя видеть!",rate:1.04,pitch:1.12},
 {id:"energetic",label:"Энергичный",description:"Больше энтузиазма",greeting:"Ну что, начнём новое приключение?",prefix:"Вперёд, попробуем!",previewImage:6,previewTitle:"Новое приключение!",rate:1.16,pitch:1.18}
]
export const interests=[
 {id:"word",label:"Слово и молитва",moments:["daily","bible","prayer","faith"],links:[{label:"Планы чтения",href:"/reading-plans",image:4},{label:"Открыть Библию",href:"/bible",image:4},{label:"Молитвенные нужды",href:"/questions#prayers",image:3}]},
 {id:"learning",label:"Учиться",moments:["themes","books","sermons","faith","bible"],links:[{label:"Изучить тему",href:"/topics",image:4},{label:"Книжная полка",href:"/books",image:4},{label:"Послушать проповедь",href:"/sermons",image:4}]},
 {id:"play",label:"Играть и творить",moments:["games","creative","daily-challenge","quiz"],links:[{label:"Библейские игры",href:"/activities",image:6},{label:"Творческая мастерская",href:"/activities?view=creative",image:5},{label:"Викторина",href:"/?quiz=open",image:6}]},
 {id:"community",label:"Люди и истории",moments:["story","gallery","timeline","contact","telegram","prayer"],links:[{label:"Истории Даниила",href:"/my-testimonies",image:3},{label:"Галерея служения",href:"/gallery",image:1},{label:"Свидетельства сообщества",href:"/community-testimonies",image:3}]}
]
export function cleanCompanion(raw){
 const value=raw&&typeof raw==="object"&&!Array.isArray(raw)?raw:{}
 return {mood:companionMoods.some(m=>m.id===value.mood)?value.mood:"friendly",interest:interests.some(i=>i.id===value.interest)?value.interest:null}
}
export function companionMood(raw){return companionMoods.find(m=>m.id===cleanCompanion(raw).mood)}
export function preferredMoments(raw){return interests.find(i=>i.id===cleanCompanion(raw).interest)?.moments||[]}
export function localDay(d=new Date()){return [d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-")}
function dayIndex(day){const n=Date.parse(day+"T00:00:00Z");return Number.isFinite(n)?Math.floor(n/86400000):0}
const mod=(n,length)=>((n%length)+length)%length
export function dailyPlan(day,prefs){
 const index=dayIndex(day),id=cleanCompanion(prefs).interest
 const chosen=interests.find(i=>i.id===id)||interests[mod(index,interests.length)]
 const link=chosen.links[mod(index,chosen.links.length)]
 // Stable task identities across changes to preferences.
 return [{id:"word",label:"Прочитать Слово дня",href:"/word",image:4},{id:"explore",...link},{id:"question",label:"Ответить на вопрос",href:null,image:6}]
}
export function dailyQuestionIndex(day,length){return length>0?mod(dayIndex(day),length):0}
export function cleanDaily(raw,day){
 const v=raw&&typeof raw==="object"&&!Array.isArray(raw)&&raw.day===day?raw:{}
 return {day,completed:["word","explore"].filter(id=>Array.isArray(v.completed)&&v.completed.includes(id)),answer:typeof v.answer==="string"?v.answer.slice(0,100):null}
}
export function completeDaily(raw,day,id,done=true){
 const state=cleanDaily(raw,day)
 if(!["word","explore"].includes(id))return state
 return cleanDaily({...state,completed:done?[...state.completed,id]:state.completed.filter(x=>x!==id)},day)
}

// The existing eight verified questions point to their reading chapters.
export const dailyQuestionLinks=[
 "/bible?book=1&chapter=6&verse=13","/bible?book=2&chapter=3&verse=7",
 "/bible?book=9&chapter=16&verse=1","/bible?book=17&chapter=4",
 "/bible?book=42&chapter=1&verse=26","/bible?book=44&chapter=9&verse=1",
 "/bible?book=1&chapter=41&verse=14","/bible?book=42&chapter=19&verse=1"
]
