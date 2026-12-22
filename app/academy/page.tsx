import AcademyPortal from "@/components/AcademyPortal"
export const metadata={title:"Кабинет ученика — Академия",robots:{index:false,follow:true}}
export default async function Page({searchParams}:{searchParams:Promise<{lesson?:string}>}){
 const {lesson}=await searchParams
 return <AcademyPortal initialLesson={lesson||""}/>
}
