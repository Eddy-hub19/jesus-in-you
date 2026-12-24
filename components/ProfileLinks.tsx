import SectionIcon, { type SectionIconKind } from "./SectionIcon"
import s from "./ProfileLinks.module.css"

const links:{label:string;detail:string;href:string;icon:SectionIconKind}[]=[
  {label:"Моя история",detail:"Путь со Христом",href:"/#story",icon:"story"},
  {label:"Моё служение",detail:"Церковь и проповеди",href:"/ministry",icon:"ministry"},
  {label:"Мои книги",detail:"Материалы для чтения",href:"/books",icon:"book"},
  {label:"Связаться",detail:"Молитва и приглашения",href:"/#connect-ministry",icon:"contact"},
]
export default function ProfileLinks() {
  return <nav className={s.links} aria-label="Разделы обо мне">{links.map(l=><a href={l.href} key={l.href}>
    <span className={s.icon}><SectionIcon kind={l.icon}/></span><span><strong>{l.label}</strong><small>{l.detail}</small></span><span aria-hidden="true">↗</span>
  </a>)}</nav>
}
