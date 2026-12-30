"use client"

export default function SkipToContent(){
 return <button type="button" className="ci-skip-content" data-ci-skip-content="300" onClick={()=>{
  const main=document.querySelector<HTMLElement>("main:not([hidden]),[role=main]:not([hidden])")
  if(!main)return
  if(!main.hasAttribute("tabindex"))main.setAttribute("tabindex","-1")
  main.focus({preventScroll:true})
  main.scrollIntoView({block:"start",behavior:"instant"})
 }}>Перейти к содержанию</button>
}
