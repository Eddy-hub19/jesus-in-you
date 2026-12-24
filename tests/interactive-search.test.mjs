import test from "node:test"
import assert from "node:assert/strict"
import { conceptSearch } from "../lib/concept-search.mjs"
import { colorHistogram, colorDistance } from "../lib/color-search.mjs"
import { multiply, rotation } from "../lib/book-scene.ts"

test("everyday wording finds related topics",()=>{
  const entries=[
    {title:"Жизнь в усыновлении",description:"Идентичность во Христе",href:"/blog/1",kind:"Статья"},
    {title:"Страх мнения людей",description:"О свободе от одобрения",href:"/blog/2",kind:"Статья"},
    {title:"История церкви",description:"Первые века",href:"/blog/3",kind:"Статья"}
  ]
  assert.equal(conceptSearch(entries,"почему я боюсь мнения людей").results[0].href,"/blog/2")
  assert.equal(conceptSearch(entries,"усыновление").results[0].href,"/blog/1")
  assert.equal(conceptSearch(entries,"как что мне").total,0)
})
test("visual palette comparison handles transparent pixels",()=>{
  const red=colorHistogram([255,0,0,255,0,0,0,0]),blue=colorHistogram([0,0,255,255])
  assert.equal(colorDistance(red,red),0)
  assert.equal(colorDistance(red,blue),1)
  assert.equal(colorHistogram([0,0,0,0]),null)
})
test("3D transforms are finite 4x4 matrices",()=>{
  const identity=rotation(0,0)
  assert.equal(identity.length,16)
  assert.deepEqual([...identity],[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1])
  const rotated=rotation(.4,.8)
  assert.ok([...rotated].every(Number.isFinite))
  assert.deepEqual([...multiply(identity,rotated)],[...rotated])
})
