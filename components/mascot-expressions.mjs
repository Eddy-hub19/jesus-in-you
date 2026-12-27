// Fixed, local character gestures. These represent interface actions, not inferred
// feelings or a judgement of anyone's spiritual life.
export const expressions=[
 {id:"hello",label:"Приветствие",title:"Рад тебя видеть!",text:"Привет! Давай познакомимся и откроем что-нибудь интересное.",image:0,duration:2240,asset:"/img/daniil-wave.gif"},
 {id:"think",label:"Размышляет",title:"Давай подумаем",text:"Не спеши. Можно открыть Писание и вместе разобраться.",image:4,duration:1600,asset:"/img/daniil-thinking.gif"},
 {id:"encourage",label:"Ободряет",title:"Попробуй ещё раз",text:"Ошибаться не страшно. Важно, что ты пробуешь!",image:3,duration:1600,asset:"/img/daniil-encourage.gif"},
 {id:"celebrate",label:"Радуется",title:"Как здорово!",text:"Отличный шаг! Спасибо, что провёл это время со мной.",image:6,duration:2240,asset:"/img/daniil-joy.gif"},
 {id:"quiet",label:"Тихая минутка",title:"Побудем в тишине",text:"Остановись на минутку. Можно спокойно прочитать Слово и помолиться.",image:2,duration:1600,asset:"/img/daniil-quiet.gif"},
 {id:"read",label:"Читает Писание",title:"Откроем Слово",text:"Читаем внимательно, не спеша, стих за стихом.",image:2,duration:1600,asset:"/img/daniil-reading.gif"},
 {id:"discover",label:"Находит подсказку",title:"Есть открытие!",text:"Посмотри внимательнее — здесь есть ключ к ответу.",image:1,duration:1600,asset:"/img/daniil-discover.gif"}
]
export function expressionFor(id){return expressions.find(e=>e.id===id)||expressions[0]}
export function expressionForMood(mood){return mood==="calm"?"quiet":mood==="energetic"?"celebrate":"hello"}
export function expressionForPose(pose){return pose===6?"celebrate":pose===3?"encourage":pose===4||pose===5?"think":pose===2?"read":pose===1?"discover":"hello"}
export function expressionForAnswer(correct){return correct?"celebrate":"encourage"}
export function expressionForProgress(completed){return completed?"celebrate":"encourage"}
// An animation is eligible only when visible, globally enabled, and not competing
// with speech. An explicit replay creates a new token; scrolling never replays it.
export function shouldPlayExpression({permitted,speaking,token,seen}){return Boolean(permitted&&!speaking&&token!==null&&token!==seen)}
