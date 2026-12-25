export type FaithReference={label:string;book:number;chapter:number;verse:number}
export type FaithItem={id:string;title:string;text:string;refs:FaithReference[];href:string;linkLabel:string}
export type FaithGroup={id:string;title:string;tone:string;items:FaithItem[]}
export const faithGroups:FaithGroup[]
export function bibleHref(ref:FaithReference):string
