import { matchesTopic, topics, type TopicMaterial } from "./topics"

export function relatedMaterials(items:TopicMaterial[], text:string, href:string):TopicMaterial[] {
  const active=topics.filter(t=>matchesTopic(text,t))
  if(!active.length)return []
  return items.filter(i=>i.href!==href).map(item=>({
    item, score:active.filter(t=>matchesTopic(item.title+" "+item.description,t)).length
  })).filter(x=>x.score>0).sort((a,b)=>b.score-a.score || (b.item.date||"").localeCompare(a.item.date||""))
    .slice(0,3).map(x=>x.item)
}
