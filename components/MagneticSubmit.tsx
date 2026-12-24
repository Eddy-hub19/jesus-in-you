"use client"

import { useRef, type ReactNode } from "react"
export default function MagneticSubmit({children}:{children:ReactNode}) {
  const button=useRef<HTMLButtonElement>(null)
  function reset(){button.current?.style.setProperty("--mx","0px");button.current?.style.setProperty("--my","0px")}
  return <button ref={button} className="magnetic-submit" type="submit"
    onPointerMove={e=>{
      if(e.pointerType!=="mouse"||matchMedia("(prefers-reduced-motion: reduce)").matches||document.documentElement.dataset.motion==="off")return
      const r=e.currentTarget.getBoundingClientRect()
      e.currentTarget.style.setProperty("--mx",(e.clientX-r.left-r.width/2)*.07+"px")
      e.currentTarget.style.setProperty("--my",(e.clientY-r.top-r.height/2)*.12+"px")
    }} onPointerLeave={reset} onBlur={reset}>{children}</button>
}
