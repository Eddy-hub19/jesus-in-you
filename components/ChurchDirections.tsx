import styles from "./ChurchDirections.module.css"

export default function ChurchDirections({ ministryText }: { ministryText: string }) {
  // Show directions only while the published ministry text contains this address.
  if (!/Via\s+Miranese\s+217\b/i.test(ministryText)) return null
  const maps = "https://www.google.com/maps/dir/?api=1&destination=" + encodeURIComponent("Via Miranese 217, Venezia Mestre, Italia")
  return <aside className={styles.card} aria-labelledby="church-directions-title">
    <div className={styles.pin} aria-hidden="true">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7"><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.8"/></svg>
    </div>
    <div className={styles.text}>
      <p className="label">Место служения</p>
      <h3 id="church-directions-title">Любовь и исцеление</h3>
      <p>Via Miranese 217, Venezia Mestre</p>
    </div>
    <a className="btn btn--dark" href={maps} target="_blank" rel="noopener noreferrer">Построить маршрут ↗</a>
  </aside>
}
