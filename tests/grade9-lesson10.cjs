'use strict';
const A=require('node:assert/strict'),{chromium}=require('playwright'),fs=require('node:fs/promises');
const base=(process.env.BASE_URL||'https://informatika191080-source.github.io/klas').replace(/\/$/,'');
const uri=base+'/9/game.html?lesson=10';
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']});
 try{for(const width of (process.env.WIDTHS||'390,1440').split(',').map(Number)){
  const p=await b.newPage({viewport:{width,height:900},hasTouch:width<600,acceptDownloads:true});p.setDefaultTimeout(18000);
  const err=[];p.on('pageerror',e=>err.push(e.message));p.on('response',r=>{if(r.url().startsWith(base)&&r.status()>=400)err.push(r.url()+' '+r.status());});
  await p.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
  const L=s=>p.locator(s),hit=s=>L(s).first().click(),expect=(s,t)=>L(s).filter({hasText:t}).first().waitFor();
  const ctrl=id=>hit('.word10-editor:visible [data-word10="'+id+'"]');
  const tab=t=>ctrl('tab-'+t), field=(key,v)=>L('.word10-editor:visible [data-word10-value="'+key+'"]').fill(v);
  const next=()=>hit('#sim-byte-feedback button');
  const fit=()=>p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth).then(A.ok);
  async function cols(a,z){
   await ctrl('select-body');await ctrl('columns');if(await L('#practice:visible').count())await ctrl('more-columns');await field('count','2');
   const e=L('.word10-editor:visible [data-word10-equal]');if(await e.isChecked())await e.uncheck();
   await field('a',a);await field('b',z);const line=L('.word10-editor:visible [data-word10-line]');await line.check();await ctrl('apply');
   await L('.word10-editor:visible .word10-columns.divided > div').nth(1).waitFor();
  }
  async function bands(title){
   A.equal(await L('.word10-editor:visible [data-word10=tab-bands]').count(),0);
   await tab('insert');await ctrl('head');await ctrl('header-centered');await L('.word10-editor:visible [data-word10-band="head"]').fill(title);await ctrl('align-center');
   await ctrl('switch-band');await ctrl('date');await ctrl('apply');await ctrl('align-left');await ctrl('close-band');
   await expect('.word10-editor:visible .word10-band.head',title);
   A.equal(await L('.word10-editor:visible [data-word10=tab-bands]').count(),0);
   const zone=L('.word10-editor:visible [data-word10-band-zone=head]').first();
   if(width>=600)await zone.dblclick();else await zone.press('Enter');
   const header=L('.word10-editor:visible [data-word10-band=head]');
   A.equal(await header.inputValue(),title);
   await header.press('Escape');
   A.equal(await L('.word10-editor:visible [data-word10=tab-bands]').count(),0);
   await ctrl('foot');await ctrl('edit-band');await ctrl('close-band');
   A.match(await L('.word10-editor:visible .word10-band.foot').first().innerText(),/\d{2}\.\d{2}\.\d{4}/);
  }
  async function page(){
   await ctrl('orientation');await ctrl('landscape');await ctrl('margins');
   await ctrl('margin-narrow');await expect('.word10-editor:visible .word10-paper-status','поля 1,27 / 1,27 / 1,27 / 1,27 см');
   await ctrl('margins');await ctrl('custom-margins');await field(0,'3');await ctrl('cancel-margins');
   await expect('.word10-editor:visible .word10-paper-status','поля 1,27 / 1,27 / 1,27 / 1,27 см');
   await ctrl('margins');await ctrl('custom-margins');
   for(let i=0;i<4;i++)await field(i,'1');await ctrl('apply');
   await expect('.word10-editor:visible .word10-paper-status','Альбомна · поля 1 / 1 / 1 / 1 см');
  }
  await p.goto(base+'/9/');await expect('[data-adventure-card=word-layout]','Урок №10');
  await hit('[data-adventure-card=word-layout] .adventure-card-button');await expect('#theory-position','1 із 6');
  for(let i=0;i<6;i++){
   A.ok((await L('#theory-content').innerText()).length>350);
   A.ok(await L('#theory-art .word10-theory-diagram span').count()>=3);await fit();
   if(i<5)await hit('#theory-pager button[aria-label="Наступна картка"]');
  }
  await p.reload();await expect('#theory-position','6 із 6');
  await hit('[data-route=sim]');
  await hit('#sim button:has-text("Перевірити дію")');
  await expect('#sim .word10-work > .note','Спробу не враховано');
  await hit('#bip-offer-open');await expect('#bip-dialog .live-bip-message','Наступна сторінка');await hit('#bip-dialog [data-bip-close]');
  await ctrl('part-1');await ctrl('break');await ctrl('split-next');await tab('home');await ctrl('marks');
  await hit('#sim button:has-text("Перевірити дію")');await next();
  await ctrl('part-1');await page();await hit('#sim button:has-text("Перевірити дію")');await next();
  await cols('5','11');await bands('Шкільний вісник');await hit('#sim button:has-text("Перевірити дію")');await next();
  await expect('#sim-trophy-title','Документ оформлено');
  await hit('#sim-trophy-quiz');await hit('#quiz-begin');
  const quiz=await p.evaluate(()=>window.CyfroWord10.quiz.map(q=>q.answer));
  for(const a of quiz){await hit('[data-quiz-answer="'+a+'"]');await hit('[data-quiz-next]');}
  await expect('#quiz-body','12 із 12');
  await hit('[data-route=practice]');await fit();
  const statement=await L('#practice .word10-task > p').first().innerText();
  A.match(statement,/^Відформатуй документ.*Збережи документ під іменем/s);
  A.doesNotMatch(statement,/п’ять файлів|Текст уже введено/u);
  const sheets=L('#practice [data-word10-sheet]');
  const blocks=()=>sheets.evaluateAll(es=>es.map(e=>[...e.querySelectorAll('[data-word10-block]')].map(n=>Number(n.dataset.word10Block))));
  A.deepEqual(await blocks(),[[0,1,2,3,4]],'one source sheet with all five parts');
  await hit('#practice [data-word10-guide="0"] button');await expect('#practice .word10-message','Курсор перед «2. Мандат»');
  await ctrl('break');await ctrl('split-page');
  A.deepEqual(await blocks(),[[0],[1,2,3,4]]);
  await expect('#practice .word10-paper-status','Сторінка 2 із 2 · Розділ 1');
  await hit('#practice button:has-text("Перевірити роботу")');
  await expect('#practice .word10-work > .note','не звичайний розрив сторінки');
  await ctrl('break');await ctrl('split-next');
  for(let i=2;i<=4;i++){await ctrl('part-'+i);await ctrl('break');await ctrl('split-next');}
  A.deepEqual(await blocks(),[[0],[1],[2],[3],[4]]);
  await expect('#practice .word10-paper-status','Сторінка 5 із 5 · Розділ 5');
  await tab('home');await ctrl('marks');await tab('layout');await ctrl('part-1');await page();
  await p.reload();await expect('.word10-editor:visible .word10-paper-status','Альбомна · поля 1 / 1 / 1 / 1 см');
  A.deepEqual(await blocks(),[[0],[1],[2],[3],[4]]);
  A.deepEqual(await sheets.evaluateAll(es=>es.map(e=>e.classList.contains('wide'))),[false,true,false,false,false]);
  await ctrl('part-0');await cols('3','14');
  const title='Прoграма ЮНЕСКО "Інформація для всіх"';
  await bands(title);
  await ctrl('part-4');await expect('.word10-editor:visible [data-word10-sheet="5"] .word10-band.head',title);
  const expand=L('#practice .word10-expand');
  const dialog=L('#practice .word10-desk');
  if(width<600)await p.setViewportSize({width:width===320?667:844,height:390});
  await expand.click();A.ok(await dialog.isVisible());
  const geometry=await dialog.evaluate(e=>({width:e.clientWidth,height:e.clientHeight,view:e.querySelector('.word10-document').clientHeight,vw:innerWidth,vh:innerHeight}));
  A.equal(geometry.width,geometry.vw);A.equal(geometry.height,geometry.vh);A.ok(geometry.view>100,'document visible on short screens');
  await tab('insert');await ctrl('head');await ctrl('edit-band');
  const header=L('.word10-editor:visible [data-word10-band=head]'),link=L('.word10-editor:visible [data-word10=link-previous]');
  A.equal(await link.getAttribute('aria-pressed'),'true');
  await header.fill('Спільний заголовок');
  await ctrl('close-band');
  await expect('#practice [data-word10-sheet="1"] .word10-band.head','Спільний заголовок');
  await tab('insert');await ctrl('head');await ctrl('edit-band');await header.fill(title);
  await ctrl('link-previous');A.equal(await link.getAttribute('aria-pressed'),'false');
  await header.fill('Окремий заголовок');
  await ctrl('switch-band');A.equal(await link.getAttribute('aria-pressed'),'true','footer remains linked independently');
  await ctrl('switch-band');await ctrl('close-band');
  await expect('#practice [data-word10-sheet="1"] .word10-band.head',title);
  await expect('#practice [data-word10-sheet="5"] .word10-band.head','Окремий заголовок');
  await expand.click();await dialog.waitFor({state:'hidden'});
  if(width<600)await p.setViewportSize({width,height:900});
  await p.reload();await expect('#practice [data-word10-sheet="5"] .word10-band.head','Окремий заголовок');
  await tab('insert');await ctrl('head');await ctrl('edit-band');
  A.equal(await link.getAttribute('aria-pressed'),'false');
  p.once('dialog',dlg=>dlg.accept());await ctrl('link-previous');
  A.equal(await link.getAttribute('aria-pressed'),'true');
  await ctrl('close-band');await expect('#practice [data-word10-sheet="5"] .word10-band.head',title);

  await expect('#practice .word10-guide-status','4 із 4');
  await hit('#practice button:has-text("Перевірити роботу")');
  await expect('#practice .word10-work > .note','Зараховано: 100%');
  await fit();await tab('file');
  const download=p.waitForEvent('download');await ctrl('download');const d=await download;
  A.equal(d.suggestedFilename(),'вправа 2.3.docx');
  const z=await fs.readFile(await d.path());A.equal(z.readUInt32LE(0),0x04034b50);
  A.ok(!z.includes(Buffer.from('word/header5.xml')),'linked section is inherited, not a copied header part');
  A.ok(z.includes(Buffer.from('w:orient="landscape"')));A.ok(z.includes(Buffer.from('w:num="2" w:sep="1"')));A.ok(z.includes(Buffer.from('word/header1.xml')));
  if(process.env.DOCX_OUT)await d.saveAs(process.env.DOCX_OUT);
  await hit('[data-route=progress]');await expect('#result-heading','12 із 12');
  await hit('[data-route=practice]');
  p.once('dialog',dialog=>dialog.accept());await hit('#practice button:has-text("Почати цю чернетку заново")');
  A.deepEqual(await blocks(),[[0,1,2,3,4]]);
  await expect('#practice .word10-work > .note','Зараховано: 100%');
  await p.goto(uri+'#sim');await hit('#sim-replay');await expect('#sim-exercise-title','Завдання 1 із 3');await expect('#grade9-live-score','12 (100%)');
  await p.goto(base+'/9/progress.html');await expect('#g9LessonResults article','12 із 12');
  A.deepEqual(err,[]);await p.close();
  console.log(width+'px · theory 6 cards, wrong/right checks, BIP, simulator, quiz, F5, practice, columns/sections/headers DOCX, 12/12 and progress.');
 }}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
