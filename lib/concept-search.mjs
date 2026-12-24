import { normalizeSearch } from "./site-search.mjs"

// Public vocabulary for finding related materials from everyday wording.
const concepts = [
  ["отверж","одиночеств","одинок","никому не нужен","сиротств","принятие","любят ли"],
  ["страх","боюсь","бояз","мнение людей","одобрение","тревог","волнуюсь"],
  ["молит","разговор с богом","просить бога","молюсь"],
  ["покаян","раскаян","прощен","простить","вина","виноват"],
  ["благодат","милость","незаслуженн","спасени"],
  ["исцелен","душевн","ранен","травм","боль в душе"],
  ["скорб","печал","уныни","утешен","депресси","груст"],
  ["идентичност","усыновлен","сын бож","дочь бож","новое творени","кто я во христе"],
  ["святой дух","святого дух","духом святым","дары дух"],
  ["служен","проповед","евангелизац","миссион"],
  ["вера","веры","верить","доверие богу","сомнен"]
].map(group=>group.map(normalizeSearch))
const stop=new Set(["как","что","где","почему","мне","меня","для","про","это","найти","найди","хочу","можно","есть","когда","бог","богом","христом","материалы","материал","расскажи","подскажи","помоги","тему","тема"])
function hit(text,term) {
  if(text.includes(term))return true
  const root=term.length>=6?term.replace(/(?:иями|ями|ами|ого|ому|ыми|ий|ый|ой|ая|ое|ие|[аеиоуыюя])$/u,""):term
  return root.length>=5 && text.split(" ").some(w=>w.startsWith(root))
}
export function conceptSearch(entries,query,limit=40) {
  const q=normalizeSearch(query)
  const words=q.split(" ").filter(w=>w.length>2&&!stop.has(w))
  if(!words.length)return {total:0,results:[]}
  const active=concepts.filter(group=>group.some(term=>hit(q,term)))
  const ranked=[]
  for(const entry of entries) {
    const title=normalizeSearch(entry.title),body=normalizeSearch(entry.description)
    const exact=words.filter(w=>hit(title,w)||hit(body,w)).length
    const semantic=active.filter(group=>group.some(term=>hit(title+" "+body,term))).length
    if(!semantic && exact!==words.length)continue
    const titleHits=words.filter(w=>hit(title,w)).length
    ranked.push({entry,score:semantic*5+exact+titleHits*2})
  }
  ranked.sort((a,b)=>b.score-a.score||a.entry.title.localeCompare(b.entry.title,"ru"))
  return {total:ranked.length,results:ranked.slice(0,Math.max(0,limit)).map(x=>x.entry)}
}
