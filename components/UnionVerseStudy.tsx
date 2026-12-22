import notes from "@/data/union-study.json"
import styles from "./UnionVerseStudy.module.css"

type Note={verse:{id:string;ref:string;text:string;verse:number;book:number;chapter:number};start:number;end:number;meaning:string;question:string;term:string;wordMeaning:string;father:{title:string;summary:string;url:string}|null;source:string|null;contextLabel:string;passage:{verse:number;text:string}[]}
export default function UnionVerseStudy({lessonId}:{lessonId:string}){
 const entry=(notes as Record<string,{verses:Note[];related:{ref:string;reason:string;text:string}[]}>)[lessonId]
 if(!entry)return null
 return <section className={styles.study} aria-label="Разбор стихов"><h3>Разбор стихов</h3>
 {entry.verses.map(n=><article key={n.verse.id}>
  <div className={styles.verse}><h4>{n.verse.ref}</h4><p>{n.verse.text}</p></div>
  <div className={styles.meaning}><h4>Смысл в контексте</h4><p>{n.meaning}</p>
   <details><summary>Прочитать контекст · {n.contextLabel}</summary>{n.passage.map(v=><p key={v.verse}><span style={{fontWeight:v.verse===n.verse.verse?700:400}}>{v.verse}. {v.text}</span></p>)}</details>
  </div>
  {n.term&&<div className={styles.word}><h4>Слово оригинала</h4><p>{n.term}</p><p>{n.wordMeaning}</p>
   {n.source&&<a href={n.source} target="_blank" rel="noreferrer">Словарная статья</a>}</div>}
  {n.father&&<div className={styles.related}><h4>Святые отцы · пересказ</h4><p>{n.father.summary}</p><a href={n.father.url} target="_blank" rel="noreferrer">{n.father.title}</a></div>}
  <div className={styles.question}><h4>Вопрос для размышления</h4><p>{n.question}</p></div>
 </article>)}
 <div className={styles.related}><h4>Связанные места Писания</h4>{entry.related.map(r=><details key={r.ref}><summary>{r.ref} · {r.reason}</summary><p>{r.text}</p></details>)}</div>
 </section>
}
