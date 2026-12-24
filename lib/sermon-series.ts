import type { SermonDetails } from "./media-metadata.ts"

export type SermonEntry = { id: string; title: string; kind: "audio" | "video"; description: string; notes: string; created: string; sermon: SermonDetails }
export function seriesKey(name: string) { return name.trim().replace(/\s+/g," ").toLocaleLowerCase("ru") }
export function seriesGroups(items: SermonEntry[]) {
  const groups = new Map<string,{name:string; items:SermonEntry[]}>()
  for (const item of items) {
    const name = item.sermon.series?.trim()
    if (!name) continue
    const key = seriesKey(name)
    if (!groups.has(key)) groups.set(key,{name,items:[]})
    groups.get(key)!.items.push(item)
  }
  for (const group of groups.values()) group.items.sort((a,b) => (a.sermon.part ?? 1000)-(b.sermon.part ?? 1000) || a.created.localeCompare(b.created) || a.id.localeCompare(b.id))
  return [...groups.values()].sort((a,b) => a.name.localeCompare(b.name,"ru"))
}
