import { topicCatalog, collectTopic } from "@/lib/topic-catalog"
import { topicBySlug } from "@/lib/topics"

export const dynamic="force-dynamic"
export async function GET(request:Request) {
  const url=new URL(request.url)
  const slugs=[...new Set((url.searchParams.get("topics")||"").split(",").filter(Boolean))].slice(0,4)
  const topics=slugs.map(topicBySlug)
  if(!slugs.length||topics.some(t=>!t))return Response.json({groups:[]},{status:400})
  const catalog=await topicCatalog().catch(()=>[])
  const groups=topics.flatMap(t=>t?[{slug:t.slug,title:t.title,items:collectTopic(catalog,t).slice(0,4).map(({title,href,kind})=>({title,href,kind}))}]:[])
  return Response.json({groups},{headers:{"Cache-Control":"no-store"}})
}
