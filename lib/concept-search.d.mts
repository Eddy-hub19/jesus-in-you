import type { SearchEntry } from "./site-search.mjs"
export function conceptSearch(entries:SearchEntry[],query:string,limit?:number):{total:number;results:SearchEntry[]}
