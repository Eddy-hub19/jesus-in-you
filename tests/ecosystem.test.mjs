import test from "node:test"
import assert from "node:assert/strict"
import {spaces,spaceFor,parseReadChapters} from "../components/ecosystem.mjs"
test("four distinct entry points and old links",()=>{
 assert.equal(spaces.length,4)
 for(const x of spaces)assert.equal(spaceFor(x.href),x.id)
 assert.equal(spaceFor("/account","view=bible&book=43"),"bible")
 assert.equal(spaceFor("/account","view=school"),"school")
 assert.equal(spaceFor("/account","view=journal"),"community")
 assert.equal(spaceFor("/bible-parallel"),"bible")
 assert.equal(spaceFor("/blog/post"),"ministry")
})
test("local progress tolerates corrupted storage and rejects invalid chapters",()=>{
 assert.deepEqual(parseReadChapters('["1:1","66:22","1:1","67:1","1:0","4:201",42,null]'),["1:1","66:22"])
 assert.deepEqual(parseReadChapters("broken"),[])
 assert.deepEqual(parseReadChapters(null),[])
 assert.deepEqual(parseReadChapters('{"1:1":true}'),[])
})
