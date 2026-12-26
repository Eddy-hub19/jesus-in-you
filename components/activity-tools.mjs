// Activities are practice, never a spiritual score. All results are stored on-device.
export const shortcutOptions=[
 {id:"word",label:"Слово дня",href:"/word"},{id:"bible",label:"Библия",href:"/bible"},
 {id:"books",label:"Книги",href:"/books"},{id:"stories",label:"Свидетельства",href:"/my-testimonies"},
 {id:"blog",label:"Блог",href:"/blog"},{id:"telegram",label:"Telegram-блог",href:"/blog?source=telegram"},
 {id:"media",label:"Медиатека",href:"/media"},{id:"sermons",label:"Проповеди",href:"/sermons"},
 {id:"prayer",label:"Молитвенные нужды",href:"/questions#prayers"},{id:"games",label:"Игровая зона",href:"/activities"},
 {id:"creative",label:"Мастерская",href:"/activities?view=creative"},{id:"saved",label:"Избранное",href:"/saved"}
]
export const SHORTCUT_KEY="christinyou-activity-shortcuts-v1"
export const PROGRESS_KEY="christinyou-activity-progress-v1"
export const STYLE_KEY="christinyou-studio-v2"
export function cleanShortcuts(raw){
 return Array.isArray(raw)?[...new Set(raw.filter(x=>shortcutOptions.some(s=>s.id===x)))].slice(0,6):[]
}
export function moveShortcut(raw,id,direction){
 const list=cleanShortcuts(raw),index=list.indexOf(id),other=index+direction
 if(index<0||other<0||other>=list.length||Math.abs(direction)!==1)return list
 ;[list[index],list[other]]=[list[other],list[index]];return list
}
export const stylePalettes=["classic","ocean","forest","lilac","rose","amber","mint","indigo","wine","stone","sky","mono","dawn","berry","lagoon","olive","copper","aurora","plum","sand"]
export function cleanStyle(raw){
 if(!raw||typeof raw!=="object"||Array.isArray(raw))return null
 const one=(v,a,d)=>a.includes(v)?v:d
 if(!stylePalettes.includes(raw.palette))return null
 return {palette:raw.palette,format:one(raw.format,["classic","compact","reading","wide"],"classic"),accent:typeof raw.accent==="string"&&/^#[a-f0-9]{6}$/i.test(raw.accent)?raw.accent:"",
   background:typeof raw.background==="string"&&/^#[a-f0-9]{6}$/i.test(raw.background)?raw.background:"",harmony:one(raw.harmony,["analogous","mono","triad"],"analogous"),font:one(raw.font,["normal","large","xlarge"],"normal"),shape:one(raw.shape,["soft","square","round"],"soft"),pattern:one(raw.pattern,["none","dots","grid","glow"],"none"),decoration:raw.decoration!==false}
}
export function encodeStyle(raw){const style=cleanStyle(raw);return style?encodeURIComponent(JSON.stringify(style)):""}
export function parseStyle(input){
 try{
   if(typeof input!=="string"||input.length>2400)return null
   const val=input.trim()
   const marker=val.indexOf("#style=")
   const encoded=marker>=0?val.slice(marker+7):val
   return cleanStyle(JSON.parse(decodeURIComponent(encoded)))
 }catch{return null}
}
export function dateKey(d=new Date()){return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")}
export const dailyTasks=[
 {id:"person",title:"Угадай героя",text:"Вспомни человека из Писания."},
 {id:"verse",title:"Собери стих",text:"Восстанови порядок фрагментов."},
 {id:"timeline",title:"Порядок событий",text:"Пройдись по библейской истории."},
 {id:"memory",title:"Найди пару",text:"Запомни людей и их образы."}
]
export const extraTasks=[{id:"reference",title:"Где написано?",text:"Узнай книгу по фрагменту Писания."},{id:"speaker",title:"Кто сказал?",text:"Угадай, кому принадлежат слова."},{id:"parable",title:"Узнай притчу",text:"Вспомни истории, которые рассказывал Иисус."}]
export const allTasks=[...dailyTasks,...extraTasks]
export function dailyTask(key){
 const sum=[...key].reduce((n,c)=>Math.imul(n,31)+c.charCodeAt(0)|0,0)>>>0
 return dailyTasks[sum%dailyTasks.length]
}
export const people=[
 {question:"Кто по Божьему повелению построил ковчег?",answer:"Ной",choices:["Ной","Авраам","Моисей"],ref:"Бытие 6:13–22",detail:"Ной получил указания о ковчеге и исполнил их."},
 {question:"Кого Бог послал вывести Израиль из Египта?",answer:"Моисей",choices:["Иосиф","Моисей","Давид"],ref:"Исход 3:7–12",detail:"Бог призвал Моисея у горящего куста."},
 {question:"Кто был избран царём и помазан Самуилом среди братьев?",answer:"Давид",choices:["Соломон","Илия","Давид"],ref:"1 Царств 16:1–13",detail:"Самуил помазал Давида по Божьему указанию."},
 {question:"Кто стал царицей и ходатайствовал за свой народ?",answer:"Есфирь",choices:["Руфь","Есфирь","Мариам"],ref:"Есфирь 4–5; 7",detail:"Есфирь обратилась к царю ради своего народа."},
 {question:"Кто услышал благую весть от ангела Гавриила?",answer:"Мария",choices:["Марфа","Елизавета","Мария"],ref:"Луки 1:26–38",detail:"Гавриил сообщил Марии о рождении Иисуса."},
 {question:"Кто встретил воскресшего Иисуса по дороге в Дамаск?",answer:"Савл",choices:["Савл","Филипп","Стефан"],ref:"Деяния 9:1–19",detail:"Эта встреча изменила путь Савла, позднее известного как Павел."},
 {question:"Кто толковал сны фараона в Египте?",answer:"Иосиф",choices:["Даниил","Иосиф","Исаак"],ref:"Бытие 41:14–36",detail:"Иосиф объяснил сны фараона и предложил приготовиться к голоду."},
 {question:"Кого Иисус увидел на смоковнице в Иерихоне?",answer:"Закхей",choices:["Никодим","Закхей","Лазарь"],ref:"Луки 19:1–10",detail:"Закхей хотел увидеть Иисуса и принял Его в своём доме."}
]
export const verses=[
 {ref:"1 Ин. 4:19",parts:["Будем любить Его,","потому что Он прежде","возлюбил нас."],note:"Любовь начинается с Божьей любви."},
 {ref:"Мф. 5:9",parts:["Блаженны миротворцы,","ибо они будут наречены","сынами Божиими."],note:"Иисус благословляет миротворцев."},
 {ref:"Флп. 4:4",parts:["Радуйтесь всегда","в Господе;","и еще говорю:","радуйтесь."],note:"Радость в Господе — тема всего послания."},
 {ref:"Пс. 118:105",parts:["Слово Твое —","светильник ноге моей","и свет стезе моей."],note:"Слово Божье освещает наш путь."},
 {ref:"1 Фес. 5:16–18",parts:["Всегда радуйтесь.","Непрестанно молитесь.","За всё благодарите;","ибо такова о вас воля Божия","во Христе Иисусе."],note:"Павел призывает к радости, молитве и благодарности."}
]
export const timelines=[
 [{name:"Призвание Авраама",ref:"Бытие 12"},{name:"Иосиф в Египте",ref:"Бытие 37–50"},{name:"Исход из Египта",ref:"Исход 12–14"},{name:"Закон на Синае",ref:"Исход 19–20"},{name:"Помазание Давида",ref:"1 Царств 16"}],
 [{name:"Рождение Иисуса",ref:"Луки 2"},{name:"Крещение Иисуса",ref:"Матфея 3"},{name:"Нагорная проповедь",ref:"Матфея 5–7"},{name:"Распятие Иисуса",ref:"Иоанна 19"},{name:"Воскресение Иисуса",ref:"Иоанна 20"}],
 [{name:"Воскресение Иисуса",ref:"Иоанна 20"},{name:"Вознесение",ref:"Деяния 1"},{name:"Пятидесятница",ref:"Деяния 2"},{name:"Обращение Савла",ref:"Деяния 9"}]
]
export const pairs=[
 {name:"Ной",symbol:"Ковчег",ref:"Бытие 6–9"},{name:"Моисей",symbol:"Синай",ref:"Исход 19–20"},
 {name:"Давид",symbol:"Арфа",ref:"1 Царств 16:23"},{name:"Даниил",symbol:"Львиный ров",ref:"Даниил 6"},
 {name:"Иона",symbol:"Большая рыба",ref:"Иона 2"},{name:"Пётр",symbol:"Ключи Царства",ref:"Матфея 16:18–19"}
]
export function shuffle(items,random=Math.random){
 const a=[...items];for(let i=a.length-1;i>0;i--){const j=Math.min(i,Math.floor(Math.max(0,random())*(i+1)));[a[i],a[j]]=[a[j],a[i]]}return a
}
export function scrambledIndices(length,random=Math.random){
 const order=shuffle(Array.from({length},(_,i)=>i),random)
 return order.every((n,i)=>n===i)&&length>1?[...order.slice(1),order[0]]:order
}
export function correctSequence(indices,length){return indices.length===length&&indices.every((n,i)=>n===i)}
export function cleanProgress(raw){
 const r=raw&&typeof raw==="object"?raw:{}
 const games=Array.isArray(r.games)?[...new Set(r.games.filter(x=>allTasks.some(g=>g.id===x)))]:[]
 const dates=Array.isArray(r.dates)?[...new Set(r.dates.filter(x=>typeof x==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(x)))].slice(-60):[]
 return {games,dates}
}
export function completeProgress(raw,id,key){
 const p=cleanProgress(raw)
 if(!allTasks.some(g=>g.id===id))return p
 if(!p.games.includes(id))p.games.push(id)
 if(/^\d{4}-\d{2}-\d{2}$/.test(key)&&dailyTask(key).id===id&&!p.dates.includes(key))p.dates.push(key)
 return cleanProgress(p)
}
