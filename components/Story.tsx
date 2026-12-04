import { mdToHtml } from "@/lib/md"

// Текст из админки: абзацы, «## заголовок», «> цитата», «- пункт», «1. пункт», **жирный**, *курсив*, [ссылка](https://…).
// Стих из Библии без «> » (в кавычках со ссылкой и т.п.) оформляется цитатой автоматически.
export default function Story({ text }: { text: string }) {
  return <div className="prose" dangerouslySetInnerHTML={{ __html: mdToHtml(text) }} />
}
