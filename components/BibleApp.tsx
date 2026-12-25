"use client"
import {useEffect,useState} from "react"
import BibleCenter from "./BibleCenter"
import s from "./StudySpace.module.css"

export default function BibleApp(){
 const [userId,setUserId]=useState<string>()
 // The Bible itself does not depend on signing in. Load the optional account
 // connection independently and retain the same existing bookmark system.
 useEffect(()=>{
  let active=true,unsubscribe:(()=>void)|undefined
  void import("@/lib/member-client").then(({memberClient})=>{
   if(!active)return
   const {data:{subscription}}=memberClient().auth.onAuthStateChange((_event,session)=>{if(active)setUserId(session?.user.id)})
   unsubscribe=()=>subscription.unsubscribe()
  }).catch(()=>{})
  return()=>{active=false;unsubscribe?.()}
 },[])
 return <main className="container" style={{paddingBlock:"clamp(20px,4vw,48px)",minWidth:0}}>
  <h1>Библия<span className="dot">.</span></h1>
  <p className={s.muted}>Читай и слушай Слово Божье без регистрации. Для облачного избранного можно войти в своё пространство.</p>
  <BibleCenter userId={userId}/>
 </main>
}
