'use strict';
const assert=require('node:assert/strict'),{chromium}=require('playwright');
const base=process.env.BASE_URL||'https://informatika191080-source.github.io/klas';
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox'],...(process.env.PLAYWRIGHT_PROXY?{proxy:{server:process.env.PLAYWRIGHT_PROXY}}:{})});
try{
 const p=await b.newPage({viewport:{width:390,height:850},ignoreHTTPSErrors:true});
 await p.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
 for(const id of ['01','02','03','04']){
  await p.goto(base+'/9/game.html'+(id==='01'?'':'?lesson='+id)+'#quiz');
  await p.locator('#quiz-begin').click();
  const [cfgKey,bank]=await p.evaluate(id=>{const c=window['CyfroLesson'+id];return [c.key,c.quiz];},id);
  const a=i=>p.locator('[data-quiz-answer="'+i+'"]');
  for(let i=0;i<bank.length;i++){
   const answer=i===0?(bank[i].answer+1)%bank[i].choices.length:bank[i].answer;
   await a(answer).click();
   if(i===0||i===bank.length-1){
    const feedback=await p.locator('#quiz-feedback').textContent();
    if(i===0)assert.match(feedback,/Ще не так/);
    await p.reload();
    assert.equal(await p.locator('#quiz-feedback').textContent(),feedback);
    assert.equal(await a(answer).isDisabled(),true);
    assert.match(await a(answer).innerText(),/Твоя відповідь/);
    assert.equal(await p.evaluate(k=>JSON.parse(localStorage.getItem(k)).answers.length,cfgKey),i+1);
   }
   await p.locator('[data-quiz-next]').click();
  }
  await p.reload();
  await p.locator('#quiz h3').filter({hasText:'11 із 12'}).waitFor();
  console.log('9 клас '+id+': помилка, пояснення після F5, 11/12 без дублювання відповіді');
 }
}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
