"use client";
import {useEffect,useState,useRef} from "react";
import {motion,useReducedMotion} from "motion/react";
import {usePathname} from "next/navigation";
import {createHarmony, type HarmonyMode} from "./theme-harmony.mjs";
import {cleanStyle} from "@/components/activity-tools.mjs";
import SeasonalCelebration,{HOLIDAY_PREF} from "@/components/SeasonalCelebration";
import {holidayFor,type Holiday} from "@/components/holiday-calendar.mjs";
import StudioPreview from "./StudioPreview";
import type {PreviewKind} from "./studio-preview.mjs";
const KEY="christinyou-theme-v1";
const MOTION_KEY="christinyou-motion-v1";
const rules = `
.ci-theme-bar{display:flex;justify-content:flex-end;align-items:center;flex-wrap:wrap;gap:6px;padding:6px 16px;min-height:44px;background:var(--bg);color:var(--ink);border-bottom:1px solid var(--line);font-size:14px}
.ci-theme-toggle{font:inherit;font-weight:600;min-height:34px;padding:5px 12px;border:1px solid var(--line);border-radius:999px;background:var(--card);color:var(--ink);cursor:pointer}
html[data-ci-theme=night]{color-scheme:dark;--bg:#181714;--card:#25231f;--line:#494239;--peach:#392e27;--peach-2:#513b30;--accent:#efa883;--accent-ink:#f2bc9c;--ink:#f4e9dc;--muted:#c0b3a5;--muted-strong:#d6c9bb;--shadow:0 8px 28px rgba(0,0,0,.24)}
html[data-ci-theme=night] body{background:var(--bg);color:var(--ink)}
html[data-ci-theme=night] .header{background:rgba(24,23,20,.96);border-color:var(--line)}
html[data-ci-theme=night] :is(.float,.qz__opt,.modal__close,.qa__ask textarea,.qa__ask input,.qa-dlg input,.qa-dlg textarea){background:var(--card);color:var(--ink);border-color:var(--line)}
html[data-ci-theme=night] :is(.btn--dark,.chatbar,.card:hover .go){background:#42362d;color:#fff4e8}
html[data-ci-theme=night] :is(.story__card:not([class*="story__card--"]),.story__card--peach,.post--t-peach){background:#322923;color:var(--ink);border-color:#574437}
html[data-ci-theme=night] :is(.story__card--sage,.post--t-sage){background:linear-gradient(135deg,#405a46,#293d30)}
html[data-ci-theme=night] :is(.story__card--sky,.post--t-sky,.chatcta__card){background:linear-gradient(135deg,#36536e,#23384a)}
html[data-ci-theme=night] :is(.story__card--coral,.post--t-coral){background:linear-gradient(135deg,#815041,#503329)}
html[data-ci-theme=night] :is(.prose,.post__text) blockquote{color:inherit}
html[data-ci-theme=night] .qz__opt.is-right{background:#304c37;color:#f1f8e9}
html[data-ci-theme=night] .qz__opt.is-wrong{background:#5b302c;color:#ffe9e2}
html[data-ci-theme=night] .more{background:#3a3028;border-color:#644b3c;color:var(--accent-ink)}
html[data-ci-theme=night] .more:hover{background:#49392e}
html[data-ci-theme=night] :is(main,header,article,section,div,p,span,small,h1,h2,h3,a,label,li,button):is([style*="color: rgb(51, 43, 39)"],[style*="color:#332b27" i],[style*="color: #332b27" i]),
html[data-ci-theme=night] :is(main,header,article,section,div,p,span,small,h1,h2,h3,a,label,li,button):is([style*="color: rgb(41, 36, 31)"],[style*="color:#29241f" i],[style*="color: #29241f" i]),
html[data-ci-theme=night] :is(main,header,article,section,div,p,span,small,h1,h2,h3,a,label,li,button):is([style*="color: rgb(46, 41, 37)"],[style*="color:#2e2925" i],[style*="color: #2e2925" i]){color:var(--ink)!important}
html[data-ci-theme=night] :is(a,button,h1,h2,h3,p,strong,span):is([style*="color: rgb(133, 81, 57)"],[style*="color:#855139" i],[style*="color: #855139" i]){color:var(--accent-ink)!important}
html[data-ci-theme=night] :is(p,small,span,div):is([style*="color: rgb(120, 101, 76)"],[style*="color:#78654c" i],[style*="color: #78654c" i]),html[data-ci-theme=night] :is(p,small,span,div):is([style*="color: rgb(117, 102, 92)"],[style*="color:#75665c" i],[style*="color: #75665c" i]){color:var(--muted-strong)!important}
html[data-ci-theme=night] :is(main,article,header,section,aside,div,button,a,input,select,textarea):is([style*="background: rgb(255, 253, 249)"],[style*="background:#fffdf9" i],[style*="background: #fffdf9" i]),
html[data-ci-theme=night] :is(main,article,header,section,aside,div,button,a,input,select,textarea):is([style*="background: rgb(255, 250, 242)"],[style*="background:#fffaf2" i],[style*="background: #fffaf2" i]),
html[data-ci-theme=night] :is(main,article,header,section,aside,div,button,a,input,select,textarea):is([style*="background: rgb(246, 239, 227)"],[style*="background:#f6efe3" i],[style*="background: #f6efe3" i]){background:var(--card)!important;border-color:var(--line)!important;color:var(--ink)!important}
html[data-ci-theme=night] :is(article,header,section,aside,div,button,a):is([style*="background: rgb(249, 231, 216)"],[style*="background:#f9e7d8" i],[style*="background: #f9e7d8" i]),
html[data-ci-theme=night] :is(article,header,section,aside,div,button,a):is([style*="background: rgb(241, 219, 200)"],[style*="background:#f1dbc8" i],[style*="background: #f1dbc8" i]),
html[data-ci-theme=night] :is(article,header,section,aside,div,button,a):is([style*="background: rgb(243, 217, 193)"],[style*="background:#f3d9c1" i],[style*="background: #f3d9c1" i]){background:#382c24!important;border-color:#594637!important;color:var(--ink)!important}
html[data-ci-theme=night] :is(article,header,section,aside,div,button,a):is([style*="background: rgb(225, 234, 220)"],[style*="background:#e1eadc" i],[style*="background: #e1eadc" i]),
html[data-ci-theme=night] :is(article,header,section,aside,div,button,a):is([style*="background: rgb(226, 236, 223)"],[style*="background:#e2ecdf" i],[style*="background: #e2ecdf" i]),
html[data-ci-theme=night] :is(article,header,section,aside,div,button,a):is([style*="background: rgb(219, 234, 216)"],[style*="background:#dbead8" i],[style*="background: #dbead8" i]){background:#293d2d!important;color:var(--ink)!important;border-color:#4c6a51!important}
html[data-ci-theme=night] :is(article,header,section,aside,div,button,a):is([style*="background: rgb(249, 223, 217)"],[style*="background:#f9dfd9" i],[style*="background: #f9dfd9" i]){background:#51322e!important;color:var(--ink)!important}
html[data-ci-theme=night] :is(header,article):is([style*="background: linear-gradient(135deg, rgb(249, 231, 216)"],[style*="background:linear-gradient(135deg,#f9e7d8" i],[style*="background: linear-gradient(135deg,#f9e7d8" i],[style*="background:linear-gradient(135deg, #f9e7d8" i],[style*="background: linear-gradient(135deg, #f9e7d8" i]),
html[data-ci-theme=night] :is(header,article):is([style*="background: linear-gradient(135deg, rgb(255, 245, 227)"],[style*="background:linear-gradient(135deg,#fff5e3" i],[style*="background: linear-gradient(135deg,#fff5e3" i],[style*="background:linear-gradient(135deg, #fff5e3" i],[style*="background: linear-gradient(135deg, #fff5e3" i]){background:linear-gradient(135deg,#3b2e26,#2c3b2e)!important;color:var(--ink)!important;border-color:var(--line)!important}
html[data-ci-theme=night] :is(input:not([type=checkbox]):not([type=radio]),select,textarea){background:var(--card)!important;color:var(--ink)!important;border-color:var(--line)!important}
html[data-ci-theme=night] :is(input,textarea)::placeholder{color:var(--muted)}
html[data-ci-theme=night] :focus-visible{outline-color:#f2bc9c}
`;
const PALETTE_KEY="christinyou-palette-v1", FORMAT_KEY="christinyou-format-v1", STUDIO="christinyou-studio-v2", SOUND="christinyou-interface-sound-v1", GUIDE="christinyou-guide-invites-v1"
const palettes=[
 ["classic","Персик","#d9714e","#fdf9f3","#181714"],["ocean","Океан","#3b769f","#f0f6fa","#17242f"],["forest","Шалфей","#4d795f","#f2f7f1","#18261e"],["lilac","Лаванда","#8965a7","#f7f3fc","#211b2c"],
 ["rose","Розовый сад","#b44971","#fff1f6","#321d29"],["amber","Медовый свет","#a16a18","#fff6e3","#31261a"],["mint","Мята","#247b70","#effaf6","#132d29"],["indigo","Звёздное небо","#5554a5","#f2f2ff","#191b35"],["wine","Гранат","#a43c47","#fff1ef","#321d25"],["stone","Лён","#79664f","#f5f2eb","#292621"],["sky","Утреннее небо","#247eaf","#eff9ff","#142a3b"],["mono","Графит","#565c68","#f5f6f7","#1d2027"],
 ["dawn","Рассвет","#d78748","#fff5e8","#30251f"],["berry","Ягодный","#a83f80","#fff0fa","#2d1f31"],["lagoon","Лагуна","#197f91","#eefbfc","#122b34"],["olive","Оливковая ветвь","#737e39","#f7fae6","#252c1b"],["copper","Медь","#ae6144","#fff0e8","#30201e"],["aurora","Северное сияние","#7376bd","#eff3ff","#20233e"],["plum","Черника","#7951a0","#f9f0ff","#251d34"],["sand","Песчаный берег","#b18853","#faf5e8","#312a22"]
] as const
const formats=[["classic","Обычный"],["compact","Компактный"],["reading","Для чтения"],["wide","Просторный"]] as const
const fonts=[["normal","Обычный"],["large","Крупный"],["xlarge","Очень крупный"]] as const
const shapes=[["soft","Мягкие"],["square","Строгие"],["round","Округлые"]] as const
const patterns=[["none","Чистый фон"],["dots","Точки"],["grid","Клетка"],["glow","Сияние"],["linen","Льняная бумага"],["diagonal","Диагональные линии"],["rings","Круги света"]] as const
const inviteOptions=[["normal","Иногда"],["often","Чаще"],["off","Выключить"]] as const
type Palette=typeof palettes[number][0]
type Format=typeof formats[number][0]
const visuals=[["none","Спокойный"],["aurora","Дышащий фон"],["particles","Звёздные частицы"],["holo","Голография"],["glass","Жидкое стекло"],["depth","Объёмные карточки"],["sunbeam","Солнечные лучи"],["waves","Волны света"]] as const
const bounded=(v:unknown,fallback:number,min=0,max=100)=>typeof v==="number"&&Number.isFinite(v)?Math.max(min,Math.min(max,Math.round(v))):fallback
type Studio={visual:string;glow:number;density:number;depth:number;scope:string;palette:Palette;format:Format;accent:string;background:string;harmony:HarmonyMode;font:string;shape:string;pattern:string;decoration:boolean;livingLight:boolean;invite:string}
const DEFAULT:Studio={visual:"none",glow:55,density:45,depth:12,scope:"all",palette:"classic",format:"classic",accent:"",background:"",harmony:"analogous",font:"normal",shape:"soft",pattern:"none",decoration:true,livingLight:false,invite:"normal"}
const evening=()=>{const hour=new Date().getHours();return hour>=19||hour<7}
function option<T extends readonly (readonly [string,...unknown[]])[]>(items:T,value:unknown,fallback:T[number][0]):T[number][0]{return items.find(item=>item[0]===value)?.[0]??fallback}
function validate(raw:unknown):Studio{
 const r=(raw&&typeof raw==="object"?raw:{}) as Partial<Studio>
 return {visual:option(visuals,r.visual,"none"),glow:bounded(r.glow,55),density:bounded(r.density,45),depth:bounded(r.depth,12,0,24),scope:typeof r.scope==="string"&&/^\/[a-z0-9/_-]{0,100}$/i.test(r.scope)?r.scope:"all",palette:option(palettes,r.palette,"classic"),format:option(formats,r.format,"classic"),accent:typeof r.accent==="string"&&/^#[a-f0-9]{6}$/i.test(r.accent)?r.accent:"",background:typeof r.background==="string"&&/^#[a-f0-9]{6}$/i.test(r.background)?r.background:"",harmony:r.harmony==="mono"||r.harmony==="triad"?r.harmony:"analogous",font:option(fonts,r.font,"normal"),shape:option(shapes,r.shape,"soft"),pattern:option(patterns,r.pattern,"none"),decoration:r.decoration!==false,livingLight:r.livingLight===true,invite:option(inviteOptions,r.invite,"normal")}
}
const rgb=(hex:string)=>[1,3,5].map(i=>parseInt(hex.slice(i,i+2),16))
const mix=(a:string,b:string,t:number)=>"#"+rgb(a).map((v,i)=>Math.round(v+(rgb(b)[i]-v)*t).toString(16).padStart(2,"0")).join("")
const lum=(c:string)=>rgb(c).map(n=>n/255).map(n=>n<=.04045?n/12.92:((n+.055)/1.055)**2.4).reduce((sum,v,i)=>sum+v*[.2126,.7152,.0722][i],0)
const contrast=(a:string,b:string)=>(Math.max(lum(a),lum(b))+.05)/(Math.min(lum(a),lum(b))+.05)
function readable(color:string,backgrounds:string[],toward:string){let c=color;for(let i=0;i<30&&backgrounds.some(b=>contrast(c,b)<4.5);i++)c=mix(c,toward,.10);return c}
function applyStudio(p:Studio,night:boolean,management:boolean){
 const root=document.documentElement,d=root.dataset
 const settings=management?DEFAULT:p
 d.ciPalette=settings.palette;d.ciFormat=settings.format;d.ciFont=settings.font;d.ciShape=settings.shape;d.ciPattern=settings.pattern;d.ciDecor=settings.decoration?"on":"off"
 const palette=palettes.find(v=>v[0]===settings.palette)||palettes[0]
 const active=!management&&(settings.palette!=="classic"||!!settings.accent||!!settings.background||settings.harmony!=="analogous")
 const props=["--bg","--card","--ink","--muted","--muted-strong","--accent","--accent-ink","--line","--peach","--peach-2","--studio-button","--studio-focus",...Array.from({length:5},(_,i)=>["--tone-"+i,"--tone-"+i+"-ink","--tone-"+i+"-edge","--tone-"+i+"-link"]).flat()]
 props.forEach(prop=>root.style.removeProperty(prop))
 d.ciVisual=settings.visual;root.style.setProperty("--ci-fx-glow",String(settings.glow/100));root.style.setProperty("--ci-fx-depth",settings.depth+"deg");
 d.ciHarmony=active?"on":"off"
 if(active){
  const c=createHarmony({accent:settings.accent||palette[2],background:settings.background,light:palette[3],dark:palette[4],night,scheme:settings.harmony})
  const tokens:Record<string,string>={"--bg":c.page,"--card":c.card,"--ink":c.ink,"--muted":c.muted,"--muted-strong":c.muted,"--accent":c.focus,"--accent-ink":c.link,"--line":c.edge,"--peach":c.tones[0].surface,"--peach-2":c.tones[1].surface,"--studio-button":c.button,"--studio-focus":c.focus}
  c.tones.forEach((v,i)=>{tokens["--tone-"+i]=v.surface;tokens["--tone-"+i+"-ink"]=v.ink;tokens["--tone-"+i+"-edge"]=v.edge;tokens["--tone-"+i+"-link"]=v.link})
  Object.entries(tokens).forEach(([prop,value])=>root.style.setProperty(prop,value))
 }
}
const extraRules=palettes.slice(4).map(([id,,accent,light,dark])=>{
 const lcard=mix(light,"#ffffff",.72),dcard=mix(dark,"#ffffff",.065)
 return `html[data-ci-theme=light][data-ci-palette=${id}]{--bg:${light};--card:${lcard};--line:${mix(light,accent,.19)};--peach:${mix(light,accent,.12)};--peach-2:${mix(light,accent,.24)};--accent:${accent};--accent-ink:${readable(accent,[light,lcard],"#000000")};--ink:${mix(dark,"#000000",.2)};--muted-strong:${mix(dark,"#ffffff",.25)}}html[data-ci-theme=night][data-ci-palette=${id}]{--bg:${dark};--card:${dcard};--line:${mix(dark,"#ffffff",.23)};--peach:${mix(dark,accent,.27)};--peach-2:${mix(dark,accent,.42)};--accent:${mix(accent,"#ffffff",.45)};--accent-ink:${readable(mix(accent,"#ffffff",.4),[dark,dcard],"#ffffff")};--ink:#f7f4fa;--muted:#c9c4c9;--muted-strong:#e1dce4}`
}).join("\n")
const studioRules=extraRules+`
html[data-ci-harmony=on] .header{background:var(--bg)!important}
html[data-ci-harmony=on] :is(.btn--accent,.qz-fab,.header__write,.homepage .home-featured__grid .card .card__link){background:var(--studio-button)!important;color:#fff!important;border-color:var(--studio-button);box-shadow:none}
html[data-ci-harmony=on] :is(.btn--dark,.chatbar,.card:hover .go){background:var(--ink)!important;color:var(--bg)!important}
html[data-ci-harmony=on] .chatbar__t span{color:var(--bg)}
html[data-ci-harmony=on] :is(.btn--outline,.tag,.more){background:var(--card);color:var(--accent-ink);border-color:var(--line)}
html[data-ci-harmony=on] :is(.float,.testimonies>.container>div,.testimonies article){background:var(--card)!important;color:var(--ink)!important;border-color:var(--line)!important}
html[data-ci-harmony=on] :is(.burger__welcome,.ci-studio-preview){background:linear-gradient(135deg,var(--tone-1),var(--tone-2));color:var(--ink);border-color:var(--line)}
html[data-ci-harmony=on] :is(.burger__welcome,.ci-studio-preview) :is(p,small,strong,a){color:inherit}
html[data-ci-harmony=on] :is(.ci-nav-card,.ci-menu-group){--nav-fill:var(--tone-0);--nav-ink:var(--tone-0-ink);--nav-edge:var(--tone-0-edge)}
html[data-ci-harmony=on] :is(.ci-nav-card,.ci-menu-group)[data-tone=coral]{--nav-fill:var(--tone-1);--nav-ink:var(--tone-1-ink);--nav-edge:var(--tone-1-edge)}
html[data-ci-harmony=on] :is(.ci-nav-card,.ci-menu-group)[data-tone=sage]{--nav-fill:var(--tone-2);--nav-ink:var(--tone-2-ink);--nav-edge:var(--tone-2-edge)}
html[data-ci-harmony=on] :is(.ci-nav-card,.ci-menu-group)[data-tone=plum]{--nav-fill:var(--tone-3);--nav-ink:var(--tone-3-ink);--nav-edge:var(--tone-3-edge)}
html[data-ci-harmony=on] :is(.ci-nav-card,.ci-menu-group)[data-tone=gold]{--nav-fill:var(--tone-4);--nav-ink:var(--tone-4-ink);--nav-edge:var(--tone-4-edge)}
html[data-ci-harmony=on] :is(.ci-nav-card,.ci-menu-group) .ci-nav-icon{background:var(--nav-fill);color:var(--nav-ink)}
html[data-ci-harmony=on] .homepage .story__card[data-palette]{--story-start:var(--tone-0);--story-end:var(--tone-1);--story-ink:var(--ink);--story-accent:var(--accent-ink);--story-glow:var(--tone-0-edge);background:linear-gradient(120deg,var(--story-start),var(--story-end));color:var(--story-ink);border-color:var(--story-glow)}
html[data-ci-harmony=on] .homepage .story__card:is([data-palette="blue"],[data-palette="sky"],[data-palette="lilac"],[data-palette="plum"]){--story-start:var(--tone-2);--story-end:var(--tone-3)}
html[data-ci-harmony=on] .homepage .story__card[data-palette] :is(h2,.preview,.prose,.prose blockquote){color:var(--story-ink)}
html[data-ci-harmony=on] .homepage .story__card[data-palette] :is(.label,.note,.prose a,.prose cite){color:var(--story-accent)}
html[data-ci-harmony=on] .homepage .home-featured__grid .card{background:var(--tone-0);color:var(--tone-0-ink);border-color:var(--tone-0-edge)}
html[data-ci-harmony=on] .homepage .home-featured__grid .card:nth-child(3n+2){background:var(--tone-1);color:var(--tone-1-ink);border-color:var(--tone-1-edge)}
html[data-ci-harmony=on] .homepage .home-featured__grid .card:nth-child(3n){background:var(--tone-2);color:var(--tone-2-ink);border-color:var(--tone-2-edge)}
html[data-ci-harmony=on] .homepage .home-featured__grid .card :is(h3,p){color:inherit}
html[data-ci-harmony=on] .chip{--chip-fill:var(--tone-0);--chip-ink:var(--tone-0-ink);--chip-edge:var(--tone-0-edge);--chip-hover:var(--tone-1);--chip-shadow:none}
html[data-ci-harmony=on] .chip:is(.chip--sky,.chip--sage){--chip-fill:var(--tone-2);--chip-ink:var(--tone-2-ink);--chip-edge:var(--tone-2-edge)}
html[data-ci-harmony=on] .chip:is(.chip--plum,.chip--gold,.chip--coral,.chip--cocoa){--chip-fill:var(--tone-3);--chip-ink:var(--tone-3-ink);--chip-edge:var(--tone-3-edge)}
html[data-ci-harmony=on] :is(input:not([type=checkbox]):not([type=radio]):not([type=color]),select,textarea){background:var(--card);color:var(--ink);border-color:var(--line)}
html[data-ci-harmony=on] :is(input,textarea)::placeholder{color:var(--muted-strong);opacity:1}
html[data-ci-harmony=on] :focus-visible{outline-color:var(--studio-focus)}
.ci-harmony-samples{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:5px}
.ci-harmony-samples span{min-height:44px;display:grid;place-items:center;border:1px solid var(--line);border-radius:11px;font-weight:700;font-size:.81rem}

html[data-ci-theme][data-ci-palette]:not([data-ci-palette=classic]) .header{background:var(--bg)}
html[data-ci-format=wide] main .container{max-width:1440px}html[data-ci-format=wide] .homepage>section .container{max-width:1440px}
html[data-ci-font=large] main :is(p,li,blockquote,.prose,.article__prose){font-size:clamp(18px,1.4vw,20px);line-height:1.75}
html[data-ci-font=xlarge] main :is(p,li,blockquote,.prose,.article__prose){font-size:clamp(20px,1.7vw,23px);line-height:1.75}
html[data-ci-shape=square]{--r-card:10px}html[data-ci-shape=round]{--r-card:32px}
html[data-ci-shape=square] main :is(.card,.story__card,.post,.school-panel){border-radius:10px}html[data-ci-shape=round] main :is(.card,.story__card,.post,.school-panel){border-radius:32px}
html[data-ci-pattern=dots] body{background-image:radial-gradient(var(--line) 1px, transparent 1px);background-size:18px 18px}
html[data-ci-pattern=grid] body{background-image:linear-gradient(var(--line) 1px,transparent 1px),linear-gradient(90deg,var(--line) 1px,transparent 1px);background-size:32px 32px}
html[data-ci-pattern=glow] body{background-image:radial-gradient(ellipse at 15% 0%,var(--peach),transparent 58%);background-repeat:no-repeat}
html[data-ci-pattern=linen] body,.ci-appearance-panel [data-pattern=linen]{background-image:repeating-linear-gradient(0deg,color-mix(in srgb,var(--line) 32%,transparent) 0 1px,transparent 1px 5px),repeating-linear-gradient(90deg,color-mix(in srgb,var(--line) 24%,transparent) 0 1px,transparent 1px 7px);background-size:auto}
html[data-ci-pattern=diagonal] body,.ci-appearance-panel [data-pattern=diagonal]{background-image:repeating-linear-gradient(135deg,transparent 0 28px,color-mix(in srgb,var(--line) 48%,transparent) 28px 29px,transparent 29px 56px);background-size:auto}
html[data-ci-pattern=rings] body,.ci-appearance-panel [data-pattern=rings]{background-image:repeating-radial-gradient(circle at 88% 0%,transparent 0 60px,color-mix(in srgb,var(--accent) 15%,transparent) 61px 62px,transparent 63px 120px);background-size:auto}
@media(min-width:1000px){.ci-appearance[open]{width:min(1440px,calc(100vw - 48px));max-width:none}.ci-appearance[open] .ci-appearance-panel{width:100%;max-height:88dvh}.ci-appearance-panel .ci-workshop{grid-template-columns:minmax(260px,.78fr) minmax(0,1.22fr);gap:18px;align-items:start}.ci-workshop>section{grid-column:1;grid-row:1/span 4;position:sticky;top:0;align-self:start;z-index:2;background:var(--card)}.ci-workshop>:not(section){grid-column:2}.ci-workshop .ci-studio{grid-template-columns:repeat(2,minmax(0,1fr))}}
/* Living design 6: an optional, non-interactive atmospheric layer. */
.ci-living-light{position:fixed;inset:0;pointer-events:none;z-index:2;overflow:hidden;isolation:isolate;opacity:.72}
.ci-living-light::before,.ci-living-light::after{content:"";position:absolute;inset:-12%;pointer-events:none}
.ci-living-light::before{background:radial-gradient(ellipse at 2% 16%,color-mix(in srgb,var(--accent) 15%,transparent),transparent 30%),radial-gradient(ellipse at 98% 88%,color-mix(in srgb,var(--accent) 13%,transparent),transparent 32%);transform:translateY(var(--ci-light-depth,0px));animation:ci-light-breathe 20s ease-in-out infinite alternate}
.ci-living-light::after{background:radial-gradient(circle at var(--ci-light-x,50%) var(--ci-light-y,35%),color-mix(in srgb,var(--accent) 10%,transparent),transparent 25%);opacity:.65}
.ci-light-sample{min-height:84px;position:relative;overflow:hidden;isolation:isolate;display:grid;place-items:center;border:1px solid var(--line);border-radius:14px;background:var(--card);color:var(--ink);font-weight:600;text-align:center;padding:12px}
.ci-light-sample::before{content:"";position:absolute;inset:-35%;z-index:-1;background:radial-gradient(ellipse at 20% 30%,color-mix(in srgb,var(--accent) 30%,transparent),transparent 40%),radial-gradient(ellipse at 82% 70%,color-mix(in srgb,var(--accent) 22%,transparent),transparent 45%);animation:ci-light-breathe 10s ease-in-out infinite alternate}
@keyframes ci-light-breathe{from{opacity:.55;scale:1}to{opacity:1;scale:1.07}}
html[data-motion=off] :is(.ci-living-light::before,.ci-light-sample::before){animation:none;transform:none}html[data-motion=off] .ci-living-light::after{display:none}
html[data-ci-decor=off] .ci-living-light{display:none}
@media (prefers-reduced-motion:reduce),(pointer:coarse){.ci-living-light::before,.ci-light-sample::before{animation:none;transform:none}.ci-living-light::after{display:none}}
html[data-ci-decor=off] :is(.hero-botanical__sprig,.hero-botanical__cross,.hero-orbit,.flow-divider,.ci-pattern,.float){display:none!important}
.ci-workshop{grid-column:1/-1;min-width:0;display:grid;gap:12px;padding:8px}.ci-studio{display:grid;gap:12px;grid-template-columns:repeat(2,minmax(0,1fr))}.ci-studio-preview{display:flex;align-items:center;gap:12px;padding:14px;border:1px solid var(--line);border-radius:var(--r-card);background:var(--bg);color:var(--ink)}.ci-studio-preview img{width:64px;height:64px;object-fit:contain;flex:none}.ci-studio-preview strong{display:block;font-size:1.1rem}.ci-studio-preview p{margin:2px 0;font-size:.81rem;color:var(--muted-strong)}.ci-studio-preview span{display:inline-block;margin-top:5px;padding:3px 10px;border-radius:999px;background:var(--peach);color:var(--accent-ink);font-weight:700}.ci-color-label{display:flex;align-items:center;gap:8px;font-weight:600;min-width:0}.ci-color-label input{width:48px;height:38px;border:1px solid var(--line);padding:3px;border-radius:10px;background:var(--card)}.ci-studio-note{font-size:.78rem;color:var(--muted-strong);margin:0}.ci-studio-actions{display:flex;gap:6px;flex-wrap:wrap}.ci-palette-choice i{background:var(--swatch)!important;width:16px;height:16px;border:1px solid var(--line)}.ci-appearance-panel{max-height:min(74dvh,780px);overflow:auto;overscroll-behavior:contain}.ci-studio label{min-width:0}.ci-appearance>summary:focus-visible{outline-offset:3px}@media(max-width:639px){.ci-studio{grid-template-columns:1fr}.ci-workshop{padding:0}.ci-appearance-panel{max-height:70dvh}.ci-studio-preview img{width:50px;height:50px}}
`

const fxRules=`
.ci-fx-sample[data-visual=sunbeam],html[data-ci-visual=sunbeam][data-ci-decor=on] body{background-image:radial-gradient(ellipse at 10% 0%,color-mix(in srgb,var(--accent) calc(var(--ci-fx-glow)*35%),transparent),transparent 55%),repeating-conic-gradient(from 100deg at 10% 0%,transparent 0deg 14deg,color-mix(in srgb,var(--accent) calc(var(--ci-fx-glow)*12%),transparent) 14deg 24deg,transparent 24deg 42deg);background-size:auto;background-repeat:no-repeat}
.ci-fx-sample[data-visual=waves],html[data-ci-visual=waves][data-ci-decor=on] body{background-image:repeating-radial-gradient(ellipse at 80% 10%,transparent 0px 55px,color-mix(in srgb,var(--accent) calc(var(--ci-fx-glow)*20%),transparent) 68px,transparent 82px 120px);background-size:auto}

.ci-fx-controls{grid-column:1/-1;display:grid;gap:12px;min-width:0}.ci-fx-sample{position:relative;overflow:hidden;isolation:isolate;border:1px solid var(--line);border-radius:20px;min-height:145px;display:grid;place-items:center;background:var(--bg);perspective:700px}.ci-fx-sample-card{position:relative;z-index:1;display:grid;gap:4px;padding:24px 38px;border:1px solid var(--line);border-radius:18px;background:var(--card);color:var(--ink);text-align:center;transition:transform .35s,box-shadow .35s}.ci-fx-slider{display:grid;grid-template-columns:1fr auto;gap:4px;font-weight:600}.ci-fx-slider input{grid-column:1/-1;width:100%;accent-color:var(--accent);min-height:32px}.ci-fx-slider output{color:var(--muted)}.ci-fx-input{display:block;width:100%;box-sizing:border-box;margin-top:6px;border:1px solid var(--line);padding:10px;border-radius:12px;background:var(--card);color:var(--ink);font:inherit}.ci-fx-saved{display:flex;gap:6px}.ci-fx-saved button:first-child{flex:1;overflow-wrap:anywhere}.ci-fx-stars{position:absolute;inset:0;pointer-events:none;overflow:hidden;z-index:0;opacity:var(--ci-fx-glow,.55)}.ci-fx-stars i{position:absolute;width:4px;height:4px;border-radius:50%;background:var(--accent);box-shadow:0 0 10px var(--accent);animation:ci-fx-twinkle 4s ease-in-out infinite alternate}.ci-fx-page{position:fixed;z-index:1}.ci-fx-sample[data-visual=aurora],html[data-ci-visual=aurora][data-ci-decor=on] body{background-image:radial-gradient(ellipse at 15% 15%,color-mix(in srgb,var(--accent) calc(var(--ci-fx-glow)*35%),transparent),transparent 55%),radial-gradient(ellipse at 85% 70%,var(--peach),transparent 55%);background-size:140% 140%;animation:ci-fx-flow 14s ease-in-out infinite alternate}.ci-fx-sample[data-visual=holo] .ci-fx-sample-card,html[data-ci-visual=holo][data-ci-decor=on] main :is(.card,.story__card,.post){background-image:linear-gradient(125deg,transparent 15%,color-mix(in srgb,var(--accent) calc(var(--ci-fx-glow)*25%),transparent) 48%,transparent 80%);box-shadow:0 0 24px color-mix(in srgb,var(--accent) calc(var(--ci-fx-glow)*25%),transparent)}.ci-fx-sample[data-visual=glass] .ci-fx-sample-card,html[data-ci-visual=glass][data-ci-decor=on] main :is(.card,.story__card,.post){background-image:linear-gradient(145deg,color-mix(in srgb,var(--accent) 12%,transparent),transparent 65%);border-color:color-mix(in srgb,var(--accent) 45%,var(--line));box-shadow:inset 0 1px 2px color-mix(in srgb,var(--ink) 12%,transparent),0 12px 30px color-mix(in srgb,var(--accent) 15%,transparent)}.ci-fx-sample[data-visual=depth] .ci-fx-sample-card{transform:rotateX(var(--ci-fx-depth)) rotateY(calc(var(--ci-fx-depth)*-.55));box-shadow:0 16px 24px color-mix(in srgb,var(--ink) 15%,transparent)}
@media (hover:hover) and (pointer:fine){html[data-ci-visual=depth][data-ci-decor=on]:not([data-motion=off]) main :is(.card,.story__card,.post):hover{transform:perspective(900px) rotateX(var(--ci-fx-depth)) rotateY(calc(var(--ci-fx-depth)*-.55));transition:transform .35s}html[data-ci-visual=holo][data-ci-decor=on]:not([data-motion=off]) main :is(.card,.post):hover{filter:brightness(1.05)}}
@keyframes ci-fx-twinkle{from{opacity:.18;transform:translateY(0)}to{opacity:.9;transform:translateY(-8px)}}@keyframes ci-fx-flow{from{background-position:0 0}to{background-position:100% 100%}}
html[data-motion=off] :is(.ci-fx-sample,.ci-fx-stars i),html[data-motion=off][data-ci-visual=aurora] body{animation:none!important;transition:none!important}html[data-motion=off] .ci-fx-sample-card{transform:none!important}html[data-ci-decor=off] .ci-fx-page{display:none}@media(prefers-reduced-motion:reduce){.ci-fx-sample,.ci-fx-stars i,html[data-ci-visual=aurora] body{animation:none!important}.ci-fx-sample-card,html[data-ci-visual=depth] main :is(.card,.story__card,.post):hover{transform:none!important;transition:none!important}}
`
export default function ThemeControls(){
 const pathname=usePathname()
 const [styleName,setStyleName]=useState("");const [exchange,setExchange]=useState("");const [saved,setSaved]=useState<{name:string;style:Studio}[]>([]);
 useEffect(()=>{try{const raw=JSON.parse(localStorage.getItem(STUDIO+"-collection")||"[]");if(Array.isArray(raw))setSaved(raw.slice(0,8).filter(v=>v&&typeof v.name==="string").map(v=>({name:v.name.slice(0,40),style:validate(v.style)})))}catch{}},[])
 const [holidayEnabled,setHolidayEnabled]=useState(true),[holiday,setHoliday]=useState<Holiday|null>(null)
 const [previewKind,setPreviewKind]=useState<PreviewKind>("style"),[previewRevision,setPreviewRevision]=useState(0),[previous,setPrevious]=useState<Studio|null>(null)
 function showPreview(kind:PreviewKind){setPreviewKind(kind);if(kind==="motion"||kind==="invite")setPreviewRevision(n=>n+1)}
 useEffect(()=>{try{setHolidayEnabled(localStorage.getItem(HOLIDAY_PREF)!=="off")}catch{};const update=()=>setHoliday(holidayFor(new Date()));update();const timer=setInterval(update,60_000);document.addEventListener("visibilitychange",update);return()=>{clearInterval(timer);document.removeEventListener("visibilitychange",update)}},[])
 function toggleHoliday(){const next=!holidayEnabled;setHolidayEnabled(next);showPreview("holiday");try{localStorage.setItem(HOLIDAY_PREF,next?"on":"off")}catch{}}
 const [night,setNight]=useState(false),[automatic,setAutomatic]=useState(false),[admin,setAdmin]=useState(false),[ready,setReady]=useState(false),[motionOff,setMotionOff]=useState(false),[sound,setSound]=useState(false),[settings,setSettings]=useState<Studio>(DEFAULT),[message,setMessage]=useState("")
 useEffect(()=>{
  const management=pathname.startsWith("/admin")||(pathname==="/media"&&new URLSearchParams(location.search).get("manage")==="1");setAdmin(management)
  let stored="light",off=false,p=DEFAULT
  try{stored=localStorage.getItem(KEY)||"light";off=localStorage.getItem(MOTION_KEY)==="off";p=validate({...JSON.parse(localStorage.getItem(STUDIO)||"{}"),palette:localStorage.getItem(PALETTE_KEY)||"classic",format:localStorage.getItem(FORMAT_KEY)||"classic",invite:localStorage.getItem(GUIDE)||"normal"});setSound(localStorage.getItem(SOUND)==="on")}catch{}
  const auto=stored==="auto",value=auto?evening():stored==="night";setAutomatic(auto);setNight(value);setMotionOff(off);setSettings(p)
  const d=document.documentElement.dataset;d.motion=off?"off":"on";d.ciTheme=!management&&value?"night":"light";setReady(true)
 },[pathname])
 useEffect(()=>{if(ready){applyStudio(settings,!admin&&night,admin);if(settings.scope!=="all"&&settings.scope!==pathname)document.documentElement.dataset.ciVisual="none"}},[settings,night,admin,ready,pathname])
 useEffect(()=>{function sync(){try{const invite=localStorage.getItem(GUIDE);if(invite==="off"||invite==="normal"||invite==="often")setSettings(old=>old.invite===invite?old:{...old,invite})}catch{}}addEventListener("ci-guide-invites",sync);return()=>removeEventListener("ci-guide-invites",sync)},[])
 useEffect(()=>{if(!ready||admin||!automatic)return;const t=setInterval(()=>{const n=evening();setNight(n);document.documentElement.dataset.ciTheme=n?"night":"light"},60_000);return()=>clearInterval(t)},[ready,admin,automatic])
 useEffect(()=>{
  if(!ready||admin||motionOff||!settings.livingLight||!settings.decoration)return;
  const reduced=window.matchMedia("(prefers-reduced-motion: reduce)"),pointer=window.matchMedia("(pointer: fine)");
  const root=document.documentElement;let frame=0,x=50,y=35;
  const update=()=>{frame=0;if(reduced.matches||!pointer.matches||document.hidden)return;root.style.setProperty("--ci-light-x",x+"%");root.style.setProperty("--ci-light-y",y+"%");root.style.setProperty("--ci-light-depth",Math.min(window.scrollY*.025,45)+"px")};
  const schedule=()=>{if(!frame&&!document.hidden)frame=requestAnimationFrame(update)};
  const move=(e:PointerEvent)=>{if(e.pointerType==="mouse"){x=e.clientX/Math.max(1,window.innerWidth)*100;y=e.clientY/Math.max(1,window.innerHeight)*100;schedule()}};
  const reset=()=>{x=50;y=35;schedule()};
  window.addEventListener("pointermove",move,{passive:true});window.addEventListener("scroll",schedule,{passive:true});window.addEventListener("blur",reset);document.addEventListener("visibilitychange",schedule);schedule();
  return()=>{cancelAnimationFrame(frame);window.removeEventListener("pointermove",move);window.removeEventListener("scroll",schedule);window.removeEventListener("blur",reset);document.removeEventListener("visibilitychange",schedule);["--ci-light-x","--ci-light-y","--ci-light-depth"].forEach(v=>root.style.removeProperty(v))}
 },[ready,admin,motionOff,settings.livingLight,settings.decoration])
 function commit(p:Studio,kind:PreviewKind="style",remember=true){const next=validate(p);if(remember&&JSON.stringify(next)!==JSON.stringify(settings))setPrevious(settings);setSettings(next);showPreview(kind);try{localStorage.setItem(STUDIO,JSON.stringify(next));localStorage.setItem(PALETTE_KEY,next.palette);localStorage.setItem(FORMAT_KEY,next.format);localStorage.setItem(GUIDE,next.invite);setMessage("Настройки сохранены на этом устройстве.")}catch{setMessage("Настройки действуют сейчас, но не удалось сохранить их в браузере.")}window.dispatchEvent(new Event("ci-guide-invites"))}
 useEffect(()=>{
  if(!ready||admin)return
  function openStudio(){const el=document.querySelector<HTMLDetailsElement>(".ci-appearance");if(el){el.open=true;el.scrollIntoView({block:"start"});el.querySelector("summary")?.focus({preventScroll:true})}}
  function applyShared(e:Event){const safe=cleanStyle((e as CustomEvent).detail);if(safe)commit(validate({...settings,...safe}))}
  addEventListener("ci-studio-open",openStudio);addEventListener("ci-studio-apply-style",applyShared)
  return()=>{removeEventListener("ci-studio-open",openStudio);removeEventListener("ci-studio-apply-style",applyShared)}
 },[ready,admin,settings])
 function undoStyle(){if(previous){commit(previous,"style",false);setPrevious(null)}}
 function toggle(){showPreview("theme");const next=!night;setNight(next);setAutomatic(false);document.documentElement.dataset.ciTheme=next?"night":"light";try{localStorage.setItem(KEY,next?"night":"light")}catch{}}
 function toggleAutomatic(){showPreview("theme");const next=!automatic;setAutomatic(next);if(next){const n=evening();setNight(n);document.documentElement.dataset.ciTheme=n?"night":"light"}try{localStorage.setItem(KEY,next?"auto":night?"night":"light")}catch{}}
 function toggleMotion(){showPreview("motion");const off=!motionOff;setMotionOff(off);document.documentElement.dataset.motion=off?"off":"on";try{localStorage.setItem(MOTION_KEY,off?"off":"on")}catch{}}
 function syncSound(){try{setSound(localStorage.getItem(SOUND)==="on")}catch{}}
 function toggleSound(){showPreview("sound");window.dispatchEvent(new Event("ci-dock-sound"));syncSound()}
 function shuffle(){const item=palettes[Math.floor(Math.random()*palettes.length)];const accent=palettes[Math.floor(Math.random()*palettes.length)][2];commit({...settings,palette:item[0],accent,background:"",harmony:(["analogous","mono","triad"] as const)[Math.floor(Math.random()*3)],pattern:patterns[Math.floor(Math.random()*patterns.length)][0]})}
 function savePreset(){try{localStorage.setItem(STUDIO+"-favorite",JSON.stringify(settings));setMessage("Твоя комбинация сохранена. Её можно вернуть в любой момент.")}catch{setMessage("Не удалось сохранить комбинацию.")}}
 function restorePreset(){try{const raw=localStorage.getItem(STUDIO+"-favorite");if(raw)commit(validate(JSON.parse(raw)));else setMessage("Сначала сохрани любимую комбинацию.")}catch{setMessage("Не удалось прочитать сохранённую комбинацию.")}}
 function addStyle(){const name=styleName.trim().slice(0,40);if(!name){setMessage("Введи название своего стиля.");return}const next=[{name,style:settings},...saved.filter(v=>v.name!==name)].slice(0,8);try{localStorage.setItem(STUDIO+"-collection",JSON.stringify(next));setSaved(next);setMessage("Стиль добавлен в коллекцию.")}catch{setMessage("Не удалось записать коллекцию.")}}
 function removeStyle(name:string){const next=saved.filter(v=>v.name!==name);try{localStorage.setItem(STUDIO+"-collection",JSON.stringify(next));setSaved(next)}catch{setMessage("Не удалось изменить коллекцию.")}}
 function exportStyle(){setExchange(JSON.stringify({version:1,style:settings}));setMessage("Код готов: скопируй и передай другу.")}
 function exportCollection(){setExchange(JSON.stringify({version:1,collection:saved}));setMessage("Код коллекции готов. Можно перенести его в другой браузер.")}
 async function copyExchange(){try{await navigator.clipboard.writeText(exchange);setMessage("Код скопирован.")}catch{setMessage("Выдели код и скопируй вручную.")}}
 function importCollection(){try{if(exchange.length>32000)throw Error();const raw=JSON.parse(exchange);if(raw.version!==1||!Array.isArray(raw.collection)||raw.collection.length>8)throw Error();const incoming:{name:string;style:Studio}[]=raw.collection.map((v:unknown)=>{if(!v||typeof v!=="object"||!("name" in v)||typeof v.name!=="string"||!("style" in v)||!v.style||typeof v.style!=="object"||Array.isArray(v.style))throw Error();const name=v.name.trim().slice(0,40);if(!name)throw Error();return {name,style:validate(v.style as Studio)}});const next=[...incoming,...saved].filter((v,i,a)=>a.findIndex(x=>x.name===v.name)===i).slice(0,8);localStorage.setItem(STUDIO+"-collection",JSON.stringify(next));setSaved(next);setMessage("Коллекция импортирована без изменения активного стиля.")}catch{setMessage("Не удалось импортировать коллекцию.")}}
 function importStyle(){try{if(exchange.length>4000)throw Error();const raw=JSON.parse(exchange);if(raw.version!==1||!raw.style||typeof raw.style!=="object"||Array.isArray(raw.style))throw Error();commit(validate(raw.style));setMessage("Авторский стиль применён. Данные проверены.")}catch{setMessage("Не удалось прочитать код оформления. Проверь формат.")}}
 const moods: {name:string;description:string;style:Partial<Studio>}[]=[{name:"Тихое утро",description:"Мягкие оттенки, минимум эффектов",style:{palette:"forest",pattern:"linen",visual:"none",livingLight:false,glow:20}},{name:"Свет надежды",description:"Тёплый рассвет и мягкое сияние",style:{palette:"dawn",pattern:"glow",visual:"aurora",livingLight:true,glow:40}},{name:"Звёздная ночь",description:"Лавандовая палитра и частицы",style:{palette:"indigo",pattern:"none",visual:"particles",density:30,glow:35,livingLight:false}},{name:"Глубокое чтение",description:"Просторный текст без украшений",style:{palette:"stone",format:"reading",font:"large",visual:"none",decoration:false,livingLight:false}}]
 const field=(label:string,items:readonly (readonly [string,string])[],key:"font"|"shape"|"pattern"|"invite"|"format")=><fieldset><legend>{label}</legend><div className="ci-appearance-options">{items.map(([id,name])=><button type="button" className="ci-theme-toggle" aria-pressed={settings[key]===id} key={id} onClick={()=>commit({...settings,[key]:id},key)}>{name}</button>)}</div></fieldset>
 return <><style>{rules+studioRules+fxRules}</style>{ready&&!admin&&settings.decoration&&(settings.scope==="all"||settings.scope===pathname)&&settings.visual==="particles"&&<div className="ci-fx-stars ci-fx-page" aria-hidden="true">{Array.from({length:Math.round(settings.density/4)},(_,i)=><i key={i} style={{left:(i*79+14)%100+"%",top:(i*43+9)%100+"%",animationDelay:-(i%7)+"s"}}/>)}</div>}{ready&&!admin&&settings.livingLight&&<div className="ci-living-light" aria-hidden="true"/>}{ready&&!admin&&<div className="ci-theme-bar ci-appearance-bar"><details className="ci-appearance" onToggle={syncSound}><summary><span aria-hidden="true" className="ci-appearance-dots"><i/><i/><i/></span> Студия оформления <span aria-hidden="true">⌄</span></summary><div className="ci-appearance-panel"><div className="ci-workshop">
 <StudioPreview prefs={settings} context={{night,automatic,motionOff,sound,holidayEnabled,holiday}} kind={previewKind} revision={previewRevision} canUndo={!!previous} onUndo={undoStyle}/>
 <fieldset><legend>Готовые атмосферы</legend><div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(145px,1fr))",gap:8}}>{moods.map(m=><button type="button" className="ci-theme-toggle" key={m.name} style={{textAlign:"left",borderRadius:14,padding:12,display:"grid",gap:4}} onClick={()=>commit({...settings,accent:"",background:"",harmony:"analogous",format:"classic",font:"normal",decoration:true,scope:"all",...m.style})}><strong>{m.name}</strong><small style={{fontWeight:400,color:"var(--muted-strong)"}}>{m.description}</small></button>)}</div><p className="ci-studio-note">Применяется сразу. Предыдущий стиль можно вернуть в предосмотре.</p></fieldset>
 <fieldset><legend>Палитра · {palettes.length} вариантов</legend><div className="ci-appearance-options">{palettes.map(([id,name,color])=><button key={id} style={{"--swatch":color} as React.CSSProperties} type="button" className="ci-theme-toggle ci-palette-choice" aria-pressed={settings.palette===id} onClick={()=>commit({...settings,palette:id,accent:"",background:""})}><i aria-hidden="true"/>{name}</button>)}</div></fieldset>
 <div className="ci-studio"><fieldset><legend>Собственный акцент</legend><label className="ci-color-label"><input aria-label="Цвет акцента" type="color" value={settings.accent||palettes.find(p=>p[0]===settings.palette)![2]} onChange={e=>commit({...settings,accent:e.target.value})}/> Выбрать любой цвет</label><button type="button" className="ci-theme-toggle" onClick={()=>commit({...settings,accent:""})}>Акцент палитры</button><label className="ci-color-label"><input aria-label="Оттенок фона" type="color" value={settings.background||palettes.find(p=>p[0]===settings.palette)![night?4:3]} onChange={e=>commit({...settings,background:e.target.value})}/> Оттенок фона</label><button type="button" className="ci-theme-toggle" onClick={()=>commit({...settings,background:""})}>Фон палитры</button></fieldset><fieldset><legend>Сочетание оттенков</legend><div className="ci-appearance-options">{([["analogous","Родственные"],["mono","Одноцветные"],["triad","Три цвета"]] as const).map(([v,label])=><button type="button" key={v} className="ci-theme-toggle" aria-pressed={settings.harmony===v} onClick={()=>commit({...settings,harmony:v},"harmony")}>{label}</button>)}</div><p className="ci-studio-note">Фон, карточки, акценты и текст рассчитываются вместе. Оттенок фона автоматически осветляется или затемняется под выбранный режим.</p></fieldset><fieldset><legend>Свет и эффекты</legend><div className="ci-appearance-options"><button type="button" className="ci-theme-toggle" aria-pressed={night&&!automatic} onClick={toggle}>{night?"☀ Светлый режим":"☾ Ночной режим"}</button><button type="button" className="ci-theme-toggle" aria-pressed={automatic} onClick={toggleAutomatic}>◐ По времени</button><button type="button" className="ci-theme-toggle" aria-pressed={!motionOff} onClick={toggleMotion}>{motionOff?"Анимация выключена":"Анимация включена"}</button><button type="button" className="ci-theme-toggle" aria-pressed={sound} onClick={toggleSound} data-no-sound>{sound?"Звуки включены":"Звуки выключены"}</button><button type="button" className="ci-theme-toggle" aria-pressed={settings.decoration} onClick={()=>commit({...settings,decoration:!settings.decoration},"decoration")}>Узоры и украшения</button><button type="button" className="ci-theme-toggle" aria-pressed={settings.livingLight} onClick={()=>commit({...settings,livingLight:!settings.livingLight},"decoration")}>Живой свет</button><button type="button" className="ci-theme-toggle" aria-pressed={holidayEnabled} onClick={toggleHoliday}>Праздничное оформление</button></div>{settings.livingLight&&<><div className="ci-light-sample" aria-hidden="true">Мягкое сияние</div><p className="ci-studio-note">{!settings.decoration?"Включи узоры и украшения, чтобы увидеть свет на странице.":motionOff?"Свет неподвижен: анимация выключена.":"Сияние реагирует на курсор и прокрутку на компьютере; на телефоне остаётся спокойным."}</p></>}</fieldset>
 {field("Формат",formats,"format")}{field("Размер текста",fonts,"font")}{field("Формы карточек",shapes,"shape")}{field("Фактура фона",patterns,"pattern")}{field("Приглашения Даниила",inviteOptions,"invite")}</div>
 <fieldset className="ci-fx-controls"><legend>Лаборатория живого дизайна</legend><div className="ci-appearance-options">{visuals.map(([id,label])=><button type="button" key={id} className="ci-theme-toggle" aria-pressed={settings.visual===id} onClick={()=>commit({...settings,visual:id},"style")}>{label}</button>)}</div><div className="ci-fx-sample" data-visual={settings.visual} style={{"--ci-fx-glow":settings.glow/100,"--ci-fx-depth":settings.depth+"deg"} as React.CSSProperties}><div className="ci-fx-sample-card"><strong>Христос в тебе</strong><small>Живой предосмотр</small></div>{settings.visual==="particles"&&<div className="ci-fx-stars" aria-hidden="true">{Array.from({length:Math.round(settings.density/4)},(_,i)=><i key={i} style={{left:(i*79+14)%100+"%",top:(i*43+9)%100+"%",animationDelay:-(i%7)+"s"}}/>)}</div>}</div><label className="ci-fx-slider">Сияние <output>{settings.glow}%</output><input type="range" min="0" max="100" value={settings.glow} onChange={e=>commit({...settings,glow:Number(e.target.value)})}/></label><label className="ci-fx-slider">Количество частиц <output>{settings.density}%</output><input type="range" min="0" max="100" value={settings.density} onChange={e=>commit({...settings,density:Number(e.target.value)})}/></label><label className="ci-fx-slider">Глубина наклона <output>{settings.depth}°</output><input type="range" min="0" max="24" value={settings.depth} onChange={e=>commit({...settings,depth:Number(e.target.value)})}/></label><div className="ci-appearance-options"><button type="button" className="ci-theme-toggle" aria-pressed={settings.scope==="all"} onClick={()=>commit({...settings,scope:"all"})}>Весь сайт</button><button type="button" className="ci-theme-toggle" aria-pressed={settings.scope===pathname} onClick={()=>commit({...settings,scope:pathname})}>Только эта страница</button></div><SpatialPreview motionOff={motionOff}/><p className="ci-studio-note">Эффекты не перекрывают текст и выключаются вместе с украшениями. На устройстве с уменьшенным движением они остаются статичными.</p></fieldset>
 <fieldset className="ci-fx-controls"><legend>Моя коллекция и обмен стилями</legend><label>Название стиля<input className="ci-fx-input" maxLength={40} value={styleName} onChange={e=>setStyleName(e.target.value)} placeholder="Например: Золотой рассвет"/></label><button type="button" className="ci-theme-toggle" onClick={addStyle}>Добавить в коллекцию</button>{saved.map(v=><div className="ci-fx-saved" key={v.name}><button type="button" className="ci-theme-toggle" onClick={()=>commit(v.style)}>{v.name}</button><button type="button" className="ci-theme-toggle" aria-label={"Убрать стиль "+v.name} onClick={()=>removeStyle(v.name)}>×</button></div>)}<label>Код для обмена<textarea className="ci-fx-input" rows={3} maxLength={32000} value={exchange} onChange={e=>setExchange(e.target.value)} placeholder="Вставь код друга или создай свой"/></label><div className="ci-appearance-options"><button type="button" className="ci-theme-toggle" onClick={exportStyle}>Создать код</button><button type="button" className="ci-theme-toggle" disabled={!exchange.trim()} onClick={importStyle}>Применить код</button><button type="button" className="ci-theme-toggle" disabled={!exchange.trim()} onClick={copyExchange}>Скопировать код</button><button type="button" className="ci-theme-toggle" disabled={!saved.length} onClick={exportCollection}>Код всей коллекции</button><button type="button" className="ci-theme-toggle" disabled={!exchange.trim()} onClick={importCollection}>Импортировать коллекцию</button></div></fieldset>
 <div className="ci-studio-actions"><button type="button" className="ci-theme-toggle" onClick={shuffle}>✧ Удиви меня</button><button type="button" className="ci-theme-toggle" onClick={savePreset}>♡ Сохранить стиль</button><button type="button" className="ci-theme-toggle" onClick={restorePreset}>Вернуть мой стиль</button><button type="button" className="ci-theme-toggle" onClick={()=>commit(DEFAULT)}>Стандартный стиль</button></div><p className="ci-studio-note" role="status">{message||"Твой выбор не влияет на других посетителей, админку и содержимое сайта."} Цветовые пары рассчитываются с контрастом не ниже 4,5:1 для текста; исходные иллюстрации и смысловые цвета статусов сохраняются.</p>
 </div></div></details></div>}{ready&&<SeasonalCelebration enabled={holidayEnabled} management={admin} home={pathname==="/"}/>}</>
}
// Opt-in WebGL preview; render only on demand and dispose on close.
function SpatialPreview({motionOff}:{motionOff:boolean}){
 const [open,setOpen]=useState(false),[angle,setAngle]=useState(25),[failed,setFailed]=useState(false)
 const canvas=useRef<HTMLCanvasElement>(null),draw=useRef<((a:number)=>void)|null>(null),angleRef=useRef(angle)
 const reduce=useReducedMotion()
 useEffect(()=>{angleRef.current=angle;draw.current?.(angle)},[angle])
 useEffect(()=>{
  if(!open)return
  let cancelled=false,cleanup=()=>{}
  setFailed(false)
  import("three").then(T=>{
   if(cancelled||!canvas.current)return
   const renderer=new T.WebGLRenderer({canvas:canvas.current,alpha:true,antialias:true})
   const geometry=new T.TorusGeometry(1,.27,20,64),core=new T.SphereGeometry(.55,24,16)
   const material=new T.MeshStandardMaterial({color:0xc9a4f0,roughness:.36,metalness:.35}),gold=new T.MeshStandardMaterial({color:0xf4ca87,roughness:.4,metalness:.2})
   const scene=new T.Scene(),camera=new T.PerspectiveCamera(42,1.8,.1,30),group=new T.Group()
   camera.position.z=5.5
   group.add(new T.Mesh(geometry,material),new T.Mesh(core,gold));scene.add(group,new T.AmbientLight(0xffffff,1.6))
   const light=new T.DirectionalLight(0xffffff,3);light.position.set(3,4,5);scene.add(light)
   renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));renderer.setSize(360,200,false)
   const render=(a:number)=>{group.rotation.set(.35,a*Math.PI/180,0);renderer.render(scene,camera)}
   draw.current=render;render(angleRef.current)
   cleanup=()=>{draw.current=null;geometry.dispose();core.dispose();material.dispose();gold.dispose();renderer.dispose()}
  }).catch(()=>{if(!cancelled)setFailed(true)})
  return()=>{cancelled=true;cleanup()}
 },[open])
 return <div style={{display:"grid",gap:10}}><button type="button" className="ci-theme-toggle" aria-expanded={open} onClick={()=>setOpen(v=>!v)}>{open?"Закрыть 3D-предосмотр":"Открыть 3D-предосмотр"}</button>{open&&<motion.div initial={reduce||motionOff?false:{opacity:0,y:8}} animate={{opacity:1,y:0}} transition={{duration:reduce||motionOff?0:.22}} style={{display:"grid",gap:12,border:"1px solid var(--line)",borderRadius:18,padding:12,background:"var(--card)"}}>{failed?<p role="status">На этом устройстве 3D недоступно. Обычные эффекты продолжают работать.</p>:<><canvas ref={canvas} aria-label="Объёмная композиция из кольца и сферы" role="img" style={{width:"100%",maxWidth:360,aspectRatio:"9 / 5",margin:"auto"}}/><label className="ci-fx-slider">Поворот 3D <output>{angle}°</output><input type="range" min="-180" max="180" value={angle} onChange={e=>setAngle(Number(e.target.value))}/></label></>}</motion.div>}</div>
}
