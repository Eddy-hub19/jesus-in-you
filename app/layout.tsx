import type { Metadata, Viewport } from "next"
import "./globals.css"
import { SITE_URL } from "@/lib/site"

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  openGraph: { type: "website", locale: "ru_RU", siteName: "Христос в тебе", title: "Христос в тебе — вера, жизнь, служение", description: "Личный христианский проект: свидетельство, уроки по Библии, служение, материалы и чаты." },
  twitter: { card: "summary_large_image" },
  title: "Христос в тебе — вера, жизнь, служение",
  description: "Личный христианский проект: свидетельство, уроки по Библии, служение, материалы и чаты.",
}
export const viewport: Viewport = { themeColor: "#FDF9F3" }

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link href="https://fonts.googleapis.com/css2?family=Onest:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
      </head>
      <body className="no-js" suppressHydrationWarning>
        <script dangerouslySetInnerHTML={{ __html: 'document.body.classList.remove("no-js")' }} />
        {children}
      </body>
    </html>
  )
}
