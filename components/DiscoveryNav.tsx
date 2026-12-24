import s from "./Discovery.module.css"
export default function DiscoveryNav() {
  return <nav className={s.nav} aria-label="Материалы сайта">
    {[["/topics","Карта тем"],["/sermons","Серии проповедей"],["/archive","Архив служения"],["/saved","Моя библиотека"]].map(([href,title])=><a key={href} className="chip chip--sky" href={href}>{title} →</a>)}
  </nav>
}
