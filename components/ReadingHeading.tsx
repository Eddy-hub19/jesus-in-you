import Link from "next/link"
import styles from "./ReadingHeading.module.css"

export default function ReadingHeading({ title, label, back, backLabel }: { title: string; label: string; back: string; backLabel: string }) {
  return <header className={styles.header}>
    <Link href={back} className={styles.back}>← {backLabel}</Link>
    <div className={styles.masthead}>
      <div className={styles.words}><p>{label}</p><h1>{title}</h1></div>
      <svg className={styles.art} viewBox="0 0 180 140" aria-hidden="true" fill="none">
        <g stroke="currentColor" strokeWidth="1.5">
          {Array.from({length: 7}, (_, i) => <ellipse key={i} cx="105" cy="68" rx={22 + i * 8} ry={17 + i * 6} transform="rotate(-25 105 68)"/>)}
          <path d="M37 111q28-40 65-42M45 102q-15-16-9-25 16 6 16 18m10-15q-9-18 1-27 12 13 8 24m-15 13q20-15 31-8-10 15-26 15" strokeLinecap="round" strokeLinejoin="round"/>
        </g>
      </svg>
    </div>
  </header>
}
