// Runs against the ordinary local CI build, with a stub database and a fresh test browser.
import {createRequire} from "node:module"
import assert from "node:assert/strict"
const {chromium}=createRequire(import.meta.url)("playwright")
const url=process.env.QA_BASE_URL||"http://127.0.0.1:3000"
const browser=await chromium.launch()
async function layout(page,section){
 const box=await section.evaluate(el=>({left:el.getBoundingClientRect().left,right:el.getBoundingClientRect().right,width:window.innerWidth,client:el.clientWidth,scroll:el.scrollWidth}))
 assert.ok(box.left>=-2&&box.right<=box.width+2,"New activity panel exceeds viewport: "+JSON.stringify(box))
 assert.ok(box.scroll<=box.client+2,"New activity panel has horizontal overflow: "+JSON.stringify(box))
}
try{
 for(const mobile of [false,true]){
  const context=await browser.newContext(mobile?{viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1,reducedMotion:"reduce",colorScheme:"dark"}:{viewport:{width:1366,height:900},colorScheme:"light",reducedMotion:"reduce"})
  const page=await context.newPage()
  const response=await page.goto(url+"/activities")
  assert.ok(response?.ok(),"Games page must load")
  const companion=page.getByRole("region",{name:"Твоё приключение с Даниилом"})
  await companion.getByRole("heading",{name:"Узнай притчу",exact:true}).waitFor()
  await companion.getByRole("button",{name:/Запоминать/}).click()
  await companion.getByRole("heading",{name:"Найди пару",exact:true}).waitFor()
  await companion.getByRole("button",{name:/Исследовать/}).click()
  await companion.getByRole("heading",{name:"Узнай притчу",exact:true}).waitFor()
  await layout(page,companion)
  await companion.getByRole("button",{name:/Играть вместе/}).click()
  const game=page.getByRole("region",{name:"Узнай притчу",exact:true})
  await game.getByRole("button",{name:"Подсказка Даниила",exact:true}).click()
  await game.getByText("Иисус описывает семя, которое было принято и принесло урожай.",{exact:true}).waitFor()
  const answers=["Каменистая почва","Позвал друзей и соседей разделить радость","На камне","Побежал навстречу и обнял его"]
  for(let i=0;i<answers.length;i++){
   await game.getByRole("button",{name:answers[i],exact:true}).click()
   if(i===0)await game.getByText("Ответ: Добрая земля",{exact:true}).waitFor()
   await game.getByRole("button",{name:i===answers.length-1?"Завершить игру":"Следующая притча →",exact:true}).click()
  }
  await game.getByRole("heading",{name:"Мы справились!",exact:true}).waitFor()
  await game.getByText("Верных ответов: 3 из 4. Это результат игры, не оценка веры.",{exact:true}).waitFor()
  await layout(page,game)
  await page.getByRole("navigation",{name:"Игры и творчество"}).getByRole("link",{name:/Сад добра/}).click()
  const garden=page.getByRole("region",{name:"Мой сад добра"})
  const seeds=garden.getByRole("group",{name:"Выбрать растение"})
  await seeds.getByRole("button",{name:/Оливковое дерево/}).waitFor()
  assert.equal(await seeds.getByRole("button",{name:/Оливковое дерево/}).isEnabled(),true)
  await seeds.getByRole("button",{name:/Тюльпан/}).click()
  await garden.getByText("Предпросмотр: Тюльпан",{exact:true}).waitFor()
  await garden.getByRole("button",{name:"Посадить: Тюльпан",exact:true}).click()
  await garden.getByRole("button",{name:"Грядка 1: Тюльпан, Посажено",exact:true}).waitFor()
  await garden.getByRole("button",{name:/Полить растение/}).click()
  await garden.getByRole("button",{name:"Грядка 1: Тюльпан, Росток",exact:true}).waitFor()
  await garden.getByRole("button",{name:/Полить растение/}).click()
  await garden.getByRole("button",{name:"Грядка 1: Тюльпан, Расцвело",exact:true}).waitFor()
  await layout(page,garden)
  await page.reload()
  await garden.getByRole("button",{name:"Грядка 1: Тюльпан, Расцвело",exact:true}).waitFor()
  assert.equal(await seeds.getByRole("button",{name:/Оливковое дерево/}).isEnabled(),true)
  await context.close()
  console.log("Play world: "+(mobile?"390px touch viewport":"1366px desktop viewport")+" passed")
 }
}finally{await browser.close()}
