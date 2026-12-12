'use strict';
const assert=require('node:assert/strict'),{chromium}=require('playwright');
const base=(process.env.BASE_URL||'https://informatika191080-source.github.io/klas').replace(/\/$/,'');
const widths=(process.env.WIDTHS||'390,1440').split(',').map(Number);
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox'],...(process.env.PLAYWRIGHT_PROXY?{proxy:{server:process.env.PLAYWRIGHT_PROXY}}:{})});
 try{for(const width of widths){
  const p=await browser.newPage({viewport:{width,height:900},hasTouch:width<700,ignoreHTTPSErrors:true});
  p.setDefaultTimeout(18000);
  const errors=[],requests=[],first='Алла',last='Ганна <i>Приклад</i>';
  p.on('pageerror',e=>errors.push(e.message));
  p.on('request',r=>requests.push([r.url(),r.postData()]));
  await p.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
  const visible=p.locator('.student-result:visible');
  const action=id=>visible.locator('[data-student-action="'+id+'"]');
  const fields=id=>visible.locator('[data-student-field="'+id+'"]');
  const names=visible.locator('.student-result-who');
  const card=visible.locator('.student-result-card');
  const storage=()=>p.evaluate(()=>[JSON.stringify(localStorage),JSON.stringify(sessionStorage)]);
  const open=async()=>{await action('open').click();await fields('first').waitFor();};
  const result=async(enter=true)=>{
   if(enter)await open();
   await fields('first').fill(first);
   await fields('last').fill(last);
   await action('apply').click();
   await card.waitFor();
   assert.equal(await names.textContent(),first+' '+last);
   assert.equal(await names.locator('*').count(),0,'input is text only');
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'page overflow');
   assert(await card.locator('h3').textContent());
  };
  const root5=base+'/5/game.html#';
  await p.goto(root5+'digital-class');
  const routes5=await p.evaluate(()=>[...CyfroAcademy.catalog().map(x=>x.id),...Array.from({length:8},(_,i)=>'city/'+(i+1))]);
  await p.locator('[data-lw="tab4"]').click();
  const saved=await storage();
  await open();
  await fields('first').fill(first);
  await action('apply').click();assert.match(await visible.locator('[role=alert]').textContent(),/ім’я та прізвище/);
  await result(false);assert.deepEqual(await storage(),saved);
  await p.locator('[data-lw="tab0"]').click();
  await p.locator('[data-lw="tab4"]').click();
  assert.equal(await names.textContent(),first+' '+last);
  await action('edit').click();await fields('first').fill('Ірина');await action('apply').click();
  assert.match(await names.textContent(),/^Ірина /);
  await action('remove').click();await action('open').waitFor();assert(await card.isHidden());
  await result();
  await p.reload();await action('open').waitFor();assert(await card.isHidden());
  await result(); // opening another adventure in this same document cannot leak a label
  await p.evaluate(id=>{location.hash=id;},routes5[1]);await p.waitForURL(root5+routes5[1]);
  await p.locator('[data-lw="tab4"]').click();await action('open').waitFor();assert(await card.isHidden());
  await p.evaluate(id=>{location.hash=id;},routes5[0]);await p.waitForURL(root5+routes5[0]);
  await names.waitFor();assert.equal(await names.textContent(),first+" "+last);await action("remove").click();
  for(const id of routes5){
   await p.goto(root5+id);
   const tab=p.locator('[data-lw="tab4"]');
   await tab.waitFor();if(await tab.getAttribute('aria-current')!=='page')await tab.click();
   await result();
   const title=await p.locator('main h1').textContent();
   assert.equal(await card.locator('h3').textContent(),title);
   assert.match(await card.locator('.student-result-score').textContent(),/Ще не оцінено|оцінка/);
   await action('remove').click();
  }
  await p.evaluate(()=>{
   const key='cyfropomich_v3',s=JSON.parse(localStorage.getItem(key)||'{}');
   s.results=Object.fromEntries(Array.from({length:24},(_,i)=>[(Math.floor(i/3)+1)+'-'+i%3,true]));
   s.finale={stage:3,done:true,mistakes:2};s.finishedAt='2026-12-09T08:00:00.000Z';
   localStorage.setItem(key,JSON.stringify(s));
  });
  await p.goto(root5+'city');await p.reload();
  await p.locator('.final-feature [data-go=finale]').click();
  await result();assert.equal(await card.locator('.student-result-score').textContent(),'Виконано · 3 із 3 етапів');
  p.once('dialog',d=>d.accept());await p.getByRole('button',{name:'Скинути результат',exact:true}).click();
  await visible.waitFor({state:'hidden'});
  const root9=base+'/9/';
  await p.goto(root9);
  const routes9=await p.evaluate(()=>CyfroGrade9Lessons.map(x=>[x.url,x.config.key,x.config.length,x.config.quiz.map(q=>q.answer),x.config.jobCount||2]));
  for(const [url,key,length,answers,count] of routes9){
   await p.goto(root9+url+'#progress');
   await p.evaluate(([key,length,answers,count])=>localStorage.setItem(key,JSON.stringify({schema:2,opened:true,theory:true,sim:Array(length).fill(true),simBest:100,begun:true,answers,jobs:Array.from({length:count},()=>({best:100,attempts:1}))})),[key,length,answers,count]);
   await p.reload();
   const before=await storage();
   await result();assert.deepEqual(await storage(),before);
   assert.equal(await card.locator('h3').textContent(),(await p.locator('main h1').textContent()).trim());
   assert.equal(await card.locator('.student-result-score').textContent(),'Підсумкова оцінка: 12 із 12');
  }
  await p.goto(root9+'practice04.html#pr4-results');await result();
  assert.match(await card.locator('h3').textContent(),/Практична робота № 4/);
  assert.equal(await card.locator('.student-result-score').textContent(),await p.locator('#pr4-live-mark').textContent());
  await action('remove').click();await action('open').waitFor();assert(await card.isHidden());
  assert(!requests.some(([url,body])=>(decodeURIComponent(url)+' '+body).includes(first)));
  assert.deepEqual(errors,[]);
  await p.close();console.log(width+' px → separate names on '+routes5.length+' Grade 5 adventures, city finale, '+routes9.length+' Grade 9 adventures and practical work. No browser storage or transmission.');
 }}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
