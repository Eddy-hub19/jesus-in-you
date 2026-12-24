import { COMMUNITY_ENDPOINT, communityHeaders } from "./community-config"

export type Topic = { kind:"question"|"prayer"; id:number }
export type Comment = { id:number; topic_id:number; parent_id:number|null; display_name:string|null; body:string; created_at:string }
export type CommunityTopic = { id:number; kind:Topic["kind"]; display_name:string|null; body:string; answer:string|null; created_at:string }
export type Prayer = CommunityTopic
export const isId = (v:unknown):v is number => typeof v==="number"&&Number.isSafeInteger(v)&&v>0
export async function getCommunity():Promise<{available:boolean;questions:CommunityTopic[];prayers:Prayer[];comments:Comment[]}>{
  try {
    const response=await fetch(COMMUNITY_ENDPOINT,{headers:communityHeaders(),cache:"no-store",signal:AbortSignal.timeout(6000)})
    if(!response.ok)throw Error("unavailable")
    const {topics,comments}=await response.json() as {topics:CommunityTopic[];comments:Comment[]}
    if(!Array.isArray(topics)||!Array.isArray(comments))throw Error("invalid")
    return {available:true,questions:topics.filter(t=>t.kind==="question"),prayers:topics.filter(t=>t.kind==="prayer"),comments}
  } catch { return {available:false,questions:[],prayers:[],comments:[]} }
}
