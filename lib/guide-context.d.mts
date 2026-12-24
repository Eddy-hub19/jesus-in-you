export type GuideContext = {title:string;text:string;label:string;href:string;image:number}
export const pages: Record<string,GuideContext>
export const sections: Record<string,GuideContext>
export function guideFor(path:string,section?:string):GuideContext
export function guideReply(input:string,current:GuideContext):GuideContext
