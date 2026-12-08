'use strict';
// Deliberate mistakes through actual controls; new test profile, no learner data.
const assert=require('node:assert/strict'),{chromium}=require('playwright');
const base=(process.env.BASE_URL||'https://informatika191080-source.github.io/klas').replace(/\/$/,'');
const city=[
 ['[data-m1=begin]','[data-m1=diagnose][data-value=network]','[data-m1=diagnose][data-value=viewer]'],
 ['[data-m2=begin]','[data-m2=diagnose][data-val=usb]','[data-m2=diagnose][data-val=yes]'],
 ['[data-m3=begin]',['[data-m3=flag][data-val=nice]','[data-m3=confirm-flags]'],['[data-m3=flag][data-val=nice]','unknown','prize','private','hurry','[data-m3=confirm-flags]'].map(x=>x[0]==='['?x:'[data-m3=flag][data-val='+x+']')],
 ['[data-new=begin]','[data-new=diagnose][data-val=copy]','[data-new=diagnose][data-val=verify]'],
 ['[data-new=begin]','[data-new=diagnose][data-val=device]','[data-new=diagnose][data-val=broad]'],
 ['[data-m6=begin]','[data-m6=answer][data-value=erase]','[data-m6=answer][data-value=tab]'],
 ['[data-new=begin]','[data-new=diagnose][data-val=deleted]','[data-new=diagnose][data-val=host]'],
 ['[data-new=begin]',['[data-new=flag][data-val=subject]','[data-new=confirm-flags]'],['subject','unknown','gift','disable'].map(x=>'[data-new=flag][data-val='+x+']').concat('[data-new=confirm-flags]')]
];
const finishSimulation=require('./grade5-sim-paths.cjs');
const simCheck={
 'digital-class':'[data-class-check]',objects:'main button:has-text("Перевірити результат")',messages:'[data-msg-check]',
 'data-processes':'main button:has-text("Перевірити результат")','information-systems':'[data-is5=search]',
 'web-search':'main button:has-text("Перевірити")','media-detective':'main button:has-text("Перевірити")',
 'download-rescue':'main button:has-text("Передати матеріали команді")','communication-hub':'main button:has-text("Перевірити результат")',
 'learning-resources':'main button:has-text("Перевірити результат")','slide-studio':'[data-slide-action=decor]'
};
const opener=':is([data-header-help],[data-bip-open]):visible';
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox'],...(process.env.PLAYWRIGHT_PROXY?{proxy:{server:process.env.PLAYWRIGHT_PROXY}}:{})});
try{
 const p=await b.newPage({viewport:{width:Number(process.env.WIDTH||1230),height:880},ignoreHTTPSErrors:true});
 const errors=[];p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(10000);
 await p.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
 const l=s=>p.locator(s),click=s=>l(s).first().click(),tab=i=>click('.lw-tabs [data-lw=tab'+i+']');
 const seq=async a=>{for(const x of [].concat(a))await click(x);};
 await p.goto(base+'/5/game.html#topics');await l('[data-adventure-card]').first().waitFor();
 const paths=await p.evaluate(()=>[...window.CyfroAcademy.catalog().map(x=>x.id),...Array.from({length:8},(_,i)=>'city/'+(i+1))]);
 for(const id of paths.filter(key=>!process.env.CASES||process.env.CASES.split(',').includes(key))){
  await p.goto(base+'/5/game.html#'+id);await tab(1);
  const route=id.startsWith('city/')?city[Number(id.slice(5))-1]:null;
  if(route)await click(route[0]);
  // Exercise the first incomplete/wrong action (some forms reject before counting a mistake).
  await seq(route?route[1]:simCheck[id]);
  let btn=l(opener).first();if(!(await btn.count())){await click('.city-menu-toggle:visible');btn=l(opener).first();}
  await btn.click();
  await click('#bip-dialog [data-bip-action=hint]');
  const hint=(await l('#bip-dialog .live-bip-message').innerText()).trim();
  assert(hint.length>18&&!/Спочатку відкрий одну з восьми заявок/.test(hint),id+': '+hint);
  await click('#bip-dialog [data-bip-action=locate]');
  assert(!(await l('#bip-dialog').isVisible()));
  await p.reload();await l('.lw-tabs [data-lw=tab1][aria-current=page]').waitFor();
  if(route){
   // Flag sets can be empty on older saved clients; make all intended choices explicit.
   if(id==='city/3'||id==='city/8'){
    const selectors=[].concat(route[2]);const wrong=selectors.shift();
    const active=await l(wrong).evaluate(el=>el.getAttribute('aria-pressed')==='true'||el.classList.contains('selected')||el.classList.contains('checked'));
    if(active)await click(wrong);
    await seq(selectors);
   }else await seq(route[2]);
   await l('.success-card:visible,[data-success-next]:visible').first().waitFor();
   await p.reload();await l('.success-card:visible,[data-success-next]:visible').first().waitFor();
   const next=()=>click('[data-success-next]:visible');
   await next();
   const cityDo=async(k,v)=>click('[data-'+({1:'m1',2:'m2',3:'m3',6:'m6'}[id.slice(5)]||'new')+'="'+k+'"]'+(v?'[data-'+({1:'value',6:'value'}[id.slice(5)]||'val')+'="'+v+'"]':''));
   const doNext=async(k,v)=>{await cityDo(k,v);await next();};
   switch(id){
    case 'city/1':
     await cityDo('edit-original');await doNext('make-copy');await cityDo('open-edit');
     await l('#m1-note').selectOption({index:2});await p.reload();assert.notEqual(await l('#m1-note').inputValue(),'');
     await doNext('save-copy');await doNext('deliver-logic','add');await doNext('add-copy');break;
    case 'city/2':
     await cityDo('select','shared');await doNext('send-first');await cityDo('new-message');await cityDo('test-offline');
     await cityDo('try-offline');await cityDo('diagnose-offline');await doNext('fix','ask');await doNext('send-again');break;
    case 'city/3':
     await doNext('advice','safe');await cityDo('follow');
     for(const v of ['stop','adult','block'])await cityDo('safe-action',v);
     await doNext('confirm-actions');await doNext('finish');break;
    case 'city/4':
     await cityDo('inspect-source');for(const v of ['author','terms'])await cityDo('source-check',v);
     await doNext('source','open');await cityDo('next');
     for(const v of ['Марія Д.','Фотобібліотека «Світ природи»'])await cityDo('pick',v);
     await doNext('confirm');break;
    case 'city/5':
     await l('#v4-search-input').fill('текст народної казки Рукавичка');await p.reload();
     assert.match(await l('#v4-search-input').inputValue(),/Рукавичка/);
     await doNext('search');await cityDo('next');await doNext('site','safe');break;
    case 'city/6':
     for(const k of ['tab-article','bridge','second','follow','back'])await cityDo(k);
     await doNext('finish');break;
    case 'city/7':
     await cityDo('check-folder');await cityDo('power');await doNext('check-folder');await cityDo('next');
     await cityDo('edit-local');await cityDo('inspect-access');await l('[data-new-file-name]').selectOption('copy');
     await l('[data-new-check=permission]').check();await doNext('upload');break;
    case 'city/8':
     await cityDo('inspect-mail');await doNext('advice','safe');await cityDo('next');
     for(const v of ['stop','adult','scan'])await cityDo('pick',v);
     await doNext('confirm');break;
   }
   assert(await p.evaluate(key=>window.CyfroWorkbook.grade(key).s>0,id));
   await l('.mission-done').waitFor();
   const before=await p.evaluate(key=>window.CyfroWorkbook.grade(key).s,id);
   await p.getByRole('button',{name:'Пройти ще раз',exact:true}).click();
   await l(route[0]).waitFor();
   assert.equal(await p.evaluate(key=>window.CyfroWorkbook.grade(key).s,id),before);
  }else if(await finishSimulation(p,id,click)){
   const sim=await p.evaluate(key=>window.CyfroWorkbook.gradeDetails(key),id);
   assert(sim.parts.sim.done,id+' simulation did not finish');
   await p.getByRole('button',{name:'Пройти ще раз',exact:true}).click();
   await p.reload();
   assert.equal(await p.evaluate(key=>window.CyfroWorkbook.grade(key).s,id),sim.g.s,id+' replay lost credited result');
  }
  await tab(3);await click('[data-lw=begin]');
  for(let i=0;i<12;i++){
   const a=await p.evaluate(([key,k])=>{const q=window.CyfroWorkbook.quizQuestion(key,k);return k===0?(q.answer+1)%q.choices.length:q.answer;},[id,i]);
   await click('[data-lw="answer'+i+'-'+a+'"]');
   if(i===0){await p.reload();await l('[data-lw^="answer1-"]').first().waitFor();assert.equal(await p.evaluate(key=>window.CyfroWorkbook.get(key).answers.length,id),1);}
  }
  await l('main h2, main h3').filter({hasText:'11 із 12'}).first().waitFor();
  const result=await p.evaluate(key=>window.CyfroWorkbook.grade(key),id);
  assert.equal(result.correct,11,id);
  await tab(2);
  if(id!=='information-systems'){
   const submit=l('main [data-lw=submit0]').first();
   if(await submit.count()){
    await submit.click();
    assert.equal(await p.evaluate(key=>window.CyfroWorkbook.get(key).jobs[0].attempts,id),0,'Empty draft consumed a try: '+id);
    for(let i=0;i<2;i++){
     if(await l('[data-lw="put'+i+'-0"]').count()){
      for(let k=0;k<3;k++){await click('[data-lw="pick'+i+'-'+k+'"]');await click('[data-lw="put'+i+'-'+k+'"]');}
     }else{
      for(const f of await l('select[data-job="'+i+'"]').all())await f.selectOption('0');
     }
     if(i===0)await p.reload();
     await click('[data-lw="submit'+i+'"]');
    }
    assert.equal(await p.evaluate(key=>window.CyfroWorkbook.grade(key).p,id),100,id+' practice');
   }
  }
  await tab(4);
  await l('main h2').filter({hasText:'Результат пригоди'}).waitFor();
  assert.deepEqual(errors,[],id);
  console.log(id+': simulation mistake or incomplete check, contextual help, F5, 11/12 quiz, practice and result');
 }
 await p.close();
}finally{await b.close();}})().catch(e=>{console.error(e);process.exitCode=1;});
