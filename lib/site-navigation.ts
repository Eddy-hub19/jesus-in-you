export type Visit = {url:string; y:number}
export function localSiteUrl(value:string) {
  return /^\/(?!\/)[^\s\\]*$/.test(value) && value.length<1000
}
export function appendVisit(trail:Visit[],url:string,y=0):Visit[] {
  if(!localSiteUrl(url))return trail
  if(trail.at(-1)?.url===url)return trail
  return [...trail,{url,y:Math.max(0,Number.isFinite(y)?y:0)}].slice(-60)
}
export function visitOnPop(trail:Visit[],url:string):Visit[] {
  const index=trail.findLastIndex(v=>v.url===url)
  return index>=0?trail.slice(0,index+1):appendVisit(trail,url)
}
export function parseVisits(value:unknown):Visit[] {
  if(!Array.isArray(value))return []
  return value.filter((v):v is Visit=>!!v&&typeof v.url==="string"&&localSiteUrl(v.url)&&typeof v.y==="number"&&Number.isFinite(v.y)&&v.y>=0).slice(-60)
}
