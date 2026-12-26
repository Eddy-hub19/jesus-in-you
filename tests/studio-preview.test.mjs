import {test} from "node:test"
import assert from "node:assert/strict"
import {previewDescription,invitationExample} from "../app/studio-preview.mjs"
const prefs={format:"classic",font:"normal",shape:"soft",pattern:"none",harmony:"analogous",decoration:true,invite:"normal"}
const context={night:false,automatic:false,motionOff:false,sound:false,holidayEnabled:true,holiday:null}
test("preview describes every selected appearance option immediately",()=>{
 for(const [key,values] of Object.entries({format:["classic","compact","reading","wide"],font:["normal","large","xlarge"],shape:["soft","square","round"],pattern:["none","dots","grid","glow"],harmony:["analogous","mono","triad"]})){
  const descriptions=values.map(value=>previewDescription(key,{...prefs,[key]:value},context))
  assert.equal(new Set(descriptions).size,values.length,key)
 }
 assert.notEqual(previewDescription("theme",prefs,context),previewDescription("theme",prefs,{...context,night:true,automatic:true}))
 for(const key of ["motion","sound","holiday"]){const field=key==="motion"?"motionOff":key==="sound"?"sound":"holidayEnabled";assert.notEqual(previewDescription(key,prefs,context),previewDescription(key,prefs,{...context,[field]:!context[field]}))}
 assert.notEqual(previewDescription("decoration",prefs,context),previewDescription("decoration",{...prefs,decoration:false},context))
})
test("invitation examples match offered timing and do not imply popups when disabled",()=>{
 assert.match(invitationExample("normal").text,/45 секунд/)
 assert.match(invitationExample("often").text,/18 секунд/)
 assert.match(invitationExample("off").text,/нет/)
 assert.equal(invitationExample("__proto__"),invitationExample("normal"))
})
test("holiday preview distinguishes actual local celebration from calendar standby",()=>{
 assert.match(previewDescription("holiday",prefs,{...context,holiday:"christmas"}),/Рождество/)
 assert.match(previewDescription("holiday",prefs,{...context,holiday:"easter"}),/Пасха/)
 assert.match(previewDescription("holiday",prefs,context),/включится/)
 assert.match(previewDescription("holiday",prefs,{...context,holidayEnabled:false,holiday:"christmas"}),/выключено/)
})
