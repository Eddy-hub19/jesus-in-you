import test from "node:test"
import assert from "node:assert/strict"
import {deriveVaultKey,newVaultSalt,encryptDiary,decryptDiary,validDiaryEntry} from "../lib/member-vault.ts"
const user="test-member-a"
const entries=[{id:"one",kind:"prayer",date:"2026-12-24",title:"Личная молитва",scripture:"",text:"Очень личная запись",answered:false,response:""}]
test("vault uses random IVs, authenticates content, user and revision",async()=>{
 const salt=newVaultSalt(),key=await deriveVaultKey("test-only separate passphrase",salt)
 const a=await encryptDiary(entries,key,salt,1,user),b=await encryptDiary(entries,key,salt,2,user)
 assert.notEqual(a.iv,b.iv)
 assert.notEqual(a.ciphertext,b.ciphertext)
 assert.ok(!JSON.stringify(a).includes(entries[0].text))
 assert.deepEqual(await decryptDiary(a,key,user),entries)
 await assert.rejects(decryptDiary(a,key,"different-member"))
 await assert.rejects(decryptDiary({...a,revision:2},key,user))
 const first=a.ciphertext[0]==="A"?"B":"A"
 await assert.rejects(decryptDiary({...a,ciphertext:first+a.ciphertext.slice(1)},key,user))
 const wrong=await deriveVaultKey("wrong separate passphrase",salt)
 await assert.rejects(decryptDiary(a,wrong,user))
 assert.equal(key.extractable,false)
})
test("vault rejects invalid entries and short phrases",async()=>{
 assert.equal(validDiaryEntry({...entries[0],text:42}),false)
 assert.equal(validDiaryEntry({...entries[0],date:"wrong"}),false)
 await assert.rejects(deriveVaultKey("short",newVaultSalt()))
})
