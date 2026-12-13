'use strict';
const assert=require('node:assert/strict'),G=require('../src/core.js');
let cases=0;
for(let seed=0;seed<1000;seed++){
 const u=G.batch(seed);assert.equal(u.length,18);assert.equal(new Set(u.map(x=>x.id)).size,18);assert.equal(new Set(u.map(x=>x.color+':'+x.ring)).size,6);
 assert.deepEqual(G.batch(seed),u);assert.equal(G.evaluate(G.property('all'),u).length,18);
 const defs=Object.keys(G.labels).map(G.property);defs.push(G.enumeration([]),G.enumeration(u.filter((_,i)=>i%3===0).map(x=>x.id)));
 for(const a of defs){const A=new Set(G.evaluate(a,u));assert.equal(G.evaluate(G.combine('not',a),u).length,18-A.size);assert.deepEqual(G.evaluate(a,u.map(x=>({...x,pos:'tray'}))),G.evaluate(a,u));for(const b of defs){const B=new Set(G.evaluate(b,u));for(const [op,test] of Object.entries({union:(a,b)=>a||b,intersect:(a,b)=>a&&b,diff:(a,b)=>a&&!b,xor:(a,b)=>a!==b})){const e=G.combine(op,a,b);assert.deepEqual(G.evaluate(e,u),u.filter(x=>test(A.has(x.id),B.has(x.id))).map(x=>x.id));assert.equal(G.reusable(e),G.reusable(a)&&G.reusable(b));assert(G.valid(e));cases++}}}
 const nested=G.combine('intersect',G.combine('union',G.property('red'),G.property('green')),G.property('ring'));assert.deepEqual(G.evaluate(nested,u),u.filter(x=>(x.color==='red'||x.color==='green')&&x.ring).map(x=>x.id));assert(G.reusable(nested));
 assert.equal(G.evaluate(G.enumeration(u.map(x=>x.id)),G.batch(seed+1)).length,0);
}
assert(!G.valid({kind:'property',key:'bad'}));assert(!G.reusable(G.enumeration([])));assert(!G.reusable(G.combine('not',G.enumeration([]))));
console.log(`PASS: 1000 batches, ${cases} binary cases, complements, nesting, stable identities and cross-batch rules`);
