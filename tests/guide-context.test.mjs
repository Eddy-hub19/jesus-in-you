import test from 'node:test'
import assert from 'node:assert/strict'
import {guideFor,guideReply} from '../lib/guide-context.mjs'
test('guide adapts to routes and sections',()=>{
  assert.equal(guideFor('/questions','prayers').title,'Молитвенные нужды')
  assert.equal(guideFor('/read/post/example').title,'Режим чтения')
  assert.equal(guideFor('/ministry-hub','timeline').label,'Фотогалерея')
  assert.equal(guideFor('/unknown').href,'/search')
})
test('local guide directs users to genuine content and never treats arbitrary input as a URL',()=>{
  const current=guideFor('/blog')
  assert.equal(guideReply('Что здесь?',current),current)
  assert.equal(guideReply('Хочу попросить о молитве',current).href,'/questions#prayers')
  assert.equal(guideReply('Где найти книгу?',current).href,'/books')
  assert.match(guideReply('https://outside.example/<script>',current).href,/^\/search\?q=/)
})
