export type Topic = { slug: string; title: string; description: string; words: string[]; color: string; situation?: boolean }
export const topics: Topic[] = [
  {slug:"grace",title:"Благодать",description:"Божья благодать, милость и дар спасения.",words:["благодат","милост","спасени"],color:"peach"},
  {slug:"prayer",title:"Молитва",description:"Разговор с Богом и молитвенная жизнь.",words:["молит","молить","молюсь"],color:"sky"},
  {slug:"identity",title:"Идентичность во Христе",description:"Жизнь Божьего сына и дочери во Христе.",words:["идентичност","усыновлен","сын бож","дочь бож","новое творени"],color:"violet"},
  {slug:"healing",title:"Исцеление души",description:"Надежда и Божья забота в переживаниях.",words:["исцелен","душевн","ранен","отверженн"],color:"sage"},
  {slug:"forgiveness",title:"Прощение и покаяние",description:"Покаяние, прощение и восстановление отношений.",words:["прощен","прощать","покаян","раскаян"],color:"peach"},
  {slug:"faith",title:"Вера",description:"Доверие Богу в повседневной жизни.",words:["вера","веры","верить","доверие богу","доверять богу"],color:"sky"},
  {slug:"spirit",title:"Святой Дух",description:"Личность и действие Святого Духа.",words:["святой дух","святого дух","духом святым","дары дух"],color:"violet"},
  {slug:"ministry",title:"Служение",description:"Проповедь, церковь и служение людям.",words:["служен","проповед","евангелизац"],color:"sage"},
  {slug:"fear",title:"Когда страшно мнение людей",description:"Материалы о страхе и зависимости от чужого одобрения.",words:["страх","боюсь","бояз","одобрен","мнение людей"],color:"violet",situation:true},
  {slug:"rejection",title:"Когда чувствуешь отверженность",description:"Материалы о принятии и Божьей любви.",words:["отверж","одиночеств","одинок","сиротств"],color:"peach",situation:true},
  {slug:"sorrow",title:"Когда тяжело на душе",description:"Материалы о скорби, утешении и надежде.",words:["скорб","печал","уныни","утешен","депресси"],color:"sky",situation:true},
]
export type MaterialKind = "Статья" | "Книга" | "Проповедь" | "История" | "Раздел"
export type TopicMaterial = { href: string; title: string; kind: MaterialKind; description: string; date?: string }
export function normalizeTopicText(value: string) {
  return value.toLocaleLowerCase("ru").normalize("NFC").replace(/ё/g,"е").replace(/[^\p{L}\p{N}]+/gu," ").trim()
}
export function matchesTopic(text: string, topic: Topic) {
  const normalized = normalizeTopicText(text)
  return text.toLocaleLowerCase("ru").replace(/ё/g,"е").split(/\s+/).includes(topicHashtag(topic)) || topic.words.some(word => normalized.includes(normalizeTopicText(word)))
}
export function topicBySlug(slug: string) { return topics.find(t => t.slug === slug) }
export const topicConnections: [string,string][] = [
  ["grace","identity"],["grace","forgiveness"],["grace","faith"],
  ["identity","healing"],["identity","spirit"],["identity","fear"],
  ["prayer","spirit"],["prayer","faith"],["prayer","sorrow"],
  ["healing","rejection"],["healing","sorrow"],["fear","rejection"],
  ["faith","ministry"],["spirit","ministry"],["forgiveness","healing"],
]
export function relatedTopics(slug:string) {
  const related=new Set(topicConnections.flatMap(([a,b])=>a===slug?[b]:b===slug?[a]:[]))
  return topics.filter(t=>related.has(t.slug))
}

// An explicit editorial hashtag avoids copying unrelated blog posts into the collection.
export const revelationTag="#откровения"
export function hasRevelationTag(text:string) {
  return /(?:^|[^\p{L}\p{N}_])#откровения(?![\p{L}\p{N}_])/iu.test(text)
}
export function topicHashtag(topic:Topic) {
  return "#"+topic.title.toLocaleLowerCase("ru").replace(/ё/g,"е").replace(/[^\p{L}\p{N}]+/gu,"_").replace(/_+$/,"")
}
