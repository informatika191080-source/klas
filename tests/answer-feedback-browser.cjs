'use strict';
const A=require('node:assert/strict'),{chromium}=require('playwright');
const base=(process.env.BASE_URL||'https://informatika191080-source.github.io/klas').replace(/\/$/,'');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']});
 try{await Promise.all((process.env.WIDTHS||'390,1440').split(',').map(Number).map(async width=>{
 const p=await b.newPage({viewport:{width,height:900},hasTouch:width<600});p.setDefaultTimeout(16000);
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 await p.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
 const L=s=>p.locator(s),click=s=>L(s).first().click(),vis=(s,t)=>L(s).filter({hasText:t}).waitFor();
 const done=()=>click('[data-success-next]:visible');
 const close=()=>click('#bip-dialog [data-bip-close]');
 await p.goto(base+'/5/game.html#objects/sim');
 await click('[data-object=ribbon]');await click('[data-color=mint]');
 await L('#width').evaluate(e=>{e.value='240';e.dispatchEvent(new Event('input',{bubbles:true}));});
 await click('#check');await done();
 await click('[data-object=title]');await L('#font-size').selectOption('24');await L('#title-place').selectOption('top');
 await L('#title-input').fill('Неправильний заголовок');await click('#check');await click('#bip-answer-offer');
 await vis('#bip-dialog .live-bip-message','Цифрова майстерня');await close();
 const draft='Цифрoва мaйcтерня';await L('#title-input').fill(draft);await click('#check');
 await vis('.success-card','Заголовок готовий');await click('#bip-answer-offer');
 await vis('#bip-dialog .live-bip-message','Збіг за змістом зараховано');await close();await done();
 await p.goto(base+'/5/game.html#web-search/sim');
 for(const [id,val] of [['#net-browser','program'],['#net-engine','service'],['#net-web','service']])await L(id).selectOption(val);
 await click('#check');await done();
 await L('#net-address').fill('https://bibliоteka.example');await click('[data-net-go]');
 await vis('#bip-dialog .live-bip-message','кириличну «о»');await close();
 A.equal(await L('[data-net-catalog]').count(),0,'lookalike URL must not open');
 await L('#net-address').fill('https://biblioteka.example');await click('[data-net-go]');await click('[data-net-catalog]');await click('#check');await done();
 await L('#net-query').fill('Українcькі прирoдознавці біoграфії');await click('[data-net-search]');await click('#check');await vis('.success-card','Правильно');
 for(const num of ['20','21']){
  await p.goto(base+'/9/game.html?lesson='+num+'#practice');
  const ed=L('#sorting-task-0 .sorting-editor');
  const text='а = list(map('+ (num==='20'?'float':'int') +', input("Підказка").split()))';
  await ed.fill(text);await click('#sorting-task-0 button:has-text("Перевірити рядок")');
  await vis('#bip-dialog .live-bip-message','латинська «a»');
  A.equal(await ed.inputValue(),text);A.match(await L('#sorting-task-0 .sorting-step-count').innerText(),/Крок 1/);
  await close();await ed.fill(text.replace(/^а/u,'a'));await click('#sorting-task-0 button:has-text("Перевірити рядок")');
  await vis('#sorting-task-0 .sorting-step-count','Крок 2');
 }
 await p.goto(base+'/9/practice04.html#pr4-work');await L('#pr4-code').fill('а = []');
 await click('#pr4-line-check');await vis('#bip-dialog .live-bip-message','латинська «a»');
 A.equal(await L('#pr4-code').inputValue(),'а = []');A.equal(await L('#pr4-work').getAttribute('data-verified'),'0');
 await close();await L('#pr4-code').fill('a = []');await click('#pr4-line-check');
 await p.waitForFunction(()=>document.getElementById('pr4-work').dataset.verified==='1');
 A.deepEqual(errors,[]);await p.close();
 console.log(width+' px: Grade 5 human text and exact URL, untouched Python in two lessons and Practical 4, correct BIP explanations.');
 }));}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
