import { db } from "./supabase"
import { MAX_BOOKS, type Book, type BookFile } from "./book-types"
export { type Book }

/** Книги хранятся в site_texts под ключом "books" (отдельная таблица не нужна). */
export async function getBooks(): Promise<Book[]> {
  try {
    const { data, error } = await db().from("site_texts").select("value").eq("key", "books").maybeSingle()
    if (error) throw error
    const arr = data?.value ? JSON.parse(String(data.value)) : []
    if (!Array.isArray(arr)) return []
    return (arr as (Book & { file?: BookFile })[])
      // раньше у книги был один файл (file), теперь список files
      .map((b) => ({ ...b, files: Array.isArray(b.files) ? b.files : b.file ? [b.file] : [] }))
      .filter((b) => b?.id && b.title && b.files.some((f) => f?.url))
      .slice(0, MAX_BOOKS)
  } catch (e) {
    console.error("getBooks failed:", e instanceof Error ? e.message : e)
    return []
  }
}
