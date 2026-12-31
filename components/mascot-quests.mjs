// Fixed, optional mini-quests. Only quest IDs and progress are stored locally.
export const QUEST_KEY="christinyou:daniil-quests:v1"
export const QUEST_URL="/activities#daniil-play"
export const quests=[
 {id:"scripture",title:"Библейский детектив",description:"Три вопроса, три истории Писания. Открывай контекст вместе с Даниилом.",image:4,steps:[
  {id:"vine",title:"Лоза и ветви",kind:"quiz",prompt:"Кого Иисус называет истинной виноградной лозой в своей беседе с учениками?",options:[{id:"jesus",label:"Самого Себя"},{id:"disciples",label:"Ученики"},{id:"temple",label:"Храм"}],correct:"jesus",hint:"Прочитай начало 15-й главы Евангелия от Иоанна.",feedback:"Верно! Иисус — лоза, а ученики — ветви. Он призывает пребывать в Нём.",ref:"Ин. 15:1–5",href:"/bible?book=43&chapter=15&verse=5"},
  {id:"neighbor",title:"Кто стал ближним?",kind:"quiz",prompt:"Кто проявил милосердие к раненому человеку в притче Иисуса?",options:[{id:"priest",label:"Священник"},{id:"samaritan",label:"Самарянин"},{id:"levite",label:"Левит"}],correct:"samaritan",hint:"В Евангелии от Луки ответ находится в притче о милосердном самарянине.",feedback:"Да! Самарянин остановился и позаботился о человеке, которому нужна была помощь.",ref:"Лк. 10:25–37",href:"/bible?book=42&chapter=10&verse=33"},
  {id:"berea",title:"Исследуем Писание",kind:"quiz",prompt:"Что делали жители Верии, когда услышали проповедь Павла?",options:[{id:"ignore",label:"Отказались слушать"},{id:"forget",label:"Сразу забыли услышанное"},{id:"study",label:"Принимали слово и исследовали Писания"}],correct:"study",hint:"Открой Деяния 17:11.",feedback:"Именно! Они с усердием принимали слово и ежедневно исследовали Писания.",ref:"Деян. 17:11",href:"/bible?book=44&chapter=17&verse=11"}
 ]},
 {id:"explore",title:"Секреты сайта",description:"Открой три инструмента и найди новые способы читать, искать и творить.",image:0,steps:[
  {id:"compare",title:"Сравниваем переводы",kind:"task",prompt:"Открой параллельную Библию и сравни один стих в доступных переводах. Вернись сюда, когда закончишь.",href:"/bible-parallel",linkLabel:"Открыть параллельную Библию",feedback:"Отлично! Сравнение переводов помогает внимательнее читать текст в контексте."},
  {id:"topics",title:"Находим свою тему",kind:"task",prompt:"Открой карту тем. Выбери интересную тему и посмотри, какие материалы с ней связаны.",href:"/topics",linkLabel:"Открыть карту тем",feedback:"Здорово! Теперь ты знаешь, как вернуться к интересующей теме."},
  {id:"create",title:"Творим вместе",kind:"task",prompt:"Открой мастерскую и попробуй настроить открытку или личное оформление. Публиковать ничего не нужно.",href:"/activities?view=creative",linkLabel:"Открыть мастерскую",feedback:"Замечательно! Здесь можно экспериментировать, не меняя оформление у других посетителей."}
 ]},
 {id:"kindness",title:"Маленькие дела любви",description:"Выбери посильные добрые идеи. Это не экзамен, здесь нет неверных ответов.",image:3,steps:[
  {id:"care",title:"Забота о ближнем",kind:"choice",prompt:"Какой маленький знак заботы ты мог бы выбрать сегодня?",options:[{id:"listen",label:"Выслушать человека",feedback:"Иногда внимание и готовность выслушать уже многое значат."},{id:"help",label:"Предложить помощь",feedback:"Даже небольшая практическая помощь может стать поддержкой."},{id:"thanks",label:"Поблагодарить кого-то",feedback:"Искренняя благодарность помогает замечать добро."}]},
  {id:"pray",title:"Молитва без спешки",kind:"choice",prompt:"О чём ты хотел бы помолиться, если будет возможность?",options:[{id:"peace",label:"О мире и примирении",feedback:"Можно молиться о мире и мудрости в отношениях."},{id:"comfort",label:"О тех, кому трудно",feedback:"Можно вспомнить тех, кто нуждается в утешении."},{id:"gratitude",label:"С благодарностью Богу",feedback:"Можно просто остановиться и поблагодарить Бога."}]},
  {id:"encourage",title:"Доброе слово",kind:"choice",prompt:"Какую идею поддержки ты хотел бы взять с собой?",options:[{id:"kind",label:"Говорить добрые слова",feedback:"Слова могут ободрять и укреплять."},{id:"patient",label:"Проявить терпение",feedback:"Терпение оставляет место вниманию и пониманию."},{id:"read",label:"Почитать Писание вместе",feedback:"Совместное чтение может стать хорошим поводом для общения."}]}
 ]}
]
export function questById(id){return quests.find(q=>q.id===id)||null}
export function cleanQuests(raw){
 const progress={}
 for(const quest of quests){
  const count=raw?.progress?.[quest.id]
  if(Number.isInteger(count)&&count>=0&&count<=quest.steps.length)progress[quest.id]=count
 }
 return {active:questById(raw?.active)?.id||null,progress}
}
export function startQuest(raw,id){
 const state=cleanQuests(raw)
 return questById(id)?{...state,active:id}:state
}
export function pauseQuest(raw){return {...cleanQuests(raw),active:null}}
export function resetQuest(raw,id){
 const state=cleanQuests(raw),quest=questById(id)
 if(!quest||state.progress[id]!==quest.steps.length)return state
 return {...state,progress:{...state.progress,[id]:0}}
}
export function completedQuestCount(raw){
 const state=cleanQuests(raw)
 return quests.filter(q=>state.progress[q.id]===q.steps.length).length
}
export function answerQuest(raw,id,stepId,answer){
 const state=cleanQuests(raw),quest=questById(id)
 const step=quest?.steps[state.progress[id]||0]
 const invalid={state,kind:"invalid",feedback:""}
 if(state.active!==id||!step||step.id!==stepId)return invalid
 if(step.kind==="task"&&answer!=="done")return invalid
 const option=step.options?.find(o=>o.id===answer)
 if(step.kind!=="task"&&!option)return invalid
 if(step.kind==="quiz"&&answer!==step.correct)return {state,kind:"wrong",feedback:"Не беда, попробуй ещё раз! "+step.hint}
 return {state:{...state,progress:{...state.progress,[id]:(state.progress[id]||0)+1}},kind:"success",feedback:step.kind==="choice"?option.feedback:step.feedback}
}
