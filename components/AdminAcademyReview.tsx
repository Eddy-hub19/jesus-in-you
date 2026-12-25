type Lesson={id:string;title:string;body:string[];refs:number[][];referenceLabels:string[];practice:string;reflection:string;prayer:string;q:(string|string[]|number)[]}
type Course={id:string;title:string;lessons:Lesson[]}
export default function AdminAcademyReview({catalog,course}:{catalog:Course[];course?:string}){
 const selected=catalog.find(c=>c.id===course)??catalog[0]
 if(!selected)return <p>Каталог пока пуст.</p>
 return <section style={{display:"grid",gap:16,maxWidth:"100%",overflowWrap:"anywhere"}}>
  <header><h1>Проверка учебных материалов</h1><p>{catalog.length} программ · {catalog.reduce((n,c)=>n+c.lessons.length,0)} уроков.</p><p>Это редакционная проверка, а не утверждение богословской безошибочности. Сверяй каждый тезис с целой главой Писания, историческим контекстом и традиционным толкованием. Отсутствие проверенного источника у цитаты отцов Церкви — повод уточнить её до публикации.</p></header>
  <form action="/admin" method="get" style={{display:"flex",flexWrap:"wrap",alignItems:"end",gap:12}}><input type="hidden" name="s" value="academy-review"/><label>Программа <select name="id" defaultValue={selected.id} style={{maxWidth:"100%",padding:8,color:"var(--ink)",background:"var(--card)"}}>{catalog.map(c=><option key={c.id} value={c.id}>{c.title}</option>)}</select></label><button className="btn btn--dark" type="submit">Открыть список</button></form>
  <h2>{selected.title}</h2>
  {selected.lessons.map((l,i)=><details key={l.id} style={{padding:16,border:"1px solid var(--line)",borderRadius:16,background:"var(--card)",color:"var(--ink)"}}><summary style={{cursor:"pointer",fontWeight:700}}>{i+1}. {l.title}</summary>
   <div style={{marginBlock:12,display:"grid",gap:12}}>{l.body.map((p,j)=><p key={j}>{p}</p>)}<div><strong>Ссылки на Писание</strong><ul>{l.refs.map(([book,chapter,verse],j)=><li key={j}><a href={`/bible?book=${book}&chapter=${chapter}&verse=${verse}`} target="_blank" rel="noreferrer">{l.referenceLabels[j]||`${book} · ${chapter}:${verse}`}</a></li>)}</ul></div><div><strong>Практика:</strong> {l.practice}</div><div><strong>Размышление:</strong> {l.reflection}</div><div><strong>Молитва:</strong> {l.prayer}</div><div><strong>Проверочный вопрос</strong><p>{l.q[0]}</p>{Array.isArray(l.q[1])&&<ol>{l.q[1].map((answer,j)=><li key={j}>{answer}{l.q[2]===j?" — отмечен как верный":""}</li>)}</ol>}<p>{l.q[3]}</p></div><a href={"/academy?section=programs&lesson="+encodeURIComponent(l.id)} target="_blank" rel="noreferrer">Посмотреть урок глазами ученика →</a></div>
  </details>)}
  <p>Этот экран только просматривает каталог. Изменения уроков и отметка редакционного утверждения пока не сохраняются здесь.</p>
 </section>
}
