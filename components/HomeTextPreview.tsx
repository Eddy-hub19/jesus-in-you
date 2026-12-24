import Link from "next/link"
import Story from "./Story"
import { readingPreview } from "@/lib/reading-preview"

export default function HomeTextPreview({ text, href, label = "Читать подробнее", alwaysLink = false, linkClass = "textlink" }: { text: string; href: string; label?: string; alwaysLink?: boolean; linkClass?: string }) {
  const preview = readingPreview(text)
  return <div className="home-text-preview">
    {preview.long ? <p>{preview.excerpt}</p> : <Story text={text} />}
    {(preview.long || alwaysLink) && <Link className={linkClass} href={href}>{label} →</Link>}
  </div>
}
