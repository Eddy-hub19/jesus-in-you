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

test("living mascot is only animated in view with visible tab and motion enabled",async()=>{
 const {canAnimateMascot}=await import("../components/mascot-journey.mjs")
 const ready={enabled:true,visible:true,pageVisible:true}
 assert.equal(canAnimateMascot(ready),true)
 for(const change of [{enabled:false},{visible:false},{pageVisible:false}])assert.equal(canAnimateMascot({...ready,...change}),false)
})
test("invitation enters from the opposite edge without moving the visitor's guide anchor",async()=>{
 const {invitationSide}=await import("../components/mascot-journey.mjs")
 assert.equal(invitationSide(null,1280),"left")
 assert.equal(invitationSide(20,1280),"right")
 assert.equal(invitationSide(1190,1280),"left")
 assert.equal(invitationSide(20,390),"left")
})

test("adventure routes contain distinct, safe public destinations and three useful stops",async()=>{
 const {adventureRoutes,mascotPose}=await import("../components/mascot-journey.mjs")
 assert.equal(adventureRoutes.length,4)
 assert.equal(new Set(adventureRoutes.map(r=>r.id)).size,4)
 for(const route of adventureRoutes){
  assert.equal(route.stops.length,3)
  assert.equal(new Set(route.stops.map(s=>s.id)).size,3)
  for(const stop of route.stops){
   assert.match(stop.href,/^\/(?!\/)/)
   assert.ok(!/^\/(account|admin|api|academy)(\/|\?|$)/.test(stop.href))
   assert.match(mascotPose(stop.image),/^\/(academy\/mentor-[0-5]|img\/daniil-celebrate)\.webp$/)
  }
 }
})
test("discovery progress is voluntary, validated, resumable and resets only one route",async()=>{
 const {adventureRoutes,cleanAdventure,selectAdventure,markAdventureStop,resetAdventureRoute,nextAdventureStop}=await import("../components/mascot-journey.mjs")
 let state=cleanAdventure({route:"unknown",progress:{discover:["about","bogus","about"],word:["daily"],unknown:["x"]}})
 assert.deepEqual(state,{route:null,progress:{discover:["about"],word:["daily"]}})
 state=selectAdventure(state,"discover")
 assert.equal(nextAdventureStop(adventureRoutes[0],state.progress),1)
 state=markAdventureStop(state,"discover","bad")
 assert.deepEqual(state.progress.discover,["about"])
 state=markAdventureStop(state,"discover","faith")
 state=markAdventureStop(state,"discover","story")
 state=markAdventureStop(state,"discover","story")
 assert.equal(nextAdventureStop(adventureRoutes[0],state.progress),-1)
 assert.deepEqual(state.progress.discover,["about","faith","story"])
 const restored=cleanAdventure(JSON.parse(JSON.stringify(state)))
 assert.deepEqual(restored,state)
 state=resetAdventureRoute(restored,"discover")
 assert.deepEqual(state.progress.discover,[])
 assert.deepEqual(state.progress.word,["daily"])
 assert.equal(nextAdventureStop(adventureRoutes[0],state.progress),0)
 assert.deepEqual(cleanAdventure(null),{route:null,progress:{}})
})
test("personal route supports up to four known destinations, chosen order, and independent progress",async()=>{
 const {cleanPersonal,togglePersonal,savePersonal,personalDraft,getAdventureRoute,recommendAdventure,markAdventureStop,resetAdventureRoute,cleanAdventure}=await import("../components/mascot-journey.mjs")
 assert.equal(recommendAdventure("play"),"play");assert.equal(recommendAdventure("learning"),"word")
 assert.deepEqual(cleanPersonal(["audio","bogus","audio","books","timeline","blog","prayer"]),["audio","books","timeline","blog"])
 assert.deepEqual(togglePersonal(["audio","books","timeline","blog"],"prayer"),["audio","books","timeline","blog"])
 assert.deepEqual(togglePersonal(["audio","books"],"audio"),["books"])
 assert.deepEqual(personalDraft(null,"word"),["daily","bible","audio","prayer"])
 assert.deepEqual(personalDraft(null,"learning"),["bible","books","sermons","themes"])
 let state=savePersonal({route:"word",progress:{word:["daily"]}},["audio","books","timeline"])
 assert.equal(state.route,"personal");assert.deepEqual(getAdventureRoute(state).stops.map(s=>s.id),["audio","books","timeline"])
 state=markAdventureStop(state,"personal","audio")
 state=savePersonal(state,["timeline","audio","blog"])
 assert.deepEqual(state.custom,["timeline","audio","blog"]);assert.deepEqual(state.progress.personal,["audio"]);assert.deepEqual(state.progress.word,["daily"])
 assert.deepEqual(cleanAdventure(JSON.parse(JSON.stringify(state))),state)
 assert.deepEqual(resetAdventureRoute(state,"personal").progress.word,["daily"])
 assert.equal(savePersonal(state,[]).route,"personal")
})
test("journey checkpoint matches only the intended public route stop and never marks by visiting",async()=>{
 const {getAdventureRoute,savePersonal,matchAdventureStop,cleanAdventure}=await import("../components/mascot-journey.mjs")
 let state=savePersonal(null,["quiz","games","workshop","timeline"]),route=getAdventureRoute(state)
 for(const [url,id] of [["/?quiz=open","quiz"],["/activities?game=reference","games"],["/activities?view=creative","workshop"],["/ministry-hub#timeline","timeline"]])assert.equal(matchAdventureStop(route,url)?.id,id)
 for(const url of ["/","/ministry-hub","/admin","/account","//elsewhere.invalid/activities","/activities/other"])assert.equal(matchAdventureStop(route,url),null)
 assert.deepEqual(cleanAdventure(state).progress,{})
})
