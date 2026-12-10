'use strict';
const A=require('node:assert/strict'),{chromium}=require('playwright');
const base=(process.env.BASE_URL||'https://informatika191080-source.github.io/klas').replace(/\/$/,'');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox'],...(process.env.PLAYWRIGHT_PROXY?{proxy:{server:process.env.PLAYWRIGHT_PROXY}}:{})});
 try{for(const width of (process.env.WIDTHS||'390,1440').split(',').map(Number)){
  const p=await b.newPage({viewport:{width,height:850},hasTouch:width<600,ignoreHTTPSErrors:true,acceptDownloads:true});p.setDefaultTimeout(18000);
  const errors=[];p.on('pageerror',e=>errors.push(String(e)));p.on('response',r=>{if(r.url().startsWith(base)&&r.status()>=400)errors.push(r.url()+r.status());});
  await p.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
  const L=s=>p.locator(s),visible=s=>L(s+':visible'),button=(name,root=p)=>root.getByRole('button',{name,exact:true});
  const word=(id,root=visible('.word07-editor'))=>root.locator('[data-word="'+id+'"]:visible').first();
  const hit=async(id,root)=>word(id,root).click();
  const check=(sel,txt)=>L(sel).filter({hasText:txt}).waitFor();
  const fit=async()=>A.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'horizontal overflow on '+width+' '+p.url());
  await p.goto(base+'/9/');const card=L('[data-adventure-card="text-documents"]');await card.waitFor();A.match(await card.innerText(),/Пригода 7/);
  A.ok(await card.locator('img').evaluate(async e=>{await e.decode();return e.naturalWidth>0;}));
  await card.locator('.adventure-card-button').click();await check('#theory-position','1 із 7');
  for(let i=0;i<7;i++){
   const current=L('#theory-content');
   A.ok((await current.innerText()).trim().split(/\s+/).length>=60);
   A.equal(await current.locator('li').count(),3);
   A.equal(await current.locator('.word07-scheme').count(),0);
   if(i===1)A.match(await current.getByRole('link',{name:/реальний знімок стрічки/}).getAttribute('href'),/^https:\/\/support\.microsoft\.com\//);
   await fit();if(i<6)await button('Наступна картка').click();
  }
  await p.reload();await check('#theory-position','7 із 7');
  await L('#theory-next').click();
  await button('Перевірити дію').click();await check('#sim .word07-feedback','Вибери потрібний абзац');
  await button('Вибрати: Основний абзац',L('#sim')).click();await hit('bold');
  A.ok(await L('#sim .word07-inspector').innerText().then(t=>t.includes('напівжирне')));
  await button('Перевірити дію').click();await L('#sim-byte-feedback button').click();
  await hit('obj-schedule');await check('#sim .word07-inspector','3 рядки × 2 стовпці');
  await button('Перевірити дію').click();await L('#sim-byte-feedback button').click();
  await hit('tab-Подання');await hit('split');await hit('bottom-1');await button('Перевірити дію').click();
  await L('#sim-byte-feedback button').click();await check('#sim-trophy','90%');await L('#sim-replay').click();
  await hit('obj-middle');await hit('bold');await button('Перевірити дію').click();await L('#sim-byte-feedback button').click();
  await hit('obj-schedule');await button('Перевірити дію').click();await L('#sim-byte-feedback button').click();
  await hit('tab-Подання');await hit('split');await hit('bottom-1');await button('Перевірити дію').click();await L('#sim-byte-feedback button').click();await check('#sim-trophy','100%');
  await L('.lw-tabs [data-route=practice]').click();await check('#practice h3','Досліди об’єкти');
  const one=L('#practice [data-practice-card="0"]'),two=L('#practice [data-practice-card="1"]');
  const press=id=>hit(id,one);
  await button('Перевірити роботу',one).click();await check('#practice .word07-results:visible','Спробу не витрачено');
  for(const id of ['title','middle','schedule','picture']){await press('obj-'+id);await press('record');}
  await press('tab-Файл');const sizes={};
  for(const fmt of ['docx','txt','odt','rtf','pdf']){
   await press('save-'+fmt);await press('preview-'+fmt);await check('#practice .word07-preview h5:visible',fmt.toUpperCase());await fit();
   if(fmt==='txt'){A.equal(await visible('.word07-preview').locator('canvas,table').count(),0);A.match(await visible('.word07-preview pre').textContent(),/Четвер/);}
   else A.equal(await visible('.word07-preview').locator('canvas,table').count(),2);
   const [d]=await Promise.all([p.waitForEvent('download'),press('download-'+fmt)]);A.equal(d.suggestedFilename(),'вправа 2.1-1.'+fmt);
   const label=(await one.locator('.word07-files li').filter({hasText:'.'+fmt}).locator('span').textContent());
   const measured=+(label.match(/(\d+) Б/)[1]);
   const path=await d.path();A.equal(require('node:fs').statSync(path).size,measured);sizes[fmt]=measured;
   if(process.env.CHECK_EXPORT&&width===1440)await d.saveAs(process.env.CHECK_EXPORT+'/sample.'+fmt);
   await press('close-preview');
  }
  A.ok(sizes.txt<sizes.docx&&sizes.txt<sizes.pdf);
  await press('tab-Подання');for(const id of ['print','read','web'])await press('mode-'+id);
  for(const [key,value] of Object.entries({format:'TXT',size:'TXT має '+sizes.txt+' байтів, DOCX має '+sizes.docx+' байтів; DOCX зберігає також оформлення.',appearance:'У TXT лишилися слова й рядки, а зображення та справжня таблиця зникли.',mode:'Читання зручне, щоб перевірити зміст перед передаванням.'}))await one.locator('[data-word-reflection="'+key+'"]').fill(value);
  await p.reload();await check('#practice .word07-files:visible','PDF');
  await button('Перевірити роботу',one).click();await check('#practice .word07-results:visible','100%');
  await button('Завдання 2',L('#practice')).click();
  const h=id=>hit(id,two);
  await h('tab-Подання');await h('split');await word('split-at',two).focus();await p.keyboard.press('ArrowRight');
  await h('top-0');await h('bottom-1');await h('tab-Головна');
  await h('obj-first');await h('copy');await h('paste-end');
  await h('obj-last');await h('copy');await h('paste-start');await h('tab-Файл');
  const [doc]=await Promise.all([p.waitForEvent('download'),h('export')]);A.equal(doc.suggestedFilename(),'вправа 2.1-2.docx');
  if(process.env.CHECK_EXPORT&&width===1440)await doc.saveAs(process.env.CHECK_EXPORT+'/edited.docx');
  await h('tab-Подання');await word('switch',two).selectOption('1');await word('switch',two).selectOption('2');await h('pair');
  await h('bottom-0');A.ok(await two.locator('[data-word-pane="1"]').evaluate(e=>e.scrollTop>10));
  await word('zoom-2',two).selectOption('125');await h('sync');await h('top-0');
  A.equal(await two.locator('[data-word-pane="0"]').evaluate(e=>e.scrollTop),0);
  A.ok(await two.locator('[data-word-pane="1"]').evaluate(e=>e.scrollTop>10));
  await p.reload();await L('#practice [data-practice-card="1"]:visible').waitFor();
  await fit();await button('Перевірити роботу',two).click();await check('#practice .word07-results:visible','100%');
  await L('.lw-tabs [data-route=quiz]').click();await L('#quiz-begin').click();
  for(const answer of await p.evaluate(()=>window.CyfroText07.quiz.map(q=>q.answer))){
   await L('[data-quiz-answer="'+answer+'"]').click();await L('[data-quiz-next]').click();
  }
  await L('.lw-tabs [data-route=progress]').click();await check('#result-heading','12 із 12');
  await p.goto(base+'/9/progress.html');await check('#g9LessonResults','Пригода 7');
  await L('#g9LessonResults .pupil-lesson').filter({hasText:'Пригода 7'}).filter({hasText:'12 із 12'}).waitFor();
  A.deepEqual(errors,[]);
  console.log(width+' px: 7 theory cards, 3 simulations, 5 file formats, 2 practices, 12/12 and progress');
  await p.close();
 }
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
