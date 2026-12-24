import test from "node:test"
import assert from "node:assert/strict"
import {topics, topicBySlug, matchesTopic, relatedTopics, topicConnections} from "../lib/topics.ts"
import {seriesGroups,seriesKey} from "../lib/sermon-series.ts"
import {extendedSermonDetails} from "../lib/media-metadata.ts"

test("topics match Russian inflections and connect valid unique nodes",()=>{
  assert.equal(matchesTopic("О Божьей БЛАГОДАТИ",topicBySlug("grace")),true)
  assert.equal(matchesTopic("Музыка и фотографии",topicBySlug("grace")),false)
  assert.equal(new Set(topics.map(t=>t.slug)).size,topics.length)
  for(const [a,b] of topicConnections){assert.ok(topicBySlug(a));assert.ok(topicBySlug(b));assert.ok(relatedTopics(a).some(t=>t.slug===b))}
})
test("series group case-insensitively and order by part",()=>{
  const entry=(id,series,part)=>({id,title:id,kind:"audio",description:"",notes:"",created:"2026-01-01",sermon:{scripture:"",speaker:"",minutes:null,series,part}})
  const groups=seriesGroups([entry("b"," Вера ",2),entry("a","вера",1),entry("c","",undefined)])
  assert.equal(seriesKey("  Вера  "),"вера")
  assert.equal(groups.length,1);assert.deepEqual(groups[0].items.map(i=>i.id),["a","b"])
})
test("extended sermon metadata validates dates and event types",()=>{
  const data=extendedSermonDetails(undefined," Вера ","2","2026-02-30"," Mestre ","Встреча")
  assert.equal(data.series,"Вера");assert.equal(data.part,2);assert.equal(data.eventDate,undefined)
  assert.equal(data.eventPlace,"Mestre");assert.equal(data.eventType,"Встреча")
  assert.equal(extendedSermonDetails(undefined,"",2,"2026-12-23","","unknown").part,undefined)
})

test("revelation publications use an explicit tag and manually selected topics",async()=>{
  const {hasRevelationTag,topicHashtag}=await import("../lib/topics.ts")
  assert.equal(hasRevelationTag("Откровения от Духа"),false)
  assert.equal(hasRevelationTag("Текст #ОТКРОВЕНИЯ"),true)
  assert.equal(hasRevelationTag("#откровения_архив"),false)
  for(const t of topics)assert.equal(matchesTopic(topicHashtag(t),t),true,t.slug)
})

test("grouped navigation preserves core destinations and uses unique local links",async()=>{
  const {navigationGroups,localSiteUrl}=await import("../lib/site-navigation.ts")
  const links=navigationGroups.flatMap(g=>g.links.map(l=>l.href))
  assert.equal(new Set(links).size,links.length)
  for(const href of links)assert.equal(localSiteUrl(href),true,href)
  for(const href of ["/#about","/#story","/ministry","/ministry-hub","/blog","/books","/media","/questions","/questions#prayers","/topics","/sermons","/saved","/worship","/my-testimonies","/#testimonies","/#connect-ministry","/#support","/search","/feeds","/install","/b/otkroveniya"])assert.ok(links.includes(href),href)
})
