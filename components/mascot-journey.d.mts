import type {GuideContext} from "../lib/guide-context.mjs"
export type MascotMoment=GuideContext & {id:string;scopes:string[]}
export const moments:MascotMoment[]
export const mascotSections:Record<string,MascotMoment>
export function mascotContext(path:string,section?:string,source?:string):GuideContext|undefined
export function autoMomentAllowed(path:string):boolean
export function chooseMoment(path:string,section?:string,seen?:string[],random?:()=>number,preferred?:string[]):MascotMoment
export function canAnimateMascot(options:{enabled:boolean;visible:boolean;pageVisible:boolean}):boolean
export function invitationSide(x:number|null,width:number):"left"|"right"
export type AdventureStop={id:string;title:string;text:string;label:string;href:string;image:number}
export type AdventureRoute={id:string;title:string;description:string;image:number;stops:AdventureStop[]}
export type AdventureState={route:string|null;progress:Record<string,string[]>}
export const ADVENTURE_KEY:string
export const ADVENTURE_URL:string
export const adventureRoutes:AdventureRoute[]
export function cleanAdventure(raw:unknown):AdventureState
export function selectAdventure(raw:unknown,id:string|null):AdventureState
export function markAdventureStop(raw:unknown,routeId:string,stopId:string):AdventureState
export function resetAdventureRoute(raw:unknown,routeId:string):AdventureState
export function nextAdventureStop(route:AdventureRoute,progress:Record<string,string[]>):number
export function mascotPose(image:number):string
