import {test,expect} from '@playwright/test';
import fs from 'node:fs';
import {questions as exam} from '../../games/midyear-exam/config.js';
import {questions as prac} from '../../games/midyear-practice/config.js';
const out=process.env.SCREENSHOT_DIR||'test-results/screens';
fs.mkdirSync(out,{recursive:true});
const esc=s=>String(s).replace(/"/g,'&quot;');

async function solve(page,q,{wrongFirst=true}={}){
 if(q.kind==='multi'){
  await page.locator('.choice').first().click();await page.locator('#check').click();
  if(wrongFirst&&!(q.answer.length===1&&q.answer[0]===1))await expect(page.locator('.incorrect')).toBeVisible();
  await page.locator('.choice[aria-pressed=true]').evaluateAll(els=>els.forEach(e=>e.click()));
  for(const n of q.answer)await page.locator(`.choice[data-value="${n}"]`).click();
 }else if(q.kind==='pair'){
  await page.locator('#answer-0').fill('99');await page.locator('#answer-1').fill('99');await page.locator('#check').click();
  await expect(page.locator('.incorrect')).toBeVisible();
  await page.locator('#answer-0').fill(String(q.answer[0]));await page.locator('#answer-1').fill(String(q.answer[1]));
 }else if(q.choices){
  const accepted=q.accept||[q.answer];
  const wrong=q.choices.find(c=>!accepted.includes(c));
  await page.locator(`.choice[data-value="${esc(wrong)}"]`).click();await page.locator('#check').click();
  await expect(page.locator('.incorrect')).toBeVisible();
  await page.locator(`.choice[data-value="${esc(accepted[0])}"]`).click();
 }else{
  await page.locator('#answer').fill(String(q.answer+1));await page.locator('#check').click();
  await expect(page.locator('.incorrect')).toBeVisible();
  await page.locator('#answer').fill(Number(q.answer).toLocaleString('en-US'));
 }
 await page.locator('#check').click();
 await expect(page.locator('.correct')).toBeVisible();
 await page.locator('#next').click();
}

test('portal cards, direct URLs and scope of the mid-year games',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('/');
 await expect(page.locator('.game-card',{hasText:'מבחן המחצית · דיגיטלי'})).toHaveCount(1);
 await expect(page.locator('.game-card',{hasText:'מסע לקראת מבחן המחצית'})).toHaveCount(1);
 await page.locator('[data-filter="שברים"]').click();
 await expect(page.locator('.game-card')).toHaveCount(2);
 await page.screenshot({path:`${out}/midyear-portal-390.png`,fullPage:true});
 for(const [slug,topics,title] of [['midyear-exam',24,'מבחן המחצית במתמטיקה · דיגיטלי'],['midyear-practice',11,'מסע לקראת מבחן המחצית']]){
  for(const width of [320,390,1280]){
   await page.setViewportSize({width,height:844});
   await page.goto(`/games/${slug}/`);await page.reload();
   await expect(page.locator('h1')).toHaveText(title);
   await expect(page.locator('[data-topic]')).toHaveCount(topics);
   await expect(page.locator('.workbook-link')).toHaveCount(0);
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
   await page.screenshot({path:`${out}/${slug}-map-${width}.png`,fullPage:true});
  }
 }
 await page.setViewportSize({width:390,height:844});
 await page.goto('/games/midyear-exam/');
 await expect(page.locator('[data-section=a] [data-topic]')).toHaveCount(12);
 await expect(page.locator('[data-section=b] [data-topic]')).toHaveCount(12);
 expect(errors).toEqual([]);
});

for(const [slug,list] of [['midyear-exam',exam],['midyear-practice',prac]]){
 test(`every ${slug} question is solvable through the real UI and wrong answers are rejected`,async({page})=>{
  test.setTimeout(240000);
  const errors=[];page.on('pageerror',e=>errors.push(e.message));
  await page.setViewportSize({width:390,height:844});
  const topics=[...new Set(list.map(q=>q.topic))];
  const shot=new Set();
  for(const topic of topics){
   await page.goto(`/games/${slug}/`);
   await page.locator(`[data-topic=${topic}]`).click();
   const qs=list.filter(q=>q.topic===topic);
   for(const q of qs){
    if(q.figure)await expect(page.locator('.figure svg')).toBeVisible();
    if(q.figure&&!shot.has(q.id.replace(/[^a-z-]/g,'').slice(0,4)+topic)&&(topic==='a5'||topic==='b11'||topic==='a10'||topic==='picture'||topic==='rectsq'||topic==='a7'||topic==='a12'||topic==='lines')){shot.add(q.id.replace(/[^a-z-]/g,'').slice(0,4)+topic);await page.screenshot({path:`${out}/${slug}-${topic}-390.png`,fullPage:true});}
    await solve(page,q);
   }
   await expect(page.locator('.summary')).toContainText(`פתרנו ${qs.length} מתוך ${qs.length}`);
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
  }
  const key=await page.evaluate(()=>Object.keys(localStorage));
  expect(key).toContain(`kids-learn-games.${slug}.v1`);
  expect(key.filter(k=>k.includes('number-quest')||k.includes('english'))).toEqual([]);
  expect(errors).toEqual([]);
 });
}

test('digital exam page offers print-ready student PDFs for versions A and B',async({page,request})=>{
 await page.setViewportSize({width:390,height:844});
 await page.goto('/games/midyear-exam/');
 const links=page.locator('a.print-btn');
 await expect(links).toHaveCount(2);
 for(const [i,label] of [[0,'גרסה א׳'],[1,'גרסה ב׳']]){
  await expect(links.nth(i)).toContainText('הדפסה');await expect(links.nth(i)).toContainText(label);
  await expect(links.nth(i)).toHaveAttribute('target','_blank');
  const res=await request.get(await links.nth(i).evaluate(a=>a.href));expect(res.status()).toBe(200);
  expect(res.headers()['content-type']).toContain('pdf');
 }
 await expect(page.locator('a[href$=".docx"]')).toHaveCount(0);
 await page.screenshot({path:`${process.env.SCREENSHOT_DIR||'test-results/screenshots'}/midyear-print-buttons.png`,fullPage:false});
});

test('teacher key is encrypted, wrong answer is rejected, right answer opens both keys',async({page,request})=>{
 await page.setViewportSize({width:390,height:844});
 await page.goto('/games/midyear-exam/');
 for(const f of ['a','b']){const r=await request.get(`/assets/teacher/midyear-key-${f}.bin`);expect(r.status()).toBe(200);expect((await r.body()).subarray(28,32).toString()).not.toContain('%PDF');}
 await page.locator('.teacher-gate summary').click();
 await page.locator('#teacher-answer').fill('123456');await page.getByRole('button',{name:'פתיחת המחוון'}).click();
 await expect(page.locator('#teacher-msg')).toContainText('לא נכון');await expect(page.locator('#teacher-links a')).toHaveCount(0);
 await page.locator('#teacher-answer').fill('495,776');await page.getByRole('button',{name:'פתיחת המחוון'}).click();
 await expect(page.locator('#teacher-msg')).toContainText('נכון!',{timeout:30000});
 const links=page.locator('#teacher-links a');await expect(links).toHaveCount(2);
 const bytes=await links.first().evaluate(async a=>{const b=new Uint8Array(await (await fetch(a.href)).arrayBuffer());return String.fromCharCode(...b.slice(0,5));});
 expect(bytes).toBe('%PDF-');
 await page.locator('.teacher-gate').scrollIntoViewIfNeeded();
 await page.screenshot({path:`${process.env.SCREENSHOT_DIR||'test-results/screenshots'}/midyear-teacher-gate.png`});
});
