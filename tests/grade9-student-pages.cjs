/* BASE_URL=http://localhost:8000/klas/ node tests/grade9-student-pages.cjs */
'use strict';
const A=require('node:assert/strict'),{chromium}=require('playwright');
const base=(process.env.BASE_URL||'https://informatika191080-source.github.io/klas/').replace(/\/$/,'');
(async()=>{
const b=await chromium.launch(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']}:undefined);
try{
for(const width of [390,1440]){
 const p=await b.newPage({viewport:{width,height:900},ignoreHTTPSErrors:true}),errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 await p.goto(base+'/9/guide.html');
 A.equal(await p.locator('.guide-route-map>div').count(),5);
 const warm=p.locator('#guide-warmup');
 await warm.getByText('Розминка без балів').waitFor();
 const before=await p.evaluate(()=>({...localStorage}));
 await warm.locator('[data-guide-answer="0"]').click();
 await warm.getByText('Спробуй ще раз.').waitFor();
 await warm.locator('[data-guide-answer="1"]').click();
 await warm.getByText('Чудово!').waitFor();
 await warm.locator('[data-guide-next]').click();
 await warm.getByText('Крок 2 із 3').waitFor();
 await warm.locator('[data-guide-prev]').click();
 await warm.getByText('Крок 1 із 3').waitFor();
 await warm.locator('[data-guide-next]').click();
 await warm.locator('[data-guide-next]').click();
 await warm.getByText('Крок 3 із 3').waitFor();
 A.deepEqual(await p.evaluate(()=>({...localStorage})),before);
 await warm.locator('[data-guide-next]').click();
 await p.waitForURL('**/9/');
 await p.goto(base+'/9/progress.html');
 await p.locator('#g9Completed').filter({hasText:'0 із 10'}).waitFor();
 A.equal(await p.locator('#g9LessonResults article:first-child .pupil-mark').textContent(),'Ще без оцінки');
 await p.evaluate(()=>{
  const c=window.CyfroLesson01;
  localStorage.setItem(c.key,JSON.stringify({schema:2,opened:true,tab:'sim',theory:true,sim:[true,true,true,true,true],simBest:100,answers:c.quiz.map(q=>q.answer),jobs:[{best:100,attempts:1},{best:100,attempts:1}]}));
 });
 await p.reload();
 await p.locator('#g9Completed').filter({hasText:'1 із 10'}).waitFor();
 await p.locator('#g9LessonResults article:first-child .pupil-mark').filter({hasText:'Підсумок: 12 із 12'}).waitFor();
 A.equal(await p.locator('#g9PracticeCount').textContent(),'2 із 23');
 A.equal(await p.locator('#g9SimCount').textContent(),'1 із 10');
 A.equal(await p.locator('#g9LessonResults article:first-child a').getAttribute('href'),'game.html#progress');
 A.deepEqual(errors,[]);
 A(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
 console.log(width,'guide and progress render, warmup ungraded, saved 12/12 unchanged');
 await p.close();
}
}finally{await b.close();}
})().catch(e=>{console.error(e);process.exit(1)});
