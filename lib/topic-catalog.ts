import { getBooks } from "./books"
import { getStories } from "./stories"
import { getSections } from "./sections"
import { loadPosts, plain } from "./posts"
import { publicSermons } from "./public-sermons"
import { matchesTopic, type TopicMaterial, type Topic } from "./topics"

type Entry = TopicMaterial & { searchable: string }
const short = (s: string) => s.replace(/\s+/g," ").trim().slice(0,160)
const isSchool = (s: string) => /школа ученичества|академия|изучение божьего слова|начать обучение/i.test(s)
export async function topicCatalog(): Promise<Entry[]> {
  const [books,stories,sections,posts,sermons] = await Promise.all([
    getBooks(),getStories(),getSections(),loadPosts().catch(()=>[]),publicSermons()
  ])
  return [
    ...books.filter(b=>/^[a-zA-Z0-9_-]+$/.test(b.id)).map(b=>({href:"/books/"+b.id,title:b.title,kind:"Книга" as const,description:short(b.description || ""),searchable:[b.title,b.description].join(" ")})),
    ...stories.flatMap((s,i)=>isSchool(s.title+" "+s.body) ? [] : [{href:"/read/story/"+i,title:s.title,kind:"История" as const,description:short(s.preview || s.body),searchable:s.title+" "+s.body}]),
    ...sections.flatMap((s,i)=>isSchool(s.title+" "+s.body) ? [] : [{href:"/read/section/"+i,title:s.title,kind:"Раздел" as const,description:short(s.body),searchable:s.title+" "+s.body}]),
    ...posts.filter(p=>!p.hidden).map(p=>({href:"/blog/"+p.id,title:p.title || short(plain(p.html)).slice(0,75) || "Статья",kind:"Статья" as const,description:short(plain(p.html)),date:p.at,searchable:(p.title || "")+" "+plain(p.html)})),
    ...sermons.map(s=>({href:"/media/item/"+s.id,title:s.title,kind:"Проповедь" as const,description:short(s.description || s.notes),date:s.created,searchable:[s.title,s.description,s.notes,s.sermon.scripture,s.sermon.series].join(" ")}))
  ]
}
export function collectTopic(entries: Entry[], topic: Topic): TopicMaterial[] {
  return entries.filter(e=>matchesTopic(e.searchable,topic)).map(({searchable: _text,...item})=>item)
    .sort((a,b)=>(b.date || "").localeCompare(a.date || "") || a.title.localeCompare(b.title,"ru"))
}
