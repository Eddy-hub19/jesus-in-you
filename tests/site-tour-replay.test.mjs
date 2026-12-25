import {test} from "node:test"
import assert from "node:assert/strict"
import {isTourURL, cleanTourURL, beginReplay, readReplay, advanceReplay, stopReplay, REPLAY_TOPICS, REPLAY_KEY, INVITE_COUNT, FIRST_DELAY, NEXT_DELAY, SESSION_DURATION} from "../components/site-tour-replay.mjs"
function memoryStorage(){
  const data = new Map()
  return {getItem:key=>data.get(key)??null,setItem:(key,value)=>data.set(key,String(value)),removeItem:key=>data.delete(key)}
}
test("explicit tour link is local and consumption preserves unrelated URL parameters",()=>{
  const origin="https://christinyou.vercel.app"
  const url=new URL("/?tour=1&other=keep#site-tour",origin)
  assert.equal(isTourURL(url,origin),true)
  assert.equal(cleanTourURL(url),"/?other=keep")
  assert.equal(cleanTourURL(new URL("/?tour=1#hero",origin)),"/#hero")
  assert.equal(isTourURL(new URL("https://elsewhere.test/?tour=1"),origin),false)
  assert.equal(isTourURL(new URL("/blog?tour=1",origin),origin),false)
  assert.equal(isTourURL(new URL("/?tour=0",origin),origin),false)
})
test("replay offers each activity in order once and restarting begins at the first",()=>{
  const storage=memoryStorage()
  let now=1000
  beginReplay(storage,now)
  now+=FIRST_DELAY
  const offered=[]
  for(let i=0;i<REPLAY_TOPICS.length;i++){
    const current=readReplay(storage,now)
    assert.equal(current.dueAt,now)
    offered.push(REPLAY_TOPICS[current.index])
    advanceReplay(storage,now)
    now+=NEXT_DELAY
  }
  assert.deepEqual(offered,["quiz","daily","bible","prayer","community"])
  assert.equal(readReplay(storage,now),null)
  beginReplay(storage,now)
  assert.equal(readReplay(storage,now).index,0)
  assert.equal(readReplay(storage,now).dueAt,now+FIRST_DELAY)
})
test("stopping, expiring or restarting leaves private data and preferences untouched",()=>{
  const storage=memoryStorage()
  const records={"christinyou-guide-invites-v1":"off","christinyou-quiz-best-v1":"best","diary":"private","theme":"night"}
  for(const [key,value] of Object.entries(records))storage.setItem(key,value)
  beginReplay(storage,1000)
  assert.equal(storage.getItem(INVITE_COUNT),"3")
  assert.equal(readReplay(storage,1000+SESSION_DURATION),null)
  beginReplay(storage,9000);stopReplay(storage)
  assert.equal(storage.getItem(REPLAY_KEY),null)
  for(const [key,value] of Object.entries(records))assert.equal(storage.getItem(key),value)
  storage.setItem(REPLAY_KEY,"{bad")
  assert.equal(readReplay(storage,1000),null)
})
