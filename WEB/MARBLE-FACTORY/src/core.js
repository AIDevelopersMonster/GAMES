(function(root,factory){if(typeof module==='object'&&module.exports)module.exports=factory();else root.Marble=factory()})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
function rng(seed){let s=seed>>>0;return ()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296}}
// U is a fixed finite batch; each marble has a distinct identity. Location is not membership.
function batch(seed=1){const r=rng(seed),p=[{color:'red',ring:false},{color:'red',ring:true},{color:'blue',ring:false},{color:'blue',ring:true},{color:'green',ring:false},{color:'green',ring:true}];const out=p.map((v,i)=>({...v,id:i+1}));for(let i=6;i<12;i++){const v=p[Math.floor(r()*p.length)];out.push({...v,id:i+1})}for(let i=out.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[out[i],out[j]]=[out[j],out[i]]}return out}
const A=b=>b.color==='red',B=b=>b.ring===true;
function route(b,second=false){return !A(b)?'rejectA':second&&!B(b)?'rejectB':'accept'}
function sets(u){return {U:u.map(b=>b.id),A:u.filter(A).map(b=>b.id),B:u.filter(B).map(b=>b.id),intersection:u.filter(b=>A(b)&&B(b)).map(b=>b.id),complement:u.filter(b=>!A(b)).map(b=>b.id),intersectionComplement:u.filter(b=>!(A(b)&&B(b))).map(b=>b.id)}}
function classify(u,second=false){const output={accept:[],reject:[],rejectA:[],rejectB:[]};for(const b of u){const d=route(b,second);if(d==='accept')output.accept.push(b.id);else{output.reject.push(b.id);output[d].push(b.id)}}return output}
return Object.freeze({batch,A,B,route,sets,classify})});
