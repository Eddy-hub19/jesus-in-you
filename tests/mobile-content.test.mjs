import test from "node:test"
import assert from "node:assert/strict"
import { publicMedia } from "../lib/mobile-content.ts"
const id = "12345678-1234-1234-1234-123456789abc"
const row = item => ({ key: "media_item_" + id, value: JSON.stringify({ id, kind: "video", title: "Тема", hidden: false, ...item }) })
test("only published matching records are exposed", () => {
  assert.equal(publicMedia([row({ hidden: true }), row({ hidden: undefined }), { ...row({}), key: "wrong" }, row({ kind: "other" }), { key: "bad", value: "{" }]).length, 0)
})
test("public fields are selected and limited", () => {
  const [item] = publicMedia([row({ sermon: { scripture: "Рим. 8", minutes: 25 }, notes: "а".repeat(22000), path: "private", url: "private" })])
  assert.equal(item.sermon.notes.length, 20000)
  assert.equal(item.sermon.minutes, 25)
  assert.equal("path" in item, false)
  assert.equal("url" in item, false)
})
