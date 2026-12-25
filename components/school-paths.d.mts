export type SchoolPath={id:string;title:string;description:string;art:number;tone:string;courses:string[]}
export type SchoolSummary={courses:number;lessons:number;paths:(SchoolPath&{programCount:number;lessonCount:number})[]}
export const schoolPaths:SchoolPath[]
export function schoolSummary(catalog:{id:string;lessons:unknown[]}[]):SchoolSummary
export function schoolSection(params:{section:string|null;lesson:string|null;course:string|null;track:string|null}):string
export function schoolLessonLink(id:string):string
