// Public experience regression tests. The previous play-world suite lives in Git history.
import {createRequire} from "node:module"
import assert from "node:assert/strict"
const {chromium}=createRequire(import.meta.url)("playwright")
const url=process.env.QA_BASE_URL||"http://127.0.0.1:3000"
const browser=await chromium.launch()
try{
 for(const viewport of [{width:1366,height:900},{width:390,height:844}]){
  const page=await browser.newPage({viewport,reducedMotion:"reduce"})
  assert.ok((await page.goto(url+"/"))?.ok())
  await page.getByRole("heading",{name:"Откровения от Духа"}).waitFor()
  await page.getByRole("button",{name:"Следующая история"}).click()
  await page.getByRole("heading",{name:"Мои сны и пророчества"}).waitFor()
  await page.getByRole("button",{name:"Предыдущая история"}).click()
  await page.getByRole("heading",{name:"Откровения от Духа"}).waitFor()
  assert.equal(await page.locator(".personal-card").count(),6)
  assert.equal(await page.locator(".restored-hero .hero-orbit").count(),1)
  await page.getByRole("navigation",{name:"Разделы главной страницы"}).getByRole("link",{name:"Все разделы"}).click()
  assert.equal(new URL(page.url()).hash,"#home-directory")
  await page.locator("#home-directory").getByRole("link",{name:"Молитвенные нужды"}).waitFor()
  assert.ok(await page.locator("#home-directory a").count()>20)
  assert.equal(await page.locator('#home-directory a[href="/bible"],#home-directory a[href="/academy"],#home-directory a[href="/account"],#home-directory a[href="/activities"]').count(),0)
  const feature=await page.locator('.personal-card[data-layout="feature"]').boundingBox()
  const compact=await page.locator('.personal-card[data-layout="compact"]').first().boundingBox()
  assert.ok(feature&&compact&&feature.width>compact.width,"Editorial cards have varied sizes")
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),"No horizontal overflow")
  for(const name of ["hello","read","quiet","guide","think","celebrate"])assert.ok((await page.request.get(url+"/img/daniil-original-"+name+".webp")).ok(),name)
  await page.locator(".ci-reading-menu summary").click()
  await page.locator("#ci-reading-hue").fill("180")
  await page.locator("#ci-mini-pattern").selectOption("dots")
  await page.reload()
  await page.locator(".ci-reading-menu summary").click()
  assert.equal(await page.locator("#ci-mini-pattern").inputValue(),"dots")
  assert.equal(await page.locator("#ci-reading-hue").inputValue(),"180")
  await page.locator(".ci-reading-menu").getByRole("button",{name:"Восстановить стандартный вид"}).click()
  for(const route of ["/bible","/academy","/account","/activities"]){
   assert.ok((await page.goto(url+route))?.ok())
   assert.equal(new URL(page.url()).pathname,"/")
  }
  assert.ok((await page.goto(url+"/blog?source=telegram"))?.ok())
  const legacy=await page.locator("main h1").innerText()
  assert.ok((await page.goto(url+"/blog"))?.ok())
  assert.equal(await page.locator("main h1").innerText(),legacy)
  await page.close()
 }
}finally{await browser.close()}
