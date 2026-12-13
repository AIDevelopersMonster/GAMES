'use strict';
const assert=require('node:assert/strict');const G=require('../src/core.js');
for(let seed=0;seed<1000;seed++){
 const u=G.batch(seed),s=G.sets(u);assert.equal(u.length,12);assert.equal(new Set(s.U).size,12);assert.equal(new Set(u.map(b=>b.color+':'+b.ring)).size,6);
 for(const b of u){assert.equal(s.A.includes(b.id),b.color==='red');assert.equal(s.B.includes(b.id),b.ring);assert.equal(s.intersection.includes(b.id),b.color==='red'&&b.ring)}
 for(const second of [false,true]){const r=G.classify(u,second);const expected=second?s.intersection:s.A;const rejected=second?s.intersectionComplement:s.complement;assert.deepEqual(r.accept,expected);assert.deepEqual(r.reject,rejected);assert.equal(new Set([...r.accept,...r.reject]).size,12);assert.equal(r.accept.length+r.reject.length,12)}
 assert.deepEqual(G.sets(u.map((b,i)=>({...b,x:i*22,y:90}))),s);
 assert.deepEqual(G.batch(seed),u);
}
console.log('PASS: 1000 distinct seeded batches, 2000 complete partitions, membership invariant under relocation.');
