type Kind = "person"|"story"|"ministry"|"book"|"blog"|"testimony"|"path"|"contact"
export default function SectionIcon({kind}:{kind:Kind}) {
  const paths:Record<Kind,React.ReactNode>={
    person:<><circle cx="24" cy="15" r="7"/><path d="M10 39v-3c0-7 6-12 14-12s14 5 14 12v3"/></>,
    story:<><path d="M8 33q8-11 17-8t15-14M9 39q10-8 19-6t13-10"/><circle cx="12" cy="32" r="3"/><circle cx="38" cy="12" r="3"/></>,
    ministry:<><path d="M8 25q8-8 16-2 8-6 16 2v12q-8-7-16-2-8-5-16 2zM24 23v12M24 5v13M18 10h12"/></>,
    book:<><path d="M7 12q9-4 17 2 8-6 17-2v23q-9-4-17 2-8-6-17-2zM24 14v23M12 19q5-1 9 2M27 21q4-3 9-2"/></>,
    blog:<><path d="M11 6h19l9 9v27H11zM30 6v10h9M17 23h15M17 29h15M17 35h10"/></>,
    testimony:<><path d="M24 38S8 29 8 18c0-8 10-12 16-4 6-8 16-4 16 4 0 11-16 20-16 20zM15 21l5 4 8-8"/></>,
    path:<><path d="M7 38q3-14 16-14T41 8"/><circle cx="9" cy="37" r="3"/><circle cx="24" cy="24" r="3"/><path d="m35 8 6-1-1 6"/></>,
    contact:<><path d="M7 10h34v23H21l-9 7v-7H7zM14 18h20M14 24h14"/></>
  }
  return <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[kind]}</svg>
}
export type SectionIconKind=Kind
