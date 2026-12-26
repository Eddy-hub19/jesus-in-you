"use client"
import {useEffect,useState} from "react"
import {ADVENTURE_EVENT,ADVENTURE_KEY,cleanAdventure,type AdventureState} from "./mascot-journey.mjs"

export function useAdventure(){
 const [state,setState]=useState<AdventureState>(()=>cleanAdventure(null)),[ready,setReady]=useState(false)
 useEffect(()=>{
  function read(){try{setState(cleanAdventure(JSON.parse(localStorage.getItem(ADVENTURE_KEY)||"null")))}catch{}}
  function changed(e:Event){setState(cleanAdventure((e as CustomEvent).detail))}
  function storage(e:StorageEvent){if(e.key===ADVENTURE_KEY||e.key===null)read()}
  read();setReady(true);addEventListener(ADVENTURE_EVENT,changed);addEventListener("storage",storage)
  return()=>{removeEventListener(ADVENTURE_EVENT,changed);removeEventListener("storage",storage)}
 },[])
 function save(value:AdventureState){const next=cleanAdventure(value);setState(next);try{localStorage.setItem(ADVENTURE_KEY,JSON.stringify(next))}catch{};window.dispatchEvent(new CustomEvent(ADVENTURE_EVENT,{detail:next}))}
 return {state,ready,save}
}
