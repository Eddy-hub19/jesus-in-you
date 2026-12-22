export type StudyVerse={id:string;book:number;chapter:number;verse:number;ref:string;text:string}
export type StudyLink=StudyVerse&{reason:string}
export type StudyMap={anchor:StudyVerse|null;links:StudyLink[]}
export function studyConnections(verses:unknown[],related:unknown[]):StudyMap
export function connectionQuestion(map:StudyMap,index?:number):{target:StudyLink;options:{id:string;label:string}[];answer:string}|null
