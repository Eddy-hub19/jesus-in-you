import test from "node:test"
import assert from "node:assert/strict"
import {readFileSync} from "node:fs"
import {approvedCatalogue,makeReview,normalizeLesson,readReviews,reviewJSON,fingerprint} from "../components/academy-review.mjs"
const catalog=JSON.parse(readFileSync(new URL("../data/academy-catalog.json",import.meta.url)))
const original=catalog[0].lessons[0],edited={...original,title:"Редакция урока"}
const row=(status,checked,lesson=edited)=>makeReview({status,checked,note:"служебная заметка",lesson},original)
test("all shipped lessons pass validation and retain references",()=>{
 for(const course of catalog)for(const l of course.lessons){const valid=normalizeLesson(l,l);assert.ok(valid,l.id);assert.deepEqual(valid.refs,l.refs,l.id)}
})
test("approval requires explicit review and valid answer/reference",()=>{
 assert.equal(row("approved",false),null)
 assert.ok(row("approved",true))
 assert.equal(row("approved",true,{...edited,referenceLabels:["нет ссылки"]}),null)
 assert.equal(row("approved",true,{...edited,q:[edited.q[0],["a","a","b","c"],0,"why"]}),null)
 assert.equal(row("approved",true,{...edited,id:"other"}),null)
})
test("backup round trip; stale and invalid approvals are never exported",()=>{
 const approved=row("approved",true)
 let records={[original.id]:approved}
 assert.deepEqual(readReviews(reviewJSON(records),catalog),{records,stale:[]})
 const exported=approvedCatalogue(catalog,records)
 assert.equal(exported[0].lessons[0].title,edited.title)
 assert.equal(exported[0].lessons.length,catalog[0].lessons.length)
 assert.equal(JSON.stringify(exported).includes("служебная заметка"),false)
 assert.equal(approvedCatalogue(catalog,{[original.id]:row("review",true)})[0].lessons[0].title,original.title)
 records={[original.id]:{...approved,source:fingerprint({...original,title:"Revision"})}}
 assert.deepEqual(readReviews(reviewJSON(records),catalog),{records:{},stale:[original.id]})
 assert.equal(approvedCatalogue(catalog,records)[0].lessons[0].title,original.title)
 assert.throws(()=>readReviews('{"version":2,"records":{}}',catalog))
 assert.throws(()=>readReviews(reviewJSON({[original.id]:{...approved,checked:false}}),catalog))
 assert.equal(catalog[0].lessons[0].title,original.title)
})
