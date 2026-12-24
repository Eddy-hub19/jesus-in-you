import type { MediaKind } from "./media-upload"
const extensions:Record<MediaKind,RegExp> = {
  photo:/\.(jpg|jpeg|png|webp)$/i,
  audio:/\.(mp3|ogg|oga|m4a|aac|wav|webm|opus)$/i,
  video:/\.(mp4|mov|webm)$/i,
}
const libraryPath=/^library\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.[a-z0-9]+$/

export function mediaStorageBucket(kind:MediaKind,path:string):string|null {
  if(!extensions[kind]?.test(path))return null
  if(libraryPath.test(path))return "site-media"
  if(kind==="photo"&&/^manual\/[0-9a-f-]{36}\.(jpg|png|webp)$/.test(path))return "telegram-media"
  if(kind==="audio"&&/^audio\/[0-9a-f-]{36}\.(mp3|ogg|oga|m4a|aac|wav|webm|opus)$/.test(path))return "audio"
  return null
}
export function attachmentName(title:string,extension:string) {
  const clean=title.replace(/[\u0000-\u001f\u007f"\\/]/g," ").trim().slice(0,100)||"material"
  return `attachment; filename="material.${extension}"; filename*=UTF-8''${encodeURIComponent(clean+"."+extension).replace(/['()*]/g,c=>"%"+c.charCodeAt(0).toString(16).toUpperCase())}`
}
export function isPostStoragePath(path:string) {
  return /^manual\/[0-9a-f-]{36}\.(jpg|png|webp)$/.test(path) ||
    /^-?\d+\/\d+\.(jpg|jpeg|png|webp|mp4|webm|mov|ogg|mp3|m4a|wav)$/.test(path)
}
export function isBlockStoragePath(path:string) {
  return /^blocks\/[0-9a-f-]{36}\.(jpg|png|webp)$/.test(path)
}
