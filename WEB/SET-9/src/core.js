/* SET-9 v0.1 — deterministic set-algebra game engine. No dependencies. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.SET9=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
'use strict';
const VERSION='0.1.0', BIT={A:1,B:2,C:4}, OPS=['union','intersect','diff','xor','not'], SYM={union:'∪',intersect:'∩',diff:'∖',xor:'△',not:'¬'};
const L=(id,name,skin,k,available,target,solution,par,brief,hint,scan=true)=>({id,name,skin,k,available,target,solution,par,brief,hint,scan,energy:par+3});
// Masks here are truth-table masks, bit p represents membership pattern p (0..2^k-1).
const levels=[
 L(1,'Первый сигнал','orb',2,[],p=>p&1,'A',1,'Спаси все капсулы с золотой меткой. Попробуй фильтр A.','Фильтр A находит все голубые капсулы.'),
 L(2,'Другая частота','orb',2,[],p=>p&2,'B',1,'Теперь маяки включились у объектов с кольцом.','Фильтр B не зависит от цвета.'),
 L(3,'Двойной маяк','orb',2,['intersect'],p=>(p&3)===3,'A ∩ B',2,'Новый модуль ∩ пропускает только объекты, подходящие обоим фильтрам.','Выбери A, нажми ∩, затем B.'),
 L(4,'Общий канал','orb',2,['intersect','union'],p=>!!(p&3),'A ∪ B',2,'Нужно охватить две группы одним импульсом. Их общие объекты не удваиваются.','Начни с A. Модуль ∪ добавляет B целиком.'),
 L(5,'Чистый сигнал','orb',2,['intersect','union','diff'],p=>(p&3)===1,'A ∖ B',2,'Золотые маяки только у голубых без кольца. Остальных не зацепить.','Из A убери B модулем ∖.'),
 L(6,'Теневая зона','orb',2,['intersect','union','diff','not'],p=>!(p&1),'¬A',2,'Спасти надо тех, кого первый фильтр не видит. Новый инвертор ¬ меняет выбранное и невыбранное местами.','Выбери A и включи ¬. Вселенная U — все капсулы сектора.'),
 L(7,'Один из двух','orb',2,OPS,p=>p===1||p===2,'A △ B',2,'Открыт модуль △: оставляет объекты ровно одного из двух сигналов.','Выбери A, △, B. Общая часть исчезнет.'),
 L(8,'Зеркальная задача','crystal',2,OPS,p=>p===2,'B ∖ A',2,'Новый сектор и новая внешность. Теперь важно, в каком порядке подключены фильтры.','Попробуй B ∖ A и сравни с A ∖ B.'),
 L(9,'Третий датчик','crystal',3,OPS,p=>(p&5)===5,'A ∩ C',2,'Появился датчик C. Кольцо больше не имеет значения.','Найди общую часть A и C.'),
 L(10,'Два этапа','crystal',3,OPS,p=>!!(p&3)&&!!(p&4),'(A ∪ B) ∩ C',3,'Сначала собери два сигнала, затем пропусти их через третий фильтр.','Собери A ∪ B. Нажми ∩ и C.'),
 L(11,'Резервный канал','crystal',3,OPS,p=>(p&3)===3||!!(p&4),'(A ∩ B) ∪ C',3,'Часть капсул нуждается в двойной проверке, другая — в отдельном канале.','Сначала A ∩ B, потом ∪ C.'),
 L(12,'Снять помехи','crystal',3,OPS,p=>p===1,'(A ∖ B) ∖ C',3,'Два независимых источника помех. Отфильтруй оба.','A ∖ B, затем ∖ C. Можно также A ∖ (B ∪ C).'),
 L(13,'Сигналы дронов','drone',3,OPS,p=>!!(p&1)!==((p&6)===6),'A △ (B ∩ C)',3,'Сканер по умолчанию выключен. Предскажи сигнал или включи его для тренировки. Используй память X.','Собери B ∩ C, сохрани в X. Выбери A, △, X.',false),
 L(14,'Вне сети','drone',3,OPS,p=>!(p&3),'¬(A ∪ B)',3,'Маяки у тех, кого не видит ни A, ни B.','Собери A ∪ B и инвертируй. Это то же, что ¬A ∩ ¬B.',false),
 L(15,'Защитный контур','drone',3,OPS,p=>!!(p&3)&&!(p&4),'(A ∪ B) ∖ C',3,'Нужны сигналы A или B, но третий датчик запрещает импульс.','A ∪ B, затем ∖ C.',false),
 L(16,'Сложный фильтр','drone',3,OPS,p=>!!(p&1)&&(!!(p&2)!==!!(p&4)),'A ∩ (B △ C)',3,'Обработай два датчика, сохрани результат, затем наложи первый.','B △ C → X. Затем A ∩ X.',false),
 L(17,'Равные маршруты','orb',3,OPS,p=>!!(p&1)!==!!(p&2),'A △ B',2,'Проверь, что правила работают и при возвращении к старому облику капсул. Датчик C не влияет.','A △ B даёт то же, что (A ∖ B) ∪ (B ∖ A).',false),
 L(18,'Перекрёстные каналы','crystal',3,OPS,p=>((p&3)===3)||(!(p&1)&&!!(p&4)),'(A ∩ B) ∪ (C ∖ A)',4,'Две независимые ветви реактора. Используй память X или Y.','Собери A ∩ B → X. Затем C ∖ A, ∪ X.',false),
 L(19,'Кворум','drone',3,OPS,p=>[1,2,4].filter(b=>p&b).length>=2,'(A ∩ B) ∪ ((A ∪ B) ∩ C)',5,'Спасение разрешают любые два из трёх датчиков. Третий не мешает.','A ∩ B → X. A ∪ B, затем ∩ C, затем ∪ X.',false),
 L(20,'Финальный сигнал','crystal',3,OPS,p=>[1,2,4].filter(b=>p&b).length%2===1,'(A △ B) △ C',3,'Заключительная операция: нечётное число сигналов — один или три.','Два последовательных △. Сравни результат с правилом маяков.',false)
];
// All expressions use masks of concrete object identities, not counts. U never changes in a mission.
const maskU=n=>((1<<n)-1)>>>0;
const pop=n=>{n>>>=0;let c=0;while(n){n=(n&(n-1))>>>0;c++;}return c;};
function rng(seed){let s=seed>>>0||1;return ()=>{s^=s<<13;s^=s>>>17;s^=s<<5;return(s>>>0)/4294967296;};}
function makeBoard(id,variant=0){const l=levels[id-1];if(!l)throw Error('Unknown level');const rnd=rng(id*73856093+(variant+1)*19349663);const patterns=[];const n=1<<l.k;const copies=l.k===2?3:2;
 if(variant===0){for(let t=0;t<copies;t++)for(let p=0;p<n;p++)patterns.push(p);}else{for(let p=0;p<n;p++)patterns.push(p);while(patterns.length<n*copies)patterns.push(Math.floor(rnd()*n));}
 for(let i=patterns.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[patterns[i],patterns[j]]=[patterns[j],patterns[i]];}
 const objects=patterns.map((p,i)=>({id:i,p,decor:Math.floor(rnd()*4)}));const U=maskU(objects.length);let target=0;const sources={A:0,B:0,C:0,U};for(const o of objects){const b=1<<o.id;for(const key of ['A','B','C'])if(o.p&BIT[key])sources[key]|=b;if(l.target(o.p))target|=b;}
 return {id,variant,l,objects,U,target:target>>>0,sources};
}
const leaf=(name,mask)=>({kind:'leaf',name,mask:mask>>>0,cost:0,text:name});
function unary(op,a,U){if(op!=='not'||!a)throw Error('Invalid unary');return {kind:op,a,mask:(U^a.mask)>>>0,cost:a.cost+1,text:'¬'+(a.kind==='leaf'||a.kind==='not'?a.text:'('+a.text+')')};}
function binary(op,a,b,U){if(!a||!b||!OPS.includes(op)||op==='not')throw Error('Invalid binary');let m;switch(op){case'union':m=a.mask|b.mask;break;case'intersect':m=a.mask&b.mask;break;case'diff':m=a.mask&~b.mask;break;case'xor':m=a.mask^b.mask;break;}const wrap=x=>x.kind==='leaf'||x.kind==='not'?x.text:'('+x.text+')';return {kind:op,a,b,mask:(m&U)>>>0,cost:a.cost+b.cost+1,text:wrap(a)+' '+SYM[op]+' '+wrap(b)};}
function create(id,variant=0){const board=makeBoard(id,variant);return {board,energy:board.l.energy,rescued:0,integrity:3,shots:0,wrong:0,spent:0,hints:0,scan:board.l.scan,scanUsed:board.l.scan,firstBlind:null,status:'play',active:null,pending:null,regs:{X:null,Y:null},history:[],last:null};}
function snapshot(s){s.history.push({active:s.active,pending:s.pending,regs:{...s.regs}});if(s.history.length>100)s.history.shift();}
function source(s,name){if(s.status!=='play')return false;if(!['A','B','C','U','X','Y'].includes(name)||name==='C'&&s.board.l.k<3)return false;const b=name==='X'||name==='Y'?s.regs[name]:leaf(name,s.board.sources[name]);if(!b)return false;snapshot(s);if(s.pending){s.active=binary(s.pending,s.active,b,s.board.U);s.pending=null;}else s.active=b;return true;}
function operation(s,op){if(s.status!=='play'||!s.active||!s.board.l.available.includes(op))return false;snapshot(s);if(op==='not'){s.pending=null;s.active=unary(op,s.active,s.board.U);}else{s.pending=op;}return true;}
function saveReg(s,key){if(s.status!=='play'||!['X','Y'].includes(key)||!s.active||s.pending||s.board.id<10)return false;snapshot(s);s.regs[key]=s.active;return true;}
function undo(s){if(s.status!=='play'||!s.history.length)return false;const h=s.history.pop();s.active=h.active;s.pending=h.pending;s.regs=h.regs;return true;}
function clear(s){if(s.status!=='play')return false;snapshot(s);s.active=null;s.pending=null;return true;}
function toggleScan(s){if(s.status!=='play')return false;s.scan=!s.scan;if(s.scan)s.scanUsed=true;return true;}
function shotCost(s){return s.active?1+s.active.cost:0;}
function canFire(s){return s.status==='play'&&s.active&&!s.pending&&shotCost(s)<=s.energy&&!!(s.active.mask&~s.rescued&s.board.U);}
function fire(s){if(!canFire(s))return null;const price=shotCost(s),mask=(s.active.mask&~s.rescued&s.board.U)>>>0,good=(mask&s.board.target)>>>0,bad=(mask&~s.board.target&s.board.U)>>>0;const blind=!s.scanUsed&&s.hints===0;if(s.shots===0&&blind)s.firstBlind=bad===0&&good===s.board.target;
 s.energy-=price;s.spent+=price;s.shots++;s.rescued=(s.rescued|good)>>>0;s.wrong+=pop(bad);if(bad)s.integrity=Math.max(0,s.integrity-1);
 s.last={mask,good,bad,price,expression:s.active.text};
 if(s.rescued===s.board.target&&s.integrity>0)s.status='win';else if(s.integrity===0||s.energy===0)s.status='loss';return s.last;
}
function stars(s){if(s.status!=='win')return 0;if(s.wrong===0&&s.shots===1&&s.spent<=s.board.l.par&&s.hints===0)return 3;if(s.wrong===0)return 2;return 1;}
function report(s){return {level:s.board.id,variant:s.board.variant,stars:stars(s),shots:s.shots,spent:s.spent,wrong:s.wrong,hints:s.hints,scanUsed:s.scanUsed,firstBlind:s.firstBlind};}
// Reference parser for author QA. It is not exposed as a shortcut in the game UI.
function parse(expr,board){const toks=expr.match(/[ABCU()∪∩∖△¬]/g)||[];let i=0;function term(){let t=toks[i++];if(t==='¬')return unary('not',term(),board.U);if(t==='('){let x=seq();if(toks[i++]!==')')throw Error('Expected )');return x;}if(!['A','B','C','U'].includes(t))throw Error('Expected source');return leaf(t,board.sources[t]);}function seq(){let a=term();while(i<toks.length&&toks[i]!==')'){const token=toks[i++];let op=Object.keys(SYM).find(k=>SYM[k]===token);
 if(!op||op==='not')throw Error('Expected binary');a=binary(op,a,term(),board.U);}return a;}const a=seq();if(i!==toks.length)throw Error('Trailing token');return a;}
const freshProgress=()=>({version:1,unlocked:1,lastLevel:1,best:{},attempts:[],sound:true,labels:true,lang:'ru'});
function validateProgress(raw){const p=freshProgress();if(!raw||raw.version!==1)return p;const clamp=(x,a,b,d)=>Number.isInteger(x)?Math.max(a,Math.min(b,x)):d;p.unlocked=clamp(raw.unlocked,1,20,1);p.lastLevel=clamp(raw.lastLevel,1,p.unlocked,1);p.sound=typeof raw.sound==='boolean'?raw.sound:true;p.labels=typeof raw.labels==='boolean'?raw.labels:true;p.lang=raw.lang==='en'?'en':'ru';if(raw.best&&typeof raw.best==='object')for(let i=1;i<=20;i++){const x=raw.best[i];if(Number.isInteger(x)&&x>=1&&x<=3)p.best[i]=x;}if(Array.isArray(raw.attempts))p.attempts=raw.attempts.filter(x=>x&&Number.isInteger(x.level)&&x.level>=1&&x.level<=20&&Number.isInteger(x.stars)&&x.stars>=1&&x.stars<=3).slice(-200);return p;}
function record(p,s){if(s.status!=='win')return false;const r=report(s);p.best[r.level]=Math.max(p.best[r.level]||0,r.stars);p.unlocked=Math.min(20,Math.max(p.unlocked,r.level+1));p.lastLevel=r.level;p.attempts.push(r);p.attempts=p.attempts.slice(-200);return true;}
return {VERSION,BIT,OPS,SYM,levels,pop,maskU,makeBoard,leaf,unary,binary,create,source,operation,saveReg,undo,clear,toggleScan,shotCost,canFire,fire,stars,report,parse,freshProgress,validateProgress,record};
});
