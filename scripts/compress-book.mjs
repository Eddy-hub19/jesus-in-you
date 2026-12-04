#!/usr/bin/env node
// Сжимает PDF или EPUB, чтобы файл влез в лимит Supabase (50 МБ на файл, бесплатный тариф).
//
//   npm run compress-book -- книга.pdf            → книга.min.pdf
//   npm run compress-book -- книга.epub           → книга.min.epub
//   npm run compress-book -- книга.pdf --target 40   (целевой размер в МБ, по умолчанию 45)
//   npm run compress-book -- книга.pdf --out готово.pdf
//
// PDF: нужен Ghostscript (macOS: brew install ghostscript). Пробует всё более сильное сжатие картинок,
//      пока файл не уложится в целевой размер. Текст остаётся текстом (выделяется и ищется).
// EPUB: нужны zip/unzip (есть в macOS и Linux). Картинки пережимаются через sharp (если установлен) или sips (macOS).
import { execFileSync, spawnSync } from "node:child_process"
import { existsSync, mkdtempSync, readdirSync, rmSync, statSync, copyFileSync, writeFileSync, readFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { basename, dirname, extname, join, resolve } from "node:path"

const args = process.argv.slice(2)
const opt = (n) => { const i = args.indexOf(n); return i >= 0 ? args.splice(i, 2)[1] : undefined }
const target = Number(opt("--target") ?? 45)
const outArg = opt("--out")
const input = args.find((a) => !a.startsWith("--"))
const mb = (n) => (n / 1024 / 1024).toFixed(1) + " МБ"
const die = (m) => { console.error("✗ " + m); process.exit(1) }
const has = (cmd) => spawnSync("which", [cmd]).status === 0

if (!input) die("Укажите файл: npm run compress-book -- книга.pdf")
if (!existsSync(input)) die(`Файл не найден: ${input}`)
if (!(target > 0)) die("--target должно быть числом (МБ)")
const ext = extname(input).toLowerCase()
if (ext !== ".pdf" && ext !== ".epub") die("Поддерживаются только .pdf и .epub")
const src = resolve(input)
const out = resolve(outArg ?? join(dirname(src), basename(src, ext) + ".min" + ext))
const limit = target * 1024 * 1024
const before = statSync(src).size
console.log(`Исходный файл: ${mb(before)}, цель: до ${target} МБ`)

function finish(path) {
  const size = statSync(path).size
  if (path !== out) copyFileSync(path, out)
  console.log(`\n${size < before ? "✓" : "•"} Готово: ${out}\n  ${mb(before)} → ${mb(size)} (${Math.round((1 - size / before) * 100)}% меньше)`)
  if (size > 50 * 1024 * 1024) { console.log("  ⚠ Всё ещё больше 50 МБ. Уменьшите --target или разделите книгу на части."); process.exit(2) }
  process.exit(0)
}

const work = mkdtempSync(join(tmpdir(), "book-"))
const cleanup = () => rmSync(work, { recursive: true, force: true })
process.on("exit", cleanup)

if (ext === ".pdf") {
  if (!has("gs")) die("Нужен Ghostscript: macOS `brew install ghostscript`, Linux `apt install ghostscript`")
  // от мягкого сжатия к сильному: стоп, когда уложились в цель
  const levels = [
    ["/printer", 200, "качество для печати"],
    ["/ebook", 150, "для экрана (рекомендуется)"],
    ["/ebook", 110, "экран, сильнее"],
    ["/screen", 80, "максимальное сжатие"],
  ]
  let best = null
  for (const [preset, dpi, label] of levels) {
    const tmp = join(work, `p${dpi}.pdf`)
    process.stdout.write(`→ ${label} (${dpi} dpi)… `)
    const r = spawnSync("gs", [
      "-sDEVICE=pdfwrite", "-dCompatibilityLevel=1.5", `-dPDFSETTINGS=${preset}`, "-dNOPAUSE", "-dBATCH", "-dQUIET", "-dSAFER",
      "-dDetectDuplicateImages=true", "-dCompressFonts=true", "-dSubsetFonts=true",
      "-dDownsampleColorImages=true", "-dDownsampleGrayImages=true", `-dColorImageResolution=${dpi}`, `-dGrayImageResolution=${dpi}`, `-dMonoImageResolution=${Math.max(dpi, 200)}`,
      `-sOutputFile=${tmp}`, src,
    ], { stdio: ["ignore", "ignore", "pipe"] })
    if (r.status !== 0 || !existsSync(tmp)) { console.log("ошибка: " + (r.stderr?.toString().trim().split("\n").pop() ?? "")); continue }
    const size = statSync(tmp).size
    console.log(mb(size))
    if (!best || size < best.size) best = { path: tmp, size }
    if (size <= limit) break
  }
  if (!best) die("Ghostscript не смог обработать файл (возможно, он повреждён или защищён паролем).")
  // если сжатие не помогло, оставляем исходник
  if (best.size >= before) { console.log("Файл уже оптимален, сжатие не уменьшило размер."); finish(src) }
  finish(best.path)
}

// ---------- EPUB ----------
if (!has("unzip") || !has("zip")) die("Нужны утилиты zip и unzip")
const dirx = join(work, "x")
execFileSync("unzip", ["-q", "-o", src, "-d", dirx])
let sharp = null
try { sharp = (await import("sharp")).default } catch {}
if (!sharp && !has("sips")) console.log("• Нет ни sharp, ни sips: картинки не пережимаются, только упаковка архива.")

const walk = (d) => readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(d, e.name)) : [join(d, e.name)]))
const images = walk(dirx).filter((f) => /\.(jpe?g|png)$/i.test(f))
console.log(`Картинок в книге: ${images.length}`)

