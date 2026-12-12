'use strict';
// BASE_URL=http://localhost:8029/klas CHROMIUM_PATH=/path/to/chrome node tests/grade9-lesson02.cjs
const assert=require('node:assert/strict'),{chromium}=require('playwright');
const base=(process.env.BASE_URL||'https://informatika191080-source.github.io/klas').replace(/\/$/,'');
const browser=()=>chromium.launch(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']}:undefined);
(async()=>{
 const b=await browser();
 try{for(const width of [390,1440]){
  const p=await b.newPage({viewport:{width,height:900},ignoreHTTPSErrors:true}),errors=[];
  p.on('pageerror',e=>errors.push(e.message));
  const el=s=>p.locator(s), click=s=>el(s).click(), check=async(s,t)=>el(s).filter({hasText:t}).waitFor();
  const fit=async()=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'Horizontal page overflow');
  await p.goto(base+'/9/');
  await el('[data-adventure-card="os"]').waitFor();
  assert.equal(await el('.curriculum-grid .mission-card[data-adventure-card]').count(),8);
  const [oldKey,original]=await p.evaluate(()=>{
   const c=window.CyfroLesson01,value=JSON.stringify({schema:2,opened:true,tab:'progress',theory:true,sim:[true,true,true,true,true],simBest:100,answers:c.quiz.map(q=>q.answer),jobs:[{best:100,attempts:1,draft:{org:'Школа'}},{best:100,attempts:1}]});
   localStorage.setItem(c.key,value);return [c.key,value];
  });
  await p.reload();await check('#grade9-cta','Повернутися до пригоди');
  await click('[data-adventure-card=os] .adventure-card-button');
  await check('.lw-hero h1','Операційні системи');await check('#theory-position','1 із 8');await fit();
  assert.equal(await el('#theory-art svg[role=img]').count(),1);
  await p.getByRole('button',{name:'Наступна картка'}).click();await check('#theory-position','2 із 8');
  await p.reload();await check('#theory-position','2 із 8');
  await click('#theory-next');await check('#sim-exercise-title','Диспетчер пристроїв');await fit();
  const act=k=>click('[data-os-action="'+k+'"]');
  assert.equal(await el('[data-os-action="save-driver"]:visible').count(),0);
  await click(':is([data-bip-open],[data-header-help]):visible >> nth=0');await click('#bip-dialog [data-bip-action=hint]');
  await check('#bip-dialog','Підказка 1 із 2');await check('#bip-dialog','категорії');
  await click('#bip-dialog [data-bip-action=locate]');
  assert.equal(await el('[data-os-action=cameras]').evaluate(x=>x===document.activeElement),true);
  await act('cameras');await act('built-in');await act('driver');await check('[data-os-screen="0"]','LensCore');
  await act('save-driver');await check('[data-os-status="0"]','Журнал не оновлено');
  await act('camera');await act('driver');await check('[data-os-screen="0"]','VisionLab');
  await p.reload();await check('[data-os-screen="0"]','VisionLab');await act('save-driver');
  await check('#sim-byte-feedback','Відповідь перевірено');await click('#sim-byte-feedback button');
  await act('pc');await act('requirements');for(let i=0;i<5;i++)await act('pkg-arm');await check('[data-os-status="1"]','Arm64');
  await act('pkg-x64');await act('run');await check('[data-os-screen="1"]','афіша');await click('#sim-byte-feedback button');
  await act('about');await act('copy-os');await act('startup');await el('[data-os-start-item="0"]').check();await el('[data-os-start-item="1"]').check();await act('copy-start');await act('submit');await click('#sim-byte-feedback button');
  await check('#sim-trophy-title','Симулятор завершено');await check('#sim-retry-count','6');await check('#os-run-score','Найкращий результат: 40%');await check('#sim-hint-count','1');
  assert.equal(await el('#sim a[href="#quiz"]:visible').count(),1);await fit();
  await p.reload();await check('#sim-trophy-title','Симулятор завершено');await click('#sim-trophy-quiz');await click('#quiz-begin');
  const quiz=await p.evaluate(()=>window.CyfroLesson02.quiz.map(x=>x.answer));
  for(const i of quiz){await click('[data-quiz-answer="'+i+'"]');await click('[data-quiz-next]');}
  await check('#quiz h3','12 із 12');await click('#quiz a[href="#practice"]');
  await check('#practice','дві заявки навчального кабінету');await click('[data-practice-go="1"]');
  const job=i=>el('[data-practice-card="'+i+'"]');
  const action=k=>click('[data-l02-job-action="'+k+'"]:visible');
  await action('identity');await action('page:startup');await action('login');await check('[data-l02-message]:visible','Стан не збігається');
  await el('[data-l02-start="0"]:visible').uncheck();await p.reload();
  assert(await job(1).isVisible());assert.equal(await el('[data-l02-start="0"]:visible').isChecked(),false);await fit();
  await action('login');await check('[data-l02-message]:visible','лише «Сповіщення школи»');
  await action('page:files');await action('dir:drivers');await check('[data-l02-window]:visible','pv310.sys');await action('path');await action('submit');
  await check('[data-practice-card="1"] [data-job-score]','100%');
  const file=p.waitForEvent('download');await action('download');assert.equal((await file).suggestedFilename(),'cyfropomich-02-practice-2.html');
  await click('[data-practice-go="0"]');await action('submit');await check('[data-l02-message]:visible','Спробу не витрачено');
  assert.equal(await el('#practice textarea').count(),0);
  for(const [key,target,text] of [['net','2','Внутрішня сторінка'],['audio','1','Обидва канали'],['video','1','візерунок видно']]){
   await action('device:'+key);await action('open');await action('tools');
   if(key==='net'){await action('run');await check('[data-l02-message]:visible','Сторінку не відкрито');}
   await el('[data-l02-job-option="'+key+'"]:visible').selectOption(target);await action('run');
   await check('[data-l02-window]:visible',text);await action('capture');
  }
  await action('submit');await check('[data-practice-card="0"] [data-job-score]','100%');
  await p.reload();await check('[data-l02-report]:visible','SoundWave S200');
  await click('#practice a[href="#progress"]');await check('#result-heading','11 із 12');
  await check('#adventure-result','Разом: 88%');
  await p.goto(base+'/9/game.html?lesson=02#sim');await click('#sim-replay');
  await check('[data-os-screen="0"]','Диспетчер пристроїв');assert(!(await el('#sim-trophy').isVisible()));
  await check('#grade9-live-score','11');
  const replay=async wrong=>{
   await act('cameras');await act('camera');await act('driver');await act('save-driver');await click('#sim-byte-feedback button');
   await act('pc');await act('requirements');if(wrong)await act('pkg-arm');
   await act('pkg-x64');await p.reload();await act('run');await click('#sim-byte-feedback button');
   await act('about');await act('copy-os');await act('startup');await el('[data-os-start-item="0"]').check();await el('[data-os-start-item="1"]').check();
   await act('copy-start');await act('submit');await click('#sim-byte-feedback button');
  };
  await replay(false);await check('#os-run-score','Це проходження: 100%. Найкращий результат: 100%.');
  await click('#sim-replay');await replay(true);await check('#os-run-score','Це проходження: 90%. Найкращий результат: 100%.');
  await p.reload();await check('#os-run-score','Це проходження: 90%. Найкращий результат: 100%.');
  assert.equal(await p.evaluate(key=>localStorage.getItem(key),oldKey),original);
  await p.goto(base+'/9/progress.html');await check('#g9Completed','2 із 8');await check('#g9PracticeCount','4 із 21');
  assert.equal(await el('#g9LessonResults .pupil-lesson').count(),8);await fit();
  await p.goto(base+'/9/game.html#practice');assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem(window.CyfroLesson01.key)).jobs[0].draft.org),'Школа');
  assert.deepEqual(errors,[]);console.log(width,'two lessons, 8 theory cards, simulation/BIP, 12 quiz, practice/refresh/download, reports, old draft');await p.close();
 }}finally{await b.close();}
})().catch(e=>{console.error(e);process.exit(1);});
