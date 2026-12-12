'use strict';
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const base=process.env.BASE_URL||'http://127.0.0.1:8710';
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']});
 try{
  const p=await browser.newPage({viewport:{width:390,height:900}});
  const href=id=>base+'/5/game.html#'+id;
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  const goto=async id=>{await p.goto(href(id));await p.locator('.lw-tabs').waitFor();};
  const tab=i=>p.locator('.lw-tabs [data-lw=tab'+i+']').click();
  const order=id=>p.evaluate(id=>CyfroWorkbook.get(id).jobs.map(x=>x.orders),id);
  await goto('digital-class');
  const routes=await p.evaluate(()=>[...CyfroAcademy.catalog().map(x=>x.id).filter(x=>x!=='information-systems'),...Array.from({length:8},(_,i)=>'city/'+(i+1))]);
  for(const id of routes){
   await goto(id);await tab(2);
   const a=await order(id);
   await p.reload();assert.deepEqual(await order(id),a,id+' changed on reload');
   await p.evaluate(id=>localStorage.removeItem('cyfropomich5_workbook_v1/'+id),id);await p.reload();
   const fresh=await order(id);
   assert.equal(fresh.length,2);
   for(const job of fresh)for(const row of job)assert.equal(new Set(row).size,row.length,id);
  }
  await goto('city/1');if(await p.locator('[data-lw=hint0]').count()===0)await tab(2);
  const job=()=>p.evaluate(()=>CyfroWorkbook.get('city/1').jobs[0]);
  await p.locator('[data-lw=hint0]').click();
  await p.locator('[data-lw=submit0]').click();
  assert.equal((await job()).attempts,0);assert.equal((await job()).hintPending,true);
  await p.reload();assert.equal((await job()).hintPending,true);
  const selects=p.locator('select[data-job="0"]');
  for(const sel of await selects.all())await sel.selectOption('1');
  const initial=await job();await p.locator('[data-lw=submit0]').click();
  assert.equal((await job()).best,0);assert.equal((await job()).hintPending,false);
  assert.notDeepEqual((await job()).orders,initial.orders);
  for(const sel of await selects.all())await sel.selectOption('0');
  await p.locator('[data-lw=submit0]').click();
  assert.equal((await job()).best,70);assert.equal((await job()).attempts,2);
  await p.evaluate(()=>localStorage.setItem('cyfropomich5_workbook_v1/city/1',JSON.stringify({layout:2,tab:2,cityPracticeVersion:2,jobs:[{choices:[1,0],attempts:1,best:50,hint:true}]})));
  await p.reload();const legacy=await job();assert.deepEqual(legacy.choices,[1,0]);assert.deepEqual(legacy.orders,[[1,2,0],[2,0,1]]);assert.equal(legacy.best,50);assert.equal(legacy.hintPending,false);
  assert.deepEqual(errors,[]);
  console.log('PASS: 18 routes, reload-stable permutations, stable IDs, legacy draft, one hint: 0 → 70%.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
