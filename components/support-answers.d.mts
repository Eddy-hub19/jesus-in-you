import type {GuideContext} from '@/lib/guide-context.mjs'
export const SUPPORT_EMAIL:string
export const SUPPORT_URL:string
export type SupportAnswer=GuideContext & {id:string;question:string;pattern:RegExp}
export const supportAnswers:SupportAnswer[]
export function supportReply(input:string):SupportAnswer|null
export function supportPage(value:string):string
