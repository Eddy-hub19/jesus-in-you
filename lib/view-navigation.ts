type Router = {push:(href:string,options?:{scroll?:boolean})=>void}
type Transition = {skipTransition:()=>void; ready:Promise<void>; finished:Promise<void>}
type TransitionDocument = Document & {startViewTransition?:(update:()=>Promise<void>)=>Transition}
let pending:(()=>void)|null=null
let active:Transition|null=null

export function navigationCommitted() {
  const done=pending;pending=null;done?.()
}
export function navigateWithTransition(router:Router,href:string,options?:{scroll?:boolean}) {
  const doc=document as TransitionDocument
  const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches||document.documentElement.dataset.motion==="off"
  const target=new URL(href,location.href)
  if(!doc.startViewTransition||reduced||target.origin!==location.origin||
    (target.pathname===location.pathname&&target.search===location.search)) {
    router.push(href,options);return
  }
  active?.skipTransition();navigationCommitted()
  try {
    active=doc.startViewTransition(()=>new Promise<void>(resolve=>{
      let finished=false
      const finish=()=>{if(finished)return;finished=true;clearTimeout(timer);if(pending===finish)pending=null;resolve()}
      const timer=window.setTimeout(finish,1800)
      pending=finish
      router.push(href,options)
    }))
    void active.ready.catch(()=>{})
    const current=active
    void current.finished.catch(()=>{}).finally(()=>{if(active===current)active=null})
  } catch {navigationCommitted();router.push(href,options)}
}
