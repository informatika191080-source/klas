'use strict';
const assert=require('node:assert/strict'),{chromium}=require('playwright');
const base=process.env.BASE_URL||'https://informatika191080-source.github.io/klas';
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox'],...(process.env.PLAYWRIGHT_PROXY?{proxy:{server:process.env.PLAYWRIGHT_PROXY}}:{})});
 try{await Promise.all([390,1440].map(async width=>{
  const p=await browser.newPage({viewport:{width,height:900},isMobile:width===390,hasTouch:width===390,ignoreHTTPSErrors:true});
  p.setDefaultTimeout(15000);const errors=[];p.on('pageerror',e=>errors.push(e.message));
  const l=s=>p.locator(s),click=s=>l(s).click(),action=k=>click('[data-install-action="'+k+'"]:visible');
  const text=(s,t)=>l(s).filter({hasText:t}).waitFor();
  const save=()=>p.evaluate(()=>JSON.parse(localStorage.getItem(window.CyfroLesson03.key)));
  const url=base+'/9/game.html?lesson=03';
  await p.goto(url+'#progress');
  const preserve=await p.evaluate(()=>{
   const c=window.CyfroLesson03;
   const answers=c.quiz.map(q=>q.answer);answers[0]=(answers[0]+1)%c.quiz[0].choices.length;
   const jobs=[66,70].map((best,i)=>({best,attempts:2,hint:false,feedback:[],draft:{marker:'робота '+i}}));
   localStorage.setItem(c.key,JSON.stringify({schema:2,opened:true,theory:true,tab:'progress',sim:[true,true,true],simErrors:6,simRunRetries:6,simBest:40,
    scenario:{install03:{version:6,done:[true,true,true],index:0,trophy:true}},answers,begun:true,jobs}));
   return {answers,jobs};
  });
  await p.reload();await text('#result-heading','8 із 12');await text('#adventure-result','Разом: 70%');
  await click('button[data-route=sim]');
  await text('#install-run-score','Найкращий результат: 40%');await click('#sim-replay');
  assert.equal((await save()).simBest,40);
  const full=async(wrong)=>{
   for(const id of ['source','get','start','options','install','run']){await action('pick:'+id);await action('move:plan');}
   await action('check-plan');
   if(wrong){await l('[data-setup-package=arm]').check();await action('setup:download');await text('[data-install-feedback]:visible','не підходить');}
   await l('[data-setup-package=x64]').check();await action('setup:download');await action('setup:open-installer');
   await l('[data-setup-extra]').uncheck();await p.reload();assert.equal((await save()).simRunRetries,wrong?1:0);
   await action('setup:install');await action('setup:launch');await action('setup:close');await click('#sim-byte-feedback button');
   await action('pdf:check');await action('pdf:features');await l('[data-install-feature=pdf]').check();await action('pdf:apply');
   await l('[data-install-printer=pdf]').check();await action('pdf:send');
   await l('[data-install-folder]').selectOption('documents');await l('[data-install-filename]').fill('Пам’ятка класу');
   await action('pdf:save');await action('pdf:verify');await click('#sim-byte-feedback button');
   await action('file:list');await l('[data-install-app=nar]').check();await action('remove');await action('confirm');await action('doc');
   // Score is saved even if the browser reloads before clicking Byte's finish button.
   await p.reload();await text('#install-run-score','Це проходження: '+(wrong?90:100)+'%');
   await text('#install-run-score','Найкращий результат: 100%');
   const v=await save();assert.equal(v.simBest,100);assert.deepEqual(v.answers,preserve.answers);assert.deepEqual(v.jobs,preserve.jobs);
  };
  await full(false);await click('button[data-route=progress]');await text('#result-heading','10 із 12');await text('#adventure-result','Разом: 82%');
  await click('button[data-route=sim]');await click('#sim-replay');await full(true);
  await click('button[data-route=progress]');await text('#result-heading','10 із 12');
  assert.deepEqual(errors,[]);console.log(width,'legacy 8 → 10; full replay improves 40% → 100%; a later 90% cannot lower it');
  await p.close();
 }));}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1);});
