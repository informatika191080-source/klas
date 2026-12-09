'use strict';
(() => {
 const P=window.CyfroPractice04, drafts=P.load(), get=id=>document.getElementById('pr4-'+id);
 const el=(tag,text)=>{const n=document.createElement(tag);n.textContent=text;return n;};
 const card=get('catalog'), progress=get('progress-status'), taskKey=P.KEY+':task';
 const total=()=>drafts.reduce((sum,d)=>sum+(d.best??0),0);
 const checked=()=>drafts.filter(d=>d.best!==null).length;
 const started=()=>drafts.some((d,i)=>d.code!==P.tasks[i].start||d.best!==null);
 if(card||progress){
  const article=card&&get('catalog-card');
  if(article)article.parentElement.append(article);
  const refresh=()=>{
   P.load().forEach((d,i)=>drafts[i]=d);
   const n=checked();
   const label=n===0?(started()?'Є чернетка · ще не перевірено':'Ще не виконано'):n+'/2 завдання перевірено · '+total()+'/12 за самоперевірку';
   if(progress)progress.textContent=label;
   if(article){
    const completed=drafts.filter(d=>d.best===6).length, done=completed===2;
    const state=done?'complete':started()?'active':'new';
    article.dataset.status=state;
    article.classList.toggle('is-complete',done);
    get('catalog-meter').value=completed;
    card.textContent=completed+' із 2 завдань виконано';
    const view=window.CyfroVisual;
    get('catalog-badge').innerHTML=view.icon(done?'check':started()?'progress':'spark')+
      (done?' Роботу виконано':started()?' Робота триває':' Нова робота');
    article.querySelector('.world-mission-token').innerHTML=view.icon(done?'check':'spark');
    let last=0;try{last=Number(localStorage.getItem(taskKey)||0);}catch{}
    get('catalog-link').href=done?'practice04.html#pr4-results':started()?'practice04.html#'+(last===1?'4-2':'4-1'):'practice04.html';
    get('catalog-link').textContent=done?'Повернутися до роботи':started()?'Продовжити практичну':'Розпочати практичну';
   }
  };
  refresh();window.addEventListener('pageshow',refresh);
  window.addEventListener('storage',e=>{if(e.key===P.KEY||!e.key)refresh();});
 }
 const work=get('work');
 if(!work)return;
 const theory=get('theory'), resultPanel=get('results'), go=get('to-practice');
 const stageLinks=[...document.querySelectorAll('[data-pr4-stage]')];
 const readKey=P.KEY+':theory', pageKey=readKey+':page';
 let theoryReady=started(), theoryPage=0;
 try{theoryReady ||= localStorage.getItem(readKey)==='1';theoryPage=Number(sessionStorage.getItem(pageKey)||0);}catch{}
 function theoryControls(){
  const cardCount=theory.querySelectorAll('[data-theory-card]').length;
  const atEnd=theoryPage===cardCount-1;
  go.hidden=!atEnd;
  get('step-demo').hidden=theoryPage!==2;
  if(atEnd){
   theoryReady=true;
   try{localStorage.setItem(readKey,'1');}catch{}
  }
  stageLinks.find(link=>link.dataset.pr4Stage==='work').setAttribute('aria-disabled',String(!theoryReady));
  get('theory-intro').textContent=theoryReady?'Можеш перейти до практики або повернутися до потрібної картки.':'Спочатку пригадай, як працювати зі списками. Після останньої картки відкриється практична робота.';
 }
 window.CyfroAdventure.theory(theory,{index:theoryPage,onPage(i){
  theoryPage=i;theoryControls();
  try{sessionStorage.setItem(pageKey,String(i));}catch{}
 }});
 for(const [i,a] of stageLinks.entries()){
  const icon=document.createElement('span');icon.setAttribute('aria-hidden','true');icon.innerHTML=window.CyfroVisual.icon(['book','work','trophy'][i]);a.prepend(icon);
 }
 const taskButtons=[...document.querySelectorAll('[data-pr4-task]')];
 const editor=get('code'), values=get('data'), message=get('message'), consoleBox=get('console');
 const dialog=document.getElementById('bip-dialog'), help=[get('hint'),...document.querySelectorAll('[data-header-help]')];
 const attempts=[null,null];
 const runs=[null,null];
 let index=-1, active=null, assets=null, hint=0;
 function result(){
  const n=checked();
  get('total').textContent=n===0?'Ще немає перевірених завдань.':(n===2?'Найкращий результат самоперевірки: ':'Наразі: ')+total()+' із 12. '+n+' із 2 завдань перевірено.';
  get('scores').replaceChildren(...drafts.map((d,i)=>el('li',P.tasks[i].title+': '+(d.best===null?'ще не перевірено':d.best+' із 6 балів'))));
 }
 function store(){
  const saved=P.save(drafts,index);
  if(!saved){message.textContent='Браузер не зберіг чернетку. Завантаж файл .py, щоб не втратити код.';return;}
  saved.forEach((d,i)=>{if(i!==index)drafts[i]=d;});
  result();
 }
 function reports(){
  const report=get('check-report'), attempt=attempts[index];
  report.hidden=!attempt;
  if(!attempt)return;
  const task=P.tasks[index];
  get('checks').replaceChildren(...task.rows.map(([label,points],i)=>el('li',(attempt.criteria[i]?points:0)+'/'+points+' · '+label)));
  get('reports').replaceChildren(...attempt.runs.map((run,i)=>{
   const section=el('article','');
   const missing=P.judge(index,task.cases[i],run).map((pass,j)=>pass?null:task.rows[j][0]).filter(Boolean);
   section.append(el('strong',task.caseNames[i]),el('p','Вхід: '+task.cases[i].join(' ')),
    el('p',run.error?'Помилка виконання.':missing.length?'Ще не зараховано: '+missing.join('; ')+'.':'Усі перевірки цього набору пройдено.'),
    el('pre',run.error||run.output||'Програма нічого не вивела.'));
   return section;
  }));
 }
 function activate(i,focus=false) {
  if(index===i)return;
  index=i;hint=0;try{localStorage.setItem(taskKey,String(i));}catch{}
  const task=P.tasks[i],d=drafts[i];
  taskButtons.forEach((button,j)=>button.setAttribute('aria-current',String(j===i)));
  get('task-title').textContent=task.title;
  get('instruction').textContent=task.instruction;
  get('plan').replaceChildren(...task.plan.map(step=>el('li',step)));
  get('example').textContent=task.example;
  get('format').open=false;
  get('data-help').textContent=task.dataHelp;
  editor.value=d.code;values.value=d.data;
  get('cases').replaceChildren(...task.caseNames.map((label,j)=>{
   const b=el('button',label);b.type='button';b.className='btn ghost';
   b.addEventListener('click',()=>{if(active)return;values.value=drafts[i].data=P.showInput(i,task.cases[j]);message.textContent='Дані підставлено. Натисни «Запустити з цими даними».';store();});
   return b;
  }));
  consoleBox.textContent=runs[i]||'Ще не запускали.';
  message.textContent=attempts[i]?'Перевірено на чотирьох наборах.': '';
  reports();
  if(focus)get('task-title').focus();
 }
 function fromHash(scroll=false){
  const hash=location.hash;
  const isWork=['#pr4-work','#4-1','#4-2'].includes(hash);
  const view=isWork&&theoryReady?'work':hash==='#pr4-results'?'results':'theory';
  const views={theory,work,results:resultPanel};
  for(const [name,section] of Object.entries(views))section.hidden=name!==view;
  for(const a of stageLinks){
   const selected=a.dataset.pr4Stage===view;
   a.classList.toggle('active',selected);
   if(selected)a.setAttribute('aria-current','step');else a.removeAttribute('aria-current');
  }
  if(view==='work')activate(hash==='#4-2'?1:0);
  if(scroll){
   const h=views[view].querySelector('h2');h.tabIndex=-1;
   document.querySelector('.pr4-stage-nav').scrollIntoView({block:'start'});h.focus({preventScroll:true});
  }
 }
 taskButtons.forEach((button,i)=>button.addEventListener('click',()=>{if(active)return;history.replaceState(null,'',i?'#4-2':'#4-1');activate(i,true);}));
 stageLinks.forEach(a=>a.addEventListener('click',e=>{
  if(active){e.preventDefault();return;}
  if(a.dataset.pr4Stage==='work'){
   if(!theoryReady){e.preventDefault();get('theory-intro').focus();return;}
   a.href=index===1?'#4-2':'#4-1';
  }
 }));
 addEventListener('hashchange',()=>{if(!active)fromHash(true);});
 get('theory-intro').tabIndex=-1;
 fromHash(location.hash==='#pr4-results'||(theoryReady&&['#4-1','#4-2'].includes(location.hash)));
 result();
 editor.addEventListener('input',()=>{drafts[index].code=editor.value;if(!active){if(attempts[index])message.textContent='Код змінено. Перевір нову версію.';attempts[index]=null;reports();}store();});
 values.addEventListener('input',()=>{drafts[index].data=values.value;store();});
 function indent(add){
  const pos=editor.selectionStart, start=pos===0?0:editor.value.lastIndexOf('\n',pos-1)+1;
  const n=add?0:(editor.value.slice(start).match(/^ {1,4}/)?.[0].length||0);
  if(add&&editor.value.length+4>editor.maxLength)return;
  editor.setRangeText(add?'    ':'',start,start+n,'preserve');editor.focus();editor.dispatchEvent(new Event('input'));
 }
 get('indent').addEventListener('click',()=>indent(true));get('unindent').addEventListener('click',()=>indent(false));
 get('download').addEventListener('click',()=>{
  if(!editor.value.trim()){message.textContent='Спочатку напиши код.';return;}
  const url=URL.createObjectURL(new Blob([editor.value.endsWith('\n')?editor.value:editor.value+'\n'],{type:'text/x-python;charset=utf-8'}));
  const a=el('a','');a.href=url;a.download='практична 4-'+(index+1)+'.py';document.body.append(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),3000);
 });
 function revealHint(){
  if(work.hidden){get('hint-text').textContent=theory.hidden?'Повернися до практики, щоб перевірити ще одне завдання.':'Перегортай картки стрілками під поясненням. На картці про append можна випробувати «Крок», а після останньої відкриється практика.';get('hint-next').disabled=true;return;}
  get('hint-text').textContent=P.tasks[index].hints[hint];get('hint-next').disabled=hint===P.tasks[index].hints.length-1;
 }
 help.forEach(b=>{b.setAttribute('aria-expanded','false');b.setAttribute('aria-controls','bip-dialog');b.addEventListener('click',()=>{hint=0;revealHint();dialog.showModal();help.forEach(x=>x.setAttribute('aria-expanded','true'));});});
 get('hint-next').addEventListener('click',()=>{hint++;revealHint();if(get('hint-next').disabled)dialog.querySelector('form button').focus();});
 dialog.addEventListener('keydown',e=>{if(e.key==='Escape')e.stopPropagation();});
 dialog.addEventListener('close',()=>help.forEach(x=>x.setAttribute('aria-expanded','false')));
 const fetchText=async url=>{const r=await fetch(url);if(!r.ok)throw Error('Середовище Python не завантажилось. Онови сторінку й спробуй ще раз.');return r.text();};
 const srcdoc='<!doctype html><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'unsafe-inline\' \'unsafe-eval\'; worker-src blob:; connect-src \'none\'; base-uri \'none\'; form-action \'none\'"><script>'+String.raw`
 onmessage=e=>{
  if(e.source!==parent||e.ports.length!==1)return;
  const p=e.ports[0],u=URL.createObjectURL(new Blob([e.data.engine,'\n',e.data.runner],{type:'text/javascript'}));
  let worker;
  const finish=(message)=>{if(worker)worker.terminate();URL.revokeObjectURL(u);p.postMessage(message);p.close();};
  try{
   worker=new Worker(u);
   worker.onmessage=ev=>finish({runs:ev.data});
   worker.onerror=()=>finish({error:'Не вдалося запустити Python. Онови сторінку й спробуй ще раз.'});
   worker.postMessage({code:e.data.code,inputs:e.data.inputs});
   p.onmessage=()=>finish({error:'Запуск зупинено.'});
  }catch(_){finish({error:'У цьому браузері не вдалося відкрити середовище Python.'});}
 };
 `+'</script>';
 // Each run has a fresh opaque frame, no network and one message port. Code stays in this browser.
 function runSandbox(task,engine,runner,code,inputs) {
  return new Promise((resolve,reject)=>{
   const frame=el('iframe',''), {port1,port2}=new MessageChannel();
   frame.hidden=true;frame.title='Ізольоване середовище Python';frame.setAttribute('sandbox','allow-scripts');
   const cleanup=()=>{clearTimeout(timer);port1.close();frame.remove();};
   const fail=error=>{try{port1.postMessage('stop');}catch{}cleanup();reject(Error(error));};
   const timer=setTimeout(()=>fail('Програма працює занадто довго. Перевір умову циклу.'),10000);
   task.cancel=()=>fail('Запуск зупинено.');
   port1.onmessage=e=>{cleanup();if(e.data.error)reject(Error(e.data.error));else resolve(e.data.runs);};
   frame.addEventListener('load',()=>{try{frame.contentWindow.postMessage({engine,runner,code,inputs},'*',[port2]);}catch{fail('Не вдалося запустити середовище Python.');}},{once:true});
   frame.srcdoc=srcdoc;document.body.append(frame);
  });
 }
 const run=get('run'), check=get('check'), stop=get('stop'), stopCheck=get('stop-check');
 function busy(on,grading=false){
  [run,check,get('indent'),get('unindent'),...taskButtons].forEach(b=>b.setAttribute('aria-disabled',String(on)));
  editor.readOnly=on; values.readOnly=on;
  stop.hidden=!on||grading;stopCheck.hidden=!on||!grading;
  work.setAttribute('aria-busy',String(on));
 }
 const noteProblem=(error)=>/TimeLimitError|TimeoutError/.test(error)?'Виконання зупинено: перевір, чи цикл має умову завершення. '+error:error;
 async function execute(grading){
  if(active)return;
  const i=index,code=editor.value;
  if(!code.replace(/^\s*#.*$/gm,'').trim()){message.textContent='Спочатку напиши або доповни програму в редакторі.';return;}
  let inputs;
  try{inputs=grading?P.tasks[i].cases.map(x=>x.map(String)):[P.readInputs(i,values.value)];}
  catch(e){message.textContent=e.message;values.focus();return;}
  const act=active={cancelled:false,cancel:null};
  busy(true,grading);message.textContent=grading?'Перевіряю програму на чотирьох наборах…':'Запускаю Python…';
  try{
   assets??=Promise.all([fetchText(document.body.dataset.pythonEngine),fetchText(document.body.dataset.pythonRunner)]).catch(e=>{assets=null;throw e;});
   const [engine,runner]=await assets;
   if(act.cancelled)throw Error('Запуск зупинено.');
   const outputs=await runSandbox(act,engine,runner,code,inputs);
   const first=outputs[0];
   runs[i]=consoleBox.textContent=[first.output,first.error?noteProblem(first.error):''].filter(Boolean).join('\n')||'Програма нічого не вивела. Перевір, чи є print().';
   if(!grading){
    message.textContent=first.error?'Є помилка. Подивись повідомлення у виводі.':('Запуск завершено. Зчитано '+first.read+' із '+inputs[0].length+' чисел.');
    return;
   }
   const criteria=P.tasks[i].rows.map((_,k)=>outputs.every((out,j)=>P.judge(i,P.tasks[i].cases[j],out)[k]));
   const score=criteria.reduce((sum,ok,j)=>sum+(ok?P.tasks[i].rows[j][1]:0),0);
   attempts[i]={criteria,runs:outputs};
   if(!outputs.every(x=>x.error)) drafts[i].best=Math.max(drafts[i].best??0,score);
   message.textContent=score===6?'Усі набори пройдено: 6 із 6 за це завдання.':outputs.every(x=>x.error)?'Спершу виправ помилку виконання. Попередній результат не змінено.':'Ця спроба: '+score+' із 6. Нижче видно, що ще перевірити.';
   store();reports();result();
  }catch(e){message.textContent=e.message||'Не вдалося запустити Python. Спробуй знову.';}
  finally{active=null;busy(false);if(document.activeElement===stop||document.activeElement===stopCheck)(grading?check:run).focus();}
 }
 run.addEventListener('click',()=>execute(false));
 check.addEventListener('click',()=>execute(true));
 for(const b of [stop,stopCheck])b.addEventListener('click',()=>{if(active){active.cancelled=true;active.cancel?.();}});
})();
