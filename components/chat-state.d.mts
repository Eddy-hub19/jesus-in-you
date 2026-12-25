export type Consent="pending"|"accepted"|"blocked"
export type ChatThread={id:string;requester_id:string;recipient_id:string;requester_consent:Consent;recipient_consent:Consent;created_at:string;updated_at:string}
export function chatState(thread:ChatThread|undefined|null,userId:string):{mine:Consent;other:Consent;peerId:string;field:"requester_consent"|"recipient_consent";canSend:boolean;label:string}|null
export function normalizeChatDraft(value:unknown):string
export function validChatDraft(value:unknown):boolean
export function filterChatThreads(threads:ChatThread[],userId:string,people:Record<string,{display_name:string;username:string}>,search?:string,filter?:"all"|"open"|"pending"|"blocked"):ChatThread[]
export function shouldRefreshChat(options:{visible:boolean;busy:boolean;selected:boolean;latest:boolean;enabled:boolean}):boolean
