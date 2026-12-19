import { mdToHtml } from "@/lib/md"

export default function Story({ text }: { text: string }) {
  return <div className="prose" dangerouslySetInnerHTML={{ __html: mdToHtml(text) }} />
}
