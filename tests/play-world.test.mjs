import test from "node:test"
import assert from "node:assert/strict"
import fs from "node:fs"
import {allTasks,dailyTasks,cleanProgress,completeProgress} from "../components/activity-tools.mjs"
import {playStyles,cleanPlay,playRecommendation,gameHints,parables,parableAnswer,plants,availablePlants,cleanGarden,gardenAction,gardenCounts} from "../components/play-world.mjs"

test("companion immediately recommends each selected format, preserving existing game IDs",()=>{
 const old={games:["person","verse","timeline","memory","reference","speaker"],dates:["2026-12-25"]}
 assert.deepEqual(cleanProgress(old),old)
 assert.equal(dailyTasks.length,4)
 assert.equal(allTasks.length,7)
 assert.equal(new Set(playStyles.map(p=>playRecommendation({style:p.id},null).title)).size,4)
 assert.equal(playRecommendation({style:"detective"},{games:["parable"]}).id,"reference")
 assert.equal(playRecommendation({style:"creative"},null).href,"/activities?view=garden")
 assert.deepEqual(cleanPlay({style:"evil",personal:"private"}),{style:"detective"})
 assert.ok(allTasks.every(g=>gameHints[g.id]))
 const next=completeProgress(old,"parable","2026-12-26")
 assert.deepEqual(next.games,[...old.games,"parable"])
 assert.deepEqual(next.dates,old.dates)
})
test("parable questions use real Bible links and only one correct answer",()=>{
 const bible=JSON.parse(fs.readFileSync(new URL("../data/russian-open-bible.json",import.meta.url),"utf8"))
 const codes={40:"MAT",42:"LUK"}
 assert.ok(parables.length>=10)
 assert.equal(new Set(parables.map(q=>q.id)).size,parables.length)
 for(const id of ["seed","sheep","house","father","samaritan","treasure","mustard","coin","pearl","two-sons"]) assert.ok(parables.some(q=>q.id===id))
 assert.equal( parableAnswer("missing","invalid"),null)
 for(const q of parables){
  assert.equal(q.choices.filter(c=>c===q.answer).length,1)
  assert.equal(parableAnswer(q.id,q.answer).correct,true)
  assert.ok(q.question.trim()&&q.hint.trim()&&q.detail.trim()&&q.ref.trim())
  assert.equal(new Set(q.choices).size,q.choices.length)
  for(const choice of q.choices){
   const result=parableAnswer(q.id,choice)
   assert.equal(result.correct,choice===q.answer)
   assert.equal(result.href,q.href)
   assert.equal(result.ref,q.ref)
  }
  assert.equal(parableAnswer(q.id,"invalid"),null)
  const url=new URL(q.href,"https://christinyou.vercel.app")
  const book=codes[url.searchParams.get("book")]
  assert.equal(url.pathname,"/bible")
  assert.equal(url.searchParams.get("translation"),"rob")
  assert.ok(bible[book]?.[url.searchParams.get("chapter")]?.[url.searchParams.get("verse")])
 }
})
test("garden has six local plots and free plants, with two earned varieties",()=>{
 assert.equal(cleanGarden(null).plots.length,6)
 const base=availablePlants(null,null).map(p=>p.id)
 assert.equal(base.length,4)
 assert.ok(!base.includes("olive")&&!base.includes("lily"))
 assert.ok(availablePlants({games:["memory"]},null).some(p=>p.id==="olive"))
 assert.ok(availablePlants(null,{progress:{scripture:3}}).some(p=>p.id==="lily"))
 assert.equal(new Set(plants.map(p=>p.id)).size,6)
})
test("garden actions are explicit, grow in order, never decay and preserve other plots",()=>{
 const ids=availablePlants(null,null).map(p=>p.id)
 let g=cleanGarden(null)
 assert.equal(gardenAction(g,0,"water").kind,"invalid")
 assert.equal(gardenAction(g,0,"plant","olive",ids).kind,"invalid")
 assert.equal(gardenAction(g,8,"plant","sunflower",ids).kind,"invalid")
 let action=gardenAction(g,0,"plant","sunflower",ids)
 assert.equal(action.kind,"planted");g=action.state
 assert.deepEqual(g.plots[0],{id:"sunflower",stage:0})
 assert.equal(gardenAction(g,0,"plant","tulip",ids).kind,"invalid")
 g=gardenAction(g,1,"plant","tulip",ids).state
 action=gardenAction(g,0,"water");assert.equal(action.kind,"sprout");g=action.state
 action=gardenAction(g,0,"water");assert.equal(action.kind,"bloom");g=action.state
 assert.deepEqual(gardenCounts(g),{planted:2,blooming:1})
 assert.deepEqual(cleanGarden(JSON.parse(JSON.stringify(g))),g)
 assert.equal(gardenAction(g,0,"water").kind,"invalid")
 assert.deepEqual(g.plots[1],{id:"tulip",stage:0})
 assert.equal(gardenAction(g,0,"plant","herb",ids).kind,"planted")
})
test("garden ignores invalid fields and cannot create extra plots",()=>{
 const g=cleanGarden({plots:[{id:"evil",stage:2},{id:"tulip",stage:9},{id:"herb",stage:1,private:"abc"},null,null,null,{id:"lily",stage:2}],personal:"secret"})
 assert.deepEqual(g,{plots:[null,null,{id:"herb",stage:1},null,null,null]})
})