async function pack(maxSide, quality) {
  for (const f of images) {
    const orig = join(work, "orig", f.slice(dirx.length)) // сжимаем всегда от оригинала
    if (!existsSync(orig)) { execFileSync("mkdir", ["-p", dirname(orig)]); copyFileSync(f, orig) }
    const isPng = /\.png$/i.test(f)
    const tmp = f + ".tmp"
    try {
      if (sharp) {
        let p = sharp(orig, { failOn: "none" }).rotate().resize({ width: maxSide, height: maxSide, fit: "inside", withoutEnlargement: true })
        p = isPng ? p.png({ compressionLevel: 9, palette: true, quality }) : p.jpeg({ quality, mozjpeg: true })
        await p.toFile(tmp)
      } else if (has("sips")) {
        const a = ["-Z", String(maxSide), orig, "--out", tmp]
        if (!isPng) a.unshift("-s", "format", "jpeg", "-s", "formatOptions", String(quality))
        execFileSync("sips", a, { stdio: "ignore" })
      } else continue
      if (statSync(tmp).size < statSync(orig).size) copyFileSync(tmp, f)
      else copyFileSync(orig, f)
    } catch { /* оставляем как есть */ } finally { rmSync(tmp, { force: true }) }
  }
  const z = join(work, "out.epub")
  rmSync(z, { force: true })
  // mimetype должен идти первым и без сжатия (требование EPUB), остальное с максимальным сжатием
  writeFileSync(join(dirx, "mimetype"), readFileSync(join(dirx, "mimetype")))
  execFileSync("zip", ["-X0q", z, "mimetype"], { cwd: dirx })
  execFileSync("zip", ["-Xr9q", z, ".", "-x", "mimetype"], { cwd: dirx })
  return z
}
const levels = [[1800, 82], [1400, 72], [1100, 62], [800, 50]]
let best = null
for (const [side, q] of levels) {
  process.stdout.write(`→ картинки до ${side}px, качество ${q}… `)
  const z = await pack(side, q)
  const size = statSync(z).size
  console.log(mb(size))
  const keepPath = join(work, `best-${side}.epub`)
  copyFileSync(z, keepPath)
  if (!best || size < best.size) best = { path: keepPath, size }
  if (size <= limit || !images.length) break
}
if (best.size >= before) { console.log("Файл уже оптимален, сжатие не уменьшило размер."); finish(src) }
finish(best.path)
