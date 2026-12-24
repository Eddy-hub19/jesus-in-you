"use client"
import {createClient,type SupabaseClient} from "@supabase/supabase-js"
import {COMMUNITY_URL,COMMUNITY_PUBLISHABLE} from "./community-config"
let instance:SupabaseClient<any>|undefined
// Only loaded by the account or on explicit bookmark action, never on the homepage.
export function memberClient(){
 return instance??=createClient(COMMUNITY_URL,COMMUNITY_PUBLISHABLE,{auth:{storageKey:"christinyou-member-auth-v1",persistSession:true,autoRefreshToken:true,detectSessionInUrl:true,flowType:"pkce"}})
}
export type Bookmark={href:string;title:string}
export function validBookmark(v:unknown):v is Bookmark{
 if(!v||typeof v!=="object")return false
 const x=v as Partial<Bookmark>
 return typeof x.href==="string"&&x.href.length<=500&&/^\/(?!\/)[^\s\\\x00-\x1f]*$/.test(x.href)&&typeof x.title==="string"&&x.title.trim().length>0
}
export function localBookmarks():Bookmark[]{try{const v:unknown=JSON.parse(localStorage.getItem("christinyou-ministry-saved-v1")||"[]");return Array.isArray(v)?v.filter(validBookmark).map(x=>({href:x.href,title:x.title.slice(0,180)})):[]}catch{return []}}
export async function saveAccountBookmark(value:Bookmark){
 if(!validBookmark(value))throw new Error("Недопустимая ссылка")
 const client=memberClient()
 const {data:{user},error}=await client.auth.getUser()
 if(error||!user)return false
 const {error:err}=await client.from("member_bookmarks").upsert({user_id:user.id,href:value.href,title:value.title.slice(0,180)},{onConflict:"user_id,href"})
 if(err)throw new Error("Не удалось сохранить в аккаунте")
 return true
}
