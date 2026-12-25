import type { NextConfig } from "next"

const supa = process.env.SUPABASE_URL ? new URL(process.env.SUPABASE_URL).origin : "https://*.supabase.co"

const academySupabase = "https://dkfbkahisemwlzmyptvn.supabase.co"

const csp = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline'",
  "style-src 'self' 'unsafe-inline' https://fonts.googleapis.com",
  "font-src 'self' https://fonts.gstatic.com",
  `img-src 'self' data: blob: ${supa}`,
  `media-src 'self' blob: ${supa}`,
  `connect-src 'self' ${supa} ${academySupabase} https://nfzvnazymdxftwqwirja.supabase.co`,
  "object-src 'none'",
  "frame-src 'self' https://www.youtube-nocookie.com",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  "upgrade-insecure-requests",
].join("; ")

const secure = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
  ...(process.env.NODE_ENV === "production" ? [{ key: "Content-Security-Policy", value: csp }] : []),
]

const tiktokFrameCsp = [
  "default-src 'none'",
  "script-src 'self' https://www.tiktok.com/embed.js",
  "style-src 'unsafe-inline'",
  "frame-src https://www.tiktok.com",
  "connect-src https://www.tiktok.com",
  "img-src data: https://www.tiktok.com",
  "base-uri 'none'",
  "form-action 'none'",
  "frame-ancestors 'self'",
  "sandbox allow-scripts allow-popups allow-popups-to-escape-sandbox",
].join("; ")

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async redirects() {
    return [
      {source:"/account",has:[{type:"query",key:"view",value:"bible"}],destination:"/bible",permanent:false},
      {source:"/school",destination:"/academy",permanent:false},
      {source:"/account",has:[{type:"query",key:"view",value:"school"}],destination:"/academy?section=programs",permanent:false},
      {source:"/faith-foundations",destination:"/academy?section=programs&course=new",permanent:false},
    ]
  },
  async headers() {
    return [
      { source: "/:path*", headers: secure },
      { source: "/tiktok-feed.html", headers: [
        { key: "X-Frame-Options", value: "SAMEORIGIN" },
        { key: "Content-Security-Policy", value: tiktokFrameCsp },
        { key: "Referrer-Policy", value: "no-referrer" },
      ] },
      { source: "/admin", headers: [{ key: "Cache-Control", value: "no-store" }, { key: "X-Robots-Tag", value: "noindex, nofollow" }] },
    ]
  },
}
export default nextConfig
