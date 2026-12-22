export const MEDIA_MAX_BYTES = 50 * 1024 * 1024
export const MEDIA_BUCKET = "site-media"
export const MEDIA_EXT = {
  photo: ["jpg", "jpeg", "png", "webp"],
  audio: ["mp3", "ogg", "oga", "m4a", "aac", "wav", "webm", "opus"],
  video: ["mp4", "mov", "webm"],
} as const
export type MediaKind = keyof typeof MEDIA_EXT
export const MEDIA_MIME: Record<string, string> = {
  jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", webp: "image/webp",
  mp3: "audio/mpeg", ogg: "audio/ogg", oga: "audio/ogg", m4a: "audio/mp4",
  aac: "audio/aac", wav: "audio/wav", opus: "audio/opus", mp4: "video/mp4", mov: "video/quicktime",
}
export function mediaExtension(kind: MediaKind, name: string): string | null {
  const ext = name.split(".").pop()?.toLowerCase() ?? ""
  return (MEDIA_EXT[kind] as readonly string[]).includes(ext) ? ext : null
}
export function mediaContentType(kind: MediaKind, ext: string): string {
  return ext === "webm" ? (kind === "video" ? "video/webm" : "audio/webm") : MEDIA_MIME[ext] ?? "application/octet-stream"
}
export const LIBRARY_PATH = /^library\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.[a-z0-9]+$/
