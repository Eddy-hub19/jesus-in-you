import { db } from "./supabase"
import type { MediaInput } from "@/components/MediaForm"

export const MEDIA_PREFIX = "media_item_"
export const validMediaId = (id: string) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(id)
export type MediaRecord = MediaInput & { id: string; url: string; hidden: boolean; created: string }

function parseItem(value: unknown): MediaRecord | null {
  try {
    const item = JSON.parse(String(value)) as MediaRecord
    if (!item || !validMediaId(item.id) || !["photo", "video", "audio"].includes(item.kind) || typeof item.title !== "string" || typeof item.url !== "string") return null
    return item
  } catch { return null }
}

export async function getMediaItem(id: string): Promise<MediaRecord | null> {
  if (!validMediaId(id)) return null
  const { data, error } = await db().from("site_texts").select("value").eq("key", MEDIA_PREFIX + id).maybeSingle()
  if (error) throw new Error("Не удалось загрузить материал.")
  if (!data?.value) return null
  const item = parseItem(data.value)
  return item?.id === id ? item : null
}

export async function recentPublicSermons() {
  try {
    const { data, error } = await db().from("site_texts").select("key,value").like("key", MEDIA_PREFIX + "%").order("updated_at", { ascending: false }).limit(500)
    if (error) return []
    return (data ?? []).flatMap(row => {
      const item = parseItem(row.value)
      if (!item || row.key !== MEDIA_PREFIX + item.id || item.hidden || item.kind === "photo" || (!item.sermon && item.category !== "Проповеди")) return []
      return [{ id: item.id, title: item.title, kind: item.kind, scripture: item.sermon?.scripture ?? "", created: String(item.created) }]
    }).sort((a, b) => b.created.localeCompare(a.created)).slice(0, 3)
  } catch { return [] }
}

// A first-party fallback for the profile embed; only already published, real
// videos belonging to Daniil's public TikTok profile are included.
export async function recentTikTokVideos() {
  try {
    const { data,error }=await db().from("site_texts").select("key,value").like("key",MEDIA_PREFIX+"%").order("updated_at",{ascending:false}).limit(500)
    if(error)return []
    return (data??[]).flatMap(row=>{
      const item=parseItem(row.value)
      if(!item||row.key!==MEDIA_PREFIX+item.id||item.hidden||item.kind!=="video")return []
      try{
        const u=new URL(item.url)
        if(u.protocol!=="https:"||!["tiktok.com","www.tiktok.com"].includes(u.hostname)||!/^\/@godsgracewithme\/video\/\d+\/?$/i.test(u.pathname))return []
        return [{id:item.id,title:item.title,created:String(item.created),url:"https://www.tiktok.com"+u.pathname}]
      }catch{return []}
    }).sort((a,b)=>b.created.localeCompare(a.created)).slice(0,6)
  }catch{return []}
}
