import { getPost } from "@/lib/posts"
import { isPostStoragePath } from "@/lib/download-path"
import { storedDownload } from "@/lib/download-file"
export const dynamic="force-dynamic"
export async function GET(_req:Request,{params}:{params:Promise<{id:string;index:string}>}) {
  const {id,index}=await params
  if(!/^\d{1,15}$/.test(id)||! /^(0|[1-9]\d{0,2})$/.test(index))return new Response("Файл не найден",{status:404})
  try {
    const post=await getPost(Number(id))
    const entry=post?.blocks?post.blocks[Number(index)]:post?.media[Number(index)]
    const path=entry&&"path" in entry?entry.path:undefined
    if(!post||post.hidden||!path||!isPostStoragePath(path))return new Response("Файл не найден",{status:404})
    return await storedDownload("telegram-media",path,post.title||"Материал "+id)
  } catch{return new Response("Файл недоступен",{status:503})}
}
