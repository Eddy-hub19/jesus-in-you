export function chatState(thread,userId){
 if(!thread||!userId||![thread.requester_id,thread.recipient_id].includes(userId))return null
 const requester=thread.requester_id===userId
 const mine=requester?thread.requester_consent:thread.recipient_consent
 const other=requester?thread.recipient_consent:thread.requester_consent
 return {mine,other,peerId:requester?thread.recipient_id:thread.requester_id,
  field:requester?"requester_consent":"recipient_consent",
  canSend:mine==="accepted"&&other==="accepted",
  label:mine==="blocked"?"Заблокировано тобой":other==="blocked"?"Переписка недоступна":mine==="pending"?"Ожидает твоего согласия":other==="pending"?"Ожидает согласия участника":"Переписка открыта"}
}
export function normalizeChatDraft(value){return typeof value==="string"?value.trim():""}
export function validChatDraft(value){const length=Array.from(normalizeChatDraft(value)).length;return length>=1&&length<=2000}
export function filterChatThreads(threads,userId,people,search="",filter="all"){
 const query=String(search).trim().toLocaleLowerCase("ru-RU").replace(/^@/,"")
 return threads.filter(thread=>{
  const st=chatState(thread,userId)
  if(!st)return false
  const blocked=st.mine==="blocked"||st.other==="blocked"
  if(filter==="blocked"&&!blocked||filter==="open"&&!st.canSend||filter==="pending"&&(blocked||st.canSend))return false
  if(!query)return true
  const peer=people[st.peerId]
  return [peer?.display_name??"Закрытый профиль",peer?.username??""].some(value=>value.toLocaleLowerCase("ru-RU").includes(query))
 })
}
export function shouldRefreshChat({visible,busy,selected,latest,enabled}){
 return Boolean(visible&&!busy&&selected&&latest&&enabled)
}
