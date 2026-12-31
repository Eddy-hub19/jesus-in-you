import type { MetadataRoute } from "next";
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/", name: "Христос в тебе", short_name: "Христос в тебе", description: "Личная история, свидетельства, служение и размышления о жизни со Христом.",
    start_url: "/", scope: "/", display: "standalone", lang: "ru", background_color: "#FDF9F3", theme_color: "#FDF9F3",
    icons: [
      { src: "/img/logo-heart.png", sizes: "256x256", type: "image/png", purpose: "any" },
      { src: "/icon.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/pwa-icon", sizes: "192x192", type: "image/png", purpose: "any" },
    ],
    shortcuts: [
      { name: "Мой путь с Богом", url: "/about" },
      { name: "Мои свидетельства", url: "/my-testimonies" },
      { name: "Блог", url: "/blog" },
      { name: "Медиатека", url: "/media" },
    ],
  };
}
