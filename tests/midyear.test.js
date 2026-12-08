import {test} from 'node:test';
import assert from 'node:assert/strict';
import {questions as exam,topics as examTopics,checkAnswer as checkExam,meta as examMeta} from '../games/midyear-exam/config.js';
import {questions as prac,topics as pracTopics,checkAnswer as checkPrac,meta as pracMeta} from '../games/midyear-practice/config.js';

// התשובות כאן נלקחו ממחוון המורה שבקבצי המבחן (גרסה א׳ וב׳), לא מהקוד של המשחק.
const key={
 'a-1א':377885,'a-1ב':700061,'a-1ג':700000,'a-2א':524222,'a-2ב':354232,'a-2ג':324635,
 'a-3א':165230,'a-3ב':135625,'a-3ג':6680,'a-4א':55000,'a-4ב':150000,'a-4ג':500000,'a-4ד':1550,
 'a-5א1':[3,8],'a-5ב1':[2,5],'a-5ג':5,'a-6א':[5,9],'a-6ג':[7,10],'a-8א1':[3,8],'a-8א2':[5,8],'a-8ב1':[5,8],'a-8ב2':[4,5],'a-8ב3':[3,7],
 'a-9א':'נכון','a-9ב':'לא נכון','a-9ג':'נכון','a-9ד':'נכון','a-10א':6,'a-10ב':'ישרה','a-11א':[1,2,4,6],'a-11ב':[2,4],'a-11ג':'נכון',
 'a-12א1':'מקבילים','a-12א2':'מאונכים','a-12א3':'לא מקבילים ולא מאונכים','a-12א4':'מאונכים',
 'b-1א':565785,'b-1ב':700102,'b-1ג':500000,'b-2א':526333,'b-2ב':432575,'b-2ג':314677,
 'b-3א':234230,'b-3ב':184235,'b-3ג':7755,'b-4א':36000,'b-4ב':200000,'b-4ג':700000,'b-4ד':2400,
 'b-5א1':[5,6],'b-5ב1':[1,4],'b-5ג':3,'b-6א':[4,7],'b-6ג':[3,9],'b-8א1':[4,10],'b-8א2':[6,10],'b-8ב1':[7,9],'b-8ב2':[1,4],'b-8ב3':[7,12],
 'b-9א':'נכון','b-9ב':'נכון','b-9ג':'לא נכון','b-9ד':'נכון','b-10א':9,'b-10ב':[4,4],'b-10ג':'נכון','b-10ד':'נכון','b-11א':[1,3,5],'b-11ב':[1,5],'b-11ג':'נכון',
 'b-12א1':'מאונכים','b-12א2':'מקבילים','b-12א3':'לא מקבילים ולא מאונכים','b-12א4':'מאונכים'
};
const byId=(l,id)=>l.find(q=>q.id===id);

test('exam: both versions, 49 items each, 12 stations each, unique ids, complete content',()=>{
 assert.equal(exam.length,98);
 assert.equal(examTopics.length,24);
 assert.equal(new Set(exam.map(q=>q.id)).size,98);
 for(const v of ['a','b']){assert.equal(exam.filter(q=>q.id.startsWith(v+'-')).length,49);assert.equal(examTopics.filter(t=>t.section===v).length,12);}
 assert(examTopics.every(t=>exam.some(q=>q.topic===t.id)));
 assert(exam.every(q=>q.prompt&&q.hint&&q.explanation&&q.answer!==undefined&&(q.display||q.noDisplay)),'content');
 assert(exam.every(q=>q.page===undefined));
 assert.equal(examMeta.source,null);
 assert.notEqual(examMeta.key,pracMeta.key);
});

test('exam answers match the teacher answer key from the exam files',()=>{
 for(const [id,a] of Object.entries(key)){
  const q=byId(exam,id);assert(q,'missing '+id);
  assert.deepEqual(q.answer,a,id);
 }
});

