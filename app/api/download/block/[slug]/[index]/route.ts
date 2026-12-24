import { getCards } from "@/lib/cards"
import { isBlockStoragePath } from "@/lib/download-path"
import { storedDownload } from "@/lib/download-file"
export const dynamic="force-dynamic"
export async function GET(_req:Request,{params}:{params:Promise<{slug:string;index:string}>}) {
  const {slug,index}=await params
  if(!/^[a-z0-9-]{1,60}$/.test(slug)||! /^(0|[1-9]\d{0,2})$/.test(index))return new Response("Файл не найден",{status:404})
  try {
    const card=(await getCards()).find(c=>c.slug===slug),entry=card?.content?.[Number(index)]
    if(!card||entry?.t!=="img"||!isBlockStoragePath(entry.path))return new Response("Файл не найден",{status:404})
    return await storedDownload("telegram-media",entry.path,card.title)
  } catch{return new Response("Файл недоступен",{status:503})}
}
