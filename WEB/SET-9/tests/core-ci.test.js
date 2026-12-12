'use strict';
const assert=require('node:assert/strict');
const G=require('../src/core.js');
const plans={1:['A'],2:['B'],3:['A','intersect','B'],4:['A','union','B'],5:['A','diff','B'],6:['A','not'],7:['A','xor','B'],8:['B','diff','A'],9:['A','intersect','C'],10:['A','union','B','intersect','C'],11:['A','intersect','B','union','C'],12:['A','diff','B','diff','C'],13:['B','intersect','C','>X','A','xor','X'],14:['A','union','B','not'],15:['A','union','B','diff','C'],16:['B','xor','C','>X','A','intersect','X'],17:['A','xor','B'],18:['A','intersect','B','>X','C','diff','A','union','X'],19:['A','intersect','B','>X','A','union','B','intersect','C','union','X'],20:['A','xor','B','xor','C']};
for(let a=0;a<256;a++){
 const x=G.leaf('A',a);
 assert.equal(G.unary('not',x,255).mask,255-a);
 for(let b=0;b<256;b++){
  const y=G.leaf('B',b),expected={union:0,intersect:0,diff:0,xor:0};
  for(let k=0;k<8;k++){const aa=!!(a&(1<<k)),bb=!!(b&(1<<k));if(aa||bb)expected.union|=1<<k;if(aa&&bb)expected.intersect|=1<<k;if(aa&&!bb)expected.diff|=1<<k;if(aa!==bb)expected.xor|=1<<k;}
  for(const [op,mask] of Object.entries(expected))assert.equal(G.binary(op,x,y,255).mask,mask);
 }
}
for(const l of G.levels)for(let variant=0;variant<50;variant++){
 const s=G.create(l.id,variant);
 assert.equal(new Set(s.board.objects.map(o=>o.p)).size,1<<l.k);
 for(const a of plans[l.id]){
   const ok=a.startsWith('>')?G.saveReg(s,a.slice(1)):G.OPS.includes(a)?G.operation(s,a):G.source(s,a);assert(ok);
 }
 assert.equal(s.active.mask,s.board.target);
 assert.equal(G.shotCost(s),l.par);
 assert.equal(G.fire(s).bad,0);
 assert.equal(s.status,'win');
 assert.equal(G.stars(s),3);
}
console.log('SET9_CI_PASS: 262144 binary cases, 256 complements, 1000 board variants');
