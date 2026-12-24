import test from "node:test"
import assert from "node:assert/strict"
import {appendVisit,localSiteUrl,parseVisits,visitOnPop} from "../lib/site-navigation.ts"
import {mediaStorageBucket,attachmentName} from "../lib/download-path.ts"

test("navigation accepts only local paths and restores the previous visit",()=>{
  for(const u of ["https://example.com","//example.com","/\\evil","javascript:alert(1)"])assert.equal(localSiteUrl(u),false)
  let trail=appendVisit([],"/")
  trail=appendVisit(trail,"/blog/12")
  trail=appendVisit(trail,"/books")
  assert.equal(visitOnPop(trail,"/blog/12").at(-1).url,"/blog/12")
  assert.equal(appendVisit(trail,"/books").length,3)
  assert.equal(parseVisits([{url:"//evil",y:1},{url:"/blog",y:22}]).length,1)
})
test("download only recognized storage paths and escape filenames",()=>{
  assert.equal(mediaStorageBucket("photo","../../private.jpg"),null)
  assert.equal(mediaStorageBucket("video","https://youtube.com/watch?v=abc"),null)
  assert.equal(mediaStorageBucket("photo","library/12345678-1234-1234-1234-123456789abc.jpg"),"site-media")
  assert.equal(mediaStorageBucket("audio","audio/12345678-1234-1234-1234-123456789abc.mp3"),"audio")
  assert.ok(!attachmentName('a"\r\nX: test',"mp3").includes("\n"))
})
