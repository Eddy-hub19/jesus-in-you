import Link from "next/link"
import styles from "./MobileHomeNav.module.css"

const items = [
  { href: "/#hero", label: "Главная", path: "M3 10.5 12 3l9 7.5V21h-6v-7H9v7H3z" },
  { href: "/ministry", label: "Служение", path: "M12 21s-8-4.5-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 6.5-8 11-8 11Z" },
  { href: "/books", label: "Книги", path: "M12 6c-3-2-6-2-9-1v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1Zm0 0v14" },
  { href: "/blog", label: "Блог", path: "M5 3h14v18H5zM8 8h8M8 12h8M8 16h5" },
]

export default function MobileHomeNav() {
  return <nav className={styles.dock} aria-label="Быстрые переходы">
    {items.map((item, index) => <Link key={item.href} href={item.href} aria-current={index === 0 ? "page" : undefined}>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={item.path} /></svg>
      <span>{item.label}</span>
    </Link>)}
  </nav>
}
