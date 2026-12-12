'use strict';
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const base=process.env.BASE_URL||'http://127.0.0.1:8710';
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']});
 try{for(const width of [390,1440]){
  const p=await b.newPage({viewport:{width,height:900}});
  await p.goto(base+'/9/progress.html');
  const counts=await p.evaluate(()=>CyfroGrade9Lessons.map(l=>CyfroAdventure.open(l.config).s.jobs.length));
  assert.deepEqual(counts,[2,2,2,2,6,2,2,3]);
  assert.equal(await p.locator('#g9PracticeCount').textContent(),'0 із 21');
  assert.match(await p.locator('#g9PracticeCount + span').textContent(),/залікових завдань у пригодах/);
  assert.equal(await p.locator('#g9PracticeTrack').getAttribute('aria-valuemax'),'21');
  await p.locator('#voice-progress').waitFor();await p.locator('#pr4-progress').waitFor();
  await p.evaluate(()=>{const l=CyfroGrade9Lessons.at(-1),a=CyfroAdventure.open(l.config);a.s.jobs[0].best=100;localStorage.setItem(l.config.key,JSON.stringify({schema:2,...a.s}));});
  await p.reload();
  assert.equal(await p.locator('#g9PracticeCount').textContent(),'1 із 21');
  assert.equal(await p.locator('#g9PracticeTrack').getAttribute('aria-valuenow'),'1');
  await p.close();
 }
 console.log('P2.09: 21 graded tasks (adventures only), separate works and independent update; 390/1440.');
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
