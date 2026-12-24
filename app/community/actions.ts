import { COMMUNITY_ENDPOINT, communityHeaders } from "@/lib/community-config"
import type { Topic } from "@/lib/community"
import type { AskState } from "@/app/ask/actions"

export type CommunityState = { ok?:boolean; msg:string } | null
const text=(v:FormDataEntryValue|null)=>typeof v==="string"?v.trim():""
const messages:Record<string,string>={limited:"Слишком много сообщений. Попробуйте позже.",missing:"Это обсуждение сейчас недоступно.",invalid:"Проверьте текст и согласие на публикацию.",unavailable:"Сейчас отправить сообщение не получается. Попробуйте позже."}
async function submit(input:{kind:"question"|"prayer"|"comment";body:string;display_name:string;consent:boolean;website:string;topic_id?:number;parent_id?:number|null},success:string):Promise<CommunityState>{
  try{
    const r=await fetch(COMMUNITY_ENDPOINT,{method:"POST",headers:communityHeaders(),body:JSON.stringify(input),signal:AbortSignal.timeout(12000)})
    const data=await r.json()
    if(r.ok&&data.ok===true)return {ok:true,msg:success}
    return {msg:messages[data.error]||messages.unavailable}
  }catch{return {msg:messages.unavailable}}
}
export async function submitPrayer(_:CommunityState,fd:FormData):Promise<CommunityState>{
  return submit({kind:"prayer",body:text(fd.get("body")),display_name:text(fd.get("display_name")),consent:fd.get("consent")==="on",website:text(fd.get("website"))},"Молитвенная просьба отправлена на проверку.")
}
export async function submitComment(topic:Topic,parent:number|null,_:CommunityState,fd:FormData):Promise<CommunityState>{
  return submit({kind:"comment",topic_id:topic.id,parent_id:parent,body:text(fd.get("body")),display_name:text(fd.get("display_name")),consent:fd.get("consent")==="on",website:text(fd.get("website"))},"Комментарий отправлен на проверку. После одобрения его увидят все.")
}
export async function submitCommunityQuestion(_:AskState,fd:FormData):Promise<AskState>{
  return submit({kind:"question",body:text(fd.get("question")),display_name:fd.get("show_name")==="on"?text(fd.get("name")):"",consent:fd.get("discussion_consent")==="on",website:text(fd.get("website"))},"Вопрос отправлен на проверку.")
}
