export type ExportSection={key:string;table:string;order:string;ownerColumn?:string;fields:string[]}
export const sections:ExportSection[]
export function collectRows<T>(fetchPage:(start:number,end:number)=>Promise<T[]>,options?:{pageSize?:number;maxRows?:number}):Promise<T[]>
export function exportAccount(options:{userId:string;email?:string;includeEmail?:boolean;includeJournal?:boolean;fetchPage:(section:ExportSection,start:number,end:number)=>Promise<Record<string,unknown>[]>}):Promise<Record<string,unknown>>
