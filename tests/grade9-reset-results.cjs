'use strict';
const A=require('node:assert/strict'),{chromium}=require('playwright');
const base=(process.env.BASE_URL||'https://informatika191080-source.github.io/klas').replace(/\/$/,'');
const opts=process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']}:{};
(async()=>{
 const browser=await chromium.launch(opts);
 try{
  for(const width of [390,1440]){
   const p=await browser.newPage({viewport:{width,height:850},hasTouch:width<700,ignoreHTTPSErrors:true,...(process.env.PLAYWRIGHT_PROXY?{proxy:{server:process.env.PLAYWRIGHT_PROXY}}:{})});
   const errors=[];
   p.on('pageerror',e=>errors.push(e.message));
   for(const id of ['01','02','03','04','06','07','08','10','20','21']){
    const url=base+'/9/game.html?lesson='+id;
    await p.goto(base+'/9/');
    await p.locator('[data-adventure-card]').last().waitFor();
    const expected=await p.evaluate(id=>{
     const all=window.CyfroGrade9Lessons.map(l=>l.config),c=window.CyfroGrade9Lessons.find(l=>l.id===id).config;
     const program='cyfropomich/9/practice04-lists-v1';
     for(const lesson of all){
      localStorage.setItem(lesson.key,JSON.stringify({schema:2,opened:true,theory:true,sim:Array(lesson.length).fill(true),simBest:100,begun:true,answers:lesson.quiz.map(x=>x.answer),jobs:Array.from({length:lesson.jobCount||2},(_,i)=>({best:100,attempts:1,draft:{answer:'A'+i}}))}));
     }
     if(c.oldKey)localStorage.setItem(c.oldKey,JSON.stringify({sim:Array(c.length).fill(true),drafts:['чернетка']}));
     localStorage.setItem(program,JSON.stringify([{best:6},{best:6}]));
     const unaffected=[...all.filter(v=>v.key!==c.key).map(v=>v.key),program];
     return {key:c.key,oldKey:c.oldKey,unaffected:Object.fromEntries(unaffected.map(k=>[k,localStorage.getItem(k)]))};
    },id);
    await p.goto(url+'#progress');
    await p.locator('#result-heading').getByText(/12 із 12/).waitFor();
    const cancel=p.waitForEvent('dialog').then(async d=>{A.match(d.message(),/Бали.*Інші уроки/);await d.dismiss();});
    await Promise.all([cancel,p.locator('#reset-adventure').click()]);
    A.match(await p.locator('#result-heading').textContent(),/12 із 12/);
    const confirm=p.waitForEvent('dialog').then(d=>d.accept());
    await Promise.all([confirm,p.locator('#reset-adventure').click()]);
    await p.waitForURL(url+'#theory'); 
    await p.locator('#theory').waitFor();
    A.equal(new URL(p.url()).searchParams.get('lesson'),id);
    A.equal(new URL(p.url()).hash,'#theory');
    const actual=await p.evaluate(({key,oldKey,unaffected})=>({
     saved:JSON.parse(localStorage.getItem(key)),old:oldKey?localStorage.getItem(oldKey):null,
     unaffected:Object.fromEntries(Object.keys(unaffected).map(k=>[k,localStorage.getItem(k)]))
    }),expected);
    A.equal(actual.old,null);
    A.deepEqual(actual.unaffected,expected.unaffected);
    A(actual.saved.sim.every(x=>x===false));
    A.equal(actual.saved.simBest,null);
    A.equal(actual.saved.answers.length,0);
    A(actual.saved.jobs.every(j=>j.best===null&&j.attempts===0&&Object.keys(j.draft).length===0));
    await p.goto(base+'/9/progress.html');
    const result=p.locator('#g9LessonResults article').filter({has:p.locator('details[data-lesson="'+id+'"]')});
    await result.getByText('Ще без оцінки').waitFor();
    A.equal(await p.locator('#g9Completed').textContent(),'9 із 10');
   }
   A.deepEqual(errors,[]);
   console.log(width+' px → all 10 lessons reset separately, cancel preserves grades, practical and other adventures untouched');
   await p.close();
  }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
