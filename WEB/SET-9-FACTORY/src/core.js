(function(root){
'use strict';
const FEATURES=['A','B','C','D'];
const bit=(p,i)=>(p>>i)&1;
const worlds={
 capsule:{name:'Капсулы',yes:['Красные','С кольцом','Крупные','С меткой'],no:['Бирюзовые','Без кольца','Малые','Без метки']},
 crystal:{name:'Кристаллы',yes:['Янтарные','В оправе','Крупные','С меткой'],no:['Синие','Без оправы','Малые','Без метки']},
 drone:{name:'Дроны',yes:['Фиолетовые','С контуром','Крупные','С меткой'],no:['Зелёные','Без контура','Малые','Без метки']}
};
const levels=[
 {id:1,title:'Первый конвейер',world:'capsule',k:1,rule:p=>bit(p,0),brief:'Соберите все прибывшие капсулы в U. Найдите отмеченные маяками цели и включите первый датчик.'},
 {id:2,title:'Двойная защита',world:'capsule',k:2,rule:p=>bit(p,0)&&bit(p,1),brief:'Одного датчика уже недостаточно. Расширьте станцию и изучите группы.'},
 {id:3,title:'Два пути',world:'capsule',k:2,rule:p=>bit(p,0)||bit(p,1),brief:'Новая партия. Исследуйте цели и настройте выходы сортировщика.'},
 {id:4,title:'Отсечение',world:'crystal',k:2,rule:p=>bit(p,0)&&!bit(p,1),brief:'Станция принимает кристаллы. Привычные датчики получили новые визуальные признаки.'},
 {id:5,title:'Перекрёстный сигнал',world:'crystal',k:2,rule:p=>bit(p,0)!==bit(p,1),brief:'Соберите маршруты по результатам анализа. Машина сама назовёт операцию.'},
 {id:6,title:'Скрытый параметр',world:'crystal',k:3,rule:p=>(bit(p,0)||bit(p,1))&&!bit(p,2),brief:'Новые объекты выглядят одинаковыми для старых датчиков. Найдите, какая информация отсутствует.'},
 {id:7,title:'Три канала',world:'drone',k:3,rule:p=>bit(p,0)+bit(p,1)+bit(p,2)>=2,brief:'Смена среды: теперь сортируем дроны. Сравните результаты на трёх датчиках.'},
 {id:8,title:'Станция автоматики',world:'drone',k:4,rule:p=>(bit(p,0)&&bit(p,1))||(bit(p,2)&&!bit(p,3)),brief:'Последний производственный контракт. Добавьте четвёртый датчик и испытайте машину на новом потоке.'},
 {id:9,title:'Аварийный аудит',world:'drone',k:3,rule:p=>bit(p,0),audit:true,brief:'Даже полный комплект датчиков может не различать две цели. Если точная машина невозможна, остановите производство и оформите акт.'},
 {id:10,title:'Свободная лаборатория',world:'capsule',k:3,rule:p=>bit(p,0)!==bit(p,1),lab:true,brief:'Выберите свою цель T кликами по объектам. Стройте любые машины, сравнивайте, изучайте их операции.'}
];
function rng(seed){let s=seed>>>0;return ()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;};}
function shuffled(arr,r){for(let i=arr.length-1;i>0;i--){let j=Math.floor(r()*(i+1));[arr[i],arr[j]]=[arr[j],arr[i]];}return arr;}
function makeObjects(level,variant=0,production=false){
 const r=rng(18761+Math.imul(level.id,991)+Math.imul(variant,7919)+(production?137927:0));const n=1<<level.k;
 // Every possible pattern is represented. Audit has at least two copies for each pattern.
 const copies=production?Math.max(1,Math.floor(20/n)):Math.max(2,Math.floor(16/n));
 let patterns=[];for(let p=0;p<n;p++)for(let i=0;i<copies;i++)patterns.push(p);
 if(production)while(patterns.length<Math.max(20,n))patterns.push(Math.floor(r()*n));
 if(!production&&!level.audit&&!level.lab&&n<16)for(let i=0;i<Math.floor(n/2);i++)patterns.push(Math.floor(r()*n));
 let objs=patterns.map((p,i)=>({p,target:!!level.rule(p),id:'',_i:i}));
 if(level.audit){const conflict=objs.find(o=>o.p===1);conflict.target=!conflict.target;}
 shuffled(objs,r);return objs.map((o,i)=>({p:o.p,target:o.target,id:(production?'P':'S')+String(i+1).padStart(2,'0')}));
}
function projection(p,indices){return indices.reduce((q,i,j)=>q|(bit(p,i)<<j),0);}
function groupKey(q,indices){return indices.map((_,j)=>String(bit(q,j))).join('')||'—';}
function classify(objects,indices){
 const groups=Array.from({length:1<<indices.length},(_,q)=>({q,key:groupKey(q,indices),ids:[],targetIds:[],otherIds:[]}));
 for(const o of objects){const g=groups[projection(o.p,indices)];g.ids.push(o.id);(o.target?g.targetIds:g.otherIds).push(o.id);}
 return groups.map(g=>({...g,status:!g.ids.length?'empty':!g.targetIds.length?'other':!g.otherIds.length?'target':'mixed'}));
}
function evaluate(objects,indices,gates){const result={tp:0,tn:0,fp:0,fn:0,records:[]};for(const o of objects){let route=!!gates[projection(o.p,indices)];let cat=route?(o.target?'tp':'fp'):(o.target?'fn':'tn');result[cat]++;result.records.push({...o,route,cat});}return result;}
function recommended(groups){if(groups.some(g=>g.status==='mixed'))return null;return groups.map(g=>g.status==='target');}
const NAME2={0:'Пустое множество',1:'NOR (ни A, ни B)',2:'Разность A \\ B',3:'Дополнение B',4:'Разность B \\ A',5:'Дополнение A',6:'Симметрическая разность (XOR)',7:'NAND (не одновременно)',8:'Пересечение (AND)',9:'Эквивалентность (XNOR)',10:'Множество A',11:'Импликация B → A',12:'Множество B',13:'Импликация A → B',14:'Объединение (OR)',15:'Всё множество U'};
const FORM2=['∅','¬(a ∪ b)','a ∖ b','¬b','b ∖ a','¬a','a △ b','¬(a ∩ b)','a ∩ b','¬(a △ b)','a','¬b ∪ a','b','¬a ∪ b','a ∪ b','U'];
function minFormula(gates,indices){
 const k=indices.length,n=1<<k,labels=indices.map(i=>FEATURES[i]);let mask=0;gates.forEach((v,i)=>{if(v)mask|=1<<i;});
 const full=(1<<n)-1;
 if(mask===0)return {formula:'∅',name:'Пустое множество',mask};if(mask===full)return {formula:'U',name:'Всё множество U',mask};
 if(k===1)return {formula:mask===2?labels[0]:'¬'+labels[0],name:mask===2?'Выбор по одному признаку':'Дополнение',mask};
 if(k===2){let formula=FORM2[mask].replace(/[ab]/g,m=>labels[m==='a'?0:1]);let name=NAME2[mask].replace(/\b[AB]\b/g,m=>labels[m==='A'?0:1]);return {formula,name,mask};}
 if(gates.every((v,p)=>!!v===!!(p.toString(2).split('1').length%2===0)))return {formula:labels.join(' △ '),name:'Нечётное число признаков (XOR)',mask};
 // Enumerate all ternary implicants; exact cover via memoized search over at most 16 minterms.
 let terms=[];for(let care=0;care<n;care++)for(let val=0;val<n;val++){if(val&~care)continue;let cover=0;for(let p=0;p<n;p++)if((p&care)===val)cover|=1<<p;if(!cover||(cover&~mask))continue;
 const literals=labels.filter((_,j)=>bit(care,j)).map((s,_,a)=>s); // text uses original index below
 let words=[];for(let j=0;j<k;j++)if(bit(care,j))words.push((bit(val,j)?'':'¬')+labels[j]);
 terms.push({cover,cost:words.length,txt:words.join(' ∩ ')||'U'});}
 terms=terms.filter(t=>!terms.some(u=>u!==t&&(t.cover&u.cover)===t.cover&&u.cost<t.cost));
 const memo=new Map([[0,{cost:0,terms:[]}]]);
 function solve(rem){if(memo.has(rem))return memo.get(rem);const first=rem&-rem;let best=null;for(const t of terms){if(!(t.cover&first))continue;const sub=solve(rem&~t.cover);if(!sub)continue;const candidate={cost:sub.cost+t.cost+1,terms:[t,...sub.terms]};if(!best||candidate.cost<best.cost||(candidate.cost===best.cost&&candidate.terms.length<best.terms.length))best=candidate;}memo.set(rem,best);return best;}
 const best=solve(mask);return {formula:best.terms.map(t=>best.terms.length>1&&t.cost>1?'('+t.txt+')':t.txt).join(' ∪ '),name:'Составная операция',mask};
}
function sensorSuggestion(objects,indices,k){const curr=classify(objects,indices).filter(g=>g.status==='mixed').length;let choices=[];for(let i=0;i<k;i++)if(!indices.includes(i)){const groups=classify(objects,[...indices,i].sort((a,b)=>a-b));const mixedObjects=groups.filter(g=>g.status==='mixed').reduce((s,g)=>s+g.ids.length,0);choices.push({i,mixedObjects,mixed:groups.filter(g=>g.status==='mixed').length});}return choices.sort((a,b)=>a.mixedObjects-b.mixedObjects||a.i-b.i);}
function sampleSet(objects,indices,type,q){return objects.filter(o=>type==='U'||(type==='T'&&o.target)||(type==='sensor'&&bit(o.p,q))||(type==='atom'&&projection(o.p,indices)===q)||(type==='output'&&false));}
const api={FEATURES,worlds,levels,bit,makeObjects,projection,groupKey,classify,evaluate,recommended,minFormula,sensorSuggestion,sampleSet};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.SET9=api;
})(typeof globalThis!=='undefined'?globalThis:this);
