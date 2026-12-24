export type DiaryEntry={id:string;kind:"reflection"|"prayer";date:string;title:string;scripture:string;text:string;answered:boolean;response:string}
export type EncryptedVault={salt:string;iv:string;ciphertext:string;version:1;revision:number}
const enc=new TextEncoder()
const dec=new TextDecoder("utf-8",{fatal:true})
export function validDiaryEntry(v:unknown):v is DiaryEntry{
 if(!v||typeof v!=="object")return false
 const e=v as Partial<DiaryEntry>
 return typeof e.id==="string"&&e.id.length<=100&&(e.kind==="reflection"||e.kind==="prayer")&&typeof e.date==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(e.date)&&typeof e.title==="string"&&e.title.length<=150&&typeof e.scripture==="string"&&e.scripture.length<=200&&typeof e.text==="string"&&e.text.length<=20000&&typeof e.answered==="boolean"&&typeof e.response==="string"&&e.response.length<=10000
}
export function localDiary():DiaryEntry[]{try{const v:unknown=JSON.parse(localStorage.getItem("christinyou-journal-v1")||"[]");return Array.isArray(v)?v.filter(validDiaryEntry):[]}catch{return []}}
const to64=(v:Uint8Array)=>{let binary="";for(let i=0;i<v.length;i+=8192)binary+=String.fromCharCode(...v.subarray(i,i+8192));return btoa(binary)}
const from64=(s:string)=>Uint8Array.from(atob(s),x=>x.charCodeAt(0))
export function newVaultSalt(){return to64(crypto.getRandomValues(new Uint8Array(16)))}
export async function deriveVaultKey(phrase:string,salt:string){
 if(phrase.length<12)throw new Error("Ключевая фраза — не менее 12 символов.")
 const material=await crypto.subtle.importKey("raw",enc.encode(phrase),"PBKDF2",false,["deriveKey"])
 return crypto.subtle.deriveKey({name:"PBKDF2",salt:from64(salt),iterations:600000,hash:"SHA-256"},material,{name:"AES-GCM",length:256},false,["encrypt","decrypt"])
}
export async function encryptDiary(entries:DiaryEntry[],key:CryptoKey,salt:string,revision:number,userId:string):Promise<EncryptedVault>{
 if(entries.length>200||!entries.every(validDiaryEntry))throw new Error("Дневник слишком большой или содержит неподдерживаемые записи.")
 const iv=crypto.getRandomValues(new Uint8Array(12))
 const data=await crypto.subtle.encrypt({name:"AES-GCM",iv,additionalData:enc.encode("christ-in-you-diary-v1:"+userId+":"+revision)},key,enc.encode(JSON.stringify(entries)))
 const ciphertext=to64(new Uint8Array(data))
 if(ciphertext.length>1400000)throw new Error("Дневник достиг лимита хранилища. Скачай резервную копию.")
 return {salt,iv:to64(iv),ciphertext,version:1,revision}
}
export async function decryptDiary(v:EncryptedVault,key:CryptoKey,userId:string):Promise<DiaryEntry[]>{
 if(v.version!==1||!Number.isInteger(v.revision)||v.revision<1)throw new Error("Неподдерживаемая версия дневника.")
 const bytes=await crypto.subtle.decrypt({name:"AES-GCM",iv:from64(v.iv),additionalData:enc.encode("christ-in-you-diary-v1:"+userId+":"+v.revision)},key,from64(v.ciphertext))
 const entries:unknown=JSON.parse(dec.decode(bytes))
 if(!Array.isArray(entries)||entries.length>200||!entries.every(validDiaryEntry))throw new Error("Некорректный архив.")
 return entries
}
