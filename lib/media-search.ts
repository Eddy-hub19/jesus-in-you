type SearchableMedia = {
  title: string
  category?: string
  description?: string
  notes?: string
  sermon?: { scripture?: string; speaker?: string; minutes?: number | null }
}

export const normalizeMediaQuery = (value: string) =>
  value.toLocaleLowerCase("ru").normalize("NFC").replace(/ё/g, "е").replace(/[.,;:!?()[\]«»]/g, " ").replace(/\s+/g, " ").trim()

export function matchesMediaQuery(item: SearchableMedia, query: string) {
  const words = normalizeMediaQuery(query).split(" ").filter(Boolean)
  const haystack = normalizeMediaQuery([
    item.title, item.category, item.description, item.sermon?.scripture, item.sermon?.speaker, item.notes,
  ].filter(Boolean).join(" "))
  return words.every(word => haystack.includes(word))
}
