import type {Metadata} from "next"
import {Suspense} from "react"
import SchoolApp from "@/components/SchoolApp"
import AcademyPortal from "@/components/AcademyPortal"
import catalog from "@/data/academy-catalog.json"
import {schoolSummary} from "@/components/school-paths.mjs"

export const metadata:Metadata={
 title:"Школа единения со Христом · Учебное приложение",
 description:"От первых шагов веры до служения: школа для новообращённых, школа служителей, душепопечение и библейская академия.",
 alternates:{canonical:"/academy"}
}
export default async function Page({searchParams}:{searchParams:Promise<{section?:string;lesson?:string}>}){
 const {section,lesson}=await searchParams
 // Keep the older mobile-linked cabinet and its separate data accessible.
 if(section==="legacy")return <AcademyPortal initialLesson={lesson||""}/>
 return <Suspense fallback={<main className="container"><h1>Школа единения со Христом</h1><p>Загружаем учебное пространство…</p></main>}><SchoolApp summary={schoolSummary(catalog)}/></Suspense>
}
