"use client"

import { useEffect, useRef, useState } from "react"
import { createBookRenderer, multiply, rotation, type BookRenderer, type BookColor, type Matrix } from "@/lib/book-scene"
import s from "./InteractiveBook.module.css"

// WebXR is optional and is not included in the standard TypeScript DOM types.
type Space = object
type Hit = {getPose:(space:Space)=>{transform:{matrix:Matrix}}|null}
type Frame = {getHitTestResults:(source:object)=>Hit[];getViewerPose:(space:Space)=>{views:{projectionMatrix:Matrix;transform:{inverse:{matrix:Matrix}}}[]}|null}
type Layer = {framebuffer:WebGLFramebuffer;getViewport:(view:object)=>{x:number;y:number;width:number;height:number}}
type Session = {
  requestReferenceSpace:(type:string)=>Promise<Space>;requestHitTestSource:(options:{space:Space})=>Promise<object>;
  updateRenderState:(state:{baseLayer:Layer})=>void;requestAnimationFrame:(cb:(time:number,frame:Frame)=>void)=>number;
  addEventListener:(type:string,cb:()=>void)=>void;end:()=>Promise<void>
}
type XR = {isSessionSupported:(mode:string)=>Promise<boolean>;requestSession:(mode:string,options:object)=>Promise<Session>}
type XRGlobal = typeof globalThis & {navigator:Navigator & {xr?:XR};XRWebGLLayer?:new(session:Session,gl:WebGLRenderingContext)=>Layer}

