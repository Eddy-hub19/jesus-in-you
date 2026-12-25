import { NextRequest, NextResponse } from "next/server";
import { CODES } from "@/components/bible-navigation.mjs";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const SOURCE = "https://raw.githubusercontent.com/seven1m/open-bibles/master/rus-synodal.zefania.xml";
const BOOKS = ["Бытие|Быт", "Исход|Исх", "Левит|Лев", "Числа|Чис", "Второзаконие|Втор", "Иисус Навин|Нав", "Судьи|Суд", "Руфь|Руф", "1 Царств|1 Цар", "2 Царств|2 Цар", "3 Царств|3 Цар", "4 Царств|4 Цар", "1 Паралипоменон|1 Пар", "2 Паралипоменон|2 Пар", "Ездра|Езд", "Неемия|Неем", "Есфирь|Есф", "Иов|Иов", "Псалтирь|Пс", "Притчи|Притч", "Екклесиаст|Еккл", "Песнь песней|Песн", "Исаия|Ис", "Иеремия|Иер", "Плач Иеремии|Плач", "Иезекииль|Иез", "Даниил|Дан", "Осия|Ос", "Иоиль|Иоил", "Амос|Ам", "Авдий|Авд", "Иона|Ион", "Михей|Мих", "Наум|Наум", "Аввакум|Авв", "Софония|Соф", "Аггей|Агг", "Захария|Зах", "Малахия|Мал", "Матфея|Мф", "Марка|Мк", "Луки|Лк", "Иоанна|Ин", "Деяния|Деян", "Римлянам|Рим", "1 Коринфянам|1 Кор", "2 Коринфянам|2 Кор", "Галатам|Гал", "Ефесянам|Еф", "Филиппийцам|Флп", "Колоссянам|Кол", "1 Фессалоникийцам|1 Фес", "2 Фессалоникийцам|2 Фес", "1 Тимофею|1 Тим", "2 Тимофею|2 Тим", "Титу|Тит", "Филимону|Флм", "Евреям|Евр", "Иакова|Иак", "1 Петра|1 Пет", "2 Петра|2 Пет", "1 Иоанна|1 Ин", "2 Иоанна|2 Ин", "3 Иоанна|3 Ин", "Иуды|Иуд", "Откровение|Откр"];
// Zefania uses Protestant book numbering; names above follow the Russian Synodal tradition.
type Verse = { book:number; chapter:number; verse:number; reference:string; text:string };
const norm = (s:string) => s.toLowerCase().replace(/ё/g,"е").trim();
const compact = (s:string) => norm(s).replace(/[.\s]/g,"");
const entities: Record<string,string> = { amp:"&", lt:"<", gt:">", quot:'"', apos:"'" };
function clean(s:string) { return s.replace(/<NOTE\b[^>]*>[\s\S]*?<\/NOTE>/gi, "").replace(/<[^>]+>/g, "").replace(/&(#x[\da-f]+|#\d+|amp|lt|gt|quot|apos);/gi, (_, key:string) => { if(key[0] !== "#") return entities[key] || ""; const n = key[1].toLowerCase() === "x" ? parseInt(key.slice(2),16) : Number(key.slice(1)); return n > 0 && n <= 0x10ffff ? String.fromCodePoint(n) : ""; }).replace(/\s+/g," ").trim(); }
function id(attrs:string, name:string) { return Number(attrs.match(new RegExp(name + "\\s*=\\s*['\"](\\d+)['\"]", "i"))?.[1]); }
function parse(xml:string): Verse[] {
  const verses:Verse[] = [];
  for(const book of xml.matchAll(/<BIBLEBOOK\b([^>]*)>([\s\S]*?)<\/BIBLEBOOK>/gi)) {
    const b=id(book[1],"bnumber"); if(!BOOKS[b-1]) continue;
    for(const chapter of book[2].matchAll(/<CHAPTER\b([^>]*)>([\s\S]*?)<\/CHAPTER>/gi)) {
      const c=id(chapter[1],"cnumber"); if(!c) continue;
      for(const row of chapter[2].matchAll(/<VERS\b([^>]*)>([\s\S]*?)<\/VERS>/gi)) {
        const v=id(row[1],"vnumber"), text=clean(row[2]); if(!v || !text) continue;
        verses.push({book:b,chapter:c,verse:v,reference:BOOKS[b-1].split("|")[1]+". "+c+":"+v,text});
      }
    }
  }
  if(verses.length < 30000 || new Set(verses.map(v=>v.book)).size !== 66) throw Error("Incomplete Bible text");
  return verses;
}
let cache:Promise<Verse[]>|undefined; let expires=0;
function load() {
  if(!cache || Date.now()>expires) {
    expires=Date.now()+86400000;
    cache=(async()=>{ const response=await fetch(SOURCE,{cache:"no-store",signal:AbortSignal.timeout(15000)}); if(!response.ok) throw Error("Bible source unavailable"); const xml=await response.text(); if(xml.length>12000000) throw Error("Invalid Bible source"); return parse(xml); })().catch(error=>{cache=undefined; expires=0; throw error;});
  }
  return cache;
}
const TOPICS: Record<string,string[]> = {
  "любовь":["любов","любви","любить","возлюб","любящ"], "гнев":["гнев","ярост","раздраж"], "зависть":["завист","завиду","завидова"], "грех":["грех","беззакони","согреш"], "спасение":["спасен","спасет","спасены","спаситель","спасать"], "благодать":["благодат","благодет"], "дары":["дар духов","дарован","дары","даром"], "церковь":["церков","церкв","тело христово"], "вечность":["вечн","во веки"], "ад":["геенн","адом","ада","в аду","муку вечную"], "рай":["раю","рай","древо жизни","жизни вечной"], "вера":["верою","верой","веру","веры","вера","верующий"], "страх":["страх","бояз","не бойся","не бойтесь"], "одиночество":["не оставлю","не оставит","одинок","сирот"], "прощение":["прощ","прости","простил"], "молитва":["молитв","молись","молитесь","моление"], "искушения":["искуш","похот","соблазн"], "сомнения":["сомн","маловер","невери"], "мир":["мир бож","мир мой","мир вам","миротвор","мир с"], "идентичность":["дети бож","сынов бож","усынов","новая тварь","во христе"]
};
function matches(v:Verse,q:string) {
  const ref=q.match(/^(.+?)\s*(\d+)\s*[:.]\s*(\d+)(?:\s*[-–]\s*(\d+))?$/);
  if(ref) { const book=compact(ref[1]); const aliases=BOOKS[v.book-1].split("|").map(compact); return aliases.includes(book) && v.chapter===Number(ref[2]) && v.verse>=Number(ref[3]) && v.verse<=Number(ref[4]||ref[3]); }
  return norm(v.text).includes(norm(q)) || norm(v.reference).includes(norm(q));
}
export async function GET(request:NextRequest) {
  const p=request.nextUrl.searchParams, q=(p.get("q")||"").trim().slice(0,100), t=norm(p.get("topic")||""), testament=p.get("testament"), b=Number(p.get("book")), offset=Math.min(100000,Math.max(0,Math.floor(Number(p.get("offset"))||0)));
  if(p.get("mode")==="chapter") {
    const chapter=Number(p.get("chapter"));
    if(!Number.isInteger(b)||b<1||b>BOOKS.length||!Number.isInteger(chapter)||chapter<1||chapter>200) return NextResponse.json({error:"Некорректная книга или глава."},{status:400});
    const translation=p.get("translation")||"synodal";
    if(translation!=="synodal"&&translation!=="rob")return NextResponse.json({error:"Неизвестный перевод."},{status:400});
    try {
      if(translation==="rob"){
        const {default:dataset}=await import("@/data/russian-open-bible.json");
        const book=(dataset as Record<string,Record<string,Record<string,string>>>)[CODES[b-1]];
        const chapters=Object.keys(book).map(Number).sort((a,b)=>a-b);
        const data=book[String(chapter)];
        if(!data)return NextResponse.json({error:"Глава не найдена в этом переводе."},{status:404});
        const results=Object.entries(data).map(([v,text])=>({book:b,chapter,verse:Number(v),reference:BOOKS[b-1].split("|")[1]+". "+chapter+":"+v,text})).sort((a,b)=>a.verse-b.verse);
        return NextResponse.json({book:b,chapter,chapters,results,translation},{headers:{"Cache-Control":"public, max-age=3600, s-maxage=86400"}});
      }
      const verses=(await load()).filter(v=>v.book===b);
      const chapters=Array.from(new Set(verses.map(v=>v.chapter))).sort((a,b)=>a-b);
      const rows=verses.filter(v=>v.chapter===chapter).sort((a,b)=>a.verse-b.verse);
      if(!rows.length) return NextResponse.json({error:"Глава не найдена."},{status:404});
      return NextResponse.json({book:b,chapter,chapters,results:rows,translation});
    } catch { return NextResponse.json({error:"Не удалось загрузить текст главы. Попробуйте чуть позже."},{status:503}); }
  }
  if(!q && !Object.hasOwn(TOPICS,t)) return NextResponse.json({results:[],total:0});
  try { const verses=await load(); const words=Object.hasOwn(TOPICS,t)?TOPICS[t]:[];
    const found=verses.filter(v=>(!b||v.book===b) && (testament!=="old"||v.book<=39) && (testament!=="new"||v.book>=40) && (!q||matches(v,q)) && (!words.length||words.some(w=>norm(v.text).includes(w))));
    return NextResponse.json({results:found.slice(offset,offset+30),total:found.length,books:66});
  } catch { return NextResponse.json({error:"Не удалось загрузить полный текст Библии. Попробуйте чуть позже."},{status:503}); }
}
