import type {Metadata} from "next"
import {Suspense} from "react"
import {Footer,Header,Sprite} from "@/components/Chrome"
import MemberSpace from "@/components/MemberSpace"
export const metadata:Metadata={title:"Моё пространство · Христианская социальная сеть",description:"Личное пространство для чтения, молитвы, общения и свидетельств.",robots:{index:false,follow:true}}
export default function AccountPage(){return <><Sprite/><Header base="/"/><Suspense fallback={<main className="container"><h1>Моё пространство</h1><p>Загрузка личного пространства…</p></main>}><MemberSpace/></Suspense><Footer base="/"/></>}
