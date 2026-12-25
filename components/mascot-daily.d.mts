export type Companion={mood:"calm"|"friendly"|"energetic";interest:"word"|"learning"|"play"|"community"|null}
export type DailyState={day:string;completed:string[];answer:string|null}
export const COMPANION_KEY:string
export const DAILY_KEY:string
export const COMPANION_EVENT:string
export const DAILY_URL:string
export const companionMoods:{id:Companion["mood"];label:string;description:string;greeting:string;prefix:string;previewImage:number;previewTitle:string;rate:number;pitch:number}[]
export const interests:{id:NonNullable<Companion["interest"]>;label:string;moments:string[];links:{label:string;href:string;image:number}[]}[]
export function cleanCompanion(raw:unknown):Companion
export function companionMood(raw:unknown):typeof companionMoods[number]
export function preferredMoments(raw:unknown):string[]
export function localDay(d?:Date):string
export function dailyPlan(day:string,prefs:unknown):{id:string;label:string;href:string|null;image:number}[]
export function dailyQuestionIndex(day:string,length:number):number
export function cleanDaily(raw:unknown,day:string):DailyState
export function completeDaily(raw:unknown,day:string,id:string,done?:boolean):DailyState
export const dailyQuestionLinks:string[]
