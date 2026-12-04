// Типы и константы книг без серверных импортов (безопасно для клиентских компонентов).
export type BookFile = { path: string; url: string; size: number; format: "pdf" | "epub" }
export type Book = { id: string; title: string; author: string; description: string; files: BookFile[]; cover?: { path: string; url: string } }
export const MAX_BOOKS = 30
// Лимит Supabase на один файл на бесплатном тарифе — 50 МБ. Берём с небольшим запасом.
export const MAX_BOOK_MB = 49
export const MAX_BOOK_BYTES = MAX_BOOK_MB * 1024 * 1024

/** Ссылка, по которой файл именно скачивается (а не открывается во вкладке), с понятным именем. Supabase понимает ?download=. */
export const downloadUrl = (b: Book, f: BookFile) => `${f.url}?download=${encodeURIComponent(`${b.title.replace(/[\\/:*?"<>|]+/g, " ").trim() || "book"}.${f.format}`)}`
export const fileOf = (b: Book, fmt: "pdf" | "epub") => b.files.find((f) => f.format === fmt)
