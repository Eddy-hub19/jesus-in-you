import { Footer,Header,MainScript,Sprite } from "@/components/Chrome"
import VisualSearch from "@/components/VisualSearch"
import { getBooks } from "@/lib/books"
import { getMinistryPhotos } from "@/lib/cards"
import s from "@/components/Discovery.module.css"
export const dynamic="force-dynamic"
export const metadata={title:"Поиск по изображению",robots:{index:false,follow:true}}
export default async function VisualSearchPage() {
  const [books,photos]=await Promise.all([getBooks(),getMinistryPhotos()])
  const safe=(src:string)=>/^(https:\/\/[^\s]+|\/(?!\/)[^\s]+)$/.test(src)
  const items=[
    ...books.flatMap(b=>b.cover&&safe(b.cover.url)&&/^[A-Za-z0-9_-]{1,120}$/.test(b.id)?[{src:b.cover.url,href:"/books/"+b.id,title:b.title}]:[]),
    ...(photos||[]).flatMap((p,i)=>safe(p.url)?[{src:p.url,href:"/gallery",title:"Фотография служения "+(i+1)}]:[]),
    ...(!photos?[{src:"/img/ministry.jpg",href:"/gallery",title:"Фотография служения"}]:[])
  ]
  return <><Sprite/><Header base="/"/><main className={s.shell}><h1 className={s.title}>Визуальный поиск</h1>
    <p><a className="textlink" href="/guide">Помощник по материалам →</a></p><VisualSearch items={items}/>
  </main><Footer base="/"/><MainScript/></>
}
