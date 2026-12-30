export type Place={book:number;chapter:number;verse:number}
export type ReaderSize="normal"|"large"|"extra"
export const BOOKS:string[]
export const CODES:string[]
export const RECENT_KEY:string
export const PLACE_KEY:string
export const READER_PREF_KEY:string
export function validPlace(p:unknown):p is Place
export function parseReference(value:unknown):Place|null
export function bibleHref(p:Place):string
export function parseRecent(value:string|null):Place[]
export function rememberPassage(list:Place[],p:Place):Place[]
export function bookProgress(read:string[],book:number,chapters:number[]):{total:number;completed:number}
export function parseReaderPrefs(value:string|null):{size:ReaderSize;edition:string}

export function referenceDestination(value:unknown):{place:Place;end:number|null;href:string}|null
