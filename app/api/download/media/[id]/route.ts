import { getMediaItem } from "@/lib/media-item"
import { storedDownload } from "@/lib/download-file"
import { mediaStorageBucket } from "@/lib/download-path"
export const dynamic="force-dynamic"
export async function GET(_request:Request,{params}:{params:Promise<{id:string}>}) {
  try {
    const item=await getMediaItem((await params).id)
    if(!item||item.hidden||!item.path)return new Response("Файл недоступен",{status:404})
    const bucket=mediaStorageBucket(item.kind,item.path)
    if(!bucket)return new Response("Файл недоступен",{status:404})
    return await storedDownload(bucket,item.path,item.title)
  } catch{return new Response("Не удалось загрузить файл",{status:503})}
}
