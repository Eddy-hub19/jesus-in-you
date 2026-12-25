"use client"
import {useEffect,useState} from "react"

export type VoicePrefs={uri:string;rate:number;pitch:number}
export const DEFAULT_BIBLE_VOICE:VoicePrefs={uri:"",rate:1,pitch:1}
export const DEFAULT_GUIDE_VOICE:VoicePrefs={uri:"",rate:1.04,pitch:1.12}
export const RATES=[0.6,0.75,0.9,1,1.15,1.25,1.5,1.75,2]
export const PITCHES=[0.8,1,1.12,1.25]
export function useVoicePrefs(key:string,defaults:VoicePrefs){
 const [prefs,setPrefs]=useState(defaults),[ready,setReady]=useState(false)
 useEffect(()=>{try{const p=JSON.parse(localStorage.getItem(key)||"null");if(p&&typeof p==="object")setPrefs({uri:typeof p.uri==="string"?p.uri.slice(0,500):defaults.uri,rate:Number.isFinite(p.rate)&&p.rate>=0.6&&p.rate<=2?p.rate:defaults.rate,pitch:Number.isFinite(p.pitch)&&p.pitch>=0.7&&p.pitch<=1.4?p.pitch:defaults.pitch})}catch{}setReady(true)},[key,defaults])
 useEffect(()=>{if(ready)try{localStorage.setItem(key,JSON.stringify(prefs))}catch{}},[key,prefs,ready])
 return [prefs,setPrefs] as const
}
export function useRussianVoices(){
 const [voices,setVoices]=useState<SpeechSynthesisVoice[]>([]),[supported,setSupported]=useState(false)
 useEffect(()=>{if(!("speechSynthesis" in window)||!("SpeechSynthesisUtterance" in window))return;setSupported(true);const synth=window.speechSynthesis;const refresh=()=>setVoices(synth.getVoices().filter(v=>/^ru(?:[-_]|$)/i.test(v.lang)).sort((a,b)=>Number(b.localService)-Number(a.localService)||Number(b.default)-Number(a.default)||a.name.localeCompare(b.name)));refresh();synth.addEventListener("voiceschanged",refresh);return()=>synth.removeEventListener("voiceschanged",refresh)},[])
 return {voices,supported}
}
// A site-wide speech channel: explicit play replaces earlier speech and reports interruption.
let owner:symbol|null=null,interrupted:(()=>void)|null=null,active:SpeechSynthesisUtterance|null=null
export function claimSpeech(next:symbol,onInterrupt:()=>void){
 const previous=interrupted;owner=next;interrupted=onInterrupt;active=null
 previous?.();window.speechSynthesis?.cancel()
}
export function stopSpeech(who:symbol){
 if(owner!==who)return
 owner=null;interrupted=null;active=null;window.speechSynthesis?.cancel()
}
export function speakOwned(who:symbol,text:string,prefs:VoicePrefs,voices:SpeechSynthesisVoice[],onDone:()=>void,onError:()=>void,onStart?:()=>void){
 if(owner!==who)return
 const u=new SpeechSynthesisUtterance(text);u.lang="ru-RU";u.rate=prefs.rate;u.pitch=prefs.pitch
 const selected=voices.find(v=>v.voiceURI===prefs.uri)||voices[0];if(selected){u.voice=selected;u.lang=selected.lang}
 active=u
 u.onstart=()=>{if(owner===who&&active===u)onStart?.()}
 u.onend=()=>{if(owner!==who||active!==u)return;active=null;onDone()}
 u.onerror=()=>{if(owner!==who||active!==u)return;active=null;onError()}
 try{window.speechSynthesis.speak(u)}catch{if(owner===who&&active===u){active=null;onError()}}
}
export function voiceLabel(v:SpeechSynthesisVoice){return v.name+(v.localService?" · на устройстве":" · сетевой")}
