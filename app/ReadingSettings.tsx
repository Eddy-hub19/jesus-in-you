"use client"
import {useEffect,useState} from "react"
import {usePathname} from "next/navigation"
import "./reading-settings.css"

const THEME="christinyou-theme-v1", FONT="christinyou-reading-font-v1", SIZE="christinyou-reading-size-v1", MOTION="christinyou-motion-v1", TINT="christinyou-hue-v1", PATTERN="christinyou-mini-pattern-v1"
const fonts=[['onest','Onest · стандартный'],['system','Системный · простой'],['arial','Arial · нейтральный'],['georgia','Georgia · книжный'],['times','Times New Roman · классический']] as const
const sizes=[['normal','Обычный'],['large','Крупный'],['xlarge','Очень крупный']] as const
type Font=typeof fonts[number][0]
type Size=typeof sizes[number][0]
export default function ReadingSettings(){
 const [hue,setHue]=useState<number|null>(null),[pattern,setPattern]=useState("none")
 const pathname=usePathname()||"/", management=pathname.startsWith('/admin')
 const [night,setNight]=useState(false),[font,setFont]=useState<Font>('onest'),[size,setSize]=useState<Size>('normal'),[motionOff,setMotionOff]=useState(false),[ready,setReady]=useState(false),[manageMedia,setManageMedia]=useState(false)
 useEffect(()=>{
  const read=()=>{try{const theme=localStorage.getItem(THEME);setNight(theme==='night'||(theme==='auto'&&matchMedia('(prefers-color-scheme: dark)').matches));const f=localStorage.getItem(FONT),z=localStorage.getItem(SIZE);setFont(fonts.find(x=>x[0]===f)?.[0]||'onest');setSize(sizes.find(x=>x[0]===z)?.[0]||'normal');setMotionOff(localStorage.getItem(MOTION)==='off');const tint=localStorage.getItem(TINT);setHue(tint!==null&&tint!==""&&Number.isFinite(Number(tint))?Math.max(0,Math.min(359,Number(tint))):null);const pat=localStorage.getItem(PATTERN);setPattern(pat==="dots"||pat==="waves"?pat:"none")}catch{}setReady(true)}
  read();window.addEventListener('storage',read);return()=>window.removeEventListener('storage',read)
 },[])
 useEffect(()=>setManageMedia(pathname==='/media'&&new URLSearchParams(location.search).get('manage')==='1'),[pathname])
 const admin=management||manageMedia
 useEffect(()=>{if(!ready)return;const d=document.documentElement.dataset;d.ciTheme=!admin&&night?'night':'light';d.ciReadingFont=admin?'onest':font;d.ciFont=admin?'normal':size;d.motion=motionOff?'off':'on';d.ciPalette='classic';d.ciFormat='classic';d.ciVisual='none';d.ciPattern='none';d.ciMiniPattern=admin?'none':pattern;d.ciTint=!admin&&hue!==null?'custom':'classic';document.documentElement.style.setProperty('--visitor-hue',String(hue??20));d.ciAnimate='off';d.ciHarmony='off';d.ciDecor='on'},[ready,night,font,size,motionOff,admin,hue,pattern])
 function save(key:string,value:string){try{localStorage.setItem(key,value)}catch{}}
 function theme(value:boolean){setNight(value);save(THEME,value?'night':'light')}
 function selectFont(value:Font){setFont(value);save(FONT,value)}
 function selectSize(value:Size){setSize(value);save(SIZE,value)}
 if(admin)return null
 return <div className="ci-reading-settings" aria-label="Настройки чтения"><button type="button" className="ci-reading-theme" aria-pressed={night} onClick={()=>theme(!night)}>{night?'☀ Светлая тема':'☾ Тёмная тема'}</button><details className="ci-reading-menu"><summary>Аа · Настройки чтения</summary><div className="ci-reading-panel"><label htmlFor="ci-reading-font">Шрифт</label><select id="ci-reading-font" value={font} onChange={e=>selectFont(e.target.value as Font)}>{fonts.map(([key,label])=><option key={key} value={key}>{label}</option>)}</select><label htmlFor="ci-reading-size">Размер текста</label><select id="ci-reading-size" value={size} onChange={e=>selectSize(e.target.value as Size)}>{sizes.map(([key,label])=><option key={key} value={key}>{label}</option>)}</select><label htmlFor="ci-reading-hue">Цвет сайта <span aria-hidden="true" className="ci-hue-swatch" style={{background:`hsl(${hue??20} 65% 55%)`}}/></label><input id="ci-reading-hue" type="range" min="0" max="359" value={hue??20} onChange={e=>{const n=Number(e.target.value);setHue(n);save(TINT,String(n))}}/><label htmlFor="ci-mini-pattern">Оформление фона</label><select id="ci-mini-pattern" value={pattern} onChange={e=>{setPattern(e.target.value);save(PATTERN,e.target.value)}}><option value="none">Чистый фон</option><option value="dots">Точки</option><option value="waves">Волны</option></select><p className="ci-reading-sample">Христос в вас, упование славы. <small>Колоссянам 1:27</small></p><label className="ci-reading-motion"><input type="checkbox" checked={motionOff} onChange={e=>{setMotionOff(e.target.checked);save(MOTION,e.target.checked?'off':'on')}}/> Уменьшить движение</label><button type="button" onClick={()=>{theme(false);selectFont('onest');selectSize('normal');setMotionOff(false);save(MOTION,'on');setHue(null);setPattern('none');save(TINT,'');save(PATTERN,'none')}}>Восстановить стандартный вид</button></div></details></div>
}
