import { mdToHtml } from "./md"

export function readingPreview(text: string) {
  const plain = mdToHtml(text).replace(/<[^>]*>/g, " ")
    .replace(/&(amp|lt|gt|quot);/g, (_, key: string) => ({amp:"&",lt:"<",gt:">",quot:'"'}[key] || ""))
    .replace(/\s+/g, " ").trim()
  if (plain.length <= 480) return { long: false, excerpt: plain }
  const first = plain.slice(0, 300)
  const sentence = [...first.matchAll(/[.!?…](?=\s|$)/g)].at(-1)?.index
  const cut = sentence !== undefined && sentence >= 130 ? first.slice(0, sentence + 1) : first.replace(/\s+\S*$/, "") + "…"
  return { long: true, excerpt: cut }
}
