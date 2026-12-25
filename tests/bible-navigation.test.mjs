import test from "node:test"
import assert from "node:assert/strict"
import {BOOKS,CODES,parseReference,validPlace,bibleHref,parseRecent,rememberPassage,bookProgress,parseReaderPrefs} from "../components/bible-navigation.mjs"
test("direct references recognize abbreviations, full names, punctuation, and numbered books",()=>{
 assert.equal(BOOKS.length,66);assert.equal(CODES.length,66)
 for(let i=0;i<66;i++)assert.deepEqual(parseReference(BOOKS[i]+" 1:1"),{book:i+1,chapter:1,verse:1},BOOKS[i])
 assert.deepEqual(parseReference("Ин. 3:16"),{book:43,chapter:3,verse:16})
 assert.deepEqual(parseReference("Рим. 8"),{book:45,chapter:8,verse:1})
 assert.deepEqual(parseReference("1 Кор. 13:4–7"),{book:46,chapter:13,verse:4})
 assert.deepEqual(parseReference("2Пет. 1:4"),{book:61,chapter:1,verse:4})
 assert.deepEqual(parseReference("John 3:16"),{book:43,chapter:3,verse:16})
 for(const bad of ["","Неизвестная 1:3","Ин 0:1","Ин 3:0","Ин 3:16–12","Ин 900","Ин 3:999","<script> 1:2"])assert.equal(parseReference(bad),null,bad)
 assert.equal(bibleHref({book:43,chapter:3,verse:16}),"/bible?book=43&chapter=3&verse=16")
 assert.equal(validPlace({book:70,chapter:1,verse:1}),false)
})
test("history only keeps valid, distinct chapters; reopening updates verse and order",()=>{
 const a={book:43,chapter:3,verse:16},b={book:45,chapter:8,verse:1}
 assert.deepEqual(parseRecent(JSON.stringify([a,null,{book:999,chapter:1,verse:1},{...a,verse:18},b])),[a,b])
 assert.deepEqual(rememberPassage([b,a],{...a,verse:18}),[{...a,verse:18},b])
 assert.equal(parseRecent(JSON.stringify(Array.from({length:20},(_,i)=>({book:43,chapter:i+1,verse:1})))).length,8)
 assert.deepEqual(parseRecent("broken"),[])
})
test("progress uses real available chapters and preferences tolerate corruption",()=>{
 assert.deepEqual(bookProgress(["43:1","43:3","44:1","43:999"],43,[1,2,3,3]),{total:3,completed:2})
 assert.deepEqual(parseReaderPrefs('{"size":"extra","edition":"riveduta"}'),{size:"extra",edition:"riveduta"})
 assert.deepEqual(parseReaderPrefs("broken"),{size:"normal",edition:"web"})
})
