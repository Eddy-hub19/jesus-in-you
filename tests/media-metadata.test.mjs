import test from "node:test"
import assert from "node:assert/strict"
import { sermonDetails } from "../lib/media-metadata.ts"

test("trims and limits sermon details", () => {
  assert.deepEqual(sermonDetails(" Рим. 8:1 ", " Даниил ", "30"), {
    scripture: "Рим. 8:1", speaker: "Даниил", minutes: 30,
  })
  assert.equal(sermonDetails("a".repeat(150), "b".repeat(120), "").scripture.length, 120)
  assert.equal(sermonDetails("", "b".repeat(120), "").speaker.length, 100)
})

test("rejects invalid durations and handles empty details", () => {
  for (const value of ["0", "601", "-1", "2.5", "abc", null]) {
    assert.equal(sermonDetails("Рим. 8", "", value).minutes, null)
  }
  assert.equal(sermonDetails("", "", ""), undefined)
  assert.equal(sermonDetails("", "", "600").minutes, 600)
})

test("sermon notes preserve paragraphs and limit length", async () => {
  const { sermonNotes } = await import("../lib/media-metadata.ts")
  assert.equal(sermonNotes("  Первая мысль\r\n\r\nВторая мысль  "), "Первая мысль\n\nВторая мысль")
  assert.equal(sermonNotes("а".repeat(21000)).length, 20000)
  assert.equal(sermonNotes(null), "")
})
