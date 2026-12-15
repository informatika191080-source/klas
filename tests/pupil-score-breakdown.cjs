'use strict';
// Both student reports: read real scoring engines with isolated, synthetic saves.
const assert=require('node:assert/strict'),{chromium}=require('playwright');
const base=(process.env.BASE_URL||'https://informatika191080-source.github.io/klas').replace(/\/$/,'');
const widths=(process.env.WIDTHS||'320,390,1440').split(',').map(Number);
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox'],...(process.env.PLAYWRIGHT_PROXY?{proxy:{server:process.env.PLAYWRIGHT_PROXY}}:{})});
try{for(const width of widths){
 for(const grade of [5,9]){
  const p=await b.newPage({viewport:{width,height:850},ignoreHTTPSErrors:true});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
  const path=grade===5?'/5/game.html#report':'/9/progress.html';
  const root=grade===5?'#pupil-score-information-systems':'#g9LessonResults details[data-lesson="04"]';
  const show=async()=>{await p.locator(root+' summary').click();return p.locator(root+' .pupil-breakdown');};
  await p.goto(base+path);
  if(grade===9){await p.locator(root+' summary').waitFor();const panel=await show();assert.match(await panel.innerText(),/Поточний бал з’явиться/);}
  const contents=await p.evaluate(({grade,f})=>{
   let key,raw;
   if(grade===5){
    const id='information-systems';
    key='cyfropomich5_workbook_v1/'+id;
    raw={layout:2,begun:true,opened:true,answers:Array.from({length:f?12:1},(_,i)=>window.CyfroWorkbook.quizQuestion(id,i).answer),quizVersion:2,sim:f?100:40,jobs:[{best:f?100:75,attempts:1},{best:f?100:null,attempts:f?1:0}]};
    const def=window.CyfroAcademy.catalog().find(x=>x.id===id);
    if(f)localStorage.setItem(def.storageKey,JSON.stringify({stage:3,finished:true,started:true}));
   }else{
    const c=window.CyfroLesson04;
    key=c.key;
    raw={schema:2,begun:true,opened:true,answers:c.quiz.slice(0,f?12:1).map(q=>q.answer),simBest:f?100:40,sim:[f,f,f],jobs:[{best:f?100:75,attempts:1},{best:f?100:null,attempts:f?1:0}]};
   }
   const save=JSON.stringify(raw);localStorage.setItem(key,save);return [key,save];
  },{grade,f:false});
  await p.reload();const panel=await show();
  const part=id=>panel.locator('[data-part='+id+']');
  for(const [key,earned] of [['sim','8 із 20'],['quiz','2,5 із 30'],['practice','18,75 із 50']]){
   assert.match(await part(key).innerText(),new RegExp(earned));
   assert.equal(await part(key).locator('[data-done]').getAttribute('data-done'),'false');
  }
  assert.match(await panel.innerText(),/Разом: 29,25% → поточний бал 4 із 12/);
  assert.match(await panel.innerText(),grade===5?/Ще потрібно: одну практичну роботу, симулятор, тест \(1 із 12 відповідей\)/:/Ще потрібно: дві практичні роботи, симулятор, тест \(1 із 12 відповідей\)/);
  assert.equal(await p.evaluate(key=>localStorage.getItem(key),contents[0]),contents[1],'Reading must not change saved grades');
  assert(await p.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth+1),'report overflow');
  await p.evaluate(([grade,key])=>{
   const raw=JSON.parse(localStorage.getItem(key));
   raw.jobs=Array.from({length:grade===5?2:3},()=>({best:100,attempts:1}));
   if(grade===5){
    const id='information-systems';raw.sim=100;
    raw.answers=Array.from({length:12},(_,i)=>window.CyfroWorkbook.quizQuestion(id,i).answer);
    const def=window.CyfroAcademy.catalog().find(x=>x.id===id);
    localStorage.setItem(def.storageKey,JSON.stringify({stage:3,finished:true,started:true}));
   }else{
    raw.sim=[true,true,true];raw.simBest=100;raw.answers=window.CyfroLesson04.quiz.map(q=>q.answer);
   }
   localStorage.setItem(key,JSON.stringify(raw));
  },[grade,contents[0]]);
  await p.reload();const done=await show();
  assert.match(await done.innerText(),/Разом: 100% → підсумковий бал 12 із 12/);
  assert.equal(await done.locator('[data-done=true]').count(),3);
  assert.match(await done.innerText(),/усі три частини зараховано/);
  assert.deepEqual(errors,[]);
  if(process.env.SHOTS)await done.screenshot({path:process.env.SHOTS+'/score-'+grade+'-'+width+'.png'});
  console.log(grade+' клас '+width+'px: weighted partial and final results; no writes on view');
  await p.close();
 }
}}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
