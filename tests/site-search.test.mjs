import test from "node:test"
import assert from "node:assert/strict"
import {normalizeSearch,searchSite,sitePages} from "../lib/site-search.mjs"
test("normalizes Russian spelling and punctuation",()=>{
 assert.equal(normalizeSearch("  Вера, ОТЦОВ! Ёж  "),"вера отцов еж")
})
test("search ranks titles, filters categories and requires every word",()=>{
 const items=[{title:"Вера",description:"жизнь",href:"/a",kind:"Урок"},{title:"Жизнь",description:"вера",href:"/b",kind:"Статья"}]
 assert.equal(searchSite(items,"вера").results[0].href,"/a")
 assert.equal(searchSite(items,"вера жизнь","Статья").results[0].href,"/b")
 assert.equal(searchSite(items,"вера неизвестно").total,0)
 assert.equal(searchSite(items,"").total,0)
})
test("all section links are internal and unique",()=>{
 assert.ok(sitePages.every(p=>p.href.startsWith("/")&&!p.href.startsWith("//")))
 assert.equal(new Set(sitePages.map(p=>p.href)).size,sitePages.length)
})

test("excerpts show matches deep in a lesson and handle ё",async()=>{
 const {searchExcerpt}=await import("../lib/site-search.mjs")
 const excerpt=searchExcerpt("Начало ".repeat(60)+"Пётр размышляет о вере. ".repeat(10),"Петр",80)
 assert.ok(excerpt.includes("Пётр"))
 assert.ok(excerpt.startsWith("…"))
 assert.equal(searchExcerpt("Короткий текст","текст"),"Короткий текст")
})

test("search includes personal stories, books and recordings without mixing filters",()=>{
 const items=[
  {title:"Моя история покаяния",description:"Личное свидетельство",href:"/read/story/0",kind:"История"},
  {title:"Книга о вере",description:"Покаяние и вера",href:"/books/example",kind:"Книга"},
  {title:"Проповедь о покаянии",description:"Аудиозапись",href:"/media/item/example",kind:"Запись"}
 ]
 assert.equal(searchSite(items,"покаяние").total,3)
 assert.deepEqual(searchSite(items,"покаяние","История").results.map(r=>r.href),["/read/story/0"])
 assert.equal(searchSite(items,"покаяние","Книга").total,1)
 assert.equal(searchSite(items,"покаяние","Запись").total,1)
})
test("search indexes autobiography chapters without archived sections",()=>{
 for(const [query,href] of [["отчим","/about#lyubov"],["бабушки","/about#detstvo"],["сохранил мою жизнь на дороге","/my-testimonies#zashchita"]]){
  assert.equal(searchSite(sitePages,query).results[0]?.href,href,query)
 }
})

 test("archived sections are excluded from public search",async()=>{const {isPublicHref,archivedPaths}=await import("../lib/public-scope.mjs");for(const path of archivedPaths)assert.equal(isPublicHref("/"+path+"/nested?x=1"),false);assert.ok(sitePages.every(p=>isPublicHref(p.href)));assert.ok(isPublicHref("/blog"));})
