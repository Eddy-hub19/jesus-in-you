import test from "node:test"
import assert from "node:assert/strict"
import { matchesMediaQuery } from "../lib/media-search.ts"
const item = {title:"Любовь Отца", category:"Проповеди", description:"О благодати", sermon:{scripture:"Рим. 8:15", speaker:"Пётр"}}
test("finds words across fields regardless of case, order and ё", () => {
  assert.equal(matchesMediaQuery(item, "петр РИМ. 8:15"), true)
  assert.equal(matchesMediaQuery(item, " любовь благодати "), true)
  assert.equal(matchesMediaQuery(item, "любовь надежда"), false)
})
test("empty search includes all materials", () => {
  assert.equal(matchesMediaQuery({title:"Фото"}, ""), true)
})
test("finds terms in published sermon notes", () => {
  const sermon = { ...item, notes: "Усыновление и надежда" }
  assert.equal(matchesMediaQuery(sermon, "надежда усыновление"), true)
  assert.equal(matchesMediaQuery(sermon, "надежда неизвестное"), false)
})
test("accepts scripture references without punctuation", () => {
  assert.equal(matchesMediaQuery(item, "Рим 8 15"), true)
  assert.equal(matchesMediaQuery(item, "Рим. 8:15"), true)
})
