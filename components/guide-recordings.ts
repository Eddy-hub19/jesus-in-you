"use server"

import { mediaRows } from "@/lib/media-catalog"
import { MEDIA_PREFIX, validMediaId, type MediaRecord } from "@/lib/media-item"

const allowed = new Set(["Видеоприветствие", "Аудиогид: Знакомство", "Аудиогид: Истории", "Аудиогид: Библиотека", "Аудиогид: Сообщество", "Аудиогид: Мой аккаунт", "Аудиогид: Служение"])
export type GuideRecording = { id:string; title:string; kind:"video"|"audio"; url:string; uploaded:boolean; description:string }
export async function getGuideRecordings(category:string):Promise<GuideRecording[]> {
  if(!allowed.has(category))return []
  try {
    const rows=await mediaRows()
    return rows.flatMap(row=>{
      try {
        const item=JSON.parse(row.value) as MediaRecord
        if(row.key!==MEDIA_PREFIX+item.id||!validMediaId(item.id)||item.hidden||item.category!==category||item.kind!==(category==="Видеоприветствие"?"video":"audio"))return []
        if(typeof item.url!=="string"||new URL(item.url).protocol!=="https:")return []
        if(item.kind==="audio"&&!item.path)return []
        return [{id:item.id,title:String(item.title),kind:item.kind,url:item.url,uploaded:!!item.path,description:String(item.description||""),created:String(item.created||"")}]
      }catch{return []}
    }).sort((a,b)=>b.created.localeCompare(a.created)).slice(0,1).map(({created,...item})=>item)
  }catch{return []}
}

// Published media tagged to a real lesson in the website school. No synthetic recordings.
export async function getLessonRecordings(lessonId:string):Promise<GuideRecording[]>{
 if(!/^academy:[a-z0-9-]+:\d{1,3}$/.test(lessonId))return []
 try{
   const rows=await mediaRows()
   return rows.flatMap(row=>{
     try{
       const item=JSON.parse(row.value) as MediaRecord
       if(row.key!==MEDIA_PREFIX+item.id||!validMediaId(item.id)||item.hidden||item.category!=="Урок: "+lessonId||!["audio","video"].includes(item.kind))return []
       if(typeof item.url!=="string"||new URL(item.url).protocol!=="https:"||(item.kind==="audio"&&!item.path))return []
       return [{id:item.id,title:String(item.title),kind:item.kind as "audio"|"video",url:item.url,uploaded:!!item.path,description:String(item.description||""),created:String(item.created||"")}]
     }catch{return []}
   }).sort((a,b)=>a.created.localeCompare(b.created)).slice(0,8).map(({created,...item})=>item)
 }catch{return []}
}
