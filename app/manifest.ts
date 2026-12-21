import type { MetadataRoute } from "next";
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/", name: "Христос в тебе", short_name: "Христос в тебе", description: "Библия, духовное обучение, молитва, служение и христианские материалы.",
    start_url: "/", scope: "/", display: "standalone", lang: "ru", background_color: "#FDF9F3", theme_color: "#FDF9F3",
    icons: [
      { src: "/img/logo-heart.png", sizes: "256x256", type: "image/png", purpose: "any" },
      { src: "/icon.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/pwa-icon", sizes: "192x192", type: "image/png", purpose: "any" },
    ],
    shortcuts: [
      { name: "Читать Библию", url: "/audio-bible" },
      { name: "Избранные стихи", url: "/favorite-verses" },
      { name: "Запоминать Писание", url: "/verse-memory" },
      { name: "Медиатека", url: "/media" },
    ],
  };
}
