import test from "node:test"
import assert from "node:assert/strict"
import {cleanPassageRanges,cleanJourneyPresets,upsertJourneyPreset,parseCompositionPalette} from "../components/living-tools.mjs"
import {parseReference,bibleHref} from "../components/bible-navigation.mjs"

test("saved passage ranges are unique, bounded, and constrained to available verse numbers",()=>{
 const raw=JSON.stringify([{start:2,end:4},{start:2,end:4},{start:4,end:2},{start:2,end:99},{start:"2",end:4},null,{start:1,end:1}])
 assert.deepEqual(cleanPassageRanges(raw,[1,2,3,4]),[{start:2,end:4},{start:1,end:1}])
 assert.deepEqual(cleanPassageRanges("broken",[1]),[])
 assert.equal(cleanPassageRanges(JSON.stringify(Array.from({length:20},(_,i)=>({start:i+1,end:i+1}))),Array.from({length:20},(_,i)=>i+1)).length,12)
})
test("named journeys preserve order, remove invalid IDs and ignore duplicate names",()=>{
 const raw=JSON.stringify([{name:"  Милость ",ids:["father","sheep","unknown","father"]},{name:"милость",ids:["sheep"]},{name:"  ",ids:["father"]},{name:"Пустой",ids:["unknown"]},null])
 assert.deepEqual(cleanJourneyPresets(raw,["father","sheep"]),[{name:"Милость",ids:["father","sheep"]}])
 assert.deepEqual(cleanJourneyPresets("{}",["sheep"]),[])
 const list=Array.from({length:10},(_,i)=>({name:"Маршрут "+i,ids:["sheep"]}))
 assert.equal(cleanJourneyPresets(JSON.stringify(list),["sheep"]).length,5)
})
test("saving a route with the same name replaces that route but preserves others",()=>{
 const original=[{name:"Милость",ids:["father"]},{name:"Радость",ids:["sheep"]}]
 const updated=upsertJourneyPreset(original,"милость",["sheep","father"],["father","sheep"])
 assert.deepEqual(updated,[{name:"милость",ids:["sheep","father"]},{name:"Радость",ids:["sheep"]}])
 assert.equal(original[0].ids[0],"father")
 assert.deepEqual(upsertJourneyPreset(original," ",["sheep"],["father","sheep"]),original)
})
test("copied composition palettes round trip and reject arbitrary CSS, missing and repeated labels",()=>{
 const text="Фон: #F8E6DB\nАкцент: #AD6047\nНачало градиента: #EDB499\nКонец градиента: #E5C4DB"
 assert.deepEqual(parseCompositionPalette(text),{background:"#f8e6db",accent:"#ad6047",start:"#edb499",end:"#e5c4db"})
 for(const bad of ["",text.replace("#F8E6DB","url(https://example.test)"),text.replace("Акцент:","Фон:"),text.replace("#E5C4DB","#abc"),text+"\nЛишнее: #000000",null])assert.equal(parseCompositionPalette(bad),null)
})
test("guided mascot Scripture links resolve to the intended chapter and opening verse",()=>{
 assert.equal(bibleHref(parseReference("Мф. 11:28–30")),"/bible?book=40&chapter=11&verse=28")
 assert.equal(bibleHref(parseReference("1 Фес. 5:18")),"/bible?book=52&chapter=5&verse=18")
 assert.equal(bibleHref(parseReference("Деян. 17:11")),"/bible?book=44&chapter=17&verse=11")
})

test("shared passage links validate exact available integer verse endpoints",async()=>{
 const {sharedPassageRange}=await import("../components/living-tools.mjs")
 assert.deepEqual(sharedPassageRange("2","4",[1,2,3,4]),{start:2,end:4})
 assert.deepEqual(sharedPassageRange("2","2",[1,2,3,4]),{start:2,end:2})
 for(const [a,b] of [["4","2"],["2","99"],["2.0","4"],["2","4x"],[null,"3"],["0","2"]])assert.equal(sharedPassageRange(a,b,[1,2,3,4]),null)
})
test("portable journey codes round trip ordered IDs and reject unknown, duplicate or unsafe tokens",async()=>{
 const {serializeJourney,parseJourneyCode}=await import("../components/living-tools.mjs")
 const allowed=["sheep","father","coin"]
 assert.equal(serializeJourney(["coin","sheep"],allowed),"CI-PARABLE-1:coin,sheep")
 assert.deepEqual(parseJourneyCode(" CI-PARABLE-1:coin,sheep ",allowed),["coin","sheep"])
 assert.equal(serializeJourney(["unknown"],allowed),"")
 for(const bad of ["CI-PARABLE-1:coin,coin","CI-PARABLE-1:unknown","CI-PARABLE-1:","https://example.test","CI-PARABLE-1:<script>",null])assert.equal(parseJourneyCode(bad,allowed),null)
})
