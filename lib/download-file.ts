import { db } from "./supabase"
import { attachmentName } from "./download-path"

export async function storedDownload(bucket:string,path:string,title:string) {
  const {data,error}=await db().storage.from(bucket).download(path)
  if(error||!data)return new Response("Файл недоступен",{status:404})
  const extension=path.split(".").pop()?.toLowerCase()||"bin"
  return new Response(data,{headers:{
    "Content-Type":data.type||"application/octet-stream",
    "Content-Disposition":attachmentName(title,extension),
    "Cache-Control":"private, no-store",
    "X-Content-Type-Options":"nosniff",
  }})
}
