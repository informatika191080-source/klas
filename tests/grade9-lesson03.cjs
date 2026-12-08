'use strict';
const assert=require('node:assert/strict'),{chromium}=require('playwright');
const base=process.env.BASE_URL||'https://informatika191080-source.github.io/klas';
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox']});
 try{for(const width of [390,1440]){
  const p=await b.newPage({viewport:{width,height:900},isMobile:width===390,hasTouch:width===390,ignoreHTTPSErrors:true});
  p.setDefaultTimeout(8000);const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
  const el=s=>p.locator(s), click=s=>el(s).click(), check=(s,t)=>el(s).filter({hasText:t}).waitFor();
  const fit=async()=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'page overflow');
  await p.goto(base+'/9/');await check('[data-adventure-card=install]','інсталяції');
  const old=await p.evaluate(()=>['01','02'].map(id=>{
   const {key,length}=window['CyfroLesson'+id], value=JSON.stringify({schema:2,opened:true,theory:true,sim:Array(length).fill(false),jobs:[{draft:{marker:id}}]});
   localStorage.setItem(key,value);return value;
  }));
  await click('[data-adventure-card=install] .adventure-card-button');await check('#theory-position','1 із 8');
  await p.getByRole('button',{name:'Наступна картка'}).click();await p.reload();await check('#theory-position','2 із 8');await fit();
  await click('#theory-next');
  const action=k=>click('[data-install-action='+k+']');
  await action('ad');await check('[data-install-feedback]:visible','сторонню рекламу');
  await click('[data-bip-open]');await click('#bip-dialog [data-bip-action=hint]');await check('#bip-dialog','Підказка 1 із 2');await click('#bip-dialog [data-bip-action=locate]');
  assert(await el('[data-install-action=source]').evaluate(e=>e===document.activeElement));
  for(const a of ['source','get','start','install','run','close'])await action(a);
  await check('#sim-byte-feedback','Відповідь перевірено');await click('#sim-byte-feedback button');await action('features');
  await action('apply');await check('[data-install-feedback]:visible','два ввімкнені');
  async function flags(v){for(const [i,f] of v.entries())await el('[data-install-feature="'+i+'"]').setChecked(f);}
  await flags([true,true,false]);await p.reload();assert(await el('[data-install-feature="0"]').isChecked());
  await action('apply');await action('restore');await flags([false,false,true]);await action('restore-ok');await click('#sim-byte-feedback button');
  await action('shortcut');await action('apps');await check('[data-install-screen]:visible','є у списку');
  await action('uninstall');await action('confirm');await click('#sim-byte-feedback button');
  await check('#sim-retry-count','2');await check('#sim-hint-count','1');await fit();
  assert.equal(await el('#sim a[href="#quiz"]:visible').count(),1);
  await p.reload();await check('#sim-trophy-title','Симулятор завершено');await click('#sim-trophy-quiz');await click('#quiz-begin');
  for(const i of await p.evaluate(()=>window.CyfroLesson03.quiz.map(x=>x.answer))){await click('[data-quiz-answer="'+i+'"]');await click('[data-quiz-next]');}
  await check('#quiz h3','12 із 12');await click('#quiz a[href="#practice"]');
  const job=i=>el('[data-practice-card="'+i+'"]');const fill=async(i,d)=>{for(const [k,v] of Object.entries(d))await job(i).locator('[data-field='+k+']').fill(v);};
  await click('[data-practice-go="1"]');await fill(1,{name:'Recuva'});await p.reload();assert(await job(1).isVisible());
  assert.equal(await job(1).locator('[data-field=name]').inputValue(),'Recuva');
  await job(1).locator('[data-read=wizard]').click();await check('[data-practice-card="1"] [data-read-screen]','Офіційна сторінка');
  await fill(1,{source:'Офіційна сторінка видавця',purpose:'Відновлення файлів',proof:'Є запис у списку програм',difference:'Пакет містить файли для встановлення робочої програми.'});
  await job(1).locator('[data-check]').click();await check('[data-practice-card="1"] [data-job-score]','100%');
  const dl=p.waitForEvent('download');await job(1).locator('[data-download]').click();assert.equal((await dl).suggestedFilename(),'cyfropomich-03-practice-2.txt');
  await click('[data-practice-go="0"]');await job(0).locator('[data-read=programs]').click();await check('[data-practice-card="0"] [data-read-screen]','36 МБ');
  await fill(0,{count:'3',size:'72',enabled:'Клієнт TFTP, прості служби TCP/IP',disabled:'Засіб XPS',restore:'Повернувся початковий стан трьох засобів.'});await job(0).locator('[data-check]').click();
  await check('[data-practice-card="0"] [data-job-score]','100%');await click('#practice a[href="#progress"]');await check('#result-heading','12 із 12');await check('#adventure-result','Разом: 96%');
  assert.deepEqual(await p.evaluate(()=>['01','02'].map(id=>localStorage.getItem(window['CyfroLesson'+id].key))),old);
  await p.goto(base+'/9/game.html?lesson=03#sim');await click('#sim-replay');assert(!(await el('#sim-trophy').isVisible()));await check('#grade9-live-score','12');
  await p.goto(base+'/9/progress.html');await check('#g9Completed','1 із 3');assert.equal(await el('#g9LessonResults .pupil-lesson').count(),3);await fit();
  assert.deepEqual(errors,[]);await p.close();console.log(width,'lesson 03 passed, isolated from 01 and 02');
 }}finally{await b.close();}
})().catch(e=>{console.error(e);process.exit(1);});
