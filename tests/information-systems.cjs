'use strict';
const assert=require('node:assert/strict'),{chromium}=require('playwright');const fs=require('node:fs/promises');
const base=(process.env.BASE_URL||'https://informatika191080-source.github.io/klas').replace(/\/$/,'');
const route=base+'/5/game.html#information-systems';
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox'],...(process.env.PLAYWRIGHT_PROXY?{proxy:{server:process.env.PLAYWRIGHT_PROXY}}:{})});try{
 await Promise.all([390,1440].map(async width=>{
 const p=await b.newPage({viewport:{width,height:900},isMobile:width===390,hasTouch:width===390,ignoreHTTPSErrors:true});p.setDefaultTimeout(18000);
 const errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.url().startsWith(base)&&r.status()>399)errors.push(r.status()+' '+r.url());});
 const l=s=>p.locator(s);const click=s=>l(s).click();const has=(s,t)=>l(s).filter({hasText:t}).waitFor();
 const sim=k=>click('[data-is5="'+k+'"]');const prac=k=>click('[data-isp="'+k+'"]');
 const field=(k,v)=>l('[data-is5-field="'+k+'"]').selectOption(v);
 const tab=i=>click('.lw-tabs [data-lw="tab'+i+'"]');
 const fit=async()=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 await p.goto(base+'/5/game.html#topics');
 const catalog=await p.evaluate(()=>window.CyfroAcademy.catalog().map(x=>[x.number,x.id]));
 assert.deepEqual(catalog.slice(3,6),[['4','data-processes'],['5','information-systems'],['12','web-search']]);
 const old=await p.evaluate(()=>{
  const key='cyfropomich5_workbook_v1/data-processes',value='{"layout":2,"opened":true,"tab":2,"jobs":[{"attempts":1,"best":75}]}';
  localStorage.setItem(key,value);return [key,value];
 });
 await p.goto(route);await has('.lw-card','Картка 1 із 6');
 for(let i=1;i<6;i++)await click('.lw-card [data-lw="card+"]');
 await has('.lw-card','Картка 6 із 6');assert.equal(await l('.lw-card svg').count(),1);await fit();
 await tab(1);await field('route','from');await field('day','sat');await sim('search');await has('.is5-status','не збігаються');
 // Reload keeps the request and its state.
 await p.reload();assert.equal(await l('[data-is5-field=route]').inputValue(),'from');
 const next=()=>p.getByRole('button',{name:/^Далі →$|^Переглянути підсумок/}).click();
 const run=async replay=>{
  await field('route','to');await field('day','sat');await sim('search');await sim('train:morning');await next();
  if(!replay){await sim('seat:2');await sim('reserve');await has('.is5-status','уже зайняте');await has('.is5-proof','Вільних місць: 2');}
  await sim('seat:4');await sim('reserve');
  if(!replay)await p.reload();
  await next();await field('channel','account');await sim('send');await next();
  await has('.sim-finish','Квиток видано!');await fit();
 };
 await run(false);
 const simScore=()=>p.evaluate(()=>window.CyfroWorkbook.grade('information-systems').s);
 assert.equal(await simScore(),80);
 await click('#information-systems [data-repeat-lesson]');await run(true);assert.equal(await simScore(),100);
 await tab(3);
 await click('[data-lw=begin]');
 for(let i=0;i<12;i++){
  const n=await p.evaluate(i=>window.CyfroWorkbook.quizQuestion('information-systems',i).answer,i);
  await click('[data-lw="answer'+i+'-'+n+'"]');
 }
 await has('main.stage','Тест завершено · 12 із 12');
 await tab(2);
 const values=[
 ['Ден Бріклін і Боб Франкстон','1979','Електронні таблиці','Таблиці допомагають підрахувати загальну вартість покупок.'],
 ['Роберт Ґаскінс і Денніс Остін','1987','Мультимедійні презентації','Презентація допомагає показувати схеми та пояснення.'],
 ['Брайс Гаррінгтон, MenTaLguY, Нейтан Герст і Тед Гулд','2003','Векторна графіка','Редактори векторної графіки допомагають створювати іконки.'],
 ['Ед Бун і Джон Тобіас','1992','Інтерактивні відеоігри','Відеоігри реагують на дії гравців.']
 ];
 for(const [i,row] of values.entries()){
  await prac('slide-'+i);await prac('read');await prac('add');
  for(const [field,v] of row.entries())await l('[data-isp-field="'+field+'"]').fill(v);
  await fit();
 }
 await p.reload();
 await has('[data-isp-workspace]','Mortal Kombat');
 assert.equal(await l('[data-isp-field="1"]').inputValue(),'1992');
 await prac('check');await has('[data-isp-workspace]','Усі чотири слайди перевірено');
 await prac('tab-2');await prac('start-show');await has('[data-isp-workspace]','VisiCalc');
 for(let i=0;i<4;i++)await prac('next');
 await prac('tab-0');
 const download=p.waitForEvent('download');await prac('deck');const f=await download;
 assert.equal(f.suggestedFilename(),'завдання 1.3.5.pptx');
 const pptx=await fs.readFile(await f.path(),'utf8');
 for(let i=1;i<=4;i++)assert.match(pptx,new RegExp('ppt/slides/slide'+i+'\\.xml'));
 for(const name of ['VisiCalc','PowerPoint','Inkscape','Mortal Kombat'])assert.ok(pptx.includes(name));
 if(process.env.PPTX_OUT&&width===1440)await f.saveAs(process.env.PPTX_OUT);
 await tab(4);await has('.lw-score strong','12 (100%)');
 await p.goto(base+'/5/game.html#report');await has('main.stage,main.report','Інформаційні системи');
 assert.equal(await p.evaluate(([k])=>localStorage.getItem(k),old),old[1]);
 assert.deepEqual(errors,[]);console.log(width,'Grade 5 lesson 05 catalogue, theory, ticket, stored replay score, 12-item quiz, four slides and PPTX and previous work verified');
 await p.close();
 }));
}finally{await b.close();}})().catch(e=>{console.error(e);process.exit(1);});
