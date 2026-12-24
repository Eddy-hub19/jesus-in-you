export type ReadingSettings = {size:"normal"|"large"|"extra"; spacing:"normal"|"wide"; font:"sans"|"serif"}
export const defaultReadingSettings:ReadingSettings = {size:"normal",spacing:"normal",font:"sans"}
export function parseReadingSettings(value:unknown):ReadingSettings {
  const x = value && typeof value==="object" ? value as Record<string,unknown> : {}
  return {size:x.size==="large"||x.size==="extra"?x.size:"normal",spacing:x.spacing==="wide"?"wide":"normal",font:x.font==="serif"?"serif":"sans"}
}
export function readingFraction(top:number,height:number,viewport:number,offset=100) {
  if(!Number.isFinite(top)||!Number.isFinite(height)||!Number.isFinite(viewport)||height<=viewport-offset) return 0
  return Math.min(1,Math.max(0,(offset-top)/(height-viewport+offset)))
}
export function readingScrollTarget(documentTop:number,height:number,viewport:number,fraction:number,offset=100) {
  return Math.max(0,documentTop-offset+Math.min(1,Math.max(0,fraction))*Math.max(0,height-viewport+offset))
}
