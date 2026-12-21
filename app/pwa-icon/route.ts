import { ImageResponse } from "next/og";
import { createElement } from "react";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
export const dynamic = "force-static";
export const runtime = "nodejs";
export async function GET() {
  const png = await readFile(join(process.cwd(), "app", "icon.png"));
  return new ImageResponse(createElement("img", { src: "data:image/png;base64," + png.toString("base64"), width: 192, height: 192, style: { display: "block", objectFit: "contain" } }), { width: 192, height: 192 });
}
