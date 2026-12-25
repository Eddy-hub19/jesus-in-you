export const spaces = [
  {id:"ministry",href:"/",label:"Сайт служения",short:"Служение",icon:"M3 10.5 12 3l9 7.5V21h-6v-7H9v7H3z"},
  {id:"community",href:"/account",label:"Моё пространство",short:"Мой мир",icon:"M20 21v-2a7 7 0 0 0-14 0v2M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8"},
  {id:"school",href:"/academy",label:"Школа",short:"Школа",icon:"M2 9l10-6 10 6-10 6-10-6zm4 3v6q6 5 12 0v-6"},
  {id:"bible",href:"/bible",label:"Библия",short:"Библия",icon:"M12 6c-3-2-6-2-9-1v14c3-1 6-1 9 1 3-2 6-2 9-1V5c-3-1-6-1-9 1Zm0 0v14"},
]
export function spaceFor(path,search=""){
  const view=new URLSearchParams(search).get("view")
  if(path==="/account"&&view==="bible")return "bible"
  if(path==="/academy"||path==="/school"||path==="/faith-foundations"||(path==="/account"&&view==="school"))return "school"
  if(/^\/(bible(?:-|\/|$)|audio-bible(?:\/|$)|favorite-verses(?:\/|$)|reading-plans(?:\/|$)|verse-memory(?:\/|$))/.test(path))return "bible"
  if(/^\/(account|journal|questions|community-testimonies)(?:\/|$)/.test(path))return "community"
  return "ministry"
}
export const CHAPTERS_KEY="ci-bible-chapters-read-v1"
export function parseReadChapters(value){
  if(typeof value!=="string")return []
  try{
    const list=JSON.parse(value)
    if(!Array.isArray(list))return []
    return [...new Set(list.filter(v=>typeof v==="string"&&/^(?:[1-9]|[1-5]\d|6[0-6]):(?:[1-9]|[1-9]\d|1\d\d|200)$/.test(v)))].slice(0,13200)
  }catch{return []}
}
