'use strict';
window.CyfroSortingPractice=({A,app,s,score,save,dispatch,n,btn,variant=null})=>{
const $=id=>document.getElementById(id),host=$('practice'),footer=host.querySelector('.adventure-footer'),pagerHost=$('practice-pager');
const G=window.CyfroPythonGuided;
const plain=part=>part.replace(/[*`]/g,'');
function formatBullet(parent,text){
 for(const part of text.split(/(\*\*[^*]+\*\*)/)){
  const strong=part.startsWith('**')&&part.endsWith('**');
  const target=strong?n('strong',null,parent):parent;
  const content=strong?part.slice(2,-2):part;
  for(const item of content.split(/(`[^`]+`)/)){
   if(item.startsWith('`')&&item.endsWith('`'))n('code',item.slice(1,-1),target);
   else target.append(item);
  }
 }
}
const tasks=variant?.tasks||[
 {title:'3.3.1 · Метод вибору',size:6,file:'вправа 3.3.1.py',sample:'4 9 2.5 9 -1 6',
  method:'Метод вибору: шукай найбільше значення в невпорядкованій частині й перенось його на перше вільне місце.'},
 {title:'3.3.2 · Метод обміну',size:10,file:'вправа 3.3.2.py',sample:'4 9 2.5 9 -1 6 4 -5 12 0',
  method:'Метод обміну: порівнюй сусідні числа у вкладених циклах і міняй їх місцями, якщо ліве менше.'}
];
host.querySelector('h2').textContent=variant?'Практика: пошук і опрацювання списків':'Практика: дві програми Python';
[...host.children].forEach(x=>{if(!['H2'].includes(x.tagName)&&!x.classList.contains('eyebrow')&&x!==footer&&x!==pagerHost)x.remove();});
const directions=n('p',(variant?'Три залікові роботи й три додаткові без балів. ':'')+'Почни з будь-якого завдання. Пиши програму в редакторі по одному рядку: після кожного натискай «Перевірити рядок». Після останнього кроку побачиш вивід програми. Щоб отримати бал, натисни «Перевірити й зарахувати».',null,{class:'note'});pagerHost.before(directions);
const choices=n('div',null,null,{class:'practice-choices',role:'group','aria-label':'Обери практичне завдання'});pagerHost.before(choices);
let active=s.practicePage;
const panels=[];
const tabs=tasks.map((_,i)=>btn(choices,'Практичне завдання '+(i+1),()=>pager.go(i)));
function expected(values){return values.trim().split(/\s+/).map(Number).sort((a,b)=>b-a);}
const feedback=(message,i,status)=>dispatch('feedback',{stage:'practice',item:i,status,message});
function outputList(output){
 const found=output?.trim().split(/\r?\n/).at(-1)?.match(/\[([^\[\]]*)\]\s*$/);
 if(!found)return null;
 const vals=found[1].split(',').map(x=>x.trim());return vals.every(isNumber)?vals.map(Number):null;
}
function isNumber(v){return /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(v)&&Number.isFinite(Number(v));}
function usesMethod(code,i){
 const cleaned=code.replace(/(["'])(?:\\.|(?!\1)[^\\\n])*\1/g,'').replace(/#.*$/gm,'');
 if(/\bsorted\s*\(|\.\s*sort\s*\(/.test(cleaned))return false;
 if(i===0)return /\bmax\s*\(/.test(cleaned)||(/\bif\b[^\n]*[<>]/.test(cleaned)&&(cleaned.match(/\bfor\b|\bwhile\b/g)||[]).length>=2);
 return (cleaned.match(/\bfor\b|\bwhile\b/g)||[]).length>=2&&/\bif\b[^\n]*[<>]/.test(cleaned);
}
tasks.forEach((t,i)=>{
 const steps=t.steps||window.CyfroSortingGuide[i],j=t.bonus?variant.bonus(i):s.jobs[i],p=n('article',null,null,{class:'lw-panel city-practice-window sorting-practice','data-practice-card':i,id:'sorting-task-'+i});
 pagerHost.before(p);p.hidden=i!==active;tabs[i].setAttribute('aria-controls',p.id);
 const brief=n('section',null,p,{class:'guided-task-brief','aria-label':'Умова та зразок'});
 n('small',(t.bonus?'Додаткова робота ':'Робота ')+(i+1)+' із '+tasks.length,brief);
 n('h3',t.title,brief);
 n('p',t.statement||'Напиши програму, яка зчитує '+t.size+' дійсних чисел, упорядковує їх за незростанням методом '+(i?'обміну':'вибору')+' і виводить впорядкований список. Однакові числа мають зберегтися. Вбудовані sort() і sorted() тут не використовуй.',brief);
 n('h4','Зразок для самоперевірки',brief);
 n('pre',t.expected?'Вхідні дані:\n'+t.sample+'\n\nОчікуваний вивід:\n'+t.expected[0]:'Вхідні дані: '+t.sample+'\nВідсортований список: ['+expected(t.sample).join(', ')+']',brief,{class:'sorting-example'});
 n('p','Це приклад виводу, а не код для редактора.',brief);
 const grid=n('div',null,p,{class:'sorting-workspace'});
 const left=n('section',null,grid);
 const guide=n('section',null,left,{class:'sorting-line-guide','aria-labelledby':'sorting-line-title-'+i});
 const counter=n('small',null,guide,{class:'eyebrow sorting-step-count',role:'status'});
 const heading=n('h4',null,guide,{id:'sorting-line-title-'+i});
 const instructions=n('ul',null,guide,{class:'sorting-step-points'});
 const guideDone=n('p',t.bonus?'Звір вивід зі зразком. Натисни «Перевірити результат», щоб перевірити інші набори без бала.':'Звір вивід зі зразком. Можеш змінити вхідні числа й запустити програму ще раз. Для бала натисни «Перевірити й зарахувати».',guide);
 const indentText=n('p',null,guide,{class:'sorting-indent'});
 const right=n('section',null,grid);
 const label=n('label','Код Python',right);
 const editor=n('textarea',null,label,{spellcheck:'false',rows:'12',maxlength:'10000',class:'sorting-editor','data-sort-code':String(i),placeholder:'# Напиши свою програму тут','aria-describedby':'sorting-line-title-'+i});
 const input=n(t.multi?'textarea':'input',null,n('label',t.multi?'Вхідні дані: прізвище й час з нового рядка':'Вхідні числа',right),{type:'text',rows:t.multi?'10':'1',maxlength:'300',autocomplete:'off','data-sort-input':String(i)});
 editor.value=typeof j.draft.code==='string'?j.draft.code.slice(0,10000):'';
 input.value=typeof j.draft.values==='string'?j.draft.values.slice(0,300):t.sample;
 let accepted=G.keep(editor.value,Array.isArray(j.draft.guided)?j.draft.guided:[],steps.length);
 const stash=()=>{j.draft={code:editor.value,values:input.value,guided:accepted};save();};
 const tool=n('div',null,right,{class:'actions sorting-tools'});
 const lineNote=n('p',null,right,{class:'note sorting-line-status',role:'status'});
 const note=n('p',null,p,{class:'note sorting-status',role:'status'});
 const out=n('pre',null,p,{class:'sorting-example','aria-label':'Вивід програми'});out.hidden=true;
 const report=n('div',null,p,{'aria-live':'polite'});
 let operation=null,allowTab=false;
 function indent(remove){
  const a=editor.selectionStart,b=editor.selectionEnd,start=editor.value.lastIndexOf('\n',a-1)+1;
  if(remove){const size=editor.value.slice(start).match(/^ {1,4}/)?.[0].length||0;if(size){editor.setRangeText('',start,start+size);editor.setSelectionRange(Math.max(start,a-size),Math.max(start,b-size));}}
  else {editor.setRangeText('    ',a,b,'end');}
  draftChanged();editor.focus();
 }
 editor.onkeydown=e=>{
  if(e.key==='Escape'){allowTab=true;return;}
  if(e.key==='Tab'&&!allowTab){e.preventDefault();indent(e.shiftKey);return;}
  allowTab=false;
  if(e.key==='Enter'&&!e.isComposing){
   if(e.ctrlKey||e.metaKey){e.preventDefault();verifyLine();return;}
   e.preventDefault();const a=editor.selectionStart,b=editor.selectionEnd,start=editor.value.lastIndexOf('\n',a-1)+1;
   const line=editor.value.slice(start,a),spaces=line.match(/^ */)[0]+(line.trimEnd().endsWith(':')?'    ':'');
   editor.setRangeText('\n'+spaces,a,b,'end');draftChanged();
  }
 };
 const plus=btn(tool,'+4 пробіли',()=>indent(false)),minus=btn(tool,'−4 пробіли',()=>indent(true));
 n('small','Tab додає відступ, Ctrl + Enter перевіряє рядок. Щоб вийти з редактора, натисни Esc, потім Tab.',right);
 const actions=n('div',null,right,{class:'actions sorting-tools'});
 const lineCheck=btn(actions,'Перевірити рядок',verifyLine,true);
 const run=btn(actions,'Запустити',()=>execute(false));
 const check=btn(actions,t.bonus?'Перевірити результат':'Перевірити й зарахувати',()=>execute(true));
 const restart=btn(actions,'Почати спочатку',()=>{
  if(operation||!window.confirm('Очистити код цього завдання й почати з першого кроку? Найкращий бал залишиться.'))return;
  accepted=[];editor.value='';input.value=t.sample;out.hidden=true;note.textContent='';lineNote.textContent='';
  stash();paint();editor.focus();
 });
 for(const [control,icon] of [[lineCheck,'check'],[run,'play'],[check,'check']]){
  const span=n('span',null,null,{'aria-hidden':'true'});
  span.innerHTML=window.CyfroVisual.icon(icon);control.prepend(span);
 }
 const stop=btn(actions,'Зупинити',()=>{if(operation){operation.stopped=true;operation.cancel?.();}});
 const dl=btn(actions,'Завантажити .py',()=>{
  if(!editor.value.trim()){note.textContent='Спочатку напиши код.';return;}
  const url=URL.createObjectURL(new Blob([editor.value],{type:'text/x-python;charset=utf-8'}));
  const a=n('a',null,document.body,{href:url,download:t.file});a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
 });
 function renderGuide(){
  const step=steps[accepted.length];
  counter.textContent=step?'Крок '+(accepted.length+1)+' із '+steps.length:'Перевірено '+steps.length+' із '+steps.length+' рядків';
  heading.textContent=step?.[0]||'Програма готова до перевірки';
  instructions.replaceChildren();instructions.hidden=!step;guideDone.hidden=!!step;
  if(step)for(const point of step[3])formatBullet(n('li',null,instructions),point);
  indentText.textContent=step?(step[1]?'Відступ у цьому рядку: '+step[1]+' пробілів.':'Почни рядок без відступу.'):'';
  indentText.hidden=!step;lineCheck.hidden=!step;lineCheck.disabled=!!operation;
  check.disabled=!!operation||j.best===100||j.attempts>=3||!!step;
 }
 function draftChanged(){
  const before=accepted.length;accepted=G.keep(editor.value,accepted,steps.length);
  if(accepted.length<before){lineNote.textContent='Код у перевіреному рядку змінено. Перевір його ще раз.';}
  else lineNote.textContent='';
  out.hidden=true;note.textContent='';stash();renderGuide();
 }
 editor.oninput=draftChanged;input.oninput=()=>{out.hidden=true;note.textContent='';stash();};
 const paint=()=>{
  run.disabled=plus.disabled=minus.disabled=dl.disabled=restart.disabled=!!operation;editor.readOnly=input.readOnly=!!operation;
  stop.hidden=!operation;renderGuide();
  report.replaceChildren();n('p',t.bonus?'Додаткова вправа. Не впливає на оцінку.':'Залікові спроби: '+j.attempts+' із 3. Найкращий результат: '+A.value(j.best)+'.',report);
  if(j.feedback.length){const ul=n('ul',null,report);j.feedback.forEach(x=>n('li',x,ul));}
 };
 async function verifyLine(){
  const step=steps[accepted.length];
  if(operation||!step)return;
  const row=G.lines(editor.value)[accepted.length];
  const problem=row?G.validate(row.value,step):'Спочатку напиши рядок за поясненням.';
  if(problem){lineNote.textContent=problem+' Залікову спробу не витрачено.';feedback(lineNote.textContent,i,'error');editor.focus();if(row)editor.setSelectionRange(row.start,row.end);return;}
  const job={};operation=job;lineNote.textContent='Перевіряю синтаксис…';paint();
  let finished=false;
  try{
   const [result]=await window.CyfroSortingPython(job,G.prefix(editor.value,row),[],true);
   if(job.stopped)return;
   if(result.error){lineNote.textContent='Python: '+result.error+' Залікову спробу не витрачено.';feedback(lineNote.textContent,i,'error');return;}
   accepted.push(row.value);
   const next=steps[accepted.length];finished=!next;
   if(next)G.nextEdit(editor,row,next[1]);
   lineNote.textContent=finished?'Усі рядки перевірено. Запускаю програму.':'Рядок '+row.number+' правильний. Переходь до наступного кроку.';
   stash();feedback(lineNote.textContent,i,'success');
  }catch(e){lineNote.textContent=e.message;feedback(e.message,i,'error');}
  finally{operation=null;paint();if(!p.hidden)editor.focus();}
  if(finished)await execute(false);
 }
 async function execute(grade){
  if(grade&&accepted.length!==steps.length)return;
  if(operation||!editor.value.trim()){if(!operation)note.textContent='Спочатку введи код.';return;}
  const sample=input.value.trim(),values=sample.split(/\s+/);
  if(variant?!variant.valid(t,sample):(values.length!==t.size||!values.every(isNumber))){if(variant){note.textContent=variant.invalid(t);return;}note.textContent='Введи рівно '+t.size+' дійсних чисел. Для дробів використовуй крапку.';return;}
  const code=editor.value;
  const checks=variant?[sample,...t.cases]:[sample,
   (i?'12 2 10 2 -4 -10 0 3.5 3.5 11':'12 2 10 2 -4 3.5'),
   (i?'11 9 7 7 5 2 0 -1 -2 -4':'9 7 7 5 0 -4'),
   (i?'-5 -2 -2 0 1.5 3 6 8 8 20':'-5 -2 -2 0 1.5 3')];
  const job={};operation=job;paint();note.textContent='Python працює…';out.hidden=true;
  try{
   const results=await window.CyfroSortingPython(job,code,(grade?checks:[sample]).map(x=>t.multi?x.split(/\r?\n/):[x]));
   if(job.stopped)return;
   const first=results[0];
   out.textContent=first.output||'';out.hidden=!first.output;
   if(first.error){note.textContent='Python: '+first.error+' Спробу не витрачено.';feedback(note.textContent,i,'error');return;}
   if(!grade){note.textContent='Запуск завершено. Звір вивід зі зразком. Бал не змінено.';return;}
   if(variant){
    const criteria=checks.map((x,k)=>({ok:variant.correct(i,x,results[k]),label:k===0?'Правильно на введених даних':'Пройдено контрольний набір '+k,fix:'Не збігається вивід для набору '+(k+1)+'. Звір кількість, порядок і граничні випадки.'}));
    const good=criteria.every(x=>x.ok);
    if(t.bonus){note.textContent=good?'Усі перевірки пройдено. Бал не змінено.':'Перевір вивід і спробуй ще раз.';return;}
    if(app.job(i,criteria)){note.textContent=good?'Код пройшов усі перевірки. Результат зараховано.':'Перевірку завершено. Звір умову й діагностику.';feedback(note.textContent,i,good?'success':'error');score();}
    return;
   }
   const correct=(result,k)=>{const a=outputList(result.output),expectedValues=expected(checks[k]);return !result.error&&result.read===1&&a?.length===t.size&&a.every((v,j)=>v===expectedValues[j]);};
   const method=usesMethod(code,i);
   const criteria=[
    {ok:correct(results[0],0),label:'Правильний список для введених чисел',fix:'Виведи весь впорядкований список останнім рядком.'},
    {ok:correct(results[1],1),label:'Правильний список із повторами й дробами',fix:'Збережи всі повтори та порівнюй числа, а не рядки.'},
    {ok:correct(results[2],2)&&correct(results[3],3),label:'Правильна робота з упорядкованим і зворотним порядком',fix:'Перевір межі циклів на впорядкованому та зворотному наборі.'},
    {ok:method,label:'У коді є дії потрібного методу',fix:t.method}
   ];
   if(!method){note.textContent=t.method+' Не використовуй sort() чи sorted(). Спробу не витрачено.';feedback(note.textContent,i,'error');return;}
   if(app.job(i,criteria)){
    const ok=criteria.every(x=>x.ok);note.textContent=ok?'Код пройшов усі перевірки. Результат зараховано.':'Перевірку завершено. Прочитай, що потрібно виправити.';
    feedback(ok?note.textContent:criteria.find(x=>!x.ok).fix,i,ok?'success':'error');score();
   }
  }catch(e){note.textContent=e.message;feedback(e.message,i,'error');}
  finally{operation=null;if(job.stopped)note.textContent='Запуск зупинено. Спробу не витрачено.';paint();}
 }
 window.addEventListener('pagehide',()=>{if(operation){operation.stopped=true;operation.cancel?.();}});
 paint();panels.push({p,editor,help:()=>{
  const step=steps[accepted.length];
  return step?[step[0]+'. '+step[3].map(plain).join(' '),step[4],editor]:[t.method,'Звір вивід зі зразком і натисни «Перевірити й зарахувати».',editor];
 }});
});
const pager=A.pager(pagerHost,{count:tasks.length,index:active,previousLabel:'Попереднє практичне завдання',nextLabel:'Наступне практичне завдання',change(i){
 active=i;s.practicePage=i;panels.forEach(({p},k)=>p.hidden=k!==i);
 tabs.forEach((b,k)=>{b.classList.toggle('active',k===i);b.setAttribute('aria-pressed',String(k===i));});
 save();dispatch('rental',0);
}});
if(variant)window.CyfroSearchPracticeHelp=()=>panels[active].help();else window.CyfroSortingPracticeHelp=()=>panels[active].help();
};
