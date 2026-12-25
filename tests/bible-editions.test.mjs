import {test} from "node:test"
import assert from "node:assert/strict"
import {readFileSync} from "node:fs"
import {CODES} from "../components/bible-navigation.mjs"
import {translationOf,editionInfo,passageHref,referenceFor,savedReference} from "../components/bible-editions.mjs"
test("ROB licensed source covers the complete 66-book catalog",()=>{
 const data=JSON.parse(readFileSync(new URL("../data/russian-open-bible.json",import.meta.url),"utf8"))
 assert.equal(Object.keys(data).length,66)
 assert.equal(CODES.every(c=>data[c]),true)
 let chapters=0,verses=0,blank=0
 for(const book of Object.values(data))for(const chapter of Object.values(book)){chapters++;for(const text of Object.values(chapter)){assert.equal(typeof text,"string");verses++;if(!text)blank++}}
 assert.equal(chapters,1189);assert.equal(verses,31151);assert.equal(blank,8)
 assert.ok(data.JHN["3"]["16"].length>10)
 assert.ok(data.REV["22"]["21"])
})
test("translation-specific sharing and legacy bookmarks",()=>{
 const p={book:43,chapter:3,verse:16}
 assert.equal(passageHref(p,"rob","/audio-bible"),"/audio-bible?book=43&chapter=3&verse=16&translation=rob")
 assert.equal(translationOf("unknown"),"synodal")
 assert.equal(editionInfo("rob").name,"Русская открытая Библия")
 assert.deepEqual(savedReference(referenceFor("Ин. 3:16","rob")),{reference:"Ин. 3:16",translation:"rob"})
 assert.deepEqual(savedReference("Ин. 3:16"),{reference:"Ин. 3:16",translation:"synodal"})
})
