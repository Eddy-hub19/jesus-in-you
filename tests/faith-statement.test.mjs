import test from "node:test"
import assert from "node:assert/strict"
import {readFileSync} from "node:fs"
import {faithGroups,bibleHref} from "../lib/faith-statement.mjs"
import {sitePages,searchSite} from "../lib/site-search.mjs"
import {guideFor,guideReply} from "../lib/guide-context.mjs"
const catalog=JSON.parse(readFileSync(new URL("../data/academy-catalog.json",import.meta.url),"utf8"))
test("faith statement has 12 distinct topics, valid scripture references and connected study links",()=>{
 assert.equal(faithGroups.length,4)
 const topics=faithGroups.flatMap(g=>g.items)
 assert.equal(topics.length,12)
 assert.equal(new Set(topics.map(t=>t.id)).size,12)
 for(const t of topics){
  assert.ok(t.refs.length>=2)
  for(const ref of t.refs){assert.ok(ref.book>=1&&ref.book<=66&&ref.chapter>=1&&ref.verse>=1);assert.equal(bibleHref(ref),`/bible?book=${ref.book}&chapter=${ref.chapter}&verse=${ref.verse}`)}
  if(t.href.startsWith("/academy?")) assert.ok(catalog.some(c=>c.id===new URL(t.href,"https://example.test").searchParams.get("course")),t.href)
  else assert.match(t.href,/^\/topics\//)
 }
})
test("faith is discoverable in search and context guide",()=>{
 assert.ok(sitePages.some(x=>x.href==="/faith"))
 assert.equal(searchSite(sitePages,"во что я верю").results[0].href,"/faith")
 assert.equal(guideFor("/faith").title,"Во что я верю")
 assert.equal(guideReply("Во что ты веришь?",guideFor("/")).href,"/faith")
})
