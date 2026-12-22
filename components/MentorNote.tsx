const poses = {
  welcome: "mentor-0.webp",
  encouragement: "mentor-1.webp",
  reading: "mentor-4.webp",
  inspiration: "mentor-5.webp",
} as const

export default function MentorNote({ pose="welcome", children }: { pose?:keyof typeof poses; children:React.ReactNode }) {
  return <aside style={{display:"flex",alignItems:"center",gap:16,padding:12,margin:"18px 0",borderRadius:22,border:"1px solid var(--line, #e8dccb)",background:"var(--card, #fffaf2)",color:"var(--ink, #332b27)"}}>
    <img src={"/academy/"+poses[pose]} alt="" width={88} height={88} loading="lazy" style={{borderRadius:16,objectFit:"cover",flexShrink:0}}/>
    <div><strong>Даня · Христос в тебе</strong><div style={{lineHeight:1.5,marginTop:4}}>{children}</div></div>
  </aside>
}
