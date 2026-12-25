import {test} from "node:test"
import assert from "node:assert/strict"
import {cleanCompanion,companionMood,preferredMoments,localDay,dailyPlan,dailyQuestionIndex,dailyQuestionLinks,cleanDaily,completeDaily,interests} from "../components/mascot-daily.mjs"
import {chooseMoment,moments} from "../components/mascot-journey.mjs"
import {people} from "../components/activity-tools.mjs"
test("companion preferences are explicit, bounded and do not weaken existing defaults",()=>{
 assert.deepEqual(cleanCompanion({mood:"bad",interest:"unknown",email:"secret"}),{mood:"friendly",interest:null})
 assert.equal(companionMood({mood:"calm"}).rate,.9)
 assert.ok(companionMood({mood:"energetic"}).rate>1)
 assert.deepEqual(preferredMoments(null),[])
 assert.equal(chooseMoment("/","",[],()=>0,preferredMoments({interest:"play"})).id,"quiz")
})
test("personal suggestions remain local and do not repeat or suggest the same destination",()=>{
 const seen=[]
 for(let i=0;i<moments.length;i++){
  const m=chooseMoment("/","",seen,()=>0,preferredMoments({interest:"word"}))
  assert.ok(!seen.includes(m.id));seen.push(m.id)
 }
 assert.notEqual(chooseMoment("/books","",[],()=>0,preferredMoments({interest:"learning"})).href,"/books")
})
test("daily plan uses local calendar date and distinct safe public destinations",()=>{
 assert.equal(localDay(new Date(2026,11,25,23,59)),"2026-12-25")
 for(const interest of [null,...interests.map(i=>i.id)])for(let day=1;day<=28;day++){
  const plan=dailyPlan("2026-12-"+String(day).padStart(2,"0"),{interest})
  assert.equal(new Set(plan.map(p=>p.id)).size,3)
  assert.notEqual(plan[0].href,plan[1].href)
  assert.ok(plan[1].href.startsWith("/")&&!plan[1].href.startsWith("//"))
 }
 assert.notEqual(dailyQuestionIndex("2026-12-25",people.length),dailyQuestionIndex("2026-12-26",people.length))
 assert.equal(dailyQuestionLinks.length,people.length)
 for(const link of dailyQuestionLinks)assert.match(link,/^\/bible\?book=\d+&chapter=\d+/)
})
test("daily completion never credits an answer automatically and resets next day",()=>{
 const day="2026-12-25"
 let p=cleanDaily({day,completed:["word","word","question","bogus"],answer:"Ной"},day)
 assert.deepEqual(p,{day,completed:["word"],answer:"Ной"})
 p=completeDaily(p,day,"explore")
 assert.deepEqual(p.completed,["word","explore"])
 assert.deepEqual(completeDaily(p,day,"explore",false).completed,["word"])
 assert.deepEqual(completeDaily(p,day,"question"),p)
 assert.deepEqual(cleanDaily(p,"2026-12-26"),{day:"2026-12-26",completed:[],answer:null})
})
