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
  assert.equal(await el('.curriculum-grid .mission-card').count(),2);
  const original=await p.evaluate(()=>{
   const c=window.CyfroLesson01,value=JSON.stringify({schema:2,opened:true,tab:'progress',theory:true,sim:[true,true,true,true,true],simBest:100,answers:c.quiz.map(q=>q.answer),jobs:[{best:100,attempts:1,draft:{org:'Школа'}},{best:100,attempts:1}]});
   localStorage.setItem(c.key,value);return value;
  });
  await p.reload();await check('#grade9-cta','Повернутися до пригоди');
  await click('[data-adventure-card=os] .adventure-card-button');
  await check('.lw-hero h1','Операційні системи');await check('#theory-position','1 із 8');await fit();
  assert.equal(await el('#theory-art svg[role=img]').count(),1);
  await p.getByRole('button',{name:'Наступна картка'}).click();await check('#theory-position','2 із 8');
  await p.reload();await check('#theory-position','2 із 8');
  await click('#theory-next');await check('#sim-exercise-title','Диспетчер пристроїв');await fit();
  const act=k=>click('[data-os-action="'+k+'"]');
  await act('save-driver'); await check('[data-os-status="0"]','Спочатку');
  await click('[data-bip-open]');await click('#bip-dialog [data-bip-action=hint]');
  await check('#bip-dialog','Підказка 1 із 2');await check('#bip-dialog','категорії');
  await click('#bip-dialog [data-bip-action=locate]');
  assert.equal(await el('[data-os-action=cameras]').evaluate(x=>x===document.activeElement),true);
  await act('cameras');await act('camera');await act('driver');await check('[data-os-screen="0"]','VisionLab');
  await p.reload();await check('[data-os-screen="0"]','VisionLab');await act('save-driver');
  await check('#sim-byte-feedback','Відповідь перевірено');await click('#sim-byte-feedback button');
  await act('pc');await act('requirements');await act('pkg-arm');await check('[data-os-status="1"]','Arm64');
  await act('pkg-x64');await act('run');await check('[data-os-screen="1"]','афіша');await click('#sim-byte-feedback button');
  await act('about');await act('copy-os');await act('startup');await act('copy-start');await act('submit');await click('#sim-byte-feedback button');
  await check('#sim-trophy-title','Симулятор завершено');await check('#sim-retry-count','2');await check('#sim-hint-count','1');
  assert.equal(await el('#sim a[href="#quiz"]:visible').count(),1);await fit();
  await p.reload();await check('#sim-trophy-title','Симулятор завершено');await click('#sim-trophy-quiz');await click('#quiz-begin');
  const quiz=await p.evaluate(()=>window.CyfroLesson02.quiz.map(x=>x.answer));
  for(const i of quiz){await click('[data-quiz-answer="'+i+'"]');await click('[data-quiz-next]');}
  await check('#quiz h3','12 із 12');await click('#quiz a[href="#practice"]');
  await check('#practice','Тут два практичні завдання');await click('[data-practice-go="1"]');
  const job=i=>el('[data-practice-card="'+i+'"]');
  const fill=async(i,data)=>{for(const [k,v] of Object.entries(data))await job(i).locator('[data-field="'+k+'"]').fill(v);};
  await job(1).locator('[data-read="folder"]').click();await check('[data-practice-card="1"] [data-read-screen]','pv310.sys');
  await fill(1,{os:'Windows 11 Pro'});await p.reload();
  assert(await job(1).isVisible());assert.equal(await job(1).locator('[data-field=os]').inputValue(),'Windows 11 Pro');await fit();
  await fill(1,{version:'24H2',maker:'Microsoft',bits:'64',arch:'x64',apps:'Сповіщення школи',path:'C:/Windows/System32/drivers',why:'Тип системи потрібен, щоб перевірити сумісність програм.'});
  await job(1).locator('[data-check]').click();await check('[data-practice-card="1"] [data-job-score]','100%');
  const file=p.waitForEvent('download');await job(1).locator('[data-download]').click();assert.equal((await file).suggestedFilename(),'cyfropomich-02-practice-2.html');
  await click('[data-practice-go="0"]');await job(0).locator('[data-read=audio]').click();await check('[data-practice-card="0"] [data-read-screen]','SoundWave');
  for(const [i,row] of [['NetLink N120','NetLink','12.08.2025','2.4.1','Підключає ПК до мережі'],['SoundWave S200','SoundWave','04.11.2025','5.1.0','Керує відтворенням звуку'],['PixelView V310','PixelView','19.02.2026','31.0.4','Формує зображення на екрані']].entries()){
   await fill(0,Object.fromEntries(['name','vendor','date','ver','role'].map((k,j)=>[i+k,row[j]])));
  }
  await job(0).locator('[data-check]').click();await check('[data-practice-card="0"] [data-job-score]','100%');
  await click('#practice a[href="#progress"]');await check('#result-heading','12 із 12');
  await check('#adventure-result','Разом: 96%');
  await p.goto(base+'/9/game.html?lesson=02#sim');await click('#sim-replay');
  await check('[data-os-screen="0"]','Диспетчер пристроїв');assert(!(await el('#sim-trophy').isVisible()));
  await check('#grade9-live-score','12');
  assert.equal(await p.evaluate(()=>localStorage.getItem(window.CyfroLesson01.key)),original);
  await p.goto(base+'/9/progress.html');await check('#g9Completed','2 із 2');await check('#g9PracticeCount','4 із 4');
  assert.equal(await el('#g9LessonResults .pupil-lesson').count(),2);await fit();
  await p.goto(base+'/9/game.html#practice');assert.equal(await el('[data-field=org]').inputValue(),'Школа');
  assert.deepEqual(errors,[]);console.log(width,'two lessons, 8 theory cards, simulation/BIP, 12 quiz, practice/refresh/download, reports, old draft');await p.close();
 }}finally{await b.close();}
})().catch(e=>{console.error(e);process.exit(1);});
