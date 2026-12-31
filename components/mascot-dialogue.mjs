// Fixed branching navigation. Choices are not stored, sent to a server, or
// interpreted as private disclosures. This is not a live conversation with Daniil.
export const DIALOGUE_EVENT="ci-daniil-dialogue"
export const scenes={
 start:{title:"Привет! О чём поговорим?",text:"Я помогу тебе выбрать, куда отправиться. Выбирай то, что хочется сейчас.",image:0,choices:[
  {label:"Хочу познакомиться с сайтом",next:"discover"},{label:"Хочу читать и учиться",next:"read"},{label:"Хочу пообщаться и помолиться",next:"community"},{label:"Хочу поиграть и сотворить",next:"play"},{label:"Нужна помощь с сайтом",next:"help"},{label:"Помоги выбрать по времени",next:"time"},{label:"Хочу приблизиться ко Христу",next:"walk"}]},
 discover:{title:"Как здорово, что ты здесь!",text:"Можно познакомиться с историей служения или пройти экскурсию по всем главным разделам.",image:1,choices:[
  {label:"История Даниила",next:"story"},{label:"Во что верит Даниил?",next:"faith"},{label:"Экскурсия по сайту",next:"tour"}]},
 read:{title:"Давай откроем Слово!",text:"Подберём формат: короткое чтение, глубокое исследование или слушание.",image:4,choices:[
  {label:"У меня всего несколько минут",next:"word"},{label:"Хочу исследовать тему",next:"study"},{label:"Предпочитаю слушать",next:"listen"},{label:"Хочу сравнить связанные места",next:"connections"}]},
 community:{title:"Мы можем поддерживать друг друга",text:"Хочешь почитать свидетельство, попросить молитвы или познакомиться с сообществом?",image:3,choices:[
  {label:"Молитва",next:"prayer"},{label:"Свидетельства",next:"testimonies"},{label:"Общение в сообществе",next:"space"}]},
 play:{title:"Принимаешь дружеский вызов?",text:"Давай потренируем память, откроем новую главу или создадим что-нибудь красивое.",image:6,choices:[
  {label:"Найти, где написано",next:"reference"},{label:"Угадать, кто сказал",next:"speaker"},{label:"Создать открытку",next:"creative"},{label:"Мини-квесты с Даниилом",next:"quests"},{label:"Узнать притчу",next:"parable"},{label:"Вырастить сад",next:"garden"},{label:"Пройти библейское приключение",next:"adventure"},{label:"Все игры",next:"games"}]},
 help:{title:"Давай разберёмся",text:"Выбирай: найти материал, настроить внешний вид или обратиться за личной помощью.",image:2,choices:[
  {label:"Не могу найти материал",next:"search"},{label:"Настроить оформление",next:"design"},{label:"Сообщить о проблеме",next:"support"}]},
 story:{title:"Познакомимся поближе",text:"Здесь собраны личные свидетельства Даниила. Читай в удобном темпе.",image:1,link:{label:"Мои свидетельства",href:"/my-testimonies"}},
 faith:{title:"Основания веры",text:"Узнай, на чём основано учение служения и чему оно посвящено.",image:4,link:{label:"Во что я верю",href:"/faith"}},
 tour:{title:"Отправимся в путешествие!",text:"Выбери маршрут и отмечай знакомые разделы. Можно вернуться позже.",image:0,link:{label:"Путешествия с Даниилом",href:"/activities"}},
 word:{title:"Небольшой шаг сегодня",text:"Начни со Слова дня или открой Библию. Не нужно спешить.",image:4,link:{label:"Читать Слово дня",href:"/word"},extra:{label:"Открыть Библию",href:"/bible"}},
 study:{title:"Исследуем Писание",text:"На карте тем можно выбрать интересующий вопрос и найти связанные материалы.",image:4,link:{label:"Карта тем",href:"/topics"}},
 listen:{title:"Устроимся поудобнее",text:"Послушай доступные аудиоматериалы, либо открой аудиопроигрыватель Библии.",image:2,link:{label:"Аудио-Библия",href:"/audio-bible"},extra:{label:"Проповеди",href:"/sermons"}},
 prayer:{title:"Можешь просить поддержки",text:"На странице нужд можно обратиться за молитвой. Делись только тем, что готов сделать публичным.",image:3,link:{label:"Молитвенные нужды",href:"/questions#prayers"}},
 testimonies:{title:"Истории Божьей благости",text:"Прочитай опубликованные свидетельства сообщества. Можно поделиться своим после проверки.",image:3,link:{label:"Свидетельства сообщества",href:"/community-testimonies"}},
 space:{title:"Добро пожаловать в сообщество",text:"Здесь можно познакомиться с публикациями участников. Для своего профиля нужен аккаунт.",image:0,link:{label:"Моё пространство",href:"/account?view=feed"}},
 reference:{title:"Библейский детектив",text:"Узнаешь, из какой книги фрагмент? После ответа откроем сам стих в Библии.",image:6,link:{label:"Играть: где написано?",href:"/activities?game=reference"}},
 speaker:{title:"Чей это голос в Писании?",text:"Угадай, кому принадлежат слова, и прочитай их в контексте.",image:5,link:{label:"Играть: кто сказал?",href:"/activities?game=speaker"}},
 creative:{title:"Давай сотворим красоту",text:"В мастерской можно оформить открытку и поэкспериментировать с оформлением.",image:5,link:{label:"Открыть мастерскую",href:"/activities?view=creative"}},
 quests:{title:"Пройдём квест вместе!",text:"Выбери библейские вопросы, знакомство с разделами или маленькие дела любви. Можно продолжить позже.",image:6,link:{label:"Мини-квесты",href:"/activities#daniil-play"}},
 parable:{title:"Вспомним истории Иисуса",text:"Отвечай на вопросы о притчах, пользуйся подсказками и открывай отрывки Писания.",image:4,link:{label:"Узнай притчу",href:"/activities?game=parable"}},
 garden:{title:"Посадим цветок?",text:"В саду можно выращивать растения в своём темпе. Они не вянут, а выбор сохраняется в браузере.",image:3,link:{label:"Открыть сад добра",href:"/activities?view=garden"}},
 games:{title:"Пора поиграть!",text:"Выбери любую библейскую игру. Ошибаться можно, здесь ценится практика.",image:6,link:{label:"Игровая зона",href:"/activities"}},
 search:{title:"Найдём нужный материал",text:"Поиск помогает найти статьи, книги, темы и другие разделы сайта.",image:2,link:{label:"Поиск по сайту",href:"/search"}},
 design:{title:"Твой сайт, твои цвета",text:"Меняй личное оформление без изменения сайта для других людей.",image:5,link:{label:"Творческая мастерская",href:"/activities?view=creative"}},
 time:{title:"Сколько времени у тебя есть?",text:"Не нужно проходить всё сразу. Выбери удобный ритм.",image:2,choices:[{label:"Пять минут",next:"word"},{label:"Десять–пятнадцать минут",next:"connections"},{label:"Хочу спокойно побыть наедине",next:"quiet"},{label:"Хочу творить",next:"creative"}]},
 connections:{title:"Откроем связи Писания",text:"Попробуй изучать одну тему через несколько библейских отрывков. Сначала читай их в контексте.",image:4,link:{label:"Открыть Библию",href:"/bible"},extra:{label:"Библейское путешествие",href:"/bible-journey"}},
 quiet:{title:"Путь без спешки",text:"Можно записать свои размышления в дневнике или открыть Писание. Выбор остаётся за тобой.",image:3,link:{label:"Личный дневник",href:"/journal"},extra:{label:"Открыть Библию",href:"/bible"}},
 adventure:{title:"Готов к открытию?",text:"Попробуй пройти приключенческий квест в игровой зоне. Подсказки помогут обратиться к Писанию.",image:6,link:{label:"Открыть игровую зону",href:"/activities"}},
 walk:{title:"Начнём с Христа",text:"Я могу предложить небольшой маршрут. Это подсказки для самостоятельного чтения и молитвы, а не духовный совет от настоящего человека.",image:3,choices:[{label:"Хочу узнать Иисуса",next:"knowJesus"},{label:"Хочу понять свою идентичность",next:"identityWalk"},{label:"Хочу научиться любить ближнего",next:"loveWalk"},{label:"Хочу остановиться и помолиться",next:"quiet"}]},
 knowJesus:{title:"Посмотрим на Иисуса",text:"Начни с Евангелия от Иоанна: кто такой Христос, что Он говорит о Себе? Запиши один вопрос и прочитай главу целиком.",image:4,link:{label:"Открыть Библию",href:"/bible"},extra:{label:"Основы веры",href:"/faith"}},
 identityWalk:{title:"Жизнь во Христе",text:"Прочитай Римлянам 8 и Ефесянам 1. Обрати внимание на усыновление, благодать и то, что Бог совершает во Христе.",image:4,link:{label:"Исследовать Писание",href:"/bible"},extra:{label:"Карта тем",href:"/topics"}},
 loveWalk:{title:"Любовь в действии",text:"Прочитай Луки 10:25–37. Подумай, кому ты можешь помочь сегодня, без ожидания похвалы или награды.",image:3,link:{label:"Читать Библию",href:"/bible"},extra:{label:"Личный дневник",href:"/journal"}},
 support:{title:"Свяжись с настоящим Даниилом",text:"Если подсказки не помогли, напиши через техподдержку. Не отправляй пароли или коды.",image:3,link:{label:"Техподдержка",href:"/contact#tech-support"}}
}
export function dialogueScene(id){return Object.hasOwn(scenes,id)?scenes[id]:scenes.start}
export function dialogueChoose(history,next){
 const valid=Array.isArray(history)&&history[0]==="start"?history:["start"]
 const current=dialogueScene(valid.at(-1))
 return current.choices?.some(c=>c.next===next)?[...valid,next]:valid
}
