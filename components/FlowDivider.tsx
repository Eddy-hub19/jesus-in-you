import { useId } from "react"
import s from "./FlowDivider.module.css"
export default function FlowDivider({tone}:{tone:"blue"|"green"|"violet"}) {
  const patternId="brand-pattern-"+useId().replace(/[^a-zA-Z0-9_-]/g,"")
  return <div className={s.divider} data-tone={tone} aria-hidden="true">
    <svg viewBox="0 0 1200 80" preserveAspectRatio="none" focusable="false">
      <defs><pattern id={patternId} width="120" height="48" patternUnits="userSpaceOnUse">
        <g fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
          <path d="M20 31s-9-5-9-11c0-5 6-7 9-2 3-5 9-3 9 2 0 6-9 11-9 11Z"/>
          <path d="M60 13v21m-7-14h14"/>
          <path d="M91 27q9 3 15-3l5-3 5 1-5 3q-5 10-16 7l-4 3 2-6-6-5 10 2m4-2q-2-7-9-10 9 1 14 8"/>
        </g>
      </pattern></defs>
      <rect width="1200" height="80" fill={`url(#${patternId})`} opacity=".23"/>
      <g className={s.flow} fill="none" stroke="currentColor">
        {Array.from({length:7},(_,i)=><path key={i} d={`M-20 ${37+i*3} C150 ${-22+i*4} 290 ${85+i*3} 470 ${32+i*3} S775 ${-20+i*4} 940 ${31+i*3} S1100 ${66+i*3} 1220 ${14+i*4}`} strokeWidth={i===3?1.8:1} opacity={.35+i*.07}/>)}
      </g>
    </svg>
  </div>
}
