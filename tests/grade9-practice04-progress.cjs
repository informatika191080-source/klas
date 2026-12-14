'use strict';
const A=require('node:assert/strict'),{chromium}=require('playwright');
const base=(process.env.BASE_URL||'https://informatika191080-source.github.io/klas').replace(/\/$/,'');
const proxy=process.env.PLAYWRIGHT_PROXY?{proxy:{server:process.env.PLAYWRIGHT_PROXY}}:{};
const opts=process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']}:{};
(async()=>{
 const b=await chromium.launch(opts);
 try{
 for(const width of [390,1440]){
  const p=await b.newPage({viewport:{width,height:850},hasTouch:width===390,ignoreHTTPSErrors:true,...proxy});
  const errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  const get=id=>p.locator('#pr4-'+id);
  const open=path=>p.goto(base+'/9/'+path);
  const markReady=text=>p.waitForFunction(text=>document.getElementById('pr4-progress-mark')?.textContent===text,text);
  await open('practice04.html');
  A.equal(await get('live-mark').textContent(),'Ще немає оцінки');
  for(let i=0;i<7;i++)await p.getByRole('button',{name:'Наступна картка'}).click();
  await p.locator('[data-pr4-stage=control]').click();
  await p.locator('#quiz-begin').click();
  const answers=await p.evaluate(()=>window.CyfroPractice04Control.quiz.map(q=>q.answer));
  for(const a of answers){
   await p.locator('[data-quiz-answer="'+a+'"]').click();
   await p.locator('[data-quiz-next]').click();
  }
  A.equal(await get('live-mark').textContent(),'Поточна оцінка: 4 із 12');
  await get('control-next').click();
  await get('results').waitFor();
  A.equal(await get('total').textContent(),'Поточна оцінка: 4 із 12');
  A.match(await get('result-pending').textContent(),/перевірити обидві програми/);
  await get('results').getByRole('link',{name:/Мій поступ/}).click();
  await markReady('Поточна оцінка: 4 із 12');
  A.match(await get('progress-status').textContent(),/0 із 2 перевірено.*6 із 6 правильних; 3,6 із 3,6/);
  A.equal(await p.locator('#g9Completed').textContent(),'0 із 10');
  await p.reload();
  await markReady('Поточна оцінка: 4 із 12');
  A(await get('progress').evaluate(e=>e.getBoundingClientRect().bottom<=document.querySelector('[aria-labelledby=pupil-skills]').getBoundingClientRect().top));
  A(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  await get('progress').getByRole('link',{name:'Подивитися результат роботи'}).click();
  await get('results').waitFor();
  A.equal(await get('total').textContent(),'Поточна оцінка: 4 із 12');

  // Stored marks from earlier sessions use the same keys and require no migration.
  for(const c of [
   {marks:[null,null],q:null,text:'Ще немає оцінки'},
   {marks:[null,null],q:0,text:'Поточна оцінка: 1 із 12'},
   {marks:[6,null],q:null,text:'Поточна оцінка: 4 із 12'},
   {marks:[6,6],q:null,text:'Поточна оцінка: 8 із 12'},
   {marks:[6,null],q:6,text:'Поточна оцінка: 8 із 12'},
   {marks:[6,6],q:5,text:'Підсумкова оцінка: 11 із 12'},
   {marks:[6,6],q:6,text:'Підсумкова оцінка: 12 із 12'}
  ]){
   await p.evaluate(({marks,q})=>{
    localStorage.setItem('cyfropomich/9/practice04-lists-v1',JSON.stringify(marks.map(best=>({best}))));
    localStorage.setItem('cyfropomich/9/practice04-lists-v1:control',JSON.stringify({best:q}));
   },c);
   await open('progress.html#pr4-progress');
   await markReady(c.text);
   await get('progress').getByRole('link',{name:'Подивитися результат роботи'}).click();
   await get('results').waitFor();
   A((await get('total').textContent()).startsWith(c.text));
  }
  A.deepEqual(errors,[]);
  console.log(width+' px → actual quiz-only score, scores from saved attempts, matching marks in progress and result');
  await p.close();
 }
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
