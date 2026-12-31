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

test("interactive Daniil preferences validate known reactions and explicit booleans",async()=>{
 const {parseDaniilPrefs}=await import("../components/living-tools.mjs")
 assert.deepEqual(parseDaniilPrefs('{"quickMode":"quiet","autoGreeting":false}',["quiet"]),{quickMode:"quiet",autoGreeting:false})
 for(const raw of [null,"{}",'{"quickMode":"bad","autoGreeting":true}','{"quickMode":"quiet","autoGreeting":"false"}'])assert.equal(parseDaniilPrefs(raw,["quiet"]),null)
})
test("passage windows keep the number of available verses and respect boundaries",async()=>{
 const {shiftPassageWindow}=await import("../components/living-tools.mjs")
 const a=[1,2,4,5,7]
 assert.deepEqual(shiftPassageWindow(a,{start:1,end:4},1),{start:2,end:5})
 assert.deepEqual(shiftPassageWindow(a,{start:2,end:5},-1),{start:1,end:4})
 assert.equal(shiftPassageWindow(a,{start:4,end:7},1),null)
 assert.equal(shiftPassageWindow(a,{start:1,end:4},-1),null)
 assert.equal(shiftPassageWindow(a,{start:1,end:3},1),null)
})
test("named palette collection rejects invalid colors and duplicate names and is bounded",async()=>{
 const {cleanPaletteLibrary,upsertPaletteLibrary}=await import("../components/living-tools.mjs")
 const colors={background:"#f8e6db",accent:"#ad6047",start:"#edb499",end:"#e5c4db"}
 const a=[{name:"Утро",colors}]
 assert.deepEqual(upsertPaletteLibrary(a,"утро",{...colors,accent:"#ffffff"}),[{name:"утро",colors:{...colors,accent:"#ffffff"}}])
 assert.deepEqual(cleanPaletteLibrary(JSON.stringify([{name:"Утро",colors},{name:"утро",colors},{name:"Bad",colors:{...colors,accent:"url(test)"}}])),a)
 assert.equal(cleanPaletteLibrary(JSON.stringify(Array.from({length:10},(_,i)=>({name:"Палитра "+i,colors})))).length,6)
})
test("quick reference destinations preserve validated Bible ranges",async()=>{
 const {referenceDestination}=await import("../components/bible-navigation.mjs")
 assert.equal(referenceDestination("Ин. 1:2–4").href,"/bible?book=43&chapter=1&verse=2&end=4")
 assert.equal(referenceDestination("Рим. 8").href,"/bible?book=45&chapter=8&verse=1")
 assert.equal(referenceDestination("1 Кор. 13:4").href,"/bible?book=46&chapter=13&verse=4")
 assert.equal(referenceDestination("Ин. 1:4–2"),null)
 assert.equal(referenceDestination("благодать"),null)
})

test("cross-chapter passage collection ignores unrelated keys and invalid references",async()=>{
 const {collectSavedRanges,PASSAGE_RANGES_PREFIX:p}=await import("../components/living-tools.mjs")
 assert.deepEqual(collectSavedRanges([[p+"43:1",'[{"start":2,"end":4}]'],[p+"40:11",'[{"start":28,"end":30}]'],[p+"99:1",'[{"start":1,"end":3}]'],[p+"43:2",'[{"start":2,"end":999}]'],["private-note","[1]"]]),[{book:40,chapter:11,start:28,end:30},{book:43,chapter:1,start:2,end:4}])
})
test("shared journey study mode round trips while old codes and presets remain compatible",async()=>{
 const {parseSharedJourney,serializeSharedJourney,upsertJourneyPreset,cleanJourneyPresets}=await import("../components/living-tools.mjs")
 const ids=["coin","sheep"]
 assert.deepEqual(parseSharedJourney(serializeSharedJourney(ids,ids,true),ids),{ids,study:true})
 assert.deepEqual(parseSharedJourney("CI-PARABLE-1:coin,sheep",ids),{ids,study:false})
 assert.equal(parseSharedJourney("CI-PARABLE-2:unknown:coin",ids),null)
 assert.deepEqual(cleanJourneyPresets(JSON.stringify(upsertJourneyPreset([],"Study",ids,ids,true)),ids),[{name:"Study",ids,study:true}])
})
test("palette backup is strict and merge retains existing names and capacity",async()=>{
 const {serializePaletteBackup,parsePaletteBackup,mergePaletteBackup}=await import("../components/living-tools.mjs")
 const colors={background:"#f8e6db",accent:"#ad6047",start:"#edb499",end:"#e5c4db"}
 const a=[{name:"Утро",colors}]
 assert.deepEqual(parsePaletteBackup(serializePaletteBackup(a)),a)
 assert.equal(parsePaletteBackup('{"format":"CI-PALETTES-1","palettes":[{"name":"bad","colors":{"accent":"url(test)"}}]}'),null)
 const b=[{name:"утро",colors:{...colors,accent:"#ffffff"}},{name:"Вечер",colors}]
 assert.deepEqual(mergePaletteBackup(a,b),{items:[...a,b[1]],added:1})
 assert.equal(mergePaletteBackup(Array.from({length:6},(_,i)=>({name:"A"+i,colors})),b).added,0)
})

