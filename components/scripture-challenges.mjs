// Verbatim excerpts from the site's Russian Open Bible (ROB), © 2020
// Door43 World Missions Community, CC BY-SA 4.0. Only excerpts are shown;
// see the full verse and context in the reader, without changing its text.
// Source: https://git.door43.org/ru_gl/ru_ROB_usfm_text/commit/3801005a24b2e3dda1a03a7bd242f5b10e5a55b0
const item=(id,quote,choices,answer,book,code,chapter,verse,reference)=>({id,quote,choices,answer,book,code,chapter,verse,reference,href:`/bible?book=${book}&chapter=${chapter}&verse=${verse}&translation=rob`})
export const referenceQuestions=[
 item("creation","В начале Бог создал небо и землю.",["Исход","Бытие","Иов"],"Бытие",1,"GEN",1,1,"Бытие 1:1"),
 item("light","Твоё Слово — светильник моей ноге и свет моему пути.",["Псалтирь","Притчи","Екклесиаст"],"Псалтирь",19,"PSA",118,105,"Псалтирь 118:105"),
 item("peace","Счастливы миротворцы, потому что они будут названы сыновьями Бога.",["Марка","Луки","Матфея"],"Матфея",40,"MAT",5,9,"Матфея 5:9"),
 item("vine","Я – лоза, а вы – ветви.",["Иоанна","Деяния","Матфея"],"Иоанна",43,"JHN",15,5,"Иоанна 15:5"),
 item("tears","Бог вытрет каждую слезу с их глаз, и смерти уже не будет.",["Римлянам","Откровение","Ефесянам"],"Откровение",66,"REV",21,4,"Откровение 21:4")
]
export const speakerQuestions=[
 item("mary","Я раба Господа, пусть будет мне по твоему слову",["Елизавета","Мария","Марфа"],"Мария",42,"LUK",1,38,"Луки 1:38"),
 item("thomas","Мой Господин и Бог мой!",["Фома","Пётр","Филипп"],"Фома",43,"JHN",20,28,"Иоанна 20:28"),
 item("peter","Ты — Христос, Сын Бога Живого",["Иоанн Креститель","Андрей","Пётр"],"Пётр",40,"MAT",16,16,"Матфея 16:16"),
 item("isaiah","Вот я, пошли меня",["Исаия","Иеремия","Моисей"],"Исаия",23,"ISA",6,8,"Исаия 6:8"),
 item("ruth","Твой народ будет моим народом и твой Бог — моим Богом.",["Есфирь","Руфь","Мариам"],"Руфь",8,"RUT",1,16,"Руфь 1:16")
]
export function questionsFor(mode){return mode==="speaker"?speakerQuestions:referenceQuestions}
export function answerScripture(question,choice){return question.choices.includes(choice)?{correct:choice===question.answer,answer:question.answer,reference:question.reference,href:question.href}:null}
