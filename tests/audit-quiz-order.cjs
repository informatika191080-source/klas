'use strict';
const assert=require('node:assert/strict'),{chromium}=require('playwright');
const base=(process.env.BASE_URL||'http://127.0.0.1:8790/klas').replace(/\/$/,'');
const order=(numbers,n)=>{
 assert.deepEqual(Array.from({length:n},(_,i)=>numbers.filter(v=>v===i).length),Array(n).fill(numbers.length/n));
 for(let p=1;p<=Math.floor(numbers.length/2);p++){
  const count=p<3?3:2;
  for(let i=0;i+count*p<=numbers.length;i++){
   const repeated=numbers.slice(i,i+count*p).every((v,j)=>v===numbers[i+j%p]);
   assert.equal(repeated,false,JSON.stringify(numbers)+' at '+i+' period '+p);
  }
 }
};
const indices=buttons=>buttons.evaluateAll(a=>a.map(b=>Number(b.dataset.quizAnswer??b.dataset.lw.split('-').at(-1))));
const banks=[['03','CyfroLesson03'],['04','CyfroLesson04'],['06','CyfroReview06'],['07','CyfroText07'],['20','CyfroLesson20']];
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox'],
  ...(process.env.PLAYWRIGHT_PROXY?{proxy:{server:process.env.PLAYWRIGHT_PROXY}}:{})});
 try{
  const context=await b.newContext({viewport:{width:390,height:900},ignoreHTTPSErrors:true});
  const page=await context.newPage(),seen=new Set();
  const buttons=page.locator('[data-quiz-answer]');
  for(const [lesson,bank] of banks){
   await page.goto(base+'/9/game.html?lesson='+lesson+'#quiz');
   const c=await page.evaluate(key=>window[key],bank),posit=[];
   await page.locator('#quiz-begin').click();
   for(const [i,q] of c.quiz.entries()){
    const before=await indices(buttons);
    posit.push(before.indexOf(q.answer));
    assert.deepEqual([...before].sort(),q.choices.map((_,index)=>index));
    assert.equal(await buttons.nth(posit.at(-1)).textContent(),q.choices[q.answer]);
    await buttons.nth(posit.at(-1)).click();
    await page.locator('#quiz-feedback').waitFor();
    assert.equal(await page.locator('#quiz-feedback').textContent(),'Правильно! '+q.explain);
    if(i===0){
     await page.reload();await page.locator('#quiz-feedback').waitFor();
     assert.deepEqual(await indices(buttons),before);
     assert.match(await buttons.nth(posit.at(-1)).textContent(),/Твоя відповідь/);
    }
    await page.locator('[data-quiz-next]').click();
   }
   assert.match(await page.locator('#quiz-body h3').textContent(),new RegExp(c.quiz.length+' із '+c.quiz.length));
   order(posit,c.quiz[0].choices.length);
   assert.ok(!seen.has(posit.join('')));seen.add(posit.join(''));
   await page.evaluate(({key,answer})=>localStorage.setItem(key,JSON.stringify({schema:2,begun:true,answers:[answer],quizReview:true})),{key:c.key,answer:c.quiz[0].answer});
   await page.reload();await page.locator('#quiz-feedback').waitFor();
   assert.deepEqual(await indices(buttons),c.quiz[0].choices.map((_,i)=>i));
   assert.equal(await page.locator('#quiz-feedback').textContent(),'Правильно! '+c.quiz[0].explain);
  }
  const opts=page.locator('[data-lw^="answer"]');
  for(let k=5;k<=8;k++){
   const id='city/'+k,link=base+'/5/game.html#'+id,posit=[];
   await page.goto(link);await page.locator('.lw-tabs [data-lw="tab3"]').click();
   const c=await page.evaluate(id=>window.CyfroCityUnitsB[id].quiz,id);
   await page.locator('[data-lw="begin"]').click();
   for(const [i,q] of c.entries()){
    const before=await indices(opts);
    posit.push(before.indexOf(q.answer));
    assert.deepEqual([...before].sort(),[0,1,2]);
    assert.equal(await opts.nth(posit.at(-1)).textContent(),q.choices[q.answer]);
    if(i===0){
     await page.reload();await opts.first().waitFor();
     assert.deepEqual(await indices(opts),before);
    }
    await opts.nth(posit.at(-1)).click();
   }
   order(posit,3);
   assert.ok(!seen.has(posit.join('')));seen.add(posit.join(''));
   assert.equal(await page.evaluate(id=>window.CyfroWorkbook.grade(id).correct,id),12);
   const key='cyfropomich5_workbook_v1/'+id;
   await page.evaluate(({key,answer})=>localStorage.setItem(key,JSON.stringify({layout:2,tab:3,cityQuizVersion:2,cityTheoryVersion:2,begun:true,answers:[answer]})),{key,answer:c[0].answer});
   await page.reload();await opts.first().waitFor();
   assert.deepEqual(await indices(opts),[0,1,2]);
   assert.equal(await page.evaluate(id=>window.CyfroWorkbook.grade(id).correct,id),1);
  }
  await context.close();
  console.log('P1.02: 9 balanced unique banks, original explanations and grades, F5 order, legacy in-flight saves');
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
