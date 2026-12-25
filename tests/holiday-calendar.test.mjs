import {test} from "node:test"
import assert from "node:assert/strict"
import {holidayFor,easterSunday} from "../components/holiday-calendar.mjs"
const at=(y,m,d)=>new Date(y,m-1,d,12)
test("fixed holiday periods automatically begin and end",()=>{
 for(const d of [24,25,26]) assert.equal(holidayFor(at(2026,12,d)),"christmas")
 for(const d of [23,27,30]) assert.equal(holidayFor(at(2026,12,d)),null)
 assert.equal(holidayFor(at(2026,12,31)),"newyear")
 assert.equal(holidayFor(at(2027,1,1)),"newyear")
 assert.equal(holidayFor(at(2027,1,2)),"newyear")
 assert.equal(holidayFor(at(2027,1,3)),null)
 assert.equal(holidayFor(at(2027,1,6)),"epiphany")
})
test("Gregorian Easter and movable observances work across years",()=>{
 assert.deepEqual(easterSunday(2026),{month:4,day:5})
 assert.deepEqual(easterSunday(2027),{month:3,day:28})
 assert.deepEqual(easterSunday(2028),{month:4,day:16})
 assert.equal(holidayFor(at(2027,3,21)),"palm")
 assert.equal(holidayFor(at(2027,3,26)),"goodfriday")
 assert.equal(holidayFor(at(2027,3,28)),"easter")
 assert.equal(holidayFor(at(2027,3,29)),"easter")
 assert.equal(holidayFor(at(2027,3,30)),null)
 assert.equal(holidayFor(at(2027,5,6)),"ascension")
 assert.equal(holidayFor(at(2027,5,16)),"pentecost")
})
