import { getMinistryPhotos } from "@/lib/cards"
import { storedDownload } from "@/lib/download-file"
export const dynamic="force-dynamic"
export async function GET(_request:Request,{params}:{params:Promise<{index:string}>}) {
  const {index}=await params
  if(!/^(0|[1-9])$/.test(index))return new Response("Фото не найдено",{status:404})
  const photos=await getMinistryPhotos(),photo=photos?.[Number(index)]
  if(!photo||!/^ministry\/[0-9a-f-]{36}\.(jpg|png|webp)$/.test(photo.path))return new Response("Фото не найдено",{status:404})
  try{return await storedDownload("telegram-media",photo.path,"Фотография служения "+(Number(index)+1))}
  catch{return new Response("Не удалось загрузить фото",{status:503})}
}
