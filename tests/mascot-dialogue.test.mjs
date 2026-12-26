import test from "node:test"
import assert from "node:assert/strict"
import fs from "node:fs"
import {scenes,dialogueScene,dialogueChoose} from "../components/mascot-dialogue.mjs"
import {referenceQuestions,speakerQuestions,answerScripture} from "../components/scripture-challenges.mjs"
import {allTasks,dailyTasks,dailyTask,completeProgress,cleanProgress} from "../components/activity-tools.mjs"
import {companionMoods,companionMood} from "../components/mascot-daily.mjs"
test("dialogue routes terminate safely and every scene is reachable",()=>{
 const seen=new Set()
 function visit(id,stack=[]){assert.ok(!stack.includes(id));seen.add(id);const s=scenes[id];assert.ok(s);assert.ok(s.title&&s.text);if(s.choices){assert.ok(s.choices.length);for(const c of s.choices)visit(c.next,[...stack,id])}else{assert.match(s.link.href,/^\/(?!\/)/);if(s.extra)assert.match(s.extra.href,/^\/(?!\/)/)}}
 visit("start");assert.equal(seen.size,Object.keys(scenes).length)
 assert.equal(dialogueScene("__proto__"),scenes.start)
 assert.deepEqual(dialogueChoose(["start"],"play"),["start","play"])
 assert.deepEqual(dialogueChoose(["start","play"],"speaker"),["start","play","speaker"])
 assert.deepEqual(dialogueChoose(["start"],"speaker"),["start"])
})
test("all game quotations are exact excerpts from the licensed Bible and answer choices are distinct",()=>{
 const bible=JSON.parse(fs.readFileSync(new URL("../data/russian-open-bible.json",import.meta.url),"utf8"))
 const ids=new Set()
 for(const q of [...referenceQuestions,...speakerQuestions]){
  assert.ok(!ids.has(q.id));ids.add(q.id);assert.ok(bible[q.code][q.chapter][q.verse].includes(q.quote),q.reference)
  assert.equal(new Set(q.choices).size,3);assert.ok(q.choices.includes(q.answer))
  assert.equal(answerScripture(q,q.answer).correct,true)
  assert.equal(answerScripture(q,q.choices.find(c=>c!==q.answer)).correct,false)
  assert.equal(answerScripture(q,"invalid"),null)
  assert.equal(q.href,`/bible?book=${q.book}&chapter=${q.chapter}&verse=${q.verse}&translation=rob`)
 }
 assert.equal(ids.size,10)
})
test("two new achievements do not alter the existing daily challenge rotation or past badges",()=>{
 assert.equal(allTasks.length,7);assert.equal(dailyTasks.length,4)
 let p=cleanProgress({games:["person","memory"],dates:["2026-12-25"]})
 p=completeProgress(p,"reference","2026-12-26")
 p=completeProgress(p,"speaker","2026-12-26")
 assert.deepEqual(p.games,["person","memory","reference","speaker"])
 assert.deepEqual(p.dates,["2026-12-25"])
 for(let d=1;d<=31;d++)assert.ok(dailyTasks.some(g=>g.id===dailyTask("2026-12-"+d).id))
})
test("each mood has its own immediate visible sample and distinct voice pace",()=>{
 assert.equal(new Set(companionMoods.map(m=>m.previewImage)).size,3)
 assert.equal(new Set(companionMoods.map(m=>m.previewTitle)).size,3)
 assert.equal(new Set(companionMoods.map(m=>m.rate)).size,3)
 assert.equal(companionMood({mood:"calm"}).previewImage,4)
})

test("animated preview and speech player use distinct sibling identities on every replay",()=>{
 const code=fs.readFileSync(new URL("../components/DaniilToday.tsx",import.meta.url),"utf8")
 assert.match(code,/moodPreviewStage[^>]*key=\{"stage-"\+mood.id\+"-"\+previewRevision\}/)
 assert.match(code,/<GuideVoice key=\{"voice-"\+mood.id\+"-"\+previewRevision\}/)
})
