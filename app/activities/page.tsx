import type {Metadata} from "next"
import {Footer,Header,MainScript,Sprite} from "@/components/Chrome"
import ActivityHub from "@/components/ActivityHub"
export const metadata:Metadata={title:"Путешествие с Даниилом — игры и творчество",description:"Библейские игры, ежедневный вызов, творческая мастерская и личное оформление сайта."}
export default async function Page({searchParams}:{searchParams:Promise<{view?:string;game?:string}>}){
 const params=await searchParams
 return <><Sprite/><Header base="/"/><ActivityHub initialView={params.view==="creative"?"creative":"games"} initialGame={params.game}/><Footer base="/"/><MainScript/></>
}
