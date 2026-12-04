'use strict';
const $=id=>document.getElementById(id);
const sections=['theory','sim','practice','quiz','progress'];
const key='cyfropomich-preview/9/rain-lists-v1';
const fresh=()=>({sim:[false,false,false],drafts:['','',''],code:'',practice:null,quiz:null,answers:[]});
let state=fresh();try{
 const x=JSON.parse(localStorage.getItem(key)||'null');if(x){
 state.sim=state.sim.map((_,i)=>x.sim?.[i]===true);
 state.drafts=state.drafts.map((_,i)=>typeof x.drafts?.[i]==='string'?x.drafts[i].slice(0,500):'');
 state.code=typeof x.code==='string'?x.code.slice(0,2600):'';
 for(const k of ['practice','quiz'])if(Array.isArray(x[k])&&x[k].length===4&&x[k].every(v=>typeof v==='boolean'))state[k]=x[k];
 state.answers=Array.from({length:4},(_,i)=>[0,1,2].includes(x.answers?.[i])?x.answers[i]:null);
 }}catch{$('storage-note').hidden=false;}
const save=()=>{try{localStorage.setItem(key,JSON.stringify(state));}catch{$('storage-note').hidden=false;}bannerScore();};
const create=(tag,value,parent)=>{const el=document.createElement(tag);if(value!==null)el.textContent=value;if(parent)parent.append(el);return el;};
const icons={run:'M7 4v16l13-8Z',check:'m4 12 5 5L20 6',next:'M4 12h15m-6-6 6 6-6 6'};
function icon(el,name){
 const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),p=document.createElementNS(ns,'path');
 svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('class','icon');svg.setAttribute('aria-hidden','true');
 p.setAttribute('d',icons[name]);svg.append(p);el.prepend(svg);
}
let worker=null,busy=false;
function guideSignal(stage, item, status, message='', criterion=''){
 document.dispatchEvent(new CustomEvent('grade9:feedback',{detail:{stage,item,status,message,criterion}}));
}

