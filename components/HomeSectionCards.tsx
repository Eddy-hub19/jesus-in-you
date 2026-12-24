import SectionIcon, { type SectionIconKind } from "./SectionIcon"
import s from "./HomeSectionCards.module.css"

type Item={title:string;href:string;text:string}
const icons:Record<string,SectionIconKind>={
  "/#about":"person","/#story":"story","/ministry":"ministry","/books":"book","/blog":"blog",
  "/my-testimonies":"testimony","/topics":"path","/sermons":"ministry","/saved":"book",
  "/word":"blog","/media":"path","/questions":"contact","/#testimonies":"testimony",
  "/#connect-ministry":"contact","/worship":"path","/#support":"testimony","/#community-chat":"contact"
}
export default function HomeSectionCards({main,extra}:{main:Item[];extra:Item[]}) {
  function card(item:Item,i:number) {
    return <a key={item.href} href={item.href} className={s.card} data-color={i%3}>
      <span className={s.icon}><SectionIcon kind={icons[item.href]||"path"}/></span>
      <span className={s.copy}><strong>{item.title}</strong><span>{item.text}</span></span>
      <span className={s.arrow} aria-hidden="true">→</span>
    </a>
  }
  return <div>
    <nav className={s.grid} aria-label="Основные разделы">{main.map(card)}</nav>
    <details className={s.more}><summary>Другие разделы <span aria-hidden="true">⌄</span></summary>
      <nav className={s.grid} aria-label="Другие разделы">{extra.map((item,i)=>card(item,i+main.length))}</nav>
    </details>
  </div>
}
