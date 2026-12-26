import type {Metadata} from "next"
import {Footer,Header,MainScript,Sprite} from "@/components/Chrome"
import ActivityHub from "@/components/ActivityHub"
export const metadata:Metadata={title:"Путешествие с Даниилом — игры и творчество",description:"Библейские игры, Даниил, ежедневный вызов, сад добра и творческая мастерская."}
export default async function Page({searchParams}:{searchParams:Promise<{view?:string;game?:string}>}){
 const params=await searchParams
 return <><Sprite/><Header base="/"/><ActivityHub initialView={params.view==="creative"?"creative":params.view==="garden"?"garden":"games"} initialGame={params.game}/><Footer base="/"/><MainScript/></>
}
