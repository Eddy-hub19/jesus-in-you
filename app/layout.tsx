import type { Metadata, Viewport } from "next"
import "./globals.css"
import "./visual-effects.css"
import ReadingSettings from "./ReadingSettings"
import Script from "next/script"
import { Suspense } from "react"
import SiteDock from "@/components/SiteDock"
import { ListeningProvider } from "@/components/ListeningPlayer"
import { SITE_URL } from "@/lib/site"
import DelightfulDetails from "@/components/DelightfulDetails"
import DaniilGuide from "@/components/DaniilGuide"
import SkipToContent from "@/components/SkipToContent"
import AdventureCheckpoint from "@/components/AdventureCheckpoint"

const TITLE = "Христос в тебе — вера, жизнь, служение"
const DESC = "Личный сайт Даниила «Христос в тебе». История веры, служение, христианские книги, свидетельства и размышления о жизни со Христом."

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: TITLE, template: "%s — Христос в тебе" },
  description: DESC,
  applicationName: "Христос в тебе",
  keywords: ["христианство", "Библия", "вера", "свидетельство", "служение", "христианский блог", "христианские книги"],
  robots: { index: true, follow: true, googleBot: { index: true, follow: true, "max-image-preview": "large", "max-snippet": -1, "max-video-preview": -1 } },
  openGraph: { type: "website", locale: "ru_RU", siteName: "Христос в тебе", title: TITLE, description: DESC },
  twitter: { card: "summary_large_image", title: TITLE, description: DESC },
}
export const viewport: Viewport = { themeColor: "#FDF9F3" }

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "WebSite", "@id": `${SITE_URL}/#website`, url: SITE_URL, name: "Христос в тебе", description: DESC, inLanguage: "ru-RU" },
    { "@type": "Organization", "@id": `${SITE_URL}/#org`, url: SITE_URL, name: "Христос в тебе", logo: `${SITE_URL}/img/logo-heart.png` },
  ],
}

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
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        <SkipToContent />
        <ReadingSettings />
        <ListeningProvider>
          <Suspense fallback={null}><AdventureCheckpoint/></Suspense>
          {children}
          <Suspense fallback={null}><SiteDock/><DaniilGuide/></Suspense>
        </ListeningProvider>
        <DelightfulDetails />
        <Script src="/main.js" strategy="afterInteractive"/>
      </body>
    </html>
  )
}
