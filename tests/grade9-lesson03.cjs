'use strict';
const assert=require('node:assert/strict'),{chromium}=require('playwright');
const base=process.env.BASE_URL||'https://informatika191080-source.github.io/klas';
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox'],...(process.env.PLAYWRIGHT_PROXY?{proxy:{server:process.env.PLAYWRIGHT_PROXY}}:{})});
 try{for(const width of [390,1440]){
  const p=await b.newPage({viewport:{width,height:900},isMobile:width===390,hasTouch:width===390,ignoreHTTPSErrors:true});
  p.setDefaultTimeout(8000);const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
  const el=s=>p.locator(s), click=s=>el(s).click(), check=(s,t)=>el(s).filter({hasText:t}).waitFor();
  const fit=async()=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'page overflow');
  await p.goto(base+'/9/');await check('[data-adventure-card=install]','інсталяції');
  const old=await p.evaluate(()=>['01','02'].map(id=>{
   const {key,length}=window['CyfroLesson'+id], value=JSON.stringify({schema:2,opened:true,theory:true,sim:Array(length).fill(false),jobs:[{draft:{marker:id}}]});
   localStorage.setItem(key,value);return [key,value];
  }));
  await click('[data-adventure-card=install] .adventure-card-button');await check('#theory-position','1 із 8');
  await p.getByRole('button',{name:'Наступна картка'}).click();await p.reload();await check('#theory-position','2 із 8');await fit();
  await click('#theory-next');
  const action=k=>click('[data-install-action="'+k+'"]:visible');
  const card=id=>el('[data-install-card="'+id+'"]');
  const plan=()=>el('[data-install-list=plan] [data-install-card]').evaluateAll(e=>e.map(x=>x.dataset.installCard));
  const cdp=width===390?await p.context().newCDPSession(p):null;
  const drag=async(id,dest)=>{
   const source=card(id).locator('span'),target=el('[data-install-end='+dest+']');
   if(!cdp)return card(id).dragTo(target);
   await el(".install-board").evaluate(e=>window.scrollBy(0,e.getBoundingClientRect().top-150));await source.scrollIntoViewIfNeeded();
   const s=await source.boundingBox(),t=await target.boundingBox(),a={x:s.x+s.width/2,y:s.y+s.height/2},z={x:t.x+t.width/2,y:t.y+t.height/2};
   await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[a]});
   await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:(a.x+z.x)/2,y:(a.y+z.y)/2}]});
   await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[z]});
   await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
  };
  assert.equal(await p.getByRole('button',{name:'Пройти ще раз',exact:true}).count(),0);
  await drag('get','plan');assert.deepEqual(await plan(),['get']);
  await p.reload();assert.deepEqual(await plan(),['get']);
  await click(':is([data-bip-open],[data-header-help]):visible >> nth=0');await click('#bip-dialog [data-bip-action=hint]');await check('#bip-dialog','Підказка 1 із 2');await click('#bip-dialog [data-bip-action=locate]');
  assert(await el('[data-install-screen]:visible').evaluate(e=>e===document.activeElement));
  for(const id of ['source','start','options','install','run']){await action('pick:'+id);await action('move:plan');}
  await action('check-plan');await check('[data-install-feedback]:visible','порядок не працює');
  await action('pick:source');await action('up');assert.deepEqual(await plan(),['source','get','start','options','install','run']);
  await action('check-plan');await check('[data-install-screen]:visible','Recuva немає');
  assert(!(await el('#sim-byte-feedback').isVisible()));
  assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem(window.CyfroLesson03.key)).sim[0]),false);
  for(const [k,error] of [['arm','не підходить ПК'],['mirror','не підтверджено видавця']]){
   await el('[data-setup-package='+k+']').check();await action('setup:download');await check('[data-install-feedback]:visible',error);
   await check('.install-evidence:visible','Порожньо');await check('.install-evidence:visible','Recuva немає');
  }
  await el('[data-setup-package=x64]').check();await action('setup:download');
  await check('.install-evidence:visible','recuva-setup-x64.exe');await check('.install-evidence:visible','Recuva немає');
  await action('setup:open-installer');await action('setup:cancel');await check('[data-install-feedback]:visible','програма ще не встановлена');
  await action('setup:open-installer');await action('setup:install');await check('[data-install-feedback]:visible','Встановлення не розпочато');
  await el('[data-setup-extra]').uncheck();await p.reload();assert(!(await el('[data-setup-extra]').isChecked()));
  await action('setup:install');await check('.install-evidence:visible','Є Recuva');await check('.install-files:visible','Piriform');
  assert(!(await el('#sim-byte-feedback').isVisible()));
  await action('setup:launch');await check('[data-install-screen]:visible','Майстер відновлення');
  await action('setup:scan');await check('[data-install-feedback]:visible','Сканування не запущено');
  await p.reload();await check('[data-install-screen]:visible','Майстер відновлення');await fit();
  await action('setup:close');await check('#sim-byte-feedback','Recuva з’явилася');await click('#sim-byte-feedback button');
  const currentStep=n=>check('.install-pdf-steps [aria-current=step]:visible',n);
  const oneAction=async()=>assert.equal(await el('[data-sim-exercise="1"] [data-install-tools] button:visible').count(),1);
  await currentStep('Перевірити друк');await oneAction();await action('pdf:check');await check('[data-install-screen]:visible','Друку до PDF у списку немає');
  await oneAction();await action('pdf:features');await currentStep('Увімкнути засіб');await oneAction();
  assert(!/TCP\/IP|XPS/.test(await el('[data-install-screen]:visible').innerText()));
  await action('pdf:apply');await check('[data-install-feedback]:visible','Постав галочку');await currentStep('Увімкнути засіб');
  const aligned=async(type)=>{
   const geometry=await el('[data-sim-exercise]:visible label.install-toggle input[type='+type+']').evaluateAll(els=>els.map(e=>{
    const input=e.getBoundingClientRect(),label=e.parentElement.getBoundingClientRect();return [input.x,input.width,Math.abs(input.y+input.height/2-label.y-label.height/2)];
   }));
   assert(geometry.length>0&&geometry.every(([x,w,d])=>Math.abs(x-geometry[0][0])<=1&&w>=17&&d<2));
  };
  await aligned('checkbox');await el('[data-install-feature="pdf"]').check();await p.reload();assert(await el('[data-install-feature="pdf"]').isChecked());
  // The learner may visit and replay task 3 without losing the checked box in task 2.
  await p.getByRole('button',{name:'Наступне завдання',exact:true}).click();
  assert.equal(await el('[data-install-action="doc"]:visible').count(),0);
  await action('file:list');await aligned('radio');await el('[data-install-app="nar"]').check();await action('remove');await action('confirm');await action('doc');
  await check('#sim-activities-count','виконано 2 із 3');await check('#sim-byte-feedback button','Створи PDF');
  const partial=await p.evaluate(()=>JSON.parse(localStorage.getItem(window.CyfroLesson03.key)).sim);
  assert.deepEqual(partial,[true,false,true]);
  await p.reload();await click('#install-task-replay');await el('[data-install-action="file:list"]:visible').waitFor();
  assert.deepEqual(await p.evaluate(()=>JSON.parse(localStorage.getItem(window.CyfroLesson03.key)).sim),partial);
  await p.getByRole('button',{name:'Попереднє завдання',exact:true}).click();assert(await el('[data-install-feature="pdf"]').isChecked());
  await action('pdf:apply');await currentStep('Зберегти PDF');await aligned('radio');await oneAction();
  await el('[data-install-printer="paper"]').check();await action('pdf:send');await check('[data-install-feedback]:visible','не створить файл');await currentStep('Зберегти PDF');
  await el('[data-install-printer="pdf"]').check();await action('pdf:send');await check('[data-install-screen]:visible','Пам’ятка класу.pdf');await oneAction();
  await action('pdf:save');await check('[data-install-feedback]:visible','Вибери папку');
  await el('[data-install-folder]').selectOption('documents');await el('[data-install-filename]').fill('Інший файл');
  await action('pdf:save');await check('[data-install-feedback]:visible','Введи ім’я');
  await el('[data-install-filename]').fill('Пам’ятка класу');await p.reload();
  assert.equal(await el('[data-install-filename]').inputValue(),'Пам’ятка класу');
  assert.equal(await el('[data-install-folder]').inputValue(),'documents');
  await action('pdf:save');await p.reload();await currentStep('Відкрити файл');assert(!(await el('#sim-byte-feedback').isVisible()));
  await action('pdf:verify');await check('[data-install-screen]:visible','Пам’ятка класу.pdf · 1 сторінка');await check('#sim-byte-feedback','відкрив готовий PDF');await click('#sim-byte-feedback button');
  await check('.install-pdf-steps [aria-current=step]:visible','Знайти програму');
  assert.equal(await el('[data-install-action="doc"]:visible').count(),0);
  await action('file:list');await check('.install-pdf-steps [aria-current=step]:visible','Видалити програму');
  await action('remove');await check('[data-install-feedback]:visible','Спочатку вибери');
  await el('[data-install-app="view"]').check();await action('remove');await check('[data-install-screen]:visible','Вибрана програма: Нарис Перегляд');await action('confirm');
  await check('[data-install-feedback]:visible','Цю програму залишаємо');
  await el('[data-install-app="nar"]').check();await action('remove');await action('file:list');assert(await el('[data-install-app="nar"]').isChecked());
  await action('remove');await p.reload();await check('[data-install-screen]:visible','Вибрана програма: Нарис 2.4');await action('confirm');
  await check('.install-pdf-steps [aria-current=step]:visible','Перевірити файл');
  await check('[data-install-screen]:visible','«Нарис Перегляд» і архіватор залишилися');
  assert(!(await el('#sim-byte-feedback').isVisible()));await action('doc');
  await check('[data-install-screen]:visible','Шкільна виставка');await check('#sim-byte-feedback','Файл «Шкільна афіша.png» залишився');
  // Leaving after the last correct action must not hide replay behind Byte's Next.
  await el('button[data-route=quiz]').click();await el('button[data-route=sim]').click();
  await el('#install-replay:visible').waitFor();
  assert.equal(await p.getByRole('button',{name:'Пройти ще раз',exact:true}).count(),1);
  await p.reload();await check('#sim-trophy-title','Симулятор завершено');
  assert.equal(await p.getByRole('button',{name:'Пройти ще раз',exact:true}).count(),1);
  await check('#sim-retry-count','10');await check('#sim-hint-count','1');await fit();
  assert.equal(await el('#sim a[href="#quiz"]:visible').count(),1);
  await p.reload();await check('#sim-trophy-title','Симулятор завершено');await click('#sim-trophy-quiz');await click('#quiz-begin');
  for(const i of await p.evaluate(()=>window.CyfroLesson03.quiz.map(x=>x.answer))){await click('[data-quiz-answer="'+i+'"]');await click('[data-quiz-next]');}
  await check('#quiz h3','12 із 12');await click('#quiz a[href="#practice"]');
  const work=(k)=>click('[data-work-action="'+k+'"]:visible');
  const set=(k,value)=>el('[data-work-change="'+k+'"]:visible').setChecked(value);
  const message=t=>check('[data-practice-message]:visible',t);
  assert.equal(await el('#practice textarea').count(),0);
  await click('[data-practice-go="1"]');
  await work('submit');await message('Спробу не витрачено');
  await work('get');await work('tab:files');await work('setup');
  await p.reload();await check('[data-practice-card="1"]:visible','Майстер готовий установити Recuva');
  await work('install');await work('finish-setup');await work('tab:apps');await work('inspect');
  const titleContrast=await el('[data-practice-card]:visible .practice03-window-title').evaluate(e=>getComputedStyle(e).color);
  assert.equal(titleContrast,'rgb(255, 255, 255)');
  await work('tab:start');await work('launch');await work('submit');await message('Спробу не витрачено');
  await work('close');await work('submit');await check('[data-job-score]:visible','100%');
  const dl=p.waitForEvent('download');await work('download');assert.equal((await dl).suggestedFilename(),'cyfropomich-03-practice-2.txt');
  await click('[data-practice-go="0"]');await work('registry');await message('Відсортуй за розміром');
  await work('sort');
  const first=await el('[data-practice-card="0"] [data-work-change^="row:"]').first().getAttribute('data-work-change');
  assert.equal(first,'row:draw');
  for(const id of ['wav','draw','zip'])await set('row:'+id,true);
  await work('registry');await message('72 МБ');await work('tab:features');await work('snapshot');
  await set('feat:0',true);await p.reload();assert(await el('[data-work-change="feat:0"]:visible').isChecked());
  await work('apply');await message('не збігається із заявкою');
  await set('feat:1',true);await set('feat:2',false);await work('apply');
  await work('submit');await message('Спробу не витрачено');await check('[data-job-score]:visible','0/3');
  await work('reboot');
  await set('feat:0',false);await set('feat:1',false);await set('feat:2',true);await work('apply');
  await work('submit');await check('[data-job-score]:visible','100%');await check('[data-practice-report]:visible','усі початкові стани відновлено');
  await fit();await p.reload();await check('[data-practice-report]:visible','усі початкові стани відновлено');
  await work('reset');await check('[data-job-score]:visible','100%');await check('[data-practice-message]:visible','бал не скинуто');
  await click('#practice a[href="#progress"]');await check('#result-heading','11 із 12');await check('#adventure-result','Разом: 88%');
  assert.deepEqual(await p.evaluate(keys=>keys.map(key=>[key,localStorage.getItem(key)]),old.map(([key])=>key)),old);
  await p.goto(base+'/9/game.html?lesson=03#sim');await click('#sim-replay');assert(!(await el('#sim-trophy').isVisible()));await check('#grade9-live-score','11');
  await check('#sim-exercise-title','Завдання 1 із 3');assert.deepEqual(await plan(),[]);
  await action('pick:source');await action('move:plan');await p.reload();
  await el('#install-replay:visible').waitFor();assert.deepEqual(await plan(),['source']);
  await action('pick:get');await action('move:plan');await click('#install-replay');
  assert.deepEqual(await plan(),[]);await check('#grade9-live-score','11');
  await p.goto(base+'/9/progress.html');await check('#g9Completed','1 із 10');assert.equal(await el('#g9LessonResults .pupil-lesson').count(),10);await fit();
  // A past plan-only completion is retained without pretending the installation was run.
  await p.goto(base+'/9/game.html?lesson=03#sim');
  const legacy=await p.evaluate(()=>{
   const key=window.CyfroLesson03.key,v=JSON.parse(localStorage.getItem(key));
   const q=v.scenario.install03;q.version=5;delete q.setup;q.done=[true,false,false];q.index=0;q.trophy=false;
   localStorage.setItem(key,JSON.stringify(v));return [v.sim,v.simBest,v.quiz,v.jobs];
  });
  await p.reload();await check('[data-install-screen]:visible','План зараховано раніше');
  await click('#install-task-replay');await check('[data-install-screen]:visible','План перед роботою');
  assert.deepEqual(await p.evaluate(()=>{const v=JSON.parse(localStorage.getItem(window.CyfroLesson03.key));return [v.sim,v.simBest,v.quiz,v.jobs];}),legacy);
  // Preserve and expose a learner's previous text draft and score after the upgrade.
  await p.goto(base+'/9/game.html?lesson=03#practice');
  await p.evaluate(()=>{
   const k=window.CyfroLesson03.key,v=JSON.parse(localStorage.getItem(k));
   v.practicePage=0;v.jobs[0]={draft:{count:'Мій старий запис'},best:70,attempts:2,hint:false,feedback:[]};localStorage.setItem(k,JSON.stringify(v));
  });
  await p.reload();
  await click('[data-practice-card="0"] summary:text-is("Мої записи з попередньої версії")');
  await check('[data-practice-card="0"]','Мій старий запис');await check('[data-job-score]:visible','70%');
  assert.deepEqual(errors,[]);await p.close();console.log(width,'lesson 03 passed, isolated from 01 and 02');
 }}finally{await b.close();}
})().catch(e=>{console.error(e);process.exit(1);});
