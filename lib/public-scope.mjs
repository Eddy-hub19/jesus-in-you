// Disabled product areas remain in the repository. Temporary redirects are reversible.
export const archivedPaths = ["guide","account","academy","school","discipleship","faith-foundations","journal","saved","activities","audio-bible","favorite-verses","reading-plans","verse-memory","bible","bible-atlas","bible-journey","bible-lexicon","bible-parallel","bible-people","bible-search"]
export function isPublicHref(href) {
 const path=String(href??"").split(/[?#]/)[0].split("/")[1]
 return !archivedPaths.includes(path)
}
export const publicSpaces=[
 {id:"home",href:"/",label:"Главная",short:"Главная",icon:"M3 10.5 12 3l9 7.5V21h-6v-7H9v7H3z"},
 {id:"journey",href:"/about",label:"Мой путь с Богом",short:"Мой путь",icon:"M20 21v-2a7 7 0 0 0-14 0v2M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8"},
 {id:"testimony",href:"/my-testimonies",label:"Свидетельства",short:"Истории",icon:"M12 21S3 15 3 8a5 5 0 0 1 9-3 5 5 0 0 1 9 3c0 7-9 13-9 13Z"},
 {id:"blog",href:"/blog",label:"Блог",short:"Блог",icon:"M4 3h16v18H4zM8 7h8M8 11h8M8 15h5"}
]
export function publicSpaceFor(path) {return publicSpaces.find(s=>s.href!=="/"&&(path===s.href||path.startsWith(s.href+"/")))?.id??"home"}
