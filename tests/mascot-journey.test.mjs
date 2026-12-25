import {test} from "node:test"
import assert from "node:assert/strict"
import {chooseMoment,autoMomentAllowed,mascotContext,moments} from "../components/mascot-journey.mjs"
test("public contextual suggestions do not repeat until available activities run out",()=>{
  const seen=[]
  for(let i=0;i<moments.length;i++){
    const choice=chooseMoment("/","home-start",seen,()=>0)
    assert.ok(!seen.includes(choice.id));assert.ok(!choice.href.startsWith("/account")&&!choice.href.startsWith("/academy"))
    seen.push(choice.id)
  }
  assert.equal(new Set(seen).size,moments.length)
})
test("suggestions account for the active section and do not send people to the same page",()=>{
  assert.equal(chooseMoment("/","blog",[],()=>0).id,"daily")
  assert.notEqual(chooseMoment("/books","",[],()=>0).href,"/books")
  assert.equal(mascotContext("/","tiktok").href,"/media?type=video&source=tiktok#tiktok")
  assert.equal(mascotContext("/blog","","telegram").href,"/blog")
})
test("no unsolicited moments on private pages or immersive reading",()=>{
  for(const path of ["/account","/academy","/journal","/read/story/jesus","/blog/some-post","/b/book","/admin","/bible"])assert.equal(autoMomentAllowed(path),false,path)
  for(const path of ["/","/my-testimonies","/faith","/media","/ministry-hub"])assert.equal(autoMomentAllowed(path),true,path)
})
