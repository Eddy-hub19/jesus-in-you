// Local editorial workspace: the shipped catalogue is never mutated.
import {parseReference} from "./bible-navigation.mjs";
export const REVIEW_KEY="christinyou:academy-editor:v1";
export const STATUSES=["draft","review","approved"];
const bounded=(value,max)=>typeof value==="string"&&value.trim().length>0&&value.length<=max;
export function fingerprint(lesson){
  // Non-cryptographic identity of the complete source; stale reviews must be rechecked.
  const text=JSON.stringify(lesson);let h=2166136261;
  for(let i=0;i<text.length;i++)h=Math.imul(h^text.charCodeAt(i),16777619);
  return (h>>>0).toString(16).padStart(8,"0")+":"+text.length;
}
export function normalizeLesson(input,original){
  if(!input||typeof input!=="object"||input.id!==original.id||!bounded(input.title,200)||
    !Array.isArray(input.body)||input.body.length<1||input.body.length>30||!input.body.every(x=>bounded(x,4000))||
    !["practice","reflection","prayer"].every(k=>bounded(input[k],4000))||
    !Array.isArray(input.referenceLabels)||input.referenceLabels.length<1||input.referenceLabels.length>20||
    !input.referenceLabels.every(x=>bounded(x,100)&&parseReference(x))||
    !Array.isArray(input.q)||input.q.length!==4||!bounded(input.q[0],1000)||
    !Array.isArray(input.q[1])||input.q[1].length!==4||!input.q[1].every(x=>bounded(x,500))||
    new Set(input.q[1].map(x=>x.trim().toLocaleLowerCase())).size!==4||
    !Number.isInteger(input.q[2])||input.q[2]<0||input.q[2]>3||!bounded(input.q[3],4000))return null;
  const labels=input.referenceLabels.map(x=>x.trim());
  return {...original,title:input.title.trim(),body:input.body.map(x=>x.trim()),
    referenceLabels:labels,refs:labels.map(x=>{const p=parseReference(x);return [p.book,p.chapter,p.verse]}),
    practice:input.practice.trim(),reflection:input.reflection.trim(),prayer:input.prayer.trim(),
    q:[input.q[0].trim(),input.q[1].map(x=>x.trim()),input.q[2],input.q[3].trim()]};
}
export function makeReview(input,original){
  if(!input||!STATUSES.includes(input.status)||typeof input.note!=="string"||input.note.length>3000)return null;
  const lesson=normalizeLesson(input.lesson,original);
  if(!lesson)return null;
  const checked=input.checked===true;
  if(input.status==="approved"&&!checked)return null;
  return {source:fingerprint(original),status:input.status,checked,note:input.note.trim(),lesson};
}
export function readReviews(raw,catalog){
  if(typeof raw!=="string"||raw.length>8_000_000)throw Error("Некорректный или слишком большой файл.");
  const parsed=JSON.parse(raw);
  if(!parsed||parsed.version!==1||!parsed.records||typeof parsed.records!=="object"||Array.isArray(parsed.records))throw Error("Неизвестный формат редакционного файла.");
  const originals=new Map(catalog.flatMap(c=>c.lessons.map(l=>[l.id,l])));
  const records={},stale=[];
  for(const [id,r] of Object.entries(parsed.records)){
    const original=originals.get(id);
    if(!original||!r||r.source!==fingerprint(original)){stale.push(id);continue}
    const valid=makeReview(r,original);
    if(!valid)throw Error("Некорректная запись: "+id);
    records[id]=valid;
  }
  return {records,stale};
}
export function reviewJSON(records){return JSON.stringify({version:1,records})}
export function approvedCatalogue(catalog,records){
  return catalog.map(course=>({...course,lessons:course.lessons.map(original=>{
    const row=records[original.id];
    const valid=row?.source===fingerprint(original)?makeReview(row,original):null;
    return valid?.status==="approved"?valid.lesson:original;
  })}));
}
