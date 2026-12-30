// Device-only, bounded state for optional reading and game tools.
export const JOURNEY_PRESETS_KEY="christinyou:parable-presets:v1"
export const PASSAGE_RANGES_PREFIX="christinyou:passage-ranges:v1:"
function readArray(raw){try{const value=JSON.parse(raw??"[]");return Array.isArray(value)?value:[]}catch{return []}}
export function cleanPassageRanges(raw,available){
 const verses=new Set(available),seen=new Set(),out=[]
 for(const value of readArray(raw)){
  if(!value||!Number.isInteger(value.start)||!Number.isInteger(value.end)||value.end<value.start||!verses.has(value.start)||!verses.has(value.end))continue
  const key=value.start+":"+value.end
  if(seen.has(key))continue
  seen.add(key);out.push({start:value.start,end:value.end})
  if(out.length===12)break
 }
 return out
}
export function cleanJourneyPresets(raw,available){
 const valid=new Set(available),seen=new Set(),out=[]
 for(const value of readArray(raw)){
  if(typeof value?.name!=="string"||!Array.isArray(value.ids))continue
  const name=value.name.trim().slice(0,32),key=name.toLocaleLowerCase("ru")
  const ids=[...new Set(value.ids.filter(id=>typeof id==="string"&&valid.has(id)))]
  if(!name||!ids.length||seen.has(key))continue
  seen.add(key);out.push({name,ids})
  if(out.length===5)break
 }
 return out
}
export function upsertJourneyPreset(presets,name,ids,available){
 const cleaned=typeof name==="string"?name.trim().slice(0,32):""
 if(!cleaned)return cleanJourneyPresets(JSON.stringify(presets),available)
 const key=cleaned.toLocaleLowerCase("ru")
 return cleanJourneyPresets(JSON.stringify([{name:cleaned,ids},...presets.filter(p=>p.name.toLocaleLowerCase("ru")!==key)]),available)
}
export function parseCompositionPalette(text){
 if(typeof text!=="string"||text.length>500)return null
 const entries=text.trim().split(/\r?\n/).filter(line=>line.trim())
 const labels=new Map([["фон","background"],["акцент","accent"],["начало градиента","start"],["конец градиента","end"]])
 const colors={}
 if(entries.length!==4)return null
 for(const entry of entries){
  const match=entry.match(/^\s*([^:]+):\s*(#[0-9a-f]{6})\s*$/i)
  const key=match&&labels.get(match[1].trim().toLocaleLowerCase("ru"))
  if(!key||Object.hasOwn(colors,key))return null
  colors[key]=match[2].toLowerCase()
 }
 return Object.keys(colors).length===4?colors:null
}

// A shared range is accepted only if both endpoints exist in the loaded chapter.
export function sharedPassageRange(start,end,available){
 if(typeof start!=="string"||typeof end!=="string"||!/^\d{1,3}$/.test(start)||!/^\d{1,3}$/.test(end))return null
 const first=Number(start),last=Number(end)
 return first>0&&last>=first&&available.includes(first)&&available.includes(last)?{start:first,end:last}:null
}
// Export contains only public parable IDs, never scores, answers or account data.
export function serializeJourney(ids,available){
 const unique=[...new Set(ids)]
 return unique.length&&unique.every(id=>available.includes(id))?"CI-PARABLE-1:"+unique.join(","):""
}
export function parseJourneyCode(raw,available){
 if(typeof raw!=="string"||raw.length>512||!raw.trim().startsWith("CI-PARABLE-1:"))return null
 const ids=raw.trim().slice("CI-PARABLE-1:".length).split(",")
 return ids.length<=available.length&&new Set(ids).size===ids.length&&ids.every(id=>available.includes(id))?ids:null
}

export const DANIIL_PREFS_KEY="christinyou:daniil-interactive-preferences:v1"
export function parseDaniilPrefs(raw,allowed){
 try{
  const p=JSON.parse(raw??"null")
  if(!p||typeof p.autoGreeting!=="boolean"||typeof p.quickMode!=="string"||!["context",...allowed].includes(p.quickMode))return null
  return {quickMode:p.quickMode,autoGreeting:p.autoGreeting}
 }catch{return null}
}
// Move a fixed-width window over actual verse numbers rather than inventing missing verses.
export function shiftPassageWindow(available,range,direction){
 const verses=[...new Set(available.filter(v=>Number.isInteger(v)&&v>0))].sort((a,b)=>a-b)
 const first=verses.indexOf(range.start),last=verses.indexOf(range.end)
 if(first<0||last<first||![-1,1].includes(direction))return null
 const width=last-first+1,next=Math.max(0,Math.min(verses.length-width,first+direction))
 if(next===first)return null
 return {start:verses[next],end:verses[next+width-1]}
}
export const PALETTE_LIBRARY_KEY="christinyou:composition-palettes:v1"
export function cleanPaletteLibrary(raw){
 const keys=["background","accent","start","end"],seen=new Set(),out=[]
 for(const value of readArray(raw)){
  if(typeof value?.name!=="string"||!value.colors||!keys.every(key=>typeof value.colors[key]==="string"&&/^#[a-f0-9]{6}$/i.test(value.colors[key])))continue
  const name=value.name.trim().slice(0,32),key=name.toLocaleLowerCase("ru")
  if(!name||seen.has(key))continue
  seen.add(key);out.push({name,colors:Object.fromEntries(keys.map(key=>[key,value.colors[key].toLowerCase()]))})
  if(out.length===6)break
 }
 return out
}
export function upsertPaletteLibrary(list,name,colors){
 const cleaned=typeof name==="string"?name.trim().slice(0,32):""
 if(!cleaned)return cleanPaletteLibrary(JSON.stringify(list))
 return cleanPaletteLibrary(JSON.stringify([{name:cleaned,colors},...list.filter(p=>p.name.toLocaleLowerCase("ru")!==cleaned.toLocaleLowerCase("ru"))]))
}
