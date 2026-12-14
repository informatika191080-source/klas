const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path'),A=require('node:assert/strict');
const live=process.env.LIVE==='1',base=live?'https://informatika191080-source.github.io/klas':'http://test.cyfro/klas';
const id='slide-studio',key='cyfropomich5_workbook_v1/'+id;
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']});
try{for(const [width,attempts] of [[390,3],[1440,1],[390,0]]){
 const p=await b.newPage({viewport:{width,height:880},acceptDownloads:true});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.route('**/*',async r=>{
  const u=new URL(r.request().url());
  if(!r.request().url().startsWith(base)||['font','image','media'].includes(r.request().resourceType()))return r.abort();
  const f=path.join(__dirname,'..',decodeURIComponent(u.pathname.slice(6)));
  if(live)return r.continue();
  return fs.existsSync(f)&&fs.statSync(f).isFile()?r.fulfill({path:f}):r.abort();
 });
 await p.addInitScript(({key,attempts})=>{if(attempts&&!sessionStorage.getItem('seeded')){
  const jobs=[{attempts,best:40,draft:[0,1,2]},{attempts:3,best:80,draft:[0,1,2]}];
  localStorage.setItem(key,JSON.stringify({layout:2,tab:2,jobs,practiceVersion:2,answers:Array(12).fill(0),begun:true,sim:100}));
  localStorage.setItem('cyfropomich5_workbook_v1/objects',JSON.stringify({layout:2,tab:2,jobs,practiceVersion:2}));
  localStorage.setItem('cyfropomich5_slides_v1',JSON.stringify({stage:3,finished:true,started:true}));
  sessionStorage.setItem('seeded','yes');
 }},{key,attempts});
 const href=base+'/5/game.html#slide-studio/practice';
 const a=id=>p.locator('[data-sp="'+id+'"]');
 const score=()=>p.evaluate(()=>window.CyfroWorkbook.grade('slide-studio').p);
 const detail=()=>p.evaluate(()=>window.CyfroWorkbook.gradeDetails('slide-studio').parts.practice);
 await p.goto(href);await a('open').waitFor();
 if(attempts){
  A.equal(await score(),60);A.equal((await detail()).done,true);
  A.equal(await p.evaluate(()=>window.CyfroWorkbook.grade('slide-studio').final),true);
  A.match(await p.locator('[data-slide-practice]').innerText(),/40%/);
 }
 A.match(await p.locator('[data-slide-practice]').innerText(),/Спроб: 0\/3/);
 await a('open').click();await a('tab-design').click();await a('theme').click();await a('palette-water').click();
 await a('slide-0').click();for(const [i,x] of ['Приклад','Дана','5-А'].entries())await p.locator('[data-sp-identity="'+i+'"]').fill(x);
 for(const [i,x] of ['Вивчення природи','Лупа','Термометр','Лінійка','Мірний циліндр'].entries()){await a('slide-'+(i+1)).click();await p.locator('[data-sp-title]').fill(x);}
 await p.reload();A.equal(await p.locator('[data-sp-title]').inputValue(),'Мірний циліндр');
 await a('tab-show').click();await a('show').click();for(let i=0;i<6;i++)await p.keyboard.press('Space');
 await a('tab-file').click();const file=p.waitForEvent('download');await a('export').click();await file;
 await p.waitForFunction(()=>document.querySelector('.sp-notice').textContent.includes('Завантажено'));
 await a('check').click();A.match(await p.locator('.sp-notice').textContent(),/Усі слайди оформлено правильно/);
 await p.reload();A.match(await p.locator('[data-slide-practice]').innerText(),/Найкращий результат: 100%. Спроб: 1\/3/);
 A.equal(await score(),attempts?90:50);
 await p.goto(base+'/5/game.html#report');
 const report=p.locator('#pupil-score-slide-studio');await report.locator('summary').click();
 A.match(await report.locator('[data-part=practice]').innerText(),attempts?/45 із 50/:/25 із 50/);
 if(attempts){await p.goto(base+'/5/game.html#objects/practice');
  const card=p.locator('[data-cp-workspace]');A.match(await card.innerText(),/Спроб: 0\/3.*Зарахований результат за попередню вправу: 40%/s);
  A.equal(await p.evaluate(()=>window.CyfroWorkbook.grade('objects').p),60);
 }
 A.deepEqual(errors,[]);console.log(width,attempts,'prior attempts: progress, first correct 100%, F5 verified');await p.close();
}}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
