import type {Metadata} from "next"
import {Suspense} from "react"
import {Footer,Header,Sprite} from "@/components/Chrome"
import BibleApp from "@/components/BibleApp"
export const metadata:Metadata={title:"Библия · Христос в тебе",description:"Читай, сравнивай переводы, сохраняй любимые стихи и отмечай прочитанные главы.",alternates:{canonical:"/bible"}}
export default function Page(){return <><Sprite/><Header base="/"/><Suspense fallback={<main className="container"><h1>Библия</h1><p>Загрузка читалки…</p></main>}><BibleApp/></Suspense><Footer base="/"/></>}
