import {test} from "node:test"
import assert from "node:assert/strict"
import {collectRows,exportAccount,sections} from "../components/member-tools.mjs"
test("pagination does not silently truncate at the exact limit",async()=>{
 const rows=[1,2,3,4]
 assert.deepEqual(await collectRows(async(a,b)=>rows.slice(a,b+1),{pageSize:2,maxRows:4}),rows)
 await assert.rejects(collectRows(async(a,b)=>[1,2,3,4,5].slice(a,b+1),{pageSize:2,maxRows:4}),/export_limit/)
})
test("export omits email, vault, extra fields and credentials unless allowed",async()=>{
 const exportData=await exportAccount({userId:"me",email:"me@example.com",fetchPage:async(s)=>[{[s.ownerColumn??"user_id"]:"me",...Object.fromEntries(s.fields.map(f=>[f,"value"])),access_token:"secret",password:"secret"}]})
 assert.equal(exportData.email,undefined)
 assert.equal(exportData.data.encryptedJournal,undefined)
 assert.equal(exportData.data.profile[0].access_token,undefined)
 assert.equal(exportData.data.profile[0].password,undefined)
 assert.equal(exportData.data.profile[0].user_id,undefined)
})
test("explicit email and encrypted vault are included with safe fields only",async()=>{
 const result=await exportAccount({userId:"me",email:"me@example.com",includeEmail:true,includeJournal:true,fetchPage:async(s)=>[{[s.ownerColumn??"user_id"]:"me",...Object.fromEntries(s.fields.map(f=>[f,"value"])),plaintext:"private",passphrase:"secret"}]})
 assert.equal(result.email,"me@example.com")
 assert.deepEqual(Object.keys(result.data.encryptedJournal[0]),sections.at(-1).fields)
})
test("wrong owner and failed data fetch abort the entire export",async()=>{
 await assert.rejects(exportAccount({userId:"me",fetchPage:async()=>[{user_id:"other"}]}),/owner_mismatch/)
 await assert.rejects(exportAccount({userId:"me",fetchPage:async()=>{throw new Error("offline")}}),/offline/)
})
test("empty account exports empty arrays without errors",async()=>{
 const result=await exportAccount({userId:"me",fetchPage:async()=>[]})
 assert.equal(Object.keys(result.data).length,9)
 assert.ok(Object.values(result.data).every(x=>x.length===0))
})
