export const sitePages = [
  ["Мои свидетельства","/my-testimonies","Личные истории о Божьей благости"],
  ["Слово на сегодня","/word","Ежедневные стихи, размышления и молитвы"],
  ["Свидетельства читателей","/#testimonies","Истории посетителей"],
  ["Молитва и связь","/#connect-ministry","Молитвенная поддержка и приглашение на служение"],
  ["Прославление","/worship","Песни прославления"],
  ["Обо мне","/#about","О Данииле и его служении"],
  ["История покаяния","/#story","Свидетельство о встрече с Иисусом"],
  ["Блог","/blog","Статьи и заметки"],
  ["Кабинет ученика","/academy","Академия, уроки, прогресс и группы"],
  ["Школа ученичества","/discipleship","Учебные материалы"],
  ["Основы христианской веры","/faith-foundations","Богословие и вера"],
  ["Библейский поиск","/bible-search","Стихи и темы Библии"],
  ["Библейский атлас","/bible-atlas","География Писания"],
  ["Библейское путешествие","/bible-journey","Истории Библии"],
  ["Словарь библейских языков","/bible-lexicon","Греческие и еврейские слова"],
  ["Библейские личности","/bible-people","Люди Писания"],
  ["Прообразы Христа","/christ-types","Библейские прообразы"],
  ["История церкви","/church-history","История христианства и отцы Церкви"],
  ["Аудио-Библия","/audio-bible","Слушать Писание"],
  ["Книги","/books","Христианские книги"],
  ["Медиатека","/media","Видео и аудио"],
  ["Планы чтения","/reading-plans","Чтение Библии"],
  ["Конспекты проповедей","/sermon-outlines","Подготовка проповеди"],
  ["Вопросы и ответы","/questions","Ответы на вопросы христианства"],
  ["Служение","/ministry","Церковь и служение"]
].map(([title,href,description])=>({title,href,description,kind:"Раздел"}));

export function normalizeSearch(value) {
  return String(value??"").toLocaleLowerCase("ru").normalize("NFC").replace(/ё/g,"е").replace(/[^\p{L}\p{N}]+/gu," ").trim();
}

export function searchSite(entries,query,kind="Все",limit=40) {
  const words=[...new Set(normalizeSearch(query).split(" ").filter(Boolean))];
  if(!words.length)return {total:0,results:[]};
  const matches=[];
  for(const entry of entries) {
    if(kind!=="Все"&&entry.kind!==kind)continue;
    const title=normalizeSearch(entry.title),body=normalizeSearch(entry.description);
    if(!words.every(w=>title.includes(w)||body.includes(w)))continue;
    const score=words.reduce((n,w)=>n+(title===w?8:title.startsWith(w)?5:title.includes(w)?3:1),0);
    matches.push({entry,score});
  }
  matches.sort((a,b)=>b.score-a.score||a.entry.title.localeCompare(b.entry.title,"ru"));
  return {total:matches.length,results:matches.slice(0,Math.max(0,limit)).map(x=>x.entry)};
}

export function searchExcerpt(description, query, length=200) {
  const text=String(description??"").replace(/\s+/gu," ").trim();
  const words=normalizeSearch(query).split(" ").filter(Boolean);
  if(text.length<=length||!words.length)return text.length<=length?text:text.slice(0,length)+"…";
  const pattern=words.map(w=>w.replace(/е/gu,"[её]")).join("|");
  const match=new RegExp(pattern,"iu").exec(text);
  if(!match)return text.slice(0,length)+"…";
  let start=Math.max(0,match.index-Math.floor(length/3));
  if(start>0){const space=text.indexOf(" ",start);if(space>=0&&space<match.index)start=space+1;}
  const end=Math.min(text.length,start+length);
  return (start?"…":"")+text.slice(start,end).trim()+(end<text.length?"…":"");
}