test("saved library accepts abbreviated chapter queries and overlapping verse ranges",async()=>{
 const {filterSavedPassages,formatSavedPassage}=await import("../components/living-tools.mjs")
 const a={book:43,chapter:1,start:2,end:4},b={book:40,chapter:11,start:28,end:30},c={book:43,chapter:2,start:4,end:5}
 const many=[a,b,c]
 assert.deepEqual(filterSavedPassages(many,0,"Ин. 1"),[a])
 assert.deepEqual(filterSavedPassages(many,0,"John 1:3"),[a])
 assert.deepEqual(filterSavedPassages(many,0,"Ин. 1:4–6"),[a])
 assert.deepEqual(filterSavedPassages(many,0,"Ин. 1:5"),[])
 assert.deepEqual(filterSavedPassages(many,40,"Ин. 1"),[])
 assert.deepEqual(filterSavedPassages(many,0,"Иоанна"),[a,c])
 assert.equal(formatSavedPassage(b),"Матфея 11:28–30")
})
test("appending themed routes preserves existing order and valid unique IDs",async()=>{
 const {appendJourneySelection}=await import("../components/living-tools.mjs")
 const first=["coin","sheep"]
 assert.deepEqual(appendJourneySelection(first,["sheep","unknown","father","coin"],["sheep","father","coin"]),["coin","sheep","father"])
 assert.deepEqual(first,["coin","sheep"])
})
test("testament filtering combines with book and exact verse search",async()=>{
 const {filterSavedPassages}=await import("../components/living-tools.mjs")
 const a={book:1,chapter:1,start:1,end:3},b={book:39,chapter:1,start:1,end:2},c={book:40,chapter:1,start:1,end:4}
 assert.deepEqual(filterSavedPassages([a,b,c],0,"","old"),[a,b])
 assert.deepEqual(filterSavedPassages([a,b,c],0,"","new"),[c])
 assert.deepEqual(filterSavedPassages([a,b,c],0,"Мф. 1:2","old"),[])
 assert.deepEqual(filterSavedPassages([a,b,c],40,"Мф. 1:2","new"),[c])
})
test("undo palette deletion restores position without overwriting existing names or exceeding capacity",async()=>{
 const {restoreRemovedPalette}=await import("../components/living-tools.mjs")
 const colors={background:"#f8e6db",accent:"#ad6047",start:"#edb499",end:"#e5c4db"}
 const a={name:"Утро",colors},b={name:"Вечер",colors},c={name:"Ночь",colors}
 assert.deepEqual(restoreRemovedPalette([a,c],b,1),[a,b,c])
 assert.equal(restoreRemovedPalette([a,{name:"вечер",colors}],b,1),null)
 assert.equal(restoreRemovedPalette(Array.from({length:6},(_,i)=>({name:"A"+i,colors})),b,1),null)
 assert.equal(restoreRemovedPalette([a],{name:"bad",colors:{}},0),null)
})
test("journey collection backup round trips and merges without replacing existing routes",async()=>{
 const {serializeJourneyBackup,parseJourneyBackup,mergeJourneyBackup}=await import("../components/living-tools.mjs")
 const allowed=["coin","sheep","father"],a={name:"Мои притчи",ids:["coin","sheep"],study:true},b={name:"Другой",ids:["father"]}
 assert.deepEqual(parseJourneyBackup(serializeJourneyBackup([a,b],allowed),allowed),[a,b])
 assert.deepEqual(mergeJourneyBackup([a],[{name:"мои притчи",ids:["father"]},b],allowed),{items:[a,b],added:1})
 assert.equal(parseJourneyBackup(JSON.stringify({format:"CI-JOURNEYS-1",routes:[{name:"X",ids:["coin","bad"]}]}),allowed),null)
 assert.equal(parseJourneyBackup(JSON.stringify({format:"CI-JOURNEYS-1",routes:[{name:"X",ids:["coin","coin"]}]}),allowed),null)
 assert.equal(parseJourneyBackup("not json",allowed),null)
 const full=Array.from({length:5},(_,i)=>({name:"A"+i,ids:["coin"]}))
 assert.equal(mergeJourneyBackup(full,[b],allowed).added,0)
})
test("opaque sRGB contrast math handles identical, black-white and invalid HEX",async()=>{
 const {contrastRatio}=await import("../components/living-tools.mjs")
 assert.equal(contrastRatio("#000000","#ffffff"),21)
 assert.equal(contrastRatio("#FFFFFF","#000000"),21)
 assert.equal(contrastRatio("#123456","#123456"),1)
 assert.ok(Math.abs(contrastRatio("#777777","#ffffff")-4.478)<0.002)
 assert.equal(contrastRatio("#fff","#123456"),null)
})
test("favorite guided moment accepts known keys only",async()=>{
 const {validFavoriteMoment}=await import("../components/living-tools.mjs")
 assert.equal(validFavoriteMoment("welcome",["welcome","focus"]),"welcome")
 assert.equal(validFavoriteMoment("unknown",["welcome"]),"")
 assert.equal(validFavoriteMoment(null,["welcome"]),"")
})
test("route rename preserves order, study mode and refuses a duplicate destination name",async()=>{
 const {renameJourneyPreset}=await import("../components/living-tools.mjs")
 const a={name:"Первый",ids:["coin","sheep"],study:true},b={name:"Другой",ids:["sheep"]}
 assert.deepEqual(renameJourneyPreset([a,b],"Первый","Новый",["coin","sheep"]),[{...a,name:"Новый"},b])
 assert.equal(renameJourneyPreset([a,b],"Первый","другой",["coin","sheep"]),null)
 assert.equal(renameJourneyPreset([a,b],"Missing","New",["coin","sheep"]),null)
 assert.equal(renameJourneyPreset([a,b],"Первый"," ",["coin","sheep"]),null)
 assert.equal(a.name,"Первый")
})
