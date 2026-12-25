import type {GuideContext} from "../lib/guide-context.mjs"
export type MascotMoment=GuideContext & {id:string;scopes:string[]}
export const moments:MascotMoment[]
export const mascotSections:Record<string,MascotMoment>
export function mascotContext(path:string,section?:string,source?:string):GuideContext|undefined
export function autoMomentAllowed(path:string):boolean
export function chooseMoment(path:string,section?:string,seen?:string[],random?:()=>number):MascotMoment
export function canAnimateMascot(options:{enabled:boolean;visible:boolean;pageVisible:boolean}):boolean
export function invitationSide(x:number|null,width:number):"left"|"right"
