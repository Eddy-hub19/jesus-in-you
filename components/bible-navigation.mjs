// Match the existing Synodal API book numbering; no text or private data is fetched here.
const catalog = [["Бытие","Быт","GEN","Genesis"],["Исход","Исх","EXO","Exodus"],["Левит","Лев","LEV","Leviticus"],["Числа","Чис","NUM","Numbers"],["Второзаконие","Втор","DEU","Deuteronomy"],["Иисус Навин","Нав","JOS","Joshua"],["Судьи","Суд","JDG","Judges"],["Руфь","Руф","RUT","Ruth"],["1 Царств","1 Цар","1SA","1 Samuel"],["2 Царств","2 Цар","2SA","2 Samuel"],["3 Царств","3 Цар","1KI","1 Kings"],["4 Царств","4 Цар","2KI","2 Kings"],["1 Паралипоменон","1 Пар","1CH","1 Chronicles"],["2 Паралипоменон","2 Пар","2CH","2 Chronicles"],["Ездра","Езд","EZR","Ezra"],["Неемия","Неем","NEH","Nehemiah"],["Есфирь","Есф","EST","Esther"],["Иов","Иов","JOB","Job"],["Псалтирь","Пс","PSA","Psalms"],["Притчи","Притч","PRO","Proverbs"],["Екклесиаст","Еккл","ECC","Ecclesiastes"],["Песнь песней","Песн","SNG","Song of Songs"],["Исаия","Ис","ISA","Isaiah"],["Иеремия","Иер","JER","Jeremiah"],["Плач Иеремии","Плач","LAM","Lamentations"],["Иезекииль","Иез","EZK","Ezekiel"],["Даниил","Дан","DAN","Daniel"],["Осия","Ос","HOS","Hosea"],["Иоиль","Иоил","JOL","Joel"],["Амос","Ам","AMO","Amos"],["Авдий","Авд","OBA","Obadiah"],["Иона","Ион","JON","Jonah"],["Михей","Мих","MIC","Micah"],["Наум","Наум","NAM","Nahum"],["Аввакум","Авв","HAB","Habakkuk"],["Софония","Соф","ZEP","Zephaniah"],["Аггей","Агг","HAG","Haggai"],["Захария","Зах","ZEC","Zechariah"],["Малахия","Мал","MAL","Malachi"],["Матфея","Мф","MAT","Matthew"],["Марка","Мк","MRK","Mark"],["Луки","Лк","LUK","Luke"],["Иоанна","Ин","JHN","John"],["Деяния","Деян","ACT","Acts"],["Римлянам","Рим","ROM","Romans"],["1 Коринфянам","1 Кор","1CO","1 Corinthians"],["2 Коринфянам","2 Кор","2CO","2 Corinthians"],["Галатам","Гал","GAL","Galatians"],["Ефесянам","Еф","EPH","Ephesians"],["Филиппийцам","Флп","PHP","Philippians"],["Колоссянам","Кол","COL","Colossians"],["1 Фессалоникийцам","1 Фес","1TH","1 Thessalonians"],["2 Фессалоникийцам","2 Фес","2TH","2 Thessalonians"],["1 Тимофею","1 Тим","1TI","1 Timothy"],["2 Тимофею","2 Тим","2TI","2 Timothy"],["Титу","Тит","TIT","Titus"],["Филимону","Флм","PHM","Philemon"],["Евреям","Евр","HEB","Hebrews"],["Иакова","Иак","JAS","James"],["1 Петра","1 Пет","1PE","1 Peter"],["2 Петра","2 Пет","2PE","2 Peter"],["1 Иоанна","1 Ин","1JN","1 John"],["2 Иоанна","2 Ин","2JN","2 John"],["3 Иоанна","3 Ин","3JN","3 John"],["Иуды","Иуд","JUD","Jude"],["Откровение","Откр","REV","Revelation"]]
export const BOOKS=catalog.map(b=>b[0])
export const CODES=catalog.map(b=>b[2])
const compact=s=>s.toLocaleLowerCase("ru").replace(/ё/g,"е").replace(/[.\s]/g,"")
const aliases=new Map(catalog.flatMap((book,i)=>book.map(name=>[compact(name),i+1])))
for(const [name,book] of Object.entries({"Псалом":19,"Прит":20,"Матф":40,"От Матфея":40,"От Марка":41,"От Луки":42,"От Иоанна":43,"Иоан":43,"Ио":43,"Фил":50,"Флп":50,"Откр":66,"Psalm":19,"Ps":19,"Mt":40,"Jn":43,"Jno":43,"Rom":45,"1 Cor":46,"2 Cor":47,"1 Pet":60,"2 Pet":61,"Rev":66}))aliases.set(compact(name),book)
export const RECENT_KEY="christinyou:bible-recent:v1"
export const PLACE_KEY="christinyou:bible-center:v1"
export const READER_PREF_KEY="christinyou:bible-reader-preferences:v1"
const inRange=(n,min,max)=>Number.isInteger(n)&&n>=min&&n<=max
export function validPlace(p){return !!p&&typeof p==="object"&&inRange(p.book,1,66)&&inRange(p.chapter,1,200)&&inRange(p.verse,1,200)}
export function parseReference(value){
 if(typeof value!=="string"||value.length>100)return null
 const match=value.trim().match(/^(.+?)\s*(\d{1,3})(?:\s*[:.,]\s*(\d{1,3})(?:\s*[-–—]\s*(\d{1,3}))?)?$/u)
 if(!match)return null
 const book=aliases.get(compact(match[1])),chapter=Number(match[2]),verse=Number(match[3]||1),end=Number(match[4]||verse)
 const p={book,chapter,verse}
 return validPlace(p)&&inRange(end,verse,200)?p:null
}
// Opt-in range navigation; older callers of parseReference keep their single-verse behavior.
export function referenceDestination(value){
 const place=parseReference(value)
 if(!place)return null
 const last=value.trim().match(/[-–—]\s*(\d{1,3})$/u)
 const end=last?Number(last[1]):null
 return {place,end,href:bibleHref(place)+(end!==null?"&end="+end:"")}
}
export function bibleHref(p){return validPlace(p)?`/bible?book=${p.book}&chapter=${p.chapter}&verse=${p.verse}`:"/bible"}
export function parseRecent(value){
 try{const a=JSON.parse(value??"[]");if(!Array.isArray(a))return [];const seen=new Set(),rows=[];for(const p of a){if(!validPlace(p))continue;const key=p.book+":"+p.chapter;if(seen.has(key))continue;seen.add(key);rows.push({book:p.book,chapter:p.chapter,verse:p.verse});if(rows.length===8)break}return rows}catch{return []}
}
export function rememberPassage(list,p){if(!validPlace(p))return parseRecent(JSON.stringify(list));return parseRecent(JSON.stringify([p,...list]))}
export function bookProgress(read,book,chapters){
 const available=[...new Set(chapters.filter(n=>inRange(n,1,200)))].sort((a,b)=>a-b),completed=new Set(read)
 return {total:available.length,completed:available.filter(n=>completed.has(book+":"+n)).length}
}
export function parseReaderPrefs(value){
 try{const p=JSON.parse(value??"null");return {size:p?.size==="large"||p?.size==="extra"?p.size:"normal",edition:["web","asv","riveduta","rv1909","leningrad"].includes(p?.edition)?p.edition:"web"}}catch{return {size:"normal",edition:"web"}}
}
