import { createHash } from "crypto"
import { loadPosts, plain } from "@/lib/posts"
import { publicSermons } from "@/lib/public-sermons"
import { hasRevelationTag, matchesTopic, topicBySlug } from "@/lib/topics"
import { renderRss, type FeedItem } from "@/lib/rss.mjs"
import { SITE_URL } from "@/lib/site"

export const dynamic = "force-dynamic"
export async function GET(request:Request) {
  const url=new URL(request.url), type=url.searchParams.get("type") || "all", slug=url.searchParams.get("topic")
  if(!["all","blog","sermons","revelations"].includes(type))return new Response("Unknown feed type",{status:400})
  const topic=slug ? topicBySlug(slug) : undefined
  if(slug && !topic)return new Response("Unknown topic",{status:404})
  const [posts,sermons]=await Promise.all([
    type==="sermons" ? [] : loadPosts().catch(()=>[]),
    type==="blog" || type==="revelations" ? [] : publicSermons()
  ])
  const entries:FeedItem[]=[
    ...posts.filter(p=>!p.hidden && Number.isSafeInteger(p.id) && p.id>0).flatMap(p=>{
      const text=p.blocks ? p.blocks.filter(b=>b.t==="text").map(b=>b.v).join(" ") : plain(p.html)
      if(type==="revelations"&&!hasRevelationTag((p.title||"")+" "+text))return []
      if(topic&&!matchesTopic((p.title||"")+" "+text,topic))return []
      return [{title:p.title || text.slice(0,90) || "Статья",href:"/blog/"+p.id,description:text.slice(0,500),date:p.at}]
    }),
    ...sermons.flatMap(s=>{
      const text=[s.description,s.notes,s.sermon.scripture,s.sermon.series].filter(Boolean).join(" ")
      if(topic&&!matchesTopic(s.title+" "+text,topic))return []
      return [{title:s.title,href:"/media/item/"+s.id,description:text.slice(0,500),date:s.created}]
    })
  ]
  const params=new URLSearchParams()
  if(type!=="all")params.set("type",type)
  if(topic)params.set("topic",topic.slug)
  const self=SITE_URL+"/feed.xml"+(params.size?"?"+params.toString():"")
  const name=topic ? topic.title : type==="blog" ? "Блог" : type==="sermons" ? "Проповеди" : type==="revelations" ? "Откровения от Духа" : "Все публикации"
  const xml=renderRss({title:"Христос в тебе — "+name,description:"Новые материалы служения «Христос в тебе».",site:SITE_URL,self,items:entries})
  const etag='"'+createHash("sha256").update(xml).digest("hex")+'"'
  const headers={"Content-Type":"application/rss+xml; charset=utf-8","Cache-Control":"public, max-age=60, s-maxage=300",ETag:etag,"X-Content-Type-Options":"nosniff"}
  if(request.headers.get("if-none-match")===etag)return new Response(null,{status:304,headers})
  return new Response(xml,{headers})
}
