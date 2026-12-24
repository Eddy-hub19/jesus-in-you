import test from "node:test"
import assert from "node:assert/strict"
import { xmlEscape, feedItems, renderRss } from "../lib/rss.mjs"

test("RSS escapes XML and HTML descriptions",()=>{
  const xml=renderRss({title:"A & B",description:"Тема",site:"https://example.test",self:"https://example.test/feed.xml?x=1&y=2",items:[
    {title:"<Текст>",href:"/blog/1",description:"<script>alert(1)</script> & текст",date:"2026-12-24T12:00:00Z"}
  ]})
  assert.match(xml,/A &amp; B/)
  assert.match(xml,/&lt;Текст&gt;/)
  assert.ok(!xml.includes("<script>"))
  assert.match(xml,/&amp;lt;script&amp;gt;/)
  assert.match(xml,/Thu, 24 Dec 2026 12:00:00 GMT/)
  assert.equal(xmlEscape("a\u0000b"),"ab")
})
test("RSS sorts, deduplicates and rejects unsafe links",()=>{
  const items=[
    {title:"Old",href:"/blog/1",date:"2025-01-01"},
    {title:"New",href:"/blog/1",date:"2026-01-01"},
    {title:"Bad",href:"//evil.test",date:"2027-01-01"}
  ]
  assert.deepEqual(feedItems(items).map(i=>i.title),["New"])
})
