(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.MF=factory()})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const labels={red:'красные',blue:'синие',green:'зелёные',ring:'с кольцом',plain:'без кольца',all:'все шарики'};
const ops={union:'∪',intersect:'∩',diff:'∖',xor:'△',not:'U ∖'};
function rng(seed){let s=seed>>>0;return ()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296}}
function batch(seed){const rand=rng(seed),p=['red','blue','green'].flatMap(color=>[false,true].map(ring=>({color,ring})));const a=[];for(let i=0;i<18;i++)a.push({id:`${seed}-${i+1}`,n:i+1,...p[i<6?i:Math.floor(rand()*6)]});for(let i=a.length-1;i>0;i--){const j=Math.floor(rand()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function property(key){if(!Object.hasOwn(labels,key))throw Error('unknown property');return {kind:'property',key}}
function enumeration(ids){return {kind:'ids',ids:[...new Set(ids)]}}
function combine(op,a,b){if(!Object.hasOwn(ops,op)||!a||(op!=='not'&&!b))throw Error('missing operand');return op==='not'?{kind:'op',op,a}:{kind:'op',op,a,b}}
function has(e,x){if(!e)return false;if(e.kind==='ids')return e.ids.includes(x.id);if(e.kind==='property')return e.key==='all'||(e.key==='ring'?x.ring:e.key==='plain'?!x.ring:x.color===e.key);if(e.kind!=='op')throw Error('bad expression');const a=has(e.a,x);if(e.op==='not')return !a;const b=has(e.b,x);switch(e.op){case'union':return a||b;case'intersect':return a&&b;case'diff':return a&&!b;case'xor':return a!==b;default:throw Error('bad operation')}}
function evaluate(e,u){return u.filter(x=>has(e,x)).map(x=>x.id)}
function reusable(e){return !!e&&(e.kind==='property'||(e.kind==='op'&&reusable(e.a)&&(e.op==='not'||reusable(e.b))))}
function describe(e){if(!e)return 'не определено';if(e.kind==='ids')return 'перечислением элементов';if(e.kind==='property')return 'по признаку «'+labels[e.key]+'»';return 'как результат операции над множествами'}
function expression(op,left='A',right='B'){return op==='not'?`U ∖ ${left}`:`${left} ${ops[op]} ${right}`}
function valid(e,depth=0){if(!e||depth>32||typeof e!=='object')return false;if(e.kind==='property')return Object.hasOwn(labels,e.key);if(e.kind==='ids')return Array.isArray(e.ids)&&e.ids.length<=18&&e.ids.every(x=>typeof x==='string');return e.kind==='op'&&Object.hasOwn(ops,e.op)&&valid(e.a,depth+1)&&(e.op==='not'||valid(e.b,depth+1))}
return Object.freeze({labels,ops,batch,property,enumeration,combine,has,evaluate,reusable,describe,expression,valid});
});
