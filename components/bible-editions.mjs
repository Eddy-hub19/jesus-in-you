export const RUSSIAN_EDITIONS = [
 {id:"synodal",name:"Синодальный перевод",short:"Синодальный",source:"https://github.com/seven1m/open-bibles",credit:"Open Bibles · общественное достояние"},
 {id:"rob",name:"Русская открытая Библия",short:"ROB",source:"https://git.door43.org/ru_gl/ru_ROB_usfm_text/commit/3801005a24b2e3dda1a03a7bd242f5b10e5a55b0",credit:"© 2020 Door43 World Missions Community · CC BY-SA 4.0"}
]
export const translationOf=value=>value==="rob"?"rob":"synodal"
export const editionInfo=value=>RUSSIAN_EDITIONS.find(e=>e.id===translationOf(value))
export const TRANSLATION_KEY="christinyou:bible-translation:v1"
export function passageHref(place,edition,route="/bible"){
 return `${route}?book=${place.book}&chapter=${place.chapter}&verse=${place.verse}&translation=${translationOf(edition)}`
}
export const referenceFor=(reference,edition)=>translationOf(edition)==="rob"?reference+" (ROB)":reference
export function savedReference(reference){
 const rob=/\s*\(ROB\)\s*$/i.test(reference)
 return {reference:reference.replace(/\s*\(ROB\)\s*$/i,""),translation:rob?"rob":"synodal"}
}