export default function InteractiveBook({title,cover}:{title:string;cover?:string}) {
  const [open,setOpen]=useState(false),[available,setAvailable]=useState(false),[ar,setAr]=useState(false),[error,setError]=useState("")
  const [color,setColor]=useState<BookColor>("sage"),[angles,setAngles]=useState({x:-.12,y:.42})
  const canvas=useRef<HTMLCanvasElement>(null),renderer=useRef<BookRenderer|null>(null),session=useRef<Session|null>(null)
  const drag=useRef<{x:number;y:number}|null>(null), anglesRef=useRef(angles),drawRef=useRef<()=>void>(()=>{})
  anglesRef.current=angles
  useEffect(()=>{
    const xr=(globalThis as XRGlobal).navigator.xr
    let live=true
    if(xr)void xr.isSessionSupported("immersive-ar").then(ok=>{if(live)setAr(ok)}).catch(()=>{})
    return ()=>{live=false}
  },[])
  useEffect(()=>{
    if(!open || !canvas.current)return
    const el=canvas.current
    let frame=0
    const redraw=()=>{if(frame)return;frame=requestAnimationFrame(()=>{frame=0;if(!session.current)renderer.current?.preview(anglesRef.current.x,anglesRef.current.y)})}
    drawRef.current=redraw
    try {
      renderer.current=createBookRenderer(el,title,cover,redraw)
      renderer.current.setColor(color);setAvailable(true);setError("");redraw()
    } catch {setAvailable(false);setError("WebGL недоступен. Ниже можно посмотреть обычную обложку.")}
    const resize=new ResizeObserver(redraw);resize.observe(el)
    return ()=>{resize.disconnect();cancelAnimationFrame(frame);void session.current?.end().catch(()=>{});session.current=null;renderer.current?.dispose();renderer.current=null}
  // Recreate only when the scene or its source changes.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  },[open,title,cover])
  useEffect(()=>{renderer.current?.setColor(color);drawRef.current()},[color,open,available])
  useEffect(()=>{drawRef.current()},[angles])
  function turn(dx:number,dy:number){setAngles(a=>({x:Math.max(-1.4,Math.min(1.4,a.x+dy)),y:a.y+dx}))}
  async function place() {
    const g=globalThis as XRGlobal,r=renderer.current
    if(!g.navigator.xr||!g.XRWebGLLayer||!r||session.current)return
    setError("")
    let active:Session|null=null
    try {
      active=await g.navigator.xr.requestSession("immersive-ar",{requiredFeatures:["hit-test"]})
      session.current=active
      const current=active
      current.addEventListener("end",()=>{session.current=null;drawRef.current()})
      const gl=r.gl as WebGLRenderingContext & {makeXRCompatible?:()=>Promise<void>}
      await gl.makeXRCompatible?.()
      const layer=new g.XRWebGLLayer(current,gl)
      current.updateRenderState({baseLayer:layer})
      const local=await current.requestReferenceSpace("local"),viewer=await current.requestReferenceSpace("viewer")
      const hit=await current.requestHitTestSource({space:viewer})
      let latest:Matrix|null=null,placed:Matrix|null=null
      current.addEventListener("select",()=>{if(latest)placed=new Float32Array(latest)})
      const render=(_time:number,frame:Frame)=>{
        if(session.current!==current)return
        current.requestAnimationFrame(render)
        if(!placed){const result=frame.getHitTestResults(hit)[0]?.getPose(local);latest=result?new Float32Array(result.transform.matrix):null}
        const pose=frame.getViewerPose(local)
        if(!pose)return
        gl.bindFramebuffer(gl.FRAMEBUFFER,layer.framebuffer);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
        const anchor=placed||latest
        if(!anchor)return
        // Model dimensions are converted to a roughly 16 × 23 cm book.
        const scale=new Float32Array([.115,0,0,0,0,.115,0,0,0,0,.115,0,0,0,0,1])
        const model=multiply(anchor,multiply(rotation(-Math.PI/2,0),scale))
        for(const view of pose.views) {
          const vp=layer.getViewport(view);gl.viewport(vp.x,vp.y,vp.width,vp.height)
          r.draw(multiply(view.projectionMatrix,multiply(view.transform.inverse.matrix,model)))
        }
      }
      current.requestAnimationFrame(render)
      setError("Наведите камеру на поверхность и коснитесь экрана, чтобы разместить книгу.")
    } catch {
      if(active)void active.end().catch(()=>{})
      session.current=null;setError("Дополненная реальность недоступна на этом устройстве или разрешение отклонено.")
    }
  }
  return <section className={s.section}>
    <button type="button" className="chip chip--sky" aria-expanded={open} onClick={()=>{setOpen(v=>!v);setError("")}}>{open?"Закрыть 3D-просмотр":"Посмотреть книгу в 3D"}</button>
    {open&&<div className={s.panel}>
      <canvas ref={canvas} className={s.canvas} tabIndex={0} aria-label="Объёмная модель книги. Стрелки поворачивают модель."
        onPointerDown={e=>{drag.current={x:e.clientX,y:e.clientY};e.currentTarget.setPointerCapture(e.pointerId)}}
        onPointerMove={e=>{if(!drag.current)return;turn((e.clientX-drag.current.x)*.012,(e.clientY-drag.current.y)*.012);drag.current={x:e.clientX,y:e.clientY}}}
        onPointerUp={()=>{drag.current=null}} onPointerCancel={()=>{drag.current=null}}
        onKeyDown={e=>{if(["ArrowLeft","ArrowRight","ArrowUp","ArrowDown"].includes(e.key)){e.preventDefault();turn(e.key==="ArrowLeft"?-.15:e.key==="ArrowRight"?.15:0,e.key==="ArrowUp"?-.15:e.key==="ArrowDown"?.15:0)}}}/>
      {!available&&(cover ? <img className={s.fallback} src={cover} alt={"Обложка: "+title}/> : <p>{title}</p>)}
      {available&&<>
        <p>Потяните модель или используйте стрелки клавиатуры.</p>
        <div className={s.controls}>
          <label>Поворот <input type="range" min={-3.14} max={3.14} step=".01" value={angles.y} onChange={e=>setAngles(a=>({...a,y:Number(e.target.value)}))}/></label>
          <label>Наклон <input type="range" min="-1.4" max="1.4" step=".01" value={angles.x} onChange={e=>setAngles(a=>({...a,x:Number(e.target.value)}))}/></label>
          <div className="chips">{(["sage","blue","violet"] as const).map((c,i)=><button key={c} className="chip" type="button" aria-pressed={color===c} onClick={()=>setColor(c)}>{["Зелёный","Синий","Фиолетовый"][i]}</button>)}</div>
          <button type="button" className="chip" onClick={()=>{setAngles({x:-.12,y:.42});setColor("sage")}}>Сбросить</button>
          {ar&&<button type="button" className="chip chip--sage" onClick={()=>void place()}>Разместить в комнате (AR)</button>}
        </div>
      </>}
      {error&&<p role="status">{error}</p>}
    </div>}
  </section>
}
