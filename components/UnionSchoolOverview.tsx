import styles from "./UnionSchoolOverview.module.css"

type Lesson = {id:string;title:string}
type Props = {
  lessons: Lesson[]
  completed: string[]
  mode: "intro" | "program"
  onProgram: () => void
  onLesson: (id:string) => void
}

export default function UnionSchoolOverview({lessons,completed,mode,onProgram,onLesson}:Props) {
  const done = new Set(completed)
  const count = lessons.filter(l=>done.has(l.id)).length
  const next = lessons.find(l=>!done.has(l.id))
  const percent = lessons.length ? Math.round(count/lessons.length*100) : 0
  if(mode==="intro") return <section className={styles.hero} aria-label="Главная школа">
    <span className={styles.eyebrow}>Главная школа</span>
    <h2>Единение со Христом</h2>
    <p>От творения к новой жизни в Духе. Писание, разбор стихов и размышление.</p>
    <p className={styles.meta}>{count} из {lessons.length} уроков</p>
    <button className={styles.primary} onClick={onProgram}>Открыть программу</button>
  </section>
  return <section className={styles.program} aria-label="Программа школы">
    <h2>Единение со Христом</h2>
    <p>От творения к новой жизни в Духе</p>
    <div className={styles.progress}>
      <h3>Твой прогресс</h3>
      <p>{count} из {lessons.length} уроков · {percent}%</p>
      <progress value={count} max={lessons.length||1} aria-label="Прогресс школы"/>
    </div>
    {next&&<button className={styles.primary} onClick={()=>onLesson(next.id)}>Продолжить обучение</button>}
    <ol className={styles.lessons}>{lessons.map((l,i)=><li key={l.id}>
      <span className={styles.eyebrow}>Урок {String(i+1).padStart(2,"0")}</span>
      <h3>{l.title}</h3>
      <p className={styles.meta}>{done.has(l.id)?"Пройдено":"Для изучения"}</p>
      <button className={styles.secondary} onClick={()=>onLesson(l.id)}>Изучить урок</button>
    </li>)}</ol>
  </section>
}
