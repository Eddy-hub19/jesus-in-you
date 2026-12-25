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
