import test from 'node:test'
import assert from 'node:assert/strict'
import {supportReply,SUPPORT_URL,SUPPORT_EMAIL,supportPage} from './support-answers.mjs'
test('support routes verified common questions and declines unknown questions',()=>{
 assert.equal(supportReply('не пришло письмо подтверждения').href,'/account')
 assert.equal(supportReply('Как выбрать username?').href,'/account?view=profile')
 assert.equal(supportReply('Где академия?').href,'/school')
 assert.equal(supportReply('Где Библия?').href,'/bible')
 assert.equal(supportReply('ошибка 404').href,SUPPORT_URL)
 assert.equal(supportReply('abc xyz'),null)
 assert.equal(SUPPORT_EMAIL,'hristosvtebe2003@gmail.com')
})

test('support report strips parameters, fragments and external links',()=>{
 assert.equal(supportPage('https://christinyou.vercel.app/account?token=abc#private'),'/account')
 assert.equal(supportPage('https://elsewhere.test/path?secret=token'),'')
 assert.equal(supportPage(''),'')
})
