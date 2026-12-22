import notes from "@/data/union-study.json"

type Note={verse:{id:string;ref:string;text:string;verse:number;book:number;chapter:number};start:number;end:number;meaning:string;question:string;term:string;wordMeaning:string;father:{title:string;summary:string;url:string}|null;source:string|null;contextLabel:string;passage:{verse:number;text:string}[]}
export default function UnionVerseStudy({lessonId}:{lessonId:string}){
 const entry=(notes as Record<string,{verses:Note[];related:{ref:string;reason:string;text:string}[]}>)[lessonId]
 if(!entry)return null
 return <section aria-label="Разбор стихов"><h3>Подробный разбор Писания</h3>
 {entry.verses.map(n=><article key={n.verse.id} style={{border:"1px solid #e8dccb",borderRadius:18,background:"#fffdf8",padding:16,margin:"12px 0"}}>
  <h4 style={{margin:"0 0 8px"}}>{n.verse.ref}</h4><p>{n.verse.text}</p>
  <strong>Смысл в контексте</strong><p>{n.meaning}</p>
  {n.term&&<p><strong>Слово оригинала</strong><br/>{n.term} · <a href={n.source||undefined} target="_blank" rel="noreferrer">Словарная статья</a><br/>{n.wordMeaning}</p>}
  <details><summary>Прочитать контекст · {n.contextLabel}</summary>{n.passage.map(v=><p key={v.verse}><span style={{fontWeight:v.verse===n.verse.verse?700:400}}>{v.verse}. {v.text}</span></p>)}</details>
  {n.father&&<p><strong>Святые отцы · пересказ</strong><br/>{n.father.summary}<br/><a href={n.father.url} target="_blank" rel="noreferrer">{n.father.title}</a></p>}
  <p><strong>Вопрос для размышления</strong><br/>{n.question}</p>
 </article>)}
 <h4>Связанные места Писания</h4>{entry.related.map(r=><details key={r.ref}><summary>{r.ref} · {r.reason}</summary><p>{r.text}</p></details>)}
 </section>
}
