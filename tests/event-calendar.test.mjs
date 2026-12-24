import test from "node:test"
import assert from "node:assert/strict"
import { validCoordinates, parseCoordinates, eventCalendar } from "../lib/event-calendar.mjs"

test("coordinates require a complete valid pair",()=>{
  assert.equal(parseCoordinates("","12"),null)
  assert.equal(parseCoordinates("91","12"),null)
  assert.equal(validCoordinates(NaN,1),false)
  assert.deepEqual(parseCoordinates("45.4","12.2"),{lat:45.4,lon:12.2})
})
test("calendar validates dates and escapes fields",()=>{
  const event={id:"abc",title:"Встреча, молитва; служение",date:"2026-12-24",time:"18:30",place:"Венеция",description:"Первая\nВторая",url:""}
  const ics=eventCalendar(event,new Date("2026-12-23T12:00:00Z"))
  assert.match(ics,/DTSTART;TZID=Europe\/Rome:20261224T183000/)
  assert.match(ics,/SUMMARY:Встреча\\, молитва\\; служение/)
  assert.match(ics,/Первая\\nВторая/)
  assert.equal(eventCalendar({...event,date:"2026-02-31"}),null)
  assert.match(eventCalendar({...event,time:""}),/DTSTART;VALUE=DATE:20261224/)
})
test("calendar folds long UTF-8 lines without breaking characters",()=>{
  const ics=eventCalendar({id:"a",title:"Я".repeat(150),date:"2026-12-24",time:"",place:"",description:"",url:""})
  assert.ok(ics.split("\r\n").every(line=>Buffer.byteLength(line,"utf8")<=75))
  assert.ok(ics.replace(/\r\n /g,"").includes("Я".repeat(150)))
})
