'use strict';
(() => {
 const G=window.CyfroPracticeGuide,P=window.CyfroPractice04, drafts=P.load(), get=id=>document.getElementById('pr4-'+id);
 const el=(tag,text)=>{const n=document.createElement(tag);n.textContent=text;return n;};
 const card=get('catalog'), progress=get('progress-status'), taskKey=P.KEY+':task';
 const total=()=>drafts.reduce((sum,d)=>sum+(d.best??0),0);
 const checked=()=>drafts.filter(d=>d.best!==null).length;
 const started=()=>drafts.some((d,i)=>d.code.trim()!==''||d.best!==null);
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
 let index=-1, active=null, assets=null;
 const allSteps=()=>G.sets[index];
 const currentStep=()=>allSteps()[drafts[index].verified];
 const checkLine=get('line-check'), lineStatus=get('line-status');
 const stepHeading=get('step-title');
 const feedback=(kind,text)=>{
  lineStatus.hidden=false;lineStatus.dataset.state=kind;lineStatus.textContent=text;
 };
 function guideView(){
  const d=drafts[index], steps=allSteps(),step=currentStep(),done=!step;
  work.dataset.verified=String(d.verified);
  get('step-count').textContent='Перевірено '+d.verified+' із '+steps.length+' рядків';
  checkLine.hidden=done;
  get('new-attempt').hidden=!d.code.trim();
  get('restore-attempt').hidden=!d.backup;
  get('grid').dataset.complete=String(done);
  for(const name of ['output','run-actions','download'])get(name).hidden=!done;
  stepHeading.textContent=done?'Усі рядки перевірено':'Крок '+(d.verified+1)+'. '+step.title;
  get('step-explain').textContent=done?'Подивись вивід своєї програми. Випробуй її на інших даних або збережи файл .py.':step.explain;
  get('indent-note').textContent=done?'':G.indentNote(step.indent);
  get('spell').hidden=done;
  get('pieces').replaceChildren(...(done?[]:G.spell(step)).map(([token,detail])=>{
   const li=el('li',''),snippet=el('code',token.trim());
   li.append(snippet,document.createTextNode(' '+detail));
   return li;
  }));
  get('code-help').textContent=done?'Це твоя програма. Якщо зміниш перевірений рядок, БІП запропонує перевірити його ще раз.':'Напиши поточний рядок у редакторі й натисни «Перевірити рядок». Коментарі та порожні рядки не рахуються як кроки.';
 }
 function focusLine(number,select=false){
  const lines=editor.value.split('\n');
  const start=lines.slice(0,number-1).reduce((a,b)=>a+b.length+1,0);
  editor.focus({preventScroll:true});
  editor.setSelectionRange(select?Math.min(start,editor.value.length):Math.min(start+((lines[number-1]||'').length),editor.value.length),Math.min(start+((lines[number-1]||'').length),editor.value.length));
  editor.scrollIntoView({block:'nearest'});
  editor.scrollTop=Math.max(0,(number-3)*(parseFloat(getComputedStyle(editor).lineHeight)||22));
 }
 get('editor-jump').addEventListener('click',()=>{
  const codeLines=G.lines(editor.value);
  const i=drafts[index].verified;
  const target=codeLines[i]?.number;
  if(!target && editor.value && editor.value.split('\n').at(-1).trim()){
   editor.value+='\n';editor.dispatchEvent(new Event('input'));
  }
  focusLine(target||editor.value.split('\n').length);
 });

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
  index=i;try{localStorage.setItem(taskKey,String(i));}catch{}
  const task=P.tasks[i],d=drafts[i];
  taskButtons.forEach((button,j)=>button.setAttribute('aria-current',String(j===i)));
  get('task-title').textContent=task.title;
  get('instruction').textContent=task.instruction;
  get('example').textContent=task.example;
  get('format').open=false;
  get('data-help').textContent=task.dataHelp;
  editor.value=d.code;editor.scrollTop=0;values.value=d.data;lineStatus.hidden=true;guideView();
  get('cases').replaceChildren(...task.caseNames.map((label,j)=>{
   const b=el('button',label);b.type='button';b.className='btn ghost';
   b.addEventListener('click',()=>{if(active)return;values.value=drafts[i].data=P.showInput(i,task.cases[j]);message.textContent='Дані підставлено. Натисни «Запустити з цими даними».';store();});
   return b;
  }));
  consoleBox.textContent=d.preview||runs[i]||'Ще не запускали.';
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
 editor.addEventListener('input',()=>{
  if(active)return;
  const d=drafts[index];
  d.code=editor.value;d.preview='';runs[index]=null;consoleBox.textContent='Запусти оновлену програму.';
  const prefix=G.prefix(index,editor.value);
  if(prefix<d.verified){
   d.verified=prefix;
   feedback('error','Змінився перевірений рядок. Почни повторну перевірку з кроку '+(prefix+1)+'.');
  }else if(lineStatus.dataset.state!=='error')lineStatus.hidden=true;
  if(attempts[index])message.textContent='Код змінено. Перевір нову версію.';
  attempts[index]=null;reports();guideView();store();
 });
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
 const view=window.CyfroVisual;
 const sharedBip=document.createElement('template');
 sharedBip.innerHTML=view.bipMarkup({context:{title:'Практична робота № 4',text:''},open:true,mode:'navigation'});
 const bar=sharedBip.content.querySelector('.live-bip-bar');
 get('bip-bar').append(bar);bar.querySelector('[data-bip-close]').addEventListener('click',()=>dialog.close());
 for(const [id,icon] of [['line-check','check'],['download','download'],['run','play'],['check','check']]){
  const visual=document.createElement('span');visual.setAttribute('aria-hidden','true');visual.innerHTML=view.icon(icon);
  get(id).prepend(visual);
 }
 function revealHint(){
  const step=work.hidden?null:currentStep(), sample=get('line-example');
  get('hint-text').textContent=step?step.hint:work.hidden
   ?theory.hidden?'Повернися до практики, щоб перевірити ще одне завдання.':'Перегорни картки теорії. Після останньої картки відкриється робота з кодом.'
   :'Усі рядки вже перевірено. Запусти програму на інших даних і порівняй вивід.';
  sample.hidden=true;sample.textContent='';
  get('hint-next').hidden=!step;
 }
 help.forEach(b=>{b.setAttribute('aria-expanded','false');b.setAttribute('aria-controls','bip-dialog');b.addEventListener('click',()=>{revealHint();dialog.showModal();help.forEach(x=>x.setAttribute('aria-expanded','true'));});});
 get('hint-next').addEventListener('click',()=>{
  const step=currentStep();if(!step)return;
  const sample=get('line-example');sample.textContent=step.line;sample.hidden=!sample.hidden;
  get('hint-next').textContent=sample.hidden?'Показати зразок цього рядка':'Сховати зразок рядка';
 });
 dialog.addEventListener('keydown',e=>{if(e.key==='Escape')e.stopPropagation();});
 dialog.addEventListener('close',()=>{help.forEach(x=>x.setAttribute('aria-expanded','false'));get('hint-next').textContent='Показати зразок цього рядка';});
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
   worker.postMessage({code:e.data.code,inputs:e.data.inputs,syntaxOnly:e.data.syntaxOnly});
   p.onmessage=()=>finish({error:'Запуск зупинено.'});
  }catch(_){finish({error:'У цьому браузері не вдалося відкрити середовище Python.'});}
 };
 `+'</script>';
 // Each run has a fresh opaque frame, no network and one message port. Code stays in this browser.
 function runSandbox(task,engine,runner,code,inputs,syntaxOnly=false) {
  return new Promise((resolve,reject)=>{
   const frame=el('iframe',''), {port1,port2}=new MessageChannel();
   frame.hidden=true;frame.title='Ізольоване середовище Python';frame.setAttribute('sandbox','allow-scripts');
   const cleanup=()=>{clearTimeout(timer);port1.close();frame.remove();};
   const fail=error=>{try{port1.postMessage('stop');}catch{}cleanup();reject(Error(error));};
   const timer=setTimeout(()=>fail('Програма працює занадто довго. Перевір умову циклу.'),10000);
   task.cancel=()=>fail('Запуск зупинено.');
   port1.onmessage=e=>{cleanup();if(e.data.error)reject(Error(e.data.error));else resolve(e.data.runs);};
   frame.addEventListener('load',()=>{try{frame.contentWindow.postMessage({engine,runner,code,inputs,syntaxOnly},'*',[port2]);}catch{fail('Не вдалося запустити середовище Python.');}},{once:true});
   frame.srcdoc=srcdoc;document.body.append(frame);
  });
 }
 const run=get('run'), check=get('check'), stop=get('stop'), stopCheck=get('stop-check');
 function busy(on,grading=false,syntaxOnly=false){
  [run,check,checkLine,get('indent'),get('unindent'),get('new-attempt'),get('restore-attempt'),...taskButtons].forEach(b=>b.setAttribute('aria-disabled',String(on)));
  editor.readOnly=on; values.readOnly=on;
  stop.hidden=!on||grading||syntaxOnly;stopCheck.hidden=!on||!grading||syntaxOnly;
  work.setAttribute('aria-busy',String(on));
 }
 const loadRunner=()=>{
  assets??=Promise.all([fetchText(document.body.dataset.pythonEngine),fetchText(document.body.dataset.pythonRunner)]).catch(e=>{assets=null;throw e;});
  return assets;
 };
 async function verifyLine(){
  if(active||index<0)return;
  const d=drafts[index],step=currentStep();
  if(!step)return;
  const lines=G.lines(editor.value),line=lines[d.verified];
  if(!line){feedback('error','Напиши рядок для цього кроку в редакторі.');return;}
  const leading=/^[ \t]*/.exec(line.text)[0];
  if(leading.length!==step.indent||leading.includes('\t')){
   feedback('error','Рядок '+line.number+': неправильний відступ. '+G.indentNote(step.indent));
   focusLine(line.number,true);return;
  }
  const currentCode=editor.value.split('\n').slice(0,line.number).join('\n')+'\n';
  // A control header can be checked before its first body line is written.
  const source=currentCode+(step.block?' '.repeat(step.indent+4)+'pass\n':'');
  const task=active={cancelled:false,cancel:null};
  busy(true,false,true);
  feedback('progress','Перевіряю рядок '+line.number+'…');
  let accepted=false;
  try{
   const [engine,runner]=await loadRunner();
   const [checkedLine]=await runSandbox(task,engine,runner,source,[],true);
   if(checkedLine.error){
    feedback('error','Рядок '+line.number+': Python не прийняв синтаксис. Перевір двокрапку, лапки й дужки. '+checkedLine.error.replace(/ on line \d+$/,''));
    focusLine(line.number,true);
   }else if(!G.matches(step,line.text)){
    feedback('error','Рядок '+line.number+' має правильний синтаксис, але ще не виконує цей крок. '+step.hint);
    focusLine(line.number,true);
   }else{
    d.verified++;store();guideView();accepted=true;
    feedback('success','Рядок '+line.number+' перевірено. '+(currentStep()?'Тепер переходь до наступного кроку.':'Запускаю всю програму.'));
   }
  }catch(e){feedback('error',e.message||'Не вдалося перевірити рядок. Спробуй ще раз.');}
  finally{active=null;busy(false);}
  if(!accepted)return;
  if(!currentStep()){
   await execute(true);
   if(!get('output').hidden){consoleBox.scrollIntoView({block:'center'});consoleBox.focus({preventScroll:true});}
  }else {
   stepHeading.focus({preventScroll:true});
   if(stepHeading.getBoundingClientRect().top<100)stepHeading.scrollIntoView({block:'start'});
  }
 }
 function applyAttempt(code,verified,preview){
  const d=drafts[index];Object.assign(d,{code,verified,preview});
  editor.value=code;editor.scrollTop=0;consoleBox.textContent=preview||'Ще не запускали.';
  runs[index]=null;attempts[index]=null;message.textContent='';reports();guideView();store();
 }
 get('new-attempt').addEventListener('click',()=>{
  if(active||!editor.value.trim())return;
  const d=drafts[index];d.backup={code:d.code,verified:d.verified,preview:d.preview};
  applyAttempt('',0,'');feedback('success','Відкрито порожній редактор. Найкращий результат і попередню чернетку збережено.');
  stepHeading.focus({preventScroll:true});
 });
 get('restore-attempt').addEventListener('click',()=>{
  const d=drafts[index];if(active||!d.backup)return;
  const previous=d.backup;
  d.backup=d.code.trim()?{code:d.code,verified:d.verified,preview:d.preview}:undefined;
  applyAttempt(previous.code,previous.verified,previous.preview);feedback('success','Попередню чернетку відновлено.');
  stepHeading.focus({preventScroll:true});
 });
 checkLine.addEventListener('click',verifyLine);
 editor.addEventListener('keydown',e=>{if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)&&!checkLine.hidden){e.preventDefault();verifyLine();}});
 const noteProblem=(error)=>/TimeLimitError|TimeoutError/.test(error)?'Виконання зупинено: перевір, чи цикл має умову завершення. '+error:error;
 async function execute(grading){
  if(active||index<0||currentStep())return;
  const i=index,code=editor.value;
  if(G.lines(code).length!==allSteps().length){message.textContent='Після останнього кроку залишився зайвий рядок коду. Прибери його або перетвори на коментар, а потім запусти програму.';return;}
  if(!code.replace(/^\s*#.*$/gm,'').trim()){message.textContent='Спочатку напиши або доповни програму в редакторі.';return;}
  let inputs;
  try{inputs=grading?P.tasks[i].cases.map(x=>x.map(String)):[P.readInputs(i,values.value)];}
  catch(e){message.textContent=e.message;values.focus();return;}
  const act=active={cancelled:false,cancel:null};
  busy(true,grading);message.textContent=grading?'Перевіряю програму на чотирьох наборах…':'Запускаю Python…';
  try{
   const [engine,runner]=await loadRunner();
   if(act.cancelled)throw Error('Запуск зупинено.');
   const outputs=await runSandbox(act,engine,runner,code,inputs);
   const first=outputs[0];
   drafts[i].preview=runs[i]=consoleBox.textContent=[first.output,first.error?noteProblem(first.error):''].filter(Boolean).join('\n')||'Програма нічого не вивела. Перевір, чи є print().';
   if(!grading){
    message.textContent=first.error?'Є помилка. Подивись повідомлення у виводі.':('Запуск завершено. Зчитано '+first.read+' із '+inputs[0].length+' чисел.');
    store();return;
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
