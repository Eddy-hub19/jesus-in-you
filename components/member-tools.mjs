// Explicit export allowlist. No credentials, auth metadata, or other members' content.
export const sections = [
 {key:"profile",table:"member_profiles",order:"user_id",fields:["username","display_name","bio","avatar","is_public","created_at"]},
 {key:"posts",table:"member_posts",order:"id",fields:["id","title","body","kind","status","created_at"]},
 {key:"comments",table:"member_comments",order:"id",fields:["id","post_id","body","status","created_at"]},
 {key:"bookmarks",table:"member_bookmarks",order:"href",fields:["href","title","created_at"]},
 {key:"likes",table:"member_likes",order:"post_id",fields:["post_id"]},
 {key:"subscriptions",table:"member_follows",order:"target_id",fields:["target_id"]},
 {key:"learningProgress",table:"member_learning_progress",order:"lesson_id",fields:["lesson_id","best_score","attempts","updated_at"]},
 {key:"chatSettings",table:"member_chat_settings",order:"user_id",fields:["accept_requests"]},
 {key:"sentMessages",table:"member_chat_messages",order:"id",ownerColumn:"sender_id",fields:["id","thread_id","body","created_at"]},
 {key:"encryptedJournal",table:"member_journal_vault",order:"user_id",fields:["salt","iv","ciphertext","version","revision"]},
]
export async function collectRows(fetchPage, {pageSize=200,maxRows=10000}={}) {
 const rows=[]
 // A further empty page (or one extra row) distinguishes an exact limit from truncation.
 for(let start=0;;) {
  const size=Math.min(pageSize,maxRows+1-rows.length)
  const page=await fetchPage(start,start+size-1)
  if(!Array.isArray(page)||page.length>size)throw new Error("invalid_page")
  rows.push(...page)
  if(rows.length>maxRows)throw new Error("export_limit")
  if(page.length<size)return rows
  start+=page.length
 }
}
export async function exportAccount({userId,email,includeEmail=false,includeJournal=false,fetchPage}) {
 const data={}
 for(const section of sections) {
  if(section.key==="encryptedJournal"&&!includeJournal)continue
  const rows=await collectRows((start,end)=>fetchPage(section,start,end))
  data[section.key]=rows.map(row=>{
   if(row?.[section.ownerColumn??"user_id"]!==userId)throw new Error("owner_mismatch")
   return Object.fromEntries(section.fields.map(field=>{
    const value=row[field]
    if(value!==null&&!["string","number","boolean"].includes(typeof value))throw new Error("invalid_field")
    return [field,value]
   }))
  })
 }
 return {format:"christinyou-account-export",version:1,exportedAt:new Date().toISOString(),accountId:userId,...(includeEmail&&typeof email==="string"?{email}:{}),data}
}
