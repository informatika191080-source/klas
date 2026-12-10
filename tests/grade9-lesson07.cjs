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
  if(width>=1440)A.ok(await p.evaluate(()=>document.getElementById('root').getBoundingClientRect().width>=innerWidth*.94),'theory uses the same wide page rail');
  await L('#theory-next').click();
  const verifyWorkspace=async section=>{
   await L('#'+section).waitFor({state:'visible'});
   const ratios=await p.evaluate(id=>{const e=document.querySelector('#'+id+' .word07-editor:not([hidden])');
    return [document.getElementById('main-content').getBoundingClientRect().width/innerWidth,e?.getBoundingClientRect().width/innerWidth];},section);
   if(width>=1440){A.ok(ratios[0]>=.94,'near-full workspace at '+width+': '+ratios);A.ok(ratios[1]>=.67,'wide editor '+ratios);}
   if(width>=1540){A.equal(await L('#live-bip-root .live-bip-launch:visible').count(),0,'help must not cover the editor');A.ok(await L('nav [data-header-help]').first().isVisible());}
   await fit();
  };
  await verifyWorkspace('sim');
  A.equal(await L('#sim .word07-steps li').count(),4);
  A.equal(await L('#sim .word07-steps li[aria-current=step] strong').textContent(),'Знайди абзац');
  await button('Показати, де виконати крок').click();
  A.equal(await p.evaluate(()=>document.activeElement.dataset.word),'obj-middle');
  await check('#sim .word07-next-step','Виділи весь абзац');
  await hit('marks');A.equal(await L('#sim .word07-editor').getAttribute('data-marks'),'true');await hit('marks');
  await hit('tab-Подання');A.equal(await L('#sim .word07-ruler:visible').count(),1);
  await hit('ruler');A.equal(await L('#sim .word07-ruler:visible').count(),0);
  await hit('ruler');A.equal(await L('#sim .word07-ruler:visible').count(),1);
  await hit('tab-Головна');
  await button('Перевірити дію').click();await check('#sim .word07-feedback','Виділи весь абзац');
  await hit('obj-middle');await p.keyboard.press('Control+a');await check('#sim .word07-next-step','Абзац виділено');await hit('bold');
  A.equal(await word('obj-middle').evaluate(e=>getComputedStyle(e).fontWeight),'700');
  await button('Перевірити дію').click();await L('#sim-byte-feedback button').click();
  A.equal(await L('#sim .word07-steps li').count(),4);await hit('obj-schedule');await check('#sim .word07-next-step','Таблицю вибрано');await check('#sim .word07-inspector','3 рядки × 2 стовпці');
  await button('Перевірити дію').click();await L('#sim-byte-feedback button').click();
  A.equal(await L('#sim .word07-steps li').count(),4);await hit('tab-Подання');await check('#sim .word07-next-step','натисни «Розділити»');await hit('split');await check('#sim .word07-next-step','У кінець');await hit('bottom-1');await button('Перевірити дію').click();
  await L('#sim-byte-feedback button').click();await check('#sim-trophy','90%');await L('#sim-replay').click();
  await hit('obj-middle');await p.keyboard.press('Control+a');await hit('bold');await button('Перевірити дію').click();await L('#sim-byte-feedback button').click();
  await hit('obj-schedule');await button('Перевірити дію').click();await L('#sim-byte-feedback button').click();
  await hit('tab-Подання');await hit('split');await hit('bottom-1');await button('Перевірити дію').click();await L('#sim-byte-feedback button').click();await check('#sim-trophy','100%');
  await L('.lw-tabs [data-route=practice]').click();await check('#practice h3','Досліди об’єкти');await verifyWorkspace('practice');
  const one=L('#practice [data-practice-card="0"]'),two=L('#practice [data-practice-card="1"]');
  const press=id=>hit(id,one);
  await button('Перевірити роботу',one).click();await check('#practice .word07-results:visible','Спробу не витрачено');
  for(const id of ['title','middle','schedule','picture']){await press('obj-'+id);await press('record');}
  // A short native selection only formats that range, not the rest of the paragraph.
  await press('obj-middle');await p.keyboard.press('Home');
  for(let i=0;i<3;i++)await p.keyboard.press('Shift+ArrowRight');
  await press('bold');
  const marked=()=>word('obj-middle',one).locator('span').evaluateAll(e=>e.some(x=>getComputedStyle(x).fontWeight==='700'&&x.textContent.length===3)&&e.some(x=>getComputedStyle(x).fontWeight==='400'&&x.textContent.length>3));
  A.ok(await marked());
  await p.reload();await word('obj-middle',one).waitFor();A.ok(await marked());
  const edit=word('obj-middle',one);const oldText=await edit.textContent();
  await edit.click();await p.keyboard.press('Control+End');await p.keyboard.insertText('!');
  A.equal(await edit.textContent(),oldText+'!');
  await p.reload();await word('obj-middle',one).waitFor();A.equal(await word('obj-middle',one).textContent(),oldText+'!');
  A.ok(await marked());
  await press('tab-Файл');const sizes={};
  for(const fmt of ['docx','txt','odt','rtf','pdf']){
   await word('format-select',one).selectOption(fmt);await press('create-format');await press('preview-'+fmt);await check('#practice .word07-preview h5:visible',fmt.toUpperCase());await fit();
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
  await p.reload();await press('tab-Файл');await check('#practice .word07-files:visible','PDF');await press('file-back');
  await button('Перевірити роботу',one).click();await check('#practice .word07-results:visible','100%');
  await button('Завдання 2',L('#practice')).click();
  const h=id=>hit(id,two);
  await h('tab-Подання');await h('split');await word('split-at',two).focus();await p.keyboard.press('ArrowRight');
  await h('top-0');await h('bottom-1');await h('tab-Головна');
  await h('obj-first');await p.keyboard.press('Control+a');await h('copy');await h('bottom-1');await h('paste');
  await h('obj-last');await p.keyboard.press('Control+a');await h('copy');await h('top-0');await h('paste');await h('tab-Файл');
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
