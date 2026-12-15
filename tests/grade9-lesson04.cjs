'use strict';
const assert=require('node:assert/strict'),{chromium}=require('playwright');
const base=process.env.BASE_URL||'https://informatika191080-source.github.io/klas';
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox'],...(process.env.PLAYWRIGHT_PROXY?{proxy:{server:process.env.PLAYWRIGHT_PROXY}}:{})});
 try{for(const width of (process.env.WIDTHS||'390,1440').split(',').map(Number)){
  const p=await browser.newPage({viewport:{width,height:850},isMobile:width<600,hasTouch:width<600,acceptDownloads:true,ignoreHTTPSErrors:true});
  p.setDefaultTimeout(10000);
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
  const el=s=>p.locator(s),click=s=>el(s).click(),check=(s,t)=>el(s).filter({hasText:t}).waitFor({state:'visible'});
  const action=k=>click('[data-access-action="'+k+'"]:visible');
  const field=k=>el('[data-access-field="'+k+'"]:visible');
  const fit=async()=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'page overflow');
  await p.goto(base+'/9/');await check('[data-adventure-card=accessibility]','Урок №4');
  assert(await el('[data-adventure-card=accessibility] img').evaluate(img=>img.decode().then(()=>img.naturalWidth>0)));
  const old=await p.evaluate(()=>['01','02','03'].map(id=>{
   const {key,length}=window['CyfroLesson'+id],value=JSON.stringify({schema:2,opened:true,theory:true,sim:Array(length).fill(false),jobs:[{draft:{marker:id}}]});
   localStorage.setItem(key,value);return value;
  }));
  await click('[data-adventure-card=accessibility] .adventure-card-button');
  await check('#theory-position','1 із 8');await p.getByRole('button',{name:'Наступна картка'}).click();
  await p.reload();await check('#theory-position','2 із 8');await fit();
  await click('#theory-next');
  if(!process.env.PUBLIC_SMOKE){
   await action('check');await check('[data-sim-exercise]:visible .access-message','200%');
   await click(':is([data-bip-open],[data-header-help]):visible >> nth=0');await click('#bip-dialog [data-bip-action=hint]');await check('#bip-dialog','200%');await click('#bip-dialog [data-bip-action=locate]');
   assert(await field('zoom').evaluate(e=>e===document.activeElement));
  }
  const sim=async()=>{
   await field('zoom').selectOption('200');await field('contrast').check();await action('read');await check('.access-sheet:visible','кабінет 12');await fit();
   await action('check');await check('#sim-byte-feedback','200%');await click('#sim-byte-feedback button');
   await field('captions').check();await field('lang').selectOption('en');await field('position').selectOption('bottom');await action('cue:0');
   await p.reload();await check('.access-status:visible','1 із 3');
   const audio=el('[data-sim-exercise]:visible audio');
   await audio.evaluate(a=>{a.load();return new Promise((ok,reject)=>{a.onloadedmetadata=()=>ok(a.duration);a.onerror=()=>reject(a.error);});});
   assert(await audio.evaluate(a=>a.duration>=15&&a.duration<16));
   await action('cue:1');await action('cue:2');await check('.access-caption:visible','Bell rings');
   await action('check');await click('#sim-byte-feedback button');
   await field('keyMode').check();await action('focus');
   assert.equal(await p.evaluate(()=>document.activeElement.dataset.accessAction),'target:0');
   if(width>=600){await p.keyboard.press('Tab');await p.keyboard.press('Enter');await p.keyboard.press('Tab');}
   else {await action('advance');await action('target:1');await action('advance');}
   await check('.access-status:visible','3 із 3');await check('.access-preview:visible','Матеріали майстерні');
   await action('check');await click('#sim-byte-feedback button');await check('#sim-trophy-title','Лабораторія доступності');
   assert.equal(await el('#sim a[href="#quiz"]:visible').count(),1);
  };
  await sim();
  if(!process.env.PUBLIC_SMOKE){
   await check('#sim-trophy','90%');await click('#sim-replay');
   assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem(window.CyfroLesson04.key)).simBest),90);
   await sim();await check('#sim-trophy','100%');
  }
  await click('#sim-trophy-quiz');await click('#quiz-begin');
  for(const a of await p.evaluate(()=>window.CyfroLesson04.quiz.map(q=>q.answer))){await click('[data-quiz-answer="'+a+'"]');await click('[data-quiz-next]');}
  await check('#quiz h3','12 із 12');await click('#quiz a[href="#practice"]');
  await el("[data-practice-card]:visible").waitFor();
  assert.equal(await el('[data-practice-card]:visible').count(),1);
  await action('tab:1');await action('draft');await el('textarea[data-access-editor]').fill('У четвер, 24 вересня, зустрічаємося в кабінеті 10 о 14:00.');
  await action('review');await action('submit');await check('[data-practice-card]:visible .access-message','номер кабінету');
  await p.reload();await check('[data-practice-card]:visible h3','Продиктуй');
  assert.match(await el('textarea[data-access-editor]').inputValue(),/кабінеті 10/);
  await el('textarea[data-access-editor]').fill('У четвер, 24 вересня, зустрічаємося в кабінеті 12 о 14:00.');
  await action('review');await action('submit');await check('[data-practice-card]:visible .practice-score','100%');
  let [file]=await Promise.all([p.waitForEvent('download'),action('download')]);assert.equal(file.suggestedFilename(),'Тренування вичитування.txt');
  await action('tab:0');
  await field('caption-language').selectOption('uk');await field('caption-position').selectOption('bottom');
  for(const [k,v] of ['late','bell','meet'].entries())await field('slot:'+k).selectOption(v);
  await action('review');await action('submit');await check('[data-practice-card]:visible .access-message','час початку');
  await field('slot:0').selectOption('start');await action('review');await action('submit');await check('[data-practice-card]:visible .practice-score','100%');
  [file]=await Promise.all([p.waitForEvent('download'),action('download')]);assert.equal(file.suggestedFilename(),'oholoshennia-04.vtt');
  await action('tab:2');await action('submit');await check('[data-practice-card]:visible .access-message','200%');
  await action('zoom:200');
  await p.getByLabel('Який заголовок ти прочитав?').fill('Інформаційна доступність');
  await p.getByLabel('Кому й у якій ситуації допоможе збільшення?').fill('Учням, яким важко прочитати дрібний текст.');
  await action('submit');await check('[data-practice-card]:visible .practice-score','100%');
  [file]=await Promise.all([p.waitForEvent('download'),action('download')]);assert.equal(file.suggestedFilename(),'Екранна лупа — спостереження.txt');
  await fit();await click('button[data-route=progress]');
  await check('#result-heading','12 із 12');await p.goto(base+'/9/progress.html');
  await check('.pupil-lesson >> nth=3','Підсумок: 12 із 12');
  assert.deepEqual(await p.evaluate(()=>['01','02','03'].map(id=>localStorage.getItem(window['CyfroLesson'+id].key))),old);
  assert.deepEqual(errors,[]);console.log('Grade 9 Lesson 04 · '+width+'px: full run, replay/score, F5, both exports, separate progress');
  await p.close();
 }}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
