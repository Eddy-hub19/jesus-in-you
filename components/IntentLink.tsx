"use client"

import { navigateWithTransition } from "@/lib/view-navigation"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useRef, type ReactNode } from "react"

export default function IntentLink({href,children,className}:{href:string;children:ReactNode;className?:string}) {
  const router=useRouter(),sent=useRef(false)
  function warm() {
    const nav=navigator as Navigator & {connection?:{saveData?:boolean}}
    if(!sent.current&&!nav.connection?.saveData&&/^\/(?!\/)/.test(href)) {sent.current=true;router.prefetch(href)}
  }
  return <Link href={href} prefetch={false} onClick={e=>{
    if(e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return
    e.preventDefault();navigateWithTransition(router,href)
  }} onPointerEnter={warm} onFocus={warm} className={className}>{children}</Link>
}
