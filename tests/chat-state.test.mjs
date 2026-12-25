import {test} from "node:test"
import assert from "node:assert/strict"
import {chatState,validChatDraft,normalizeChatDraft} from "../components/chat-state.mjs"
const thread={requester_id:"a",recipient_id:"b",requester_consent:"accepted",recipient_consent:"pending"}
test("only both participants' consent opens messages",()=>{
 assert.equal(chatState(thread,"a").canSend,false)
 assert.equal(chatState(thread,"b").mine,"pending")
 assert.equal(chatState(thread,"c"),null)
 assert.equal(chatState({...thread,recipient_consent:"accepted"},"b").canSend,true)
})
test("either participant may stop contact; permission column belongs to actor",()=>{
 const blocked={...thread,requester_consent:"blocked",recipient_consent:"accepted"}
 assert.equal(chatState(blocked,"a").label,"Заблокировано тобой")
 assert.equal(chatState(blocked,"b").canSend,false)
 assert.equal(chatState(blocked,"b").field,"recipient_consent")
 assert.equal(chatState(blocked,"a").field,"requester_consent")
})
test("message validation uses nonempty trimmed text and Unicode length",()=>{
 assert.equal(validChatDraft("  "),false)
 assert.equal(validChatDraft("♥".repeat(2001)),false)
 assert.equal(validChatDraft("🙏".repeat(2000)),true)
 assert.equal(normalizeChatDraft(" привет "), "привет")
})

test("dialog search matches public nicknames and respects consent filters and participants",async()=>{
 const {filterChatThreads}=await import("../components/chat-state.mjs")
 const a={...thread,id:"a"},b={...thread,id:"b",recipient_id:"c",recipient_consent:"accepted"},c={...thread,id:"c",recipient_id:"d",recipient_consent:"blocked"},outside={...thread,id:"outside",requester_id:"x"}
 const rows=[a,b,c,outside],people={b:{display_name:"Мария",username:"maria"},c:{display_name:"Павел",username:"pavel"}}
 assert.deepEqual(filterChatThreads(rows,"a",people,"@MARIA"),[a])
 assert.deepEqual(filterChatThreads(rows,"a",people,"пав","open"),[b])
 assert.deepEqual(filterChatThreads(rows,"a",people,"","pending"),[a])
 assert.deepEqual(filterChatThreads(rows,"a",people,"","blocked"),[c])
 assert.deepEqual(filterChatThreads(rows,"a",people),[a,b,c])
})
test("automatic refreshing pauses for hidden tabs, older messages and active writes",async()=>{
 const {shouldRefreshChat}=await import("../components/chat-state.mjs")
 const ready={visible:true,busy:false,selected:true,latest:true,enabled:true}
 assert.equal(shouldRefreshChat(ready),true)
 for(const change of [{visible:false},{busy:true},{selected:false},{latest:false},{enabled:false}])assert.equal(shouldRefreshChat({...ready,...change}),false)
})
