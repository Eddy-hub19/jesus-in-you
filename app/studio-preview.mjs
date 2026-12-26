// Compact descriptions for an immediate, local-only appearance preview.
export const invitationExamples={
 normal:{title:"Иногда",text:"Одно предложение за сеанс, первое примерно через 45 секунд свободного просмотра.",sample:"Даниил: почитаем Слово дня?"},
 often:{title:"Чаще",text:"До трёх предложений за сеанс, первое примерно через 18 секунд свободного просмотра.",sample:"Даниил: начнём маленькое приключение?"},
 off:{title:"Выключены",text:"Автоматических приглашений нет. Помощник доступен по нажатию.",sample:"Даниил ждёт твоего обращения."}
}
const formatNames={classic:"Обычный",compact:"Компактный",reading:"Для чтения",wide:"Просторный"}
const fontNames={normal:"Обычный",large:"Крупный",xlarge:"Очень крупный"}
const shapeNames={soft:"Мягкие",square:"Строгие",round:"Округлые"}
const patternNames={none:"Чистый фон",dots:"Точки",grid:"Клетка",glow:"Сияние"}
const harmonyNames={analogous:"Родственные",mono:"Одноцветные",triad:"Три цвета"}
const holidays={christmas:"Рождество",newyear:"Новый год",epiphany:"Богоявление",palm:"Вход Господень в Иерусалим",goodfriday:"Воспоминание страданий Христа",easter:"Пасха",ascension:"Вознесение",pentecost:"Пятидесятница"}
const lookup=(options,value,fallback)=>Object.hasOwn(options,value)?options[value]:fallback
export function invitationExample(value){return lookup(invitationExamples,value,invitationExamples.normal)}
export function previewDescription(kind,prefs,context){
 switch(kind){
  case "format":return `${lookup(formatNames,prefs.format,"Обычный")} формат: меняются ширина и плотность содержимого.`
  case "font":return `Размер текста: ${lookup(fontNames,prefs.font,"Обычный").toLowerCase()}.`
  case "shape":return `Углы карточек: ${lookup(shapeNames,prefs.shape,"Мягкие").toLowerCase()}.`
  case "pattern":return `Фон: ${lookup(patternNames,prefs.pattern,"Чистый фон").toLowerCase()}.`
  case "harmony":return `Цветовые пары: ${lookup(harmonyNames,prefs.harmony,"Родственные").toLowerCase()}.`
  case "theme":return `${context.night?"Ночное":"Светлое"} оформление${context.automatic?" · по местному времени":""}.`
  case "motion":return context.motionOff?"Анимация выключена: образец неподвижен.":"Анимация включена, если устройство и системные настройки позволяют движение."
  case "sound":return context.sound?"Звуки включены: короткий отклик при нажатии.":"Звуки интерфейса выключены."
  case "decoration":return prefs.decoration?"Декоративные детали включены.":"Декоративные детали скрыты."
  case "holiday":return !context.holidayEnabled?"Праздничное оформление выключено.":context.holiday?`Сегодня действует праздничное оформление: ${lookup(holidays,context.holiday,"праздник")}.`:"Праздничное оформление включится в календарный праздник."
  case "invite":return invitationExample(prefs.invite).text
  default:return "Изменения видны сразу и сохраняются только на этом устройстве."
 }
}
