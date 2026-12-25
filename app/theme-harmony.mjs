// Colour roles are paired by computed WCAG relative luminance, not by colour names.
const valid=c=>typeof c==="string"&&/^#[a-f0-9]{6}$/i.test(c)
const rgb=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16))
const hex=values=>"#"+values.map(v=>Math.max(0,Math.min(255,Math.round(v))).toString(16).padStart(2,"0")).join("")
export const blend=(a,b,t)=>hex(rgb(a).map((v,i)=>v+(rgb(b)[i]-v)*t))
const lum=c=>rgb(c).map(n=>n/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4).reduce((sum,v,i)=>sum+v*[.2126,.7152,.0722][i],0)
export const contrastRatio=(a,b)=>(Math.max(lum(a),lum(b))+.05)/(Math.min(lum(a),lum(b))+.05)
function safe(c,surfaces,toward,minimum=4.5){
 for(let i=0;i<100;i++){if(surfaces.every(s=>contrastRatio(c,s)>=minimum))return c;c=blend(c,toward,.095)}
 return toward
}
function hue(hexColor){
 const [r,g,b]=rgb(hexColor).map(v=>v/255),max=Math.max(r,g,b),min=Math.min(r,g,b),d=max-min
 if(d<.015)return null
 return ((max===r?(g-b)/d:max===g?(b-r)/d+2:(r-g)/d+4)*60+360)%360
}
function hsl(h,s,l){
 const c=(1-Math.abs(2*l-1))*s,x=c*(1-Math.abs((h/60)%2-1)),m=l-c/2
 const a=h<60?[c,x,0]:h<120?[x,c,0]:h<180?[0,c,x]:h<240?[0,x,c]:h<300?[x,0,c]:[c,0,x]
 return hex(a.map(v=>(v+m)*255))
}
export function createHarmony({accent,background,light,dark,night=false,scheme="analogous"}){
 const seed=valid(accent)?accent:"#b4532f",base=valid(background)?background:night?dark:light,baseColor=valid(base)?base:night?"#211b25":"#fdf9f3"
 const h=hue(seed)??hue(baseColor)??0
 const rootHue=hue(baseColor)??h
 const degrees=scheme==="mono"?[0,0,0,0,0]:scheme==="triad"?[0,120,240,30,180]:[0,28,-28,53,-53]
 const neutral=night?"#16151b":"#fcfbf8"
 // Even extreme custom background colours are normalized to the chosen luminance mode.
 const page=blend(neutral,hsl(rootHue,.45,night?.25:.79),night?.28:.12)
 const card=blend(page,night?"#ffffff":"#ffffff",night?.052:.65)
 const toward=night?"#ffffff":"#000000"
 const tones=degrees.map((delta,i)=>{
  const tint=hsl((h+delta+360)%360,scheme==="mono"?.24:.5,night?.38:.60)
  const surface=blend(card,tint,night?.235:.15+i*.015)
  return {surface,edge:blend(surface,tint,.35),ink:safe(night?"#f5f4fa":"#26232a",[surface],toward,7),link:safe(blend(tint,toward,.25),[surface],toward,4.5)}
 })
 const surfaces=[page,card,...tones.map(t=>t.surface)]
 const ink=safe(night?"#f6f1fa":"#211e28",surfaces,toward,7)
 const muted=safe(blend(ink,page,.26),surfaces,toward,4.5)
 const link=safe(seed,surfaces,toward,4.5)
 const button=safe(hsl(h,.52,.45),["#ffffff"],"#000000",4.5)
 const focus=safe(seed,surfaces,toward,3)
 return {page,card,ink,muted,link,button,focus,tones,edge:blend(page,ink,.2)}
}
