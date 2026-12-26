import test from "node:test"
import assert from "node:assert/strict"
import {quests,cleanQuests,startQuest,pauseQuest,resetQuest,answerQuest,completedQuestCount} from "../components/mascot-quests.mjs"

test("mini-quests have three distinct steps and supported local links",()=>{
 assert.equal(quests.length,3)
 assert.equal(new Set(quests.map(q=>q.id)).size,3)
 for(const q of quests){
  assert.equal(q.steps.length,3)
  assert.equal(new Set(q.steps.map(s=>s.id)).size,3)
  for(const s of q.steps){
   if(s.href)assert.match(s.href,/^\/(bible\?|bible-parallel$|topics$|activities\?)/)
   if(s.kind==="quiz")assert.equal(s.options.filter(o=>o.id===s.correct).length,1)
   if(s.kind==="choice")assert.ok(s.options.every(o=>o.feedback))
  }
 }
})
test("quiz retries and stale or repeated answers do not advance progress",()=>{
 let s=startQuest(null,"scripture")
 assert.equal(answerQuest(s,"scripture","vine","unknown").kind,"invalid")
 assert.equal(answerQuest(s,"scripture","neighbor","samaritan").kind,"invalid")
 const wrong=answerQuest(s,"scripture","vine","temple")
 assert.equal(wrong.kind,"wrong")
 assert.deepEqual(wrong.state,s)
 const correct=answerQuest(s,"scripture","vine","jesus")
 assert.equal(correct.kind,"success")
 s=correct.state
 assert.equal(s.progress.scripture,1)
 assert.equal(answerQuest(s,"scripture","vine","jesus").kind,"invalid")
})
test("task requires explicit completion; ungraded choice saves only progress",()=>{
 let s=startQuest(null,"explore")
 assert.equal(answerQuest(s,"explore","compare","open").kind,"invalid")
 s=answerQuest(s,"explore","compare","done").state
 assert.equal(s.progress.explore,1)
 s=startQuest(s,"kindness")
 const result=answerQuest(s,"kindness","care","listen")
 assert.equal(result.kind,"success")
 assert.deepEqual(result.state,{active:"kindness",progress:{explore:1,kindness:1}})
})
test("pause and switch preserve progress, reset only completed quest",()=>{
 let s=startQuest(null,"scripture")
 for(const step of quests[0].steps)s=answerQuest(s,"scripture",step.id,step.correct).state
 assert.equal(completedQuestCount(s),1)
 s=startQuest(s,"explore")
 s=answerQuest(s,"explore","compare","done").state
 assert.deepEqual(resetQuest(s,"explore"),s)
 s=pauseQuest(s)
 assert.equal(s.active,null)
 s=resetQuest(s,"scripture")
 assert.deepEqual(s.progress,{scripture:0,explore:1})
 assert.equal(completedQuestCount(s),0)
})
test("malformed browser state is sanitized",()=>{
 assert.deepEqual(cleanQuests({active:"invented",progress:{scripture:4,explore:1,kindness:"2",unknown:3}}),{active:null,progress:{explore:1}})
 assert.deepEqual(cleanQuests(null),{active:null,progress:{}})
})
