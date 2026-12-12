'use strict';
const A=require('node:assert/strict'),{chromium}=require('playwright');
const finish=require('./grade5-sim-paths.cjs');
const base=process.env.BASE_URL||'http://127.0.0.1:8710';
(async()=>{
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']});
try{
 for(const width of [390,1440]){
 const p=await b.newPage({viewport:{width,height:900}});
 const click=s=>p.locator(s).first().click(),id='digital-class',tab=i=>click('.lw-tabs [data-lw=tab'+i+']');
 await p.goto(base+'/5/game.html#'+id);
 const next=p.getByRole('button',{name:'Наступна картка',exact:true});
 let seen=1;while(!(await next.isDisabled())){await next.click();seen++;}
 A.equal(seen,6);await tab(1);await finish(p,id,click);
 await tab(3);await click('[data-lw=begin]');
 const answers=await p.evaluate(k=>Array.from({length:12},(_,i)=>CyfroWorkbook.quizQuestion(k,i).answer),id);
 for(const [i,answer] of answers.entries())await click('[data-lw="answer'+i+'-'+answer+'"]');
 await tab(2);
 for(let i=0;i<2;i++){
  for(let k=0;k<3;k++){await click('[data-lw="pick'+i+'-'+k+'"]');await click('[data-lw="put'+i+'-'+k+'"]');}
  if(i===0)await p.reload();await click('[data-lw="submit'+i+'"]');
 }
 await tab(4);A.deepEqual(await p.evaluate(k=>{const g=CyfroWorkbook.grade(k);return [g.p,g.s,g.t,g.mark,g.final]},id),[100,100,100,12,true]);
 await p.reload();await p.locator('h2').filter({hasText:'12 із 12 балів'}).first().waitFor();
 console.log(width+' px: 6 theory cards, learner-controlled simulation, test and two works, final 12/12 after reload');await p.close();
 }
}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
