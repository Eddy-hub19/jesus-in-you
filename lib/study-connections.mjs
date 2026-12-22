// The map uses only references and reasons supplied by the lesson.
function normalizeVerse(value) {
  if (!value || !Number.isInteger(value.book) || !Number.isInteger(value.chapter) ||
      !Number.isInteger(value.verse) || value.book < 1 || value.book > 66 ||
      value.chapter < 1 || value.verse < 1 || typeof value.ref !== 'string' ||
      typeof value.text !== 'string' || !value.text.trim()) return null;
  return {id:'v:'+value.book+':'+value.chapter+':'+value.verse,
    book:value.book,chapter:value.chapter,verse:value.verse,ref:value.ref,text:value.text};
}
export function studyConnections(verses, related) {
  const anchor=(Array.isArray(verses)?verses:[]).map(normalizeVerse).find(Boolean)||null;
  if (!anchor) return {anchor:null,links:[]};
  const seen=new Set([anchor.id]), links=[];
  for (const item of Array.isArray(related)?related:[]) {
    const verse=normalizeVerse(item);
    const reason=typeof item?.reason==='string'?item.reason.trim():'';
    if (!verse || !reason || seen.has(verse.id)) continue;
    seen.add(verse.id);
    links.push({...verse,reason});
  }
  return {anchor,links};
}
export function connectionQuestion(map, index=0) {
  const links=map?.links;
  if (!Array.isArray(links) || links.length<2 || !Number.isInteger(index) || index<0) return null;
  const target=links[index%links.length];
  const options=links.map(l=>({id:l.id,label:l.reason}));
  if (new Set(options.map(o=>o.label)).size!==options.length) return null;
  const shift=(index+1)%options.length;
  return {target,options:[...options.slice(shift),...options.slice(0,shift)],answer:target.id};
}
