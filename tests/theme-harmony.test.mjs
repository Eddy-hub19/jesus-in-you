import {test} from "node:test"
import assert from "node:assert/strict"
import {createHarmony,contrastRatio} from "../app/theme-harmony.mjs"
test("arbitrary accents and backgrounds preserve paired contrast in both modes",()=>{
 const colors=["#ffffff","#000000","#ff0000","#00ff00","#0000ff","#cccccc","#ffdd00","#e0a1ff","#104c77","#999999","#d9714e","#85e9ff"]
 for(const accent of colors)for(const background of colors)for(const night of [true,false])for(const scheme of ["analogous","mono","triad"]){
  const p=createHarmony({accent,background,night,scheme,light:"#fdf9f3",dark:"#181714"})
  for(const s of [p.page,p.card,...p.tones.map(t=>t.surface)]){
   assert.ok(contrastRatio(s,p.ink)>=7,accent)
   assert.ok(contrastRatio(s,p.muted)>=4.5,accent)
   assert.ok(contrastRatio(s,p.link)>=4.5,accent)
   assert.ok(contrastRatio(s,p.focus)>=3,accent)
  }
  for(const t of p.tones){assert.ok(contrastRatio(t.surface,t.ink)>=7);assert.ok(contrastRatio(t.surface,t.link)>=4.5)}
  assert.ok(contrastRatio(p.button,"#ffffff")>=4.5)
 }
})
