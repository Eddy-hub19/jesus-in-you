import {BOOKS,referenceDestination} from "./bible-navigation.mjs"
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
  seen.add(key);out.push({name,ids,...(value.study===true?{study:true}:{})})
  if(out.length===5)break
 }
 return out
}
export function upsertJourneyPreset(presets,name,ids,available,study=false){
 const cleaned=typeof name==="string"?name.trim().slice(0,32):""
 if(!cleaned)return cleanJourneyPresets(JSON.stringify(presets),available)
 const key=cleaned.toLocaleLowerCase("ru")
 return cleanJourneyPresets(JSON.stringify([{name:cleaned,ids,...(study===true?{study:true}:{})},...presets.filter(p=>p.name.toLocaleLowerCase("ru")!==key)]),available)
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

// Collect reference-only records across chapters. Actual availability is checked by the reader.
export function collectSavedRanges(entries){
 const groups=[]
 for(const [key,raw] of entries){
  if(typeof key!=="string"||!key.startsWith(PASSAGE_RANGES_PREFIX))continue
  const match=key.slice(PASSAGE_RANGES_PREFIX.length).match(/^([1-9]\d?):([1-9]\d{0,2})$/)
  if(!match)continue
  const book=Number(match[1]),chapter=Number(match[2])
  if(book>66||chapter>200)continue
  for(const range of cleanPassageRanges(raw,Array.from({length:200},(_,i)=>i+1)))groups.push({book,chapter,...range})
 }
 return groups.sort((a,b)=>a.book-b.book||a.chapter-b.chapter||a.start-b.start||a.end-b.end)
}
export const SAVED_RANGES_EVENT="ci-saved-passage-ranges"


// Version 1 remains compatible; version 2 additionally records the chosen study mode.
export function serializeSharedJourney(ids,available,study=false){
 const base=serializeJourney(ids,available)
 return base&&study?"CI-PARABLE-2:study:"+base.slice("CI-PARABLE-1:".length):base
}
export function parseSharedJourney(raw,available){
 if(typeof raw!=="string"||raw.length>512)return null
 const text=raw.trim(),study=text.startsWith("CI-PARABLE-2:study:")
 const ids=parseJourneyCode(study?"CI-PARABLE-1:"+text.slice("CI-PARABLE-2:study:".length):text,available)
 return ids?{ids,study}:null
}

// A portable palette backup consists exclusively of names and four validated colors.
export function serializePaletteBackup(items){
 return JSON.stringify({format:"CI-PALETTES-1",palettes:cleanPaletteLibrary(JSON.stringify(items))},null,2)
}
export function parsePaletteBackup(raw){
 if(typeof raw!=="string"||raw.length>5000)return null
 try{
  const value=JSON.parse(raw)
  if(value?.format!=="CI-PALETTES-1"||!Array.isArray(value.palettes)||value.palettes.length>6)return null
  const palettes=cleanPaletteLibrary(JSON.stringify(value.palettes))
  return palettes.length===value.palettes.length?palettes:null
 }catch{return null}
}
export function mergePaletteBackup(current,incoming){
 const existing=cleanPaletteLibrary(JSON.stringify(current)),added=cleanPaletteLibrary(JSON.stringify([...existing,...incoming]))
 return {items:added,added:added.length-existing.length}
}

// Filter reference metadata only. A complete verse/range matches if it overlaps a saved passage.
export function filterSavedPassages(entries,book,query,testament="all"){
 const term=typeof query==="string"?query.trim().toLocaleLowerCase("ru").replace(/[-—]/g,"–"):""
 const destination=referenceDestination(term)
 const verseSpecified=/\d{1,3}\s*[:.,]\s*\d{1,3}/.test(term)
 return entries.filter(entry=>{
  if(book&&entry.book!==book)return false
  if(testament==="old"&&entry.book>39||testament==="new"&&entry.book<=39)return false
  if(!term)return true
  if(destination){
   const {place,end}=destination
   return entry.book===place.book&&entry.chapter===place.chapter&&(!verseSpecified||entry.start<=(end??place.verse)&&entry.end>=place.verse)
  }
  return formatSavedPassage(entry).toLocaleLowerCase("ru").includes(term)
 })
}
export function formatSavedPassage(entry){
 return BOOKS[entry.book-1]+" "+entry.chapter+":"+entry.start+(entry.end===entry.start?"":"–"+entry.end)
}
export function appendJourneySelection(current,incoming,allowed){
 const valid=new Set(allowed)
 return [...new Set([...current,...incoming].filter(id=>valid.has(id)))]
}

// Undo only the last removed palette, without overwriting later edits.
export function restoreRemovedPalette(items,removed,index){
 const current=cleanPaletteLibrary(JSON.stringify(items))
 const candidate=cleanPaletteLibrary(JSON.stringify([removed]))[0]
 if(!candidate||current.length>=6||current.some(p=>p.name.toLocaleLowerCase("ru")===candidate.name.toLocaleLowerCase("ru")))return null
 const next=current.slice()
 next.splice(Math.max(0,Math.min(next.length,Number.isInteger(index)?index:next.length)),0,candidate)
 return next
}

// Backups carry route names, public question IDs and study mode, never answers or scores.
export function serializeJourneyBackup(items,allowed){
 return JSON.stringify({format:"CI-JOURNEYS-1",routes:cleanJourneyPresets(JSON.stringify(items),allowed)},null,2)
}
export function parseJourneyBackup(raw,allowed){
 if(typeof raw!=="string"||raw.length>10000)return null
 try{
  const value=JSON.parse(raw)
  if(value?.format!=="CI-JOURNEYS-1"||!Array.isArray(value.routes)||value.routes.length>5)return null
  const routes=cleanJourneyPresets(JSON.stringify(value.routes),allowed)
  if(routes.length!==value.routes.length||routes.some((route,i)=>route.ids.length!==value.routes[i].ids.length))return null
  return routes
 }catch{return null}
}
export function mergeJourneyBackup(current,incoming,allowed){
 const existing=cleanJourneyPresets(JSON.stringify(current),allowed)
 const items=cleanJourneyPresets(JSON.stringify([...existing,...incoming]),allowed)
 return {items,added:items.length-existing.length}
}

// Contrast of opaque six-digit sRGB swatches, not the actual page after effects.
export function contrastRatio(a,b){
 const luminance=color=>{
  if(typeof color!=="string"||!/^#[0-9a-f]{6}$/i.test(color))return null
  const rgb=[1,3,5].map(i=>parseInt(color.slice(i,i+2),16)/255).map(v=>v<=0.04045?v/12.92:((v+0.055)/1.055)**2.4)
  return 0.2126*rgb[0]+0.7152*rgb[1]+0.0722*rgb[2]
 }
 const x=luminance(a),y=luminance(b)
 return x===null||y===null?null:(Math.max(x,y)+0.05)/(Math.min(x,y)+0.05)
}
export const DANIIL_FAVORITE_MOMENT_KEY="christinyou:daniil-favorite-moment:v1"
export function validFavoriteMoment(raw,allowed){
 return typeof raw==="string"&&allowed.includes(raw)?raw:""
}

// Rename a saved route in place, keeping the order and study mode intact.
export function renameJourneyPreset(items,from,to,allowed){
 const current=cleanJourneyPresets(JSON.stringify(items),allowed)
 const name=typeof to==="string"?to.trim().slice(0,32):""
 const existing=current.find(p=>p.name===from)
 if(!existing||!name||current.some(p=>p!==existing&&p.name.toLocaleLowerCase("ru")===name.toLocaleLowerCase("ru")))return null
 return current.map(p=>p===existing?{...p,name}:p)
}
export const DANIIL_FAVORITE_EVENT="ci-daniil-favorite-moment"
