import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {studyConnections,connectionQuestion} from '../lib/study-connections.mjs';
const notes=JSON.parse(readFileSync(new URL('../data/union-study.json',import.meta.url),'utf8'));
test('every published union lesson supports the connection map',()=>{
  assert.equal(Object.keys(notes).length,12);
  for(const [id,entry] of Object.entries(notes)){
    const map=studyConnections(entry.verses.map(v=>v.verse),entry.related);
    assert.ok(map.anchor,id);
    assert.equal(map.links.length,2,id);
    assert.ok(connectionQuestion(map),id);
    assert.equal(new Set(map.links.map(l=>l.id)).size,2,id);
  }
});