function runPython(code,cases,keys){
 return new Promise(resolve=>{
  if(!worker)worker=new Worker('python-worker.js?v=1');
  let timer;
  const end=(result,reset=false)=>{clearTimeout(timer);worker.onmessage=null;worker.onerror=null;if(reset){worker.terminate();worker=null;}resolve(result);};
  const limit=()=>end({message:'Запуск перервано. Перевір код і підключення до інтернету, потім спробуй ще раз.'},true);
  worker.onerror=()=>end({message:'Не вдалося завантажити Python. Спробуй ще раз.'},true);
  worker.onmessage=({data})=>{if(data.phase==='working'){clearTimeout(timer);timer=setTimeout(limit,3500);}else end(data.result,Boolean(data.result?.message?.includes('інтернету')));};
  timer=setTimeout(limit,35000);worker.postMessage({code,cases,keys});
 });
}
function buttons(disabled){document.querySelectorAll('[data-python]').forEach(b=>{b.setAttribute('aria-disabled',String(disabled));b.classList.toggle('working',disabled);});}
async function run(code,cases,keys,out,then,onError=()=>{}){
 if(busy)return;
 if(!code.trim()){out.textContent='Спочатку введи хоча б один рядок Python.';onError(out.textContent);return;}
 busy=true;buttons(true);out.textContent='Запускаємо Python. Перший запуск може тривати довше.';
 try{const result=await runPython(code,cases,keys);if(result.message){out.textContent=result.message;onError(result.message);}else then(result);}
 catch{out.textContent='Не вдалося запустити код. Спробуй ще раз.';onError(out.textContent);}
 finally{busy=false;buttons(false);}
}
const cards=[...document.querySelectorAll('[data-theory]')];
const pick=$('theory-picker');let theoryStep=0;
function showTheory(i,move=false){
 theoryStep=i;
 cards.forEach((c,j)=>c.hidden=j!==i);
 [...pick.children].forEach((b,j)=>{if(j===i)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current');});
 $('theory-count').textContent='Картка '+(i+1)+' із '+cards.length;
 $('theory-prev').disabled=i===0;$('theory-next').disabled=i===cards.length-1;
 document.dispatchEvent(new CustomEvent('grade9:theory',{detail:i}));
 if(move){const h=cards[i].querySelector('h3');h.tabIndex=-1;h.focus({preventScroll:true});h.scrollIntoView({block:'nearest'});}
}
if(pick){
 cards.forEach((_,i)=>{const b=create('button',String(i+1),pick);b.type='button';b.className='navbtn';b.setAttribute('aria-label','Картка '+(i+1));b.addEventListener('click',()=>showTheory(i,true));});
 $('theory-prev').addEventListener('click',()=>showTheory(Math.max(0,theoryStep-1),true));
 $('theory-next').addEventListener('click',()=>showTheory(Math.min(cards.length-1,theoryStep+1),true));
 showTheory(0);
 const demo=$('theory-run'),out=$('theory-out');demo.dataset.python='';icon(demo,'run');
 demo.addEventListener('click',()=>run($('theory-code').value,[{}],[],out,({output})=>{
  out.textContent='Вивід:\n'+(output[0]||'На екрані нічого не виведено.')+'\n\nПриклад не оцінюється.';
  guideSignal('theory',2,'success');
 },msg=>guideSignal('theory',2,'error',msg)));
}
const exercises=[
 ['Виведи весь список','Виведи rain командою print.','Згадай, що у дужках після print можна вказати ім’я списку.','[2, 0, 5]'],
 ['Виведи перше число','Звернися до першого елемента rain і виведи його.','Номер першої позиції в Python — 0.','2'],
 ['Додай нове спостереження','Додай число 3 у кінець rain і виведи оновлений список.','Спочатку виклич метод append, потім окремим рядком виведи список.','[2, 0, 5, 3]']
];
const simMarks=[];
for(const [i,[title,desc,hint,expected]] of exercises.entries()){
 const card=create('article',null,$('exercises'));card.className='exercise';card.dataset.simIndex=String(i);card.dataset.simDone=String(state.sim[i]);
 create('h3',(i+1)+'. '+title,card);create('p',desc,card);
 const details=create('details',null,card);create('summary','Підказка',details);create('p',hint,details);
 const label=create('label','Код вправи '+(i+1),card),id='sim-code-'+i;label.htmlFor=id;label.className='editor-label';
 const field=create('textarea',null,card);field.id=id;field.rows=3;field.maxLength=500;field.spellcheck=false;field.setAttribute('autocapitalize','off');field.value=state.drafts[i];
 field.addEventListener('input',()=>{state.drafts[i]=field.value;save();});
 create('p','Очікуваний вивід: '+expected,card).className='expected-output';
 const actions=create('div',null,card);actions.className='actions';const btn=create('button','Запустити код',actions);btn.className='btn';btn.dataset.python='';icon(btn,'run');
 const mark=create('p',state.sim[i]?'Зараховано':'Ще не зараховано',card);simMarks.push(mark);
 const out=create('pre','Тут з’явиться результат.',card);out.className='console';out.setAttribute('aria-live','polite');
 btn.addEventListener('click',()=>run(field.value,[{rain:[2,0,5]}],[],out,({output})=>{
  const val=output[0];
  const ok=val.replace(/\s/g,'')===expected.replace(/\s/g,'');
  if(ok){state.sim[i]=true;card.dataset.simDone='true';save();mark.textContent='Зараховано';}
  out.textContent='Вивід: '+(val||'На екрані нічого не виведено.')+'\n\n'+(ok?'Правильно!':'Ще не збігається з умовою. '+hint);
  guideSignal('sim',i,ok?'success':'error',ok?'':hint);
 },msg=>guideSignal('sim',i,'error',msg)));
}
const sets=[
 {month1:[2,0,5,1,0,3,0,4,2,1],month2:[0,7,2,0,6,0,1,8,0,3]},
 {month1:[6,0,0,2,0,9,0,4,0,8],month2:[1,0,2,1,0,0,3,0,0,5]}
];
const sum=a=>a.reduce((t,n)=>t+n,0);
const keys=['sum1','sum2','avg1','avg2'];
const expectations=sets.map(({month1,month2})=>[sum(month1),sum(month2),sum(month1)/month1.length,sum(month2)/month2.length]);
$('set1').textContent=sets[0].month1.join(' · ');$('set2').textContent=sets[0].month2.join(' · ');
const code=$('practice-code');code.value=state.code;
$('p-outline')?.addEventListener('click',()=>{
 if(!code.value.trim()){
  code.value='# 1. Знайди суму першої декади: sum1\n# 2. Знайди суму другої декади: sum2\n# 3. Обчисли перше середнє: avg1\n# 4. Обчисли друге середнє: avg2\n';
  state.code=code.value;save();
 }else $('p-out').textContent='Твою чернетку не змінено. Усі чотири кроки вже є в блоці «План роботи» над редактором.';
 code.focus();
});

code.addEventListener('input',()=>{state.code=code.value;save();});
for(const [id,grade] of [['p-run',false],['p-check',true]]){
 const button=$(id);button.dataset.python='';icon(button,grade?'check':'run');
 button.addEventListener('click',()=>run(code.value,grade?sets:sets.slice(0,1),keys,$('p-out'),({output,values})=>{
  const marks=keys.map((k,i)=>values.every((v,j)=>typeof v[k]==='number'&&Math.abs(v[k]-expectations[j][i])<1e-8));
  const count=sc=>sc.filter(Boolean).length;
  if(grade&&(!state.practice||count(marks)>=count(state.practice))){state.practice=marks;save();}
  const visible=keys.map(k=>k+' = '+(values[0][k]??'ще немає')).join('\n');
  const miss=marks.indexOf(false);
  keys.forEach((k,i)=>{
   const li=$('crit-'+k);if(!li)return;
   let sign=li.querySelector('.criterion-feedback');if(!sign){sign=create('span','',li);sign.className='criterion-feedback';}
   sign.textContent=marks[i]?(grade?' · ✓ Зараховано':' · ✓ Збігається в пробному запуску'):' · Ще не збігається';
   sign.dataset.pass=String(marks[i]);
  });
  guideSignal('practice',0,miss<0?'success':grade?'error':'partial',miss<0?'':values[0][keys[miss]]===null?'Змінна ще не обчислена.':'Значення не збігається. Перевір, з якого списку його обчислено.',miss<0?'':keys[miss]);

  const summary=marks.every(Boolean)?'Правильно! Тепер порівняй два середні значення.':'Перевір обчислення або назви змінних.';
  if(grade&&marks.every(Boolean))$('compare').hidden=false;
  $('p-out').textContent=[output[0],visible,grade?count(marks)+' із 4 критеріїв пройшли перевірку на двох наборах. '+summary:'Це пробний запуск. Щоб зарахувати роботу, натисни «Перевірити й зарахувати».',grade?marks.map((ok,i)=>(ok?'✓ ':'Ще ні: ')+keys[i]).join('\n'):''].filter(Boolean).join('\n\n');
 },msg=>guideSignal('practice',0,'error',msg)));
}
if(state.practice?.every(Boolean))$('compare').hidden=false;
document.querySelectorAll('[data-comparison]').forEach(b=>b.addEventListener('click',()=>{$('compare-out').textContent=b.dataset.comparison==='2'?'Правильно! Порівняй 2,7 мм із 1,8 мм: друге середнє більше.':'Спробуй ще: порівняй avg1 і avg2 у результатах запуску.';}));
const questions=[
 ['Який індекс має перший елемент?',['1','0','2'],1,'Python нумерує позиції від нуля.'],
 ['Яким буде список після a.append(3), якщо a = [8, 1]?',['[8, 1, 3]','[3, 8, 1]','[8, 3]'],0,'append додає елемент у кінець.'],
 ['Що повертає len([5, 5, 2, 3])?',['15','5','4'],2,'len рахує елементи, а не додає їх.'],
 ['Як обчислити середнє значень зі списку a, якщо він не порожній?',['len(a) / sum(a)','sum(a) / len(a)','sum(a)'],1,'Щоб знайти середнє, ділимо суму на кількість.']
];
const form=$('test');
questions.forEach(([question,options],i)=>{
 const field=create('fieldset',null,form);create('legend',(i+1)+'. '+question,field);
 options.forEach((option,j)=>{
  const label=create('label',null,field);label.className='test-option';const input=create('input',null,label);input.type='radio';input.name='q'+i;input.value=j;input.checked=state.answers[i]===j;
  create('span',option,label);input.addEventListener('change',()=>{state.answers[i]=j;save();});
 });
});
const qBtn=create('button','Перевірити тест',form);qBtn.type='submit';qBtn.className='btn';icon(qBtn,'check');
form.addEventListener('submit',e=>{
 e.preventDefault();const result=$('q-result');result.replaceChildren();
 if(questions.some((_,i)=>!Number.isInteger(state.answers[i]))){create('p','Спочатку відповідай на всі чотири запитання.',result);guideSignal('quiz',questions.findIndex((_,i)=>!Number.isInteger(state.answers[i])),'error','Ще не всі запитання мають відповідь.');return;}
 const marks=questions.map((q,i)=>q[2]===state.answers[i]),count=sc=>sc.filter(Boolean).length;
 if(!state.quiz||count(marks)>=count(state.quiz)){state.quiz=marks;save();}
 create('p','Правильних відповідей: '+count(marks)+' із 4.',result);guideSignal('quiz',marks.indexOf(false),marks.every(Boolean)?'success':'error','Прочитай пояснення під результатом тесту.');
 const ul=create('ul',null,result);marks.forEach((ok,i)=>create('li',(i+1)+'. '+(ok?'Правильно! ':'Спробуй ще. ')+questions[i][3],ul));
});
function progress(){
 const el=$('progress-content');el.replaceChildren();const rows=[['Симулятор',state.sim.some(Boolean)?state.sim:null,3,20],['Практика',state.practice,4,50],['Тест',state.quiz,4,30]];
 const summary=create('div',null,el);summary.className='summary';
 rows.forEach(([name,marks,max,weight])=>{const art=create('article',null,summary);create('h3',name,art);create('p',(marks?marks.filter(Boolean).length+' із '+max:'Ще не виконано')+' · вага '+weight+'%',art);});
 let pending=rows.filter(row=>row[1]===null).map(row=>row[0].toLowerCase());
 const p=pending.length?create('p','Для підсумкового бала виконай: '+pending.join(', ')+'.',el):create('p','',el);
 if(!pending.length){
  const pct=rows.reduce((v,[,marks,max,weight])=>v+marks.filter(Boolean).length/max*weight,0);
  p.className='mark';p.textContent='Бал за місію: '+Math.max(1,Math.round(pct/100*12))+' із 12 ('+Intl.NumberFormat('uk',{maximumFractionDigits:1}).format(pct)+'%).';
 }
}
function bannerScore(){
 const el=$('grade9-live-score');if(!el)return;
 const sim=state.sim.filter(Boolean).length;
 const parts=[['sim',20,sim?sim/3:null,'симулятор'],['quiz',30,state.quiz?state.quiz.filter(Boolean).length/4:null,'тест'],['practice',50,state.practice?state.practice.filter(Boolean).length/4:null,'практику']];
 parts.forEach(([id,weight,value])=>{$('g9-part-'+id).textContent=weight+'% · '+(value===null?'—':Math.round(value*100)+'%');});
 const pending=parts.filter(x=>x[2]===null).map(x=>x[3]);
 $('g9-pending').textContent=pending.length?'Для підсумкового бала виконай: '+pending.join(', ')+'.':'Усі складники завершено.';
 if(!sim||!state.practice||!state.quiz){const n=Number(sim>0)+Number(!!state.practice)+Number(!!state.quiz);el.textContent=n===0?'Ще не оцінено':n+' із 3 оцінюваних розділів';return;}
 const pct=sim/3*20+state.practice.filter(Boolean).length/4*50+state.quiz.filter(Boolean).length/4*30;
 el.textContent='Бал за місію: '+Math.max(1,Math.round(pct/100*12))+' із 12';
}
function route(move){
 bannerScore();
 const name=location.hash.slice(1),id=sections.includes(name)?name:'theory';
 sections.forEach(s=>{$(s).hidden=s!==id;});
 document.querySelectorAll('.lw-tabs [data-route]').forEach(b=>{if(b.dataset.route===id)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');});
 if(id==='progress')progress();
 document.dispatchEvent(new CustomEvent('grade9:stage',{detail:id}));
 if(move&&sections.includes(name)){const h=$(id).querySelector('h2');h.focus({preventScroll:true});$(id).scrollIntoView({block:'start'});}
}

document.querySelectorAll('.lw-tabs [data-route]').forEach(b=>b.addEventListener('click',()=>{if(location.hash==='#'+b.dataset.route)route(true);else location.hash=b.dataset.route;}));
addEventListener('hashchange',()=>route(true));route(false);
addEventListener('load',()=>{
 const type=performance.getEntriesByType('navigation')[0]?.type;
 if(type==='navigate'&&sections.includes(location.hash.slice(1)))window.scrollTo({top:0,behavior:'instant'});
},{once:true});
