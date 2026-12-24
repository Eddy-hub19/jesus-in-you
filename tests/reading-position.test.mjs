import test from "node:test"
import assert from "node:assert/strict"
import {parseReadingSettings,defaultReadingSettings,readingFraction,readingScrollTarget} from "../lib/reading-position.ts"

test("reading preferences reject unknown values",()=>{
  assert.deepEqual(parseReadingSettings(null),defaultReadingSettings)
  assert.deepEqual(parseReadingSettings({size:"extra",spacing:"wide",font:"serif"}),{size:"extra",spacing:"wide",font:"serif"})
  assert.deepEqual(parseReadingSettings({size:"invalid",spacing:2,font:"other"}),defaultReadingSettings)
})
test("reading position clamps and restores the reading viewport",()=>{
  assert.equal(readingFraction(100,2000,800),0)
  assert.equal(readingFraction(-550,2000,800),.5)
  assert.equal(readingFraction(-2000,2000,800),1)
  assert.equal(readingFraction(0,200,800),0)
  assert.equal(readingScrollTarget(500,2000,800,.5),1050)
})
