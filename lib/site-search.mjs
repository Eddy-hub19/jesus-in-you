import {isPublicHref} from "./public-scope.mjs";
export const sitePages = [
  ["Библия","/bible","Читать Писание, главы, стихи, переводы"],
  ["Моё пространство","/account","Личный аккаунт, дневник, профиль и общение"],
  ["Школа единения","/academy","Учебные уроки и курсы, кабинет ученика"],
  ["Игры и викторины","/activities","Библейские игры, приключения, задания"],
  ["Маленький Даниил, который боялся остаться один","/about#detstvo","Мой путь с Богом: детство, бабушки, страх оставленности"],
  ["Когда я думал, что любовь нужно заслужить","/about#lyubov","Мой путь с Богом: отчим, отверженность, одобрение, душепопечение и любовь Отца"],
  ["Как Бог сохранил мою жизнь на дороге","/my-testimonies#zashchita","Личное свидетельство: Божья защита, дорога, спасение"],
  ["Связаться","/contact","Попросить о молитве, задать вопрос или пригласить на служение"],
  ["Помощник по материалам","/guide","Подбор статей, книг и проповедей"],
  ["Карта тем","/topics","Тематические коллекции и жизненные ситуации"],
  ["Серии проповедей","/sermons","Записи и конспекты проповедей"],
  ["Архив служения","/archive","Проповеди по году, месту и событию"],
  ["Моя библиотека","/saved","Избранное, история чтения и подписки"],
  ["Мои сны и пророчества","/my-testimonies#prizvanie","Личный опыт, сны и пророческие свидетельства"],
  ["Откровения от Духа","/b/otkroveniya","Размышления и откровения"],
  ["Мои свидетельства","/my-testimonies","Личные истории о Божьей благости"],
  ["Слово на сегодня","/word","Ежедневные стихи, размышления и молитвы"],
  ["Свидетельства читателей","/community-testimonies","Истории посетителей"],
  ["Молитва и связь","/#connect-ministry","Молитвенная поддержка и приглашение на служение"],
  ["Прославление","/worship","Песни прославления"],
  ["Мой путь с Богом","/about","Автобиография Даниила от рождения до сегодняшнего дня"],
  ["Обо мне и служение","/ministry","О Данииле, его жизни, церкви и служении"],
  ["Во что я верю","/faith","Вероучение Даниила, исповедание веры, Евангелие, богословские основания и единение со Христом"],
  ["Галерея служения","/gallery","Фотографии встреч и общения"],
  ["История покаяния","/about#conversion","Свидетельство о встрече с Иисусом"],
  ["Блог","/blog","Статьи и заметки"],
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
  ["Планы чтения","/reading-plans","Чтение Библии"],
  ["Конспекты проповедей","/sermon-outlines","Подготовка проповеди"],
  ["Вопросы и ответы","/questions","Ответы на вопросы христианства"]
].map(([title,href,description])=>({title,href,description,kind:"Раздел"})).filter(entry=>isPublicHref(entry.href));

export function normalizeSearch(value) {
  return String(value??"").toLocaleLowerCase("ru").normalize("NFC").replace(/ё/g,"е").replace(/[^\p{L}\p{N}]+/gu," ").trim();
}

// Match common Russian case endings while keeping exact matches ranked first.
function searchRoot(word) {
  if (word.length < 6 || !/^[а-я]+$/u.test(word)) return word;
  const root=word.replace(/(?:иями|ями|ами|иях|ях|ах|ого|его|ому|ему|ыми|ими|ий|ый|ой|ая|яя|ое|ее|ие|ые|ия|ья|ию|ью|[аеиоуыюя])$/u,"");
  return root.length>=5 ? root : word;
}
function containsWord(text,word) {
  if(text.includes(word))return true;
  const root=searchRoot(word);
  return root!==word && text.split(" ").some(token=>token.startsWith(root));
}

export function searchSite(entries,query,kind="Все",limit=40) {
  const words=[...new Set(normalizeSearch(query).split(" ").filter(Boolean))];
  if(!words.length)return {total:0,results:[]};
  const matches=[];
  for(const entry of entries) {
    if(kind!=="Все"&&entry.kind!==kind)continue;
    const title=normalizeSearch(entry.title),body=normalizeSearch(entry.description);
    if(!words.every(w=>containsWord(title,w)||containsWord(body,w)))continue;
    const score=words.reduce((n,w)=>n+(title===w?8:title.startsWith(w)?5:title.includes(w)?3:containsWord(title,w)?2:1),0);
    matches.push({entry,score});
  }
  matches.sort((a,b)=>b.score-a.score||a.entry.title.localeCompare(b.entry.title,"ru"));
  return {total:matches.length,results:matches.slice(0,Math.max(0,limit)).map(x=>x.entry)};
}

export function searchExcerpt(description, query, length=200) {
  const text=String(description??"").replace(/\s+/gu," ").trim();
  const words=normalizeSearch(query).split(" ").filter(Boolean);
  if(text.length<=length||!words.length)return text.length<=length?text:text.slice(0,length)+"…";
  const pattern=words.map(w=>searchRoot(w).replace(/е/gu,"[её]")).join("|");
  const match=new RegExp(pattern,"iu").exec(text);
  if(!match)return text.slice(0,length)+"…";
  let start=Math.max(0,match.index-Math.floor(length/3));
  if(start>0){const space=text.indexOf(" ",start);if(space>=0&&space<match.index)start=space+1;}
  const end=Math.min(text.length,start+length);
  return (start?"…":"")+text.slice(start,end).trim()+(end<text.length?"…":"");
}
