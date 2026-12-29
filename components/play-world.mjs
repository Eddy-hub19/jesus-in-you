// Fixed local activities and preferences, never a spiritual score or a user profile.
import {allTasks,cleanProgress} from "./activity-tools.mjs"
import {completedQuestCount} from "./mascot-quests.mjs"
export const PLAY_KEY="christinyou:daniil-play:v1"
export const GARDEN_KEY="christinyou:daniil-garden:v1"
export const GARDEN_URL="/activities?view=garden"
export const PLAY_URL="/activities#daniil-play"
export const playStyles=[
 {id:"detective",label:"Исследовать",description:"Загадки и притчи Писания",image:4,games:["parable","reference","speaker"]},
 {id:"memory",label:"Запоминать",description:"Стихи, образы и герои",image:2,games:["memory","verse","person"]},
 {id:"journey",label:"Путешествовать",description:"Библейские события и люди",image:0,games:["timeline","person","parable"]},
 {id:"creative",label:"Творить",description:"Растения и творческие идеи",image:5,games:[]}
]
export function cleanPlay(raw){return {style:playStyles.some(p=>p.id===raw?.style)?raw.style:"detective"}}
export function playRecommendation(raw,progress){
 const style=playStyles.find(p=>p.id===cleanPlay(raw).style)
 if(style.id==="creative")return {id:null,title:"Сад добра",text:"Посади цветок и помоги ему расцвести. Здесь нет спешки!",href:GARDEN_URL,image:style.image}
 const completed=cleanProgress(progress).games
 const id=style.games.find(id=>!completed.includes(id))||style.games[0]
 const game=allTasks.find(g=>g.id===id)
 return {id,title:game.title,text:game.text,href:"/activities?game="+id,image:style.image}
}
export const gameHints={
 person:"Вспомни историю героя. После ответа увидим, где об этом написано в Писании.",
 verse:"Выбирай фрагменты по очереди. Нажми уже выбранный фрагмент, чтобы вернуть его обратно.",
 timeline:"Представь события как путешествие от самого раннего к позднему. Можно менять порядок до проверки.",
 memory:"Открой две карточки. Найди героя и связанный с ним образ, без ограничения по времени.",
 reference:"Подумай, в какой книге находится этот фрагмент. После ответа можно открыть сам стих.",
 speaker:"Обрати внимание на контекст слов. Ошибиться не страшно — мы узнаём правильный ответ.",
 parable:"Вспомни, как развивалась притча. Можно воспользоваться подсказкой или открыть главу Писания."
}
export const parables=[
 {id:"seed",question:"В притче о сеятеле какая почва принесла плод?",choices:["Каменистая почва","Добрая земля","Дорога"],answer:"Добрая земля",hint:"Иисус описывает семя, которое было принято и принесло урожай.",detail:"В объяснении притчи добрая земля связана с теми, кто слышит слово и понимает его.",ref:"Мф. 13:1–23",href:"/bible?book=40&chapter=13&verse=23&translation=rob"},
 {id:"sheep",question:"Что сделал пастух, когда нашёл потерянную овцу?",choices:["Оставил её одну","Позвал друзей и соседей разделить радость","Продал своё стадо"],answer:"Позвал друзей и соседей разделить радость",hint:"В этой истории особенно заметна радость о найденном.",detail:"Пастух радуется найденной овце; Иисус говорит о радости на небесах о кающемся грешнике.",ref:"Лк. 15:3–7",href:"/bible?book=42&chapter=15&verse=6&translation=rob"},
 {id:"house",question:"На чём построил дом благоразумный человек в конце Нагорной проповеди?",choices:["На песке","На камне","На лодке"],answer:"На камне",hint:"Этот дом устоял, когда пришли дождь и ветры.",detail:"Иисус сравнивает человека, который слушает Его слова и исполняет их, со строителем на камне.",ref:"Мф. 7:24–27",href:"/bible?book=40&chapter=7&verse=24&translation=rob"},
 {id:"father",question:"Как отец встретил вернувшегося младшего сына в притче Иисуса?",choices:["Побежал навстречу и обнял его","Не вышел из дома","Отправил его обратно"],answer:"Побежал навстречу и обнял его",hint:"Отец увидел сына ещё издалека.",detail:"Отец сжалился, побежал навстречу и обнял сына. В этой истории звучит радость возвращения.",ref:"Лк. 15:11–32",href:"/bible?book=42&chapter=15&verse=20&translation=rob"}
 ,{id:"samaritan",question:"Кто проявил милость к раненому путнику в притче Иисуса?",choices:["Священник","Самарянин","Левит"],answer:"Самарянин",hint:"В истории один человек остановился и позаботился о пострадавшем.",detail:"Самарянин перевязал раны путника, отвёз его в гостиницу и позаботился о нём. Иисус призывает поступать с такой же милостью.",ref:"Лк. 10:25–37",href:"/bible?book=42&chapter=10&verse=33&translation=rob"}
 ,{id:"treasure",question:"Что сделал человек, нашедший сокровище в поле?",choices:["Купил поле","Раздал монеты прохожим","Ушёл и забыл о находке"],answer:"Купил поле",hint:"Он был так рад находке, что продал всё, что имел.",detail:"Иисус сравнивает Царство Небесное с сокровищем, ради которого человек с радостью приобретает поле.",ref:"Мф. 13:44",href:"/bible?book=40&chapter=13&verse=44&translation=rob"}
 ,{id:"mustard",question:"С каким зерном Иисус сравнил Царство Небесное?",choices:["Пшеничным","Горчичным","Ячменным"],answer:"Горчичным",hint:"В притче маленькое семя вырастает в большое растение.",detail:"Образ горчичного зерна показывает контраст между малым началом и последующим ростом.",ref:"Мф. 13:31–32",href:"/bible?book=40&chapter=13&verse=31&translation=rob"},
 {id:"coin",question:"Что сделала женщина, потерявшая одну из десяти драхм?",choices:["Зажгла светильник и стала искать","Купила другую","Отложила поиски"],answer:"Зажгла светильник и стала искать",hint:"Она тщательно искала в своём доме.",detail:"Женщина ищет монету до тех пор, пока не находит её. Иисус говорит о радости перед ангелами Божьими об одном кающемся грешнике.",ref:"Лк. 15:8–10",href:"/bible?book=42&chapter=15&verse=8&translation=rob"},
 {id:"pearl",question:"Что сделал купец, когда нашёл одну драгоценную жемчужину?",choices:["Продал всё и купил её","Продал её другому","Спрятал её в земле"],answer:"Продал всё и купил её",hint:"Для него находка оказалась дороже всего остального.",detail:"В этой притче Царство Небесное уподобляется купцу, ищущему хорошие жемчужины.",ref:"Мф. 13:45–46",href:"/bible?book=40&chapter=13&verse=46&translation=rob"},
 {id:"two-sons",question:"Кто из двух сыновей исполнил волю отца в притче Иисуса?",choices:["Тот, кто сначала отказался, но затем пошёл","Тот, кто обещал, но не пошёл","Ни один"],answer:"Тот, кто сначала отказался, но затем пошёл",hint:"Обрати внимание на поступки, а не только на слова.",detail:"Один сын сначала отказался, но затем изменил решение и пошёл работать в виноградник. Иисус обращает внимание на действительный ответ человека.",ref:"Мф. 21:28–32",href:"/bible?book=40&chapter=21&verse=29&translation=rob"}
]
export function parableAnswer(id,answer){
 const q=parables.find(p=>p.id===id)
 if(!q||!q.choices.includes(answer))return null
 return {correct:answer===q.answer,answer:q.answer,detail:q.detail,href:q.href,ref:q.ref}
}
export const plants=[
 {id:"sunflower",label:"Подсолнух",icon:"🌻",idea:"Замечать прекрасное"},
 {id:"tulip",label:"Тюльпан",icon:"🌷",idea:"Дарить внимание"},
 {id:"blossom",label:"Цветущая веточка",icon:"🌸",idea:"Радоваться малому"},
 {id:"herb",label:"Душистые травы",icon:"🌿",idea:"Остановиться и отдохнуть"},
 {id:"olive",label:"Оливковое дерево",icon:"🌳",idea:"Памятный знак игровой практики",unlock:"game"},
 {id:"lily",label:"Лилия",icon:"🪷",idea:"Памятный знак завершённого квеста",unlock:"quest"}
]
export const PLOT_COUNT=6
export function availablePlants(progress,questState){
 const game=cleanProgress(progress).games.length>0,quest=completedQuestCount(questState)>0
 return plants.filter(p=>!p.unlock||(p.unlock==="game"?game:quest))
}
export function cleanGarden(raw){
 const source=Array.isArray(raw?.plots)?raw.plots:[]
 return {plots:Array.from({length:PLOT_COUNT},(_,i)=>{
  const p=source[i]
  return plants.some(seed=>seed.id===p?.id)&&Number.isInteger(p?.stage)&&p.stage>=0&&p.stage<=2?{id:p.id,stage:p.stage}:null
 })}
}
export function gardenAction(raw,index,action,seedId,allowedIds=[]){
 const state=cleanGarden(raw)
 if(!Number.isInteger(index)||index<0||index>=PLOT_COUNT)return {state,kind:"invalid"}
 const plot=state.plots[index]
 if(action==="plant"&&(!plot||plot.stage===2)&&plants.some(p=>p.id===seedId)&&allowedIds.includes(seedId)){
  state.plots[index]={id:seedId,stage:0};return {state,kind:"planted"}
 }
 if(action==="water"&&plot&&plot.stage<2){
  state.plots[index]={...plot,stage:plot.stage+1}
  return {state,kind:plot.stage===1?"bloom":"sprout"}
 }
 return {state,kind:"invalid"}
}
export function gardenCounts(raw){
 const plots=cleanGarden(raw).plots
 return {planted:plots.filter(Boolean).length,blooming:plots.filter(p=>p?.stage===2).length}
}
