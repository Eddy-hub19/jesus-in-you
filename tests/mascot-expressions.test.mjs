import test from "node:test"
import assert from "node:assert/strict"
import {existsSync} from "node:fs"
import {expressions,expressionFor,expressionForMood,expressionForPose,expressionForAnswer,expressionForProgress,shouldPlayExpression} from "../components/mascot-expressions.mjs"
test("Daniil expressions are distinct local, finite gestures with original poses",()=>{
 assert.equal(expressions.length,7)
 assert.equal(new Set(expressions.map(e=>e.id)).size,7)
 assert.equal(new Set(expressions.map(e=>`${e.image}:${e.asset}`)).size,7)
 for(const e of expressions){assert.ok(e.duration>0&&e.duration<=2500);assert.ok(e.title&&e.label&&e.text);assert.ok(e.asset===null||e.asset.startsWith("/img/"))}
 assert.equal(expressionFor("unknown").id,"hello")
 assert.equal(expressionForMood("calm"),"quiet");assert.equal(expressionForMood("friendly"),"hello");assert.equal(expressionForMood("energetic"),"celebrate")
 assert.equal(expressionForPose(4),"think");assert.equal(expressionForPose(3),"encourage")
 assert.equal(expressionForPose(2),"read");assert.equal(expressionForPose(1),"discover")
 assert.equal(expressionFor("read").asset,"/img/daniil-reading.gif");assert.equal(expressionFor("discover").asset,"/img/daniil-discover.gif")
 assert.equal(expressionForAnswer(false),"encourage");assert.equal(expressionForAnswer(true),"celebrate")
 assert.equal(expressionForProgress(false),"encourage");assert.equal(expressionForProgress(true),"celebrate")
})
test("gesture needs motion permission and a new explicit token; speech prevents competition",()=>{
 const base={permitted:true,speaking:false,token:"hello:1",seen:null}
 assert.equal(shouldPlayExpression(base),true)
 assert.equal(shouldPlayExpression({...base,permitted:false}),false)
 assert.equal(shouldPlayExpression({...base,speaking:true}),false)
 assert.equal(shouldPlayExpression({...base,token:null}),false)
 assert.equal(shouldPlayExpression({...base,seen:"hello:1"}),false)
 assert.equal(shouldPlayExpression({...base,seen:"hello:1",token:"hello:2"}),true)
})

test("five contextual animations have a local GIF and still portrait",()=>{
 for(const [id,file] of [["read","reading"],["discover","discover"],["think","thinking"],["encourage","encourage"],["quiet","quiet"]]){
  assert.equal(expressionFor(id).asset,`/img/daniil-${file}.gif`)
  for(const suffix of [".gif","-still.webp"])assert.ok(existsSync(new URL(`../public/img/daniil-${file}${suffix}`,import.meta.url)))
 }
})
