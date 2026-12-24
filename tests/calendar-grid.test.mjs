import test from "node:test"
import assert from "node:assert/strict"
import { monthGrid,shiftMonth } from "../lib/calendar-grid.mjs"
test("calendar starts on Monday and handles leap February",()=>{
  const days=monthGrid(2024,2)
  assert.deepEqual(days.slice(0,3),[null,null,null])
  assert.equal(days[3],"2024-02-01")
  assert.ok(days.includes("2024-02-29"))
  assert.equal(days.length%7,0)
})
test("month navigation crosses year boundaries",()=>{
  assert.deepEqual(shiftMonth(2026,12,1),{year:2027,month:1})
  assert.deepEqual(shiftMonth(2026,1,-1),{year:2025,month:12})
  assert.deepEqual(monthGrid(2026,13),[])
})
