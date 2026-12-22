export type SearchEntry={title:string;href:string;description:string;kind:string}
export const sitePages:SearchEntry[]
export function normalizeSearch(value:unknown):string
export function searchSite(entries:SearchEntry[],query:string,kind?:string,limit?:number):{total:number;results:SearchEntry[]}
export function searchExcerpt(description:string,query:string,length?:number):string