test('exam: every reference answer is accepted and every choice question has its answer among the choices',()=>{
 for(const q of exam){
  assert.equal(checkExam(q,q.answer),true,q.id);
  if(q.choices&&q.kind!=='multi')assert(q.choices.includes(q.answer),q.id);
  if(q.accept)for(const a of q.accept)assert(q.choices.includes(a),q.id);
  const wrong=q.kind==='multi'?[99]:q.kind==='pair'?[0,0]:q.choices?q.choices.find(c=>c!==q.answer&&!(q.accept||[]).includes(c)):'999983';
  assert.equal(checkExam(q,wrong),false,q.id);
 }
});

test('exam: figure questions carry a figure; fraction figures use the right counts',()=>{
 const f=id=>byId(exam,id).figure;
 assert(f('a-5א1').includes('3 מהם צבועים')&&f('a-5א1').includes('8 חלקים'));
 assert(f('b-5א1').includes('5 מהם צבועים')&&f('b-5א1').includes('6 חלקים'));
 assert(f('a-8א1').includes('3 מהם צבועים')&&f('a-8א1').includes('8 חלקים'));
 assert(f('b-8א1').includes('4 מהם צבועים')&&f('b-8א1').includes('10 חלקים'));
 for(const id of ['a-5ג','b-5ג','a-7א','b-7א','a-10א','b-10א','a-11א','b-11א','a-12א1','b-12א4'])assert(f(id).startsWith('<svg'),id);
 assert.equal((f('a-5ג').match(/<rect/g)||[]).length,6);
 assert.equal((f('b-5ג').match(/<rect/g)||[]).length,8);
});

test('exam: the version A and B ids and counts line up per station',()=>{
 for(let n=1;n<=12;n++)assert.equal(exam.filter(q=>q.topic===`a${n}`).length,exam.filter(q=>q.topic===`b${n}`).length,'station '+n);
});

test('practice: 85 items in 11 stations, own storage key, answers verified',()=>{
 assert.equal(prac.length,85);
 assert.equal(pracTopics.length,11);
 assert.equal(new Set(prac.map(q=>q.id)).size,85);
 assert(pracTopics.every(t=>prac.some(q=>q.topic===t.id)));
 assert(prac.every(q=>q.prompt&&q.hint&&q.explanation&&(q.display||q.noDisplay)));
 for(const q of prac){
  assert.equal(checkPrac(q,q.answer),true,q.id);
  if(q.choices&&q.kind!=='multi')assert(q.choices.includes(q.answer),q.id);
  assert.equal(new Set(q.choices||[]).size,(q.choices||[]).length,'duplicate choices '+q.id);
 }
 assert.equal(pracMeta.key,'kids-learn-games.midyear-practice.v1');
});

test('practice: arithmetic items are recomputed independently from their displayed text',()=>{
 const n=s=>Number(s.replace(/,/g,''));
 for(const q of prac.filter(q=>q.topic==='add'||q.topic==='sub')){
  const [a,op,b]=q.display.split(' ');
  assert.equal(q.answer,op==='+'?n(a)+n(b):n(a)-n(b),q.id);
 }
 for(const q of prac.filter(q=>q.topic==='missing')){
  const m=q.display.match(/^(?:____ (\+|−) ([\d,]+)|([\d,]+) (\+|−) ____) = ([\d,]+)$/);
  assert(m,q.display);
  const total=n(m[5]);let expected;
  if(m[1]==='+')expected=total-n(m[2]);else if(m[1]==='−')expected=total+n(m[2]);else if(m[4]==='+')expected=total-n(m[3]);else expected=n(m[3])-total;
  assert.equal(q.answer,expected,q.id);
 }
 const pin={'story-1':12075,'story-2':166550,'story-3':224050,'story-4':16800,'story-5':49300,'story-6':134250};
 for(const [id,a] of Object.entries(pin))assert.equal(byId(prac,id).answer,a,id);
});

test('practice: fraction pictures and comparisons',()=>{
 for(const q of prac.filter(q=>q.topic==='picture')){const m=q.figure.match(/(\d+) מהם צבועים/),p=q.figure.match(/(\d+) חלקים/);assert.deepEqual(q.answer,[Number(m[1]),Number(p[1])],q.id);}
 for(const q of prac.filter(q=>q.topic==='whole')){assert.equal(q.answer[0]+Number(q.explanation.match(/^(\d+)\//)[1]),q.answer[1],q.id);}
});
