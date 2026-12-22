import type {SupabaseClient} from "@supabase/supabase-js"
type Client=SupabaseClient
export type Note={body:string;revision:number;updated_at:string}
export type Group={id:string;owner_id:string;title:string;created_at:string}
export type Task={id:string;group_id:string;title:string;track:string;lesson:number}
export type Done={task_id:string;user_id:string;completed_at:string}
export type Message={id:string;display_name:string;body:string;created_at:string}
export function readNote(c:Client,u:string,id:string):Promise<Note|null>
export function writeNote(c:Client,u:string,id:string,body:string,revision:number|null):Promise<Note>
export function listGroups(c:Client):Promise<Group[]>
export function groupDetails(c:Client,id:string):Promise<{tasks:Task[];done:Done[];messages:Message[]}>
export function groupAction(c:Client,name:string,args:Record<string,unknown>):Promise<unknown>
export function postMessage(c:Client,g:string,u:string,name:string,body:string):Promise<unknown>
