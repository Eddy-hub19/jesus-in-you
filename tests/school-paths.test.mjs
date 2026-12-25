import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {schoolPaths,schoolSection,schoolSummary,schoolLessonLink} from '../components/school-paths.mjs'
const catalog=JSON.parse(readFileSync(new URL('../data/academy-catalog.json',import.meta.url),'utf8'))
test('all established courses are assigned exactly once to school tracks',()=>{
 const ids=schoolPaths.flatMap(p=>p.courses)
 assert.equal(new Set(ids).size,ids.length)
 assert.deepEqual([...ids].sort(),catalog.map(c=>c.id).sort())
 const stats=schoolSummary(catalog)
 assert.equal(stats.paths.reduce((n,p)=>n+p.programCount,0),stats.courses)
 assert.equal(stats.paths.reduce((n,p)=>n+p.lessonCount,0),stats.lessons)
})
test('school links keep existing lesson and course identifiers',()=>{
 assert.equal(schoolSection({section:null,lesson:null,course:null,track:null}),'home')
 assert.equal(schoolSection({section:'bible'}),'bible')
 assert.equal(schoolSection({course:'leader-start'}),'programs')
 assert.equal(schoolSection({track:'care'}),'programs')
 assert.equal(schoolLessonLink('lesson/one'),'/academy?section=programs&lesson=lesson%2Fone')
})
