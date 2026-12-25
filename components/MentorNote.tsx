const poses = {
  welcome: "mentor-0.webp",
  encouragement: "mentor-1.webp",
  reading: "mentor-4.webp",
  inspiration: "mentor-5.webp",
} as const

export default function MentorNote({ pose="welcome", children }: { pose?:keyof typeof poses; children:React.ReactNode }) {
  return <aside aria-label="Подсказка Дани" style={{display:"grid",gridTemplateColumns:"clamp(54px, 22%, 88px) minmax(0, 1fr)",alignItems:"center",gap:12,padding:12,margin:"18px 0",minWidth:0,maxWidth:"100%",boxSizing:"border-box",borderRadius:22,border:"1px solid var(--line, #e8dccb)",background:"var(--card, #fffaf2)",color:"var(--ink, #332b27)"}}>
    <img src={"/academy/"+poses[pose]} alt="" width={88} height={88} loading="lazy" style={{display:"block",width:"100%",maxWidth:88,height:"auto",aspectRatio:"1",borderRadius:16,objectFit:"cover",minWidth:0}}/>
    <div style={{minWidth:0,overflowWrap:"anywhere"}}><strong>Даня · Христос в тебе</strong><div style={{lineHeight:1.5,marginTop:4}}>{children}</div></div>
  </aside>
}
