'use strict';
(()=>{
if(document.documentElement.dataset.grade9Lesson!=='10')return;
const $=x=>document.getElementById(x),A=window.CyfroAdventure,c=window.CyfroWord10,E=window.CyfroWordLayout10,app=A.open(c),s=app.s;
const save=()=>{if(!app.save())$('storage-note').hidden=false;};
const dispatch=(name,detail)=>document.dispatchEvent(new CustomEvent('grade9:'+name,{detail}));
const {score,boot}=window.CyfroGrade9Run({A,c,app,save,dispatch});
function n(tag,value,parent,attrs={}){const el=document.createElement(tag);if(value!==null)el.textContent=value;Object.entries(attrs).forEach(([k,v])=>el.setAttribute(k,v));parent?.append(el);return el;}
function btn(parent,t,fn,primary=false,attrs={}){const b=n('button',t,parent,{class:primary?'btn':'navbtn',type:'button',...attrs});b.onclick=fn;return b;}
const main=$('main-content');main.dataset.mission='word-layout';
main.querySelector('h1').textContent=c.title;
main.querySelector('.lw-hero p').textContent='Урок №10 · Поділи документ на розділи та оформи різні сторінки в навчальному редакторі.';
document.title='Урок №10 · '+c.title+' · ЦифроПоміч';
document.querySelectorAll('[data-theory-card],[data-sim-exercise]').forEach(el=>el.remove());
c.cards.forEach(([title,labels,intro,points,example,ref],cardIndex)=>{
 const t=n('template',null,$('theory-reference'),{'data-theory-card':''}).content;
 n('h2',title,t);
 const art=n('figure',null,t),scheme=n('div',null,art,{class:'word10-theory-diagram','aria-label':title});
 if(cardIndex===0)scheme.classList.add('word10-theory-pages');
 labels.forEach(k=>n('span',k,scheme));
 const body=n('article',null,t,{'data-theory-body':''});n('p',intro,body);
 const list=n('ul',null,body);
 for(const [label,desc] of points){const li=n('li',null,list);n('strong',label+'. ',li);li.append(desc);}
 const sample=n('p',null,body,{class:'note'});n('strong','Приклад. ',sample);sample.append(example);
 n('a','Довідка Microsoft Word',body,{href:ref,class:'word08-ref'});
});
const sim=[
 {kind:'breaks',title:'Розпочни новий розділ',brief:'Нехай «План відвідування» починається з нової сторінки й має власні параметри.',
  directions:['Обери заголовок «План відвідування».','Відкрий «Макет» → «Розриви» → у групі розривів розділів вибери «Наступна сторінка».','Відкрий «Основне» і ввімкни ¶. Переконайся, що видно позначку розриву розділу.'],
  ok:'Новий аркуш справді належить окремому розділу. Звичайний розрив сторінки цього не зробив би.'},
 {kind:'page',title:'Поверни лише аркуш із мапою',brief:'Зроби другу частину альбомною й установи поля по 1 см з усіх боків. Першу частину залиш як є.',
  directions:['Вибери «Маршрут на мапі». Другий розділ уже створено.','Через «Макет» зміни «Орієнтація» → «Альбомна».','Відкрий «Поля», введи 1 у всі чотири поля. Переглянь першу частину: вона має лишитися книжковою.'],
  ok:'Аркуш із мапою став ширшим, а формат першого розділу лишився без змін.'},
 {kind:'pub',title:'Оформи шкільний вісник',brief:'Розмісти текст під назвою у двох стовпцях (5 і 11 см) із роздільником. Повтори назву вісника вгорі по центру, а знизу ліворуч встав коротку дату.',
  directions:['Виділи текст під назвою. «Макет» → «Стовпці»: два стовпці, 5 і 11 см, з роздільником. Вимкни «Однакова ширина».','На вкладці «Вставлення» відкрий верхній колонтитул. Впиши «Шкільний вісник» без лапок, обери «По центру».','Перейди до нижнього колонтитула, відкрий «Дата й час», встав коротку дату і вирівняй її ліворуч.'],ok:'Заголовок лишився на всю ширину, а дата й назва збереглися в колонтитулах, не в основному тексті.'}
];
const project={kind:'full',title:'Вправа 2.3 · «Інформація для всіх»',
 brief:'Відформатуй документ про програму ЮНЕСКО «Інформація для всіх». Створи розділи, налаштуй орієнтацію й поля сторінок, розмісти текст преамбули у двох стовпцях і додай колонтитули. Збережи документ під іменем «вправа 2.3.docx».',
 directions:['Стань перед потрібним заголовком і вибери «Макет» → «Розриви» → «Розриви розділів» → «Наступна сторінка».']};
const plan=[
 {title:'Створи чотири розриви розділів',tests:[0,1,2,3,4],lines:[
  'Клацни заголовок «2. Мандат» прямо на аркуші. Позначка «Курсор тут» покаже місце вставлення.',
  'Вибери «Макет» → «Розриви». У групі «Розриви розділів» натисни «Наступна сторінка». Не вибирай «Розрив сторінки» з верхньої групи.',
  'Повтори перед заголовками 3, 4 і 5. Перед «1. Преамбула» нічого не вставляй. Після чотирьох розривів має бути п’ять сторінок документа.',
  'Відкрий «Основне» → «¶ Недруковані знаки». Переконайся, що перед пунктами 2–5 видно саме розриви розділів.'],jump:'Знайти наступний заголовок'},
 {title:'Поверни лише сторінку «Мандат»',tests:[5,6,7],target:1,jump:'Знайти «2. Мандат»',lines:[
  'Клацни «2. Мандат». Перевір у рядку стану: курсор у розділі 2.',
  'Вибери «Макет» → «Орієнтація» → «Альбомна».',
  'Відкрий «Макет» → «Поля». Впиши 1 у кожне з чотирьох полів і натисни «Застосувати поля». Решта сторінок мають лишитися книжковими, зі старими полями.']},
 {title:'Оформи преамбулу у два стовпці',tests:[8,9,10],target:0,jump:'Знайти «1. Преамбула»',lines:[
  'Повернись на першу сторінку. Під абзацами натисни «Виділити преамбулу без назви». Назва програми має лишитися на всю ширину.',
  'Вибери «Макет» → «Стовпці» → «Інші стовпці». У полі «Кількість» впиши 2. Вимкни «Однакова ширина».',
  'Укажи 3 см для першого стовпця і 14 см для другого. Познач «Роздільник» і натисни «Застосувати стовпці».']},
 {title:'Додай назву вгорі й дату внизу',tests:[11,12],target:0,jump:'Знайти першу сторінку',lines:[
  'Залиш курсор на першій сторінці. Вибери «Вставлення» → «Верхній колонтитул» і обери шаблон. У поле над текстом впиши: '+c.docTitle+'. Натисни «По центру».',
  'На стрічці натисни «До нижнього колонтитула» → «Дата й час» → «Вставити коротку дату». Обери «Ліворуч».',
  'Натисни «Закрити колонтитули». Назва й дата повторяться на решті сторінок. Дублювати їх вручну не треба.']},
 {title:'Перевір і збережи документ',tests:[],lines:[
  'Під редактором натисни «Перевірити роботу». Якщо щось пропущено, перевірка назве конкретний пункт.',
  'Після перевірки вибери «Файл» → «Завантажити DOCX».']}
];
const fresh=()=>({index:0,done:sim.map(()=>false),finish:false,steps:sim.map(t=>E.fresh(t.kind))});
const previous=s.scenario?.word10;
let run=fresh();
if(previous&&Array.isArray(previous.steps)){
 run.index=[0,1,2].includes(previous.index)?previous.index:0;
 run.done=run.done.map((_,i)=>previous.done?.[i]===true);run.finish=previous.finish===true&&run.done.every(Boolean);
 run.steps=sim.map((w,i)=>E.restore(w.kind,previous.steps[i]));
}
function saveRun(){s.scenario={...s.scenario,word10:run};save();}
const panel=n('section',null,null,{class:'lw-panel word10-work','data-sim-exercise':'0'});
$('sim-byte-feedback').before(panel);$('rental-next').hidden=true;
const byte=window.CyfroSuccessCard.create({role:'bayt'}),next=byte.querySelector('button');
$('sim-byte-feedback').append(byte);
$('sim-trophy').innerHTML=window.CyfroSimFinish.markup({grade9:true,title:'Документ оформлено',description:'Ти створив розділ, змінив орієнтацію й поля та оформив стовпці з колонтитулами.',skills:[['Розділи','Власні параметри сторінки'],['Стовпці','Ширина й роздільник'],['Колонтитули','Назва та коротка дата']]});
// A normal document-flow editor is not removed by full-page capture tools
// that temporarily hide sticky layers. Offset it only while its guide is
// passing the top edge, never outside the workspace or on a short screen.
const followDesktop=window.matchMedia('(min-width:950px) and (min-height:580px)');
let followFrame=0;
function queueWordFollow(){
 if(followFrame)return;
 followFrame=requestAnimationFrame(()=>{
  followFrame=0;
  main.querySelectorAll('.word10-workspace').forEach(grid=>{
   const pane=grid.querySelector(':scope > .word10-editor-pane');
   if(!pane)return;
   const rect=grid.getBoundingClientRect();
   const offset=followDesktop.matches&&rect.height?Math.min(Math.max(0,12-rect.top),Math.max(0,rect.height-pane.offsetHeight)):0;
   const next=Math.round(offset)+'px';
   if(pane.style.getPropertyValue('--word10-follow')!==next)pane.style.setProperty('--word10-follow',next);
  });
 });
}
const followResize=new ResizeObserver(queueWordFollow);
followResize.observe(main);
window.addEventListener('scroll',queueWordFollow,{passive:true});
window.addEventListener('resize',queueWordFollow);
window.addEventListener('hashchange',queueWordFollow);
function workspace(host,info,state,change,download){
 const grid=n('div',null,host,{class:'word10-workspace'}),task=n('aside',null,grid,{class:'word10-task'});
 const title=n('h3',info.title,task,{tabindex:'-1'});n('p',info.brief,task);
 const pane=n('div',null,grid,{class:'word10-editor-pane',tabindex:'-1',role:'region','aria-label':'Робоча зона Word'});
 const moveTo=(element,block='start')=>{
  element.focus({preventScroll:true});
  element.scrollIntoView({block,inline:'nearest'});
 };
 const toEditor=parent=>btn(parent,'До редактора Word',()=>moveTo(pane),false,{class:'navbtn word10-work-jump'});
 btn(pane,'До інструкції',()=>{
  const step=task.querySelector('[data-current] summary');
  moveTo(step||title,'center');
 },false,{class:'navbtn word10-work-jump word10-work-return'});
 if(info!==project){
  const list=n('ol',null,task);info.directions.forEach(x=>n('li',x,list));
  toEditor(task);
  return E.mount(pane,{kind:info.kind,d:state,change,n,btn,download});
 }
 const line=n('p','',task,{class:'word10-guide-status'});
 let editor,previousStep=-1;
 const blocks=plan.map((stage,i)=>{
  const detail=n('details',null,task,{class:'word10-step','data-word10-guide':i});
  const summary=n('summary',null,detail),tag=n('span','',summary,{class:'word10-step-status'});
  n('strong',(i+1)+'. '+stage.title,summary);
  const list=n('ol',null,detail);stage.lines.forEach(t=>n('li',t,list));
  if(stage.jump)btn(detail,stage.jump,()=>{
   const nextIndex=stage.target??state.splits.findIndex((v,j)=>j>0&&v!=='next');
   editor.goTo(nextIndex>0?nextIndex:stage.target??1);
  });
  toEditor(detail);
  return {detail,tag};
 });
 function refreshGuide(){
  const checks=E.criteria('full',state);
  const done=plan.slice(0,-1).map(stage=>stage.tests.every(i=>checks[i]?.ok));
  const current=done.indexOf(false)===-1?plan.length-1:done.indexOf(false);
  line.textContent='Етапи оформлення: '+done.filter(Boolean).length+' із '+done.length+'.';
  blocks.forEach(({detail,tag},i)=>{
   tag.textContent=done[i]?'Виконано':i===current?'Наступний крок':'';
   if(i===current)detail.setAttribute('data-current','');else detail.removeAttribute('data-current');
   if(current!==previousStep&&i===current)detail.open=true;
  });
  previousStep=current;
 }
 editor=E.mount(pane,{kind:info.kind,d:state,change(){change();refreshGuide();},n,btn,download});
 refreshGuide();return editor;
}

function issueInfo(info,state,host){
 const issue=E.criteria(info.kind,state).find(x=>!x.ok);
 const control=issue?.control;
 const node=host.querySelector('[data-word10="'+control+'"],[data-word10="tab-'+(['head','foot'].includes(control)?'insert':control==='marks'?'home':'layout')+'"]');
 const step=info===project?plan.find(stage=>stage.tests.some(i=>E.criteria('full',state)[i]?.control===control)):null;
 return [issue?.fix||'Усі умови виконано. Перевір роботу.',step?'Дивись етап «'+step.title+'» поруч із документом.':info.directions[0],node];
}
function showSim(){
 const i=run.index,t=sim[i],state=run.steps[i],remaining=run.done.indexOf(false);
 $('sim').dataset.exercise=i;panel.dataset.simExercise=i;
 $('sim-activities-count').textContent='У цьому проходженні виконано '+run.done.filter(Boolean).length+' із 3.';
 $('sim-exercise-title').textContent='Завдання '+(i+1)+' із 3 · '+t.title;
 $('sim-retry-count').textContent=s.simRunRetries;$('sim-hint-count').textContent=s.simRunHints;
 for(const key of ['sim-pager','sim-activities-count','sim-stage-footer','sim-exercise-title'])$(key).hidden=run.finish;
 panel.hidden=run.finish;$('sim-trophy').hidden=!run.finish;$('sim-byte-feedback').hidden=run.finish||!run.done[i];
 byte.querySelector('p').textContent=t.ok;
 next.textContent=remaining===-1?'Далі: підсумок симулятора →':'Далі: '+sim[remaining].title+' →';
 panel.replaceChildren();if(run.finish)return;
 workspace(panel,t,state,saveRun);
 const status=n('p','',panel,{class:'note',role:'status',tabindex:'-1'});
 if(!run.done[i])btn(panel,'Перевірити дію',()=>{
  const criteria=E.criteria(t.kind,state),bad=criteria.find(x=>!x.ok);
  if(bad){
   const f=E.fresh(t.kind);
   const changed=['splits','labs','fragment'].some(k=>JSON.stringify(state[k])!==JSON.stringify(f[k]));
   if(changed){s.simErrors=Math.min(1000,s.simErrors+1);s.simRunRetries=Math.min(10000,s.simRunRetries+1);$('sim-retry-count').textContent=s.simRunRetries;}
   status.textContent=bad.fix+(changed?'':' Спробу не враховано.');status.focus();saveRun();score();
   dispatch('feedback',{stage:'sim',item:i,status:'error',message:bad.fix});return;
  }
  run.done[i]=s.sim[i]=true;
  if(run.done.every(Boolean))s.simBest=Math.max(s.simBest??0,Math.max(40,100-10*s.simRunRetries));
  saveRun();score();showSim();next.focus();dispatch('feedback',{stage:'sim',item:i,status:'success',message:t.ok});
 },true);
}
const simPager=A.pager($('sim-pager'),{count:3,index:run.index,previousLabel:'Попереднє завдання',nextLabel:'Наступне завдання',change(i){run.index=i;saveRun();showSim();dispatch('rental',0);}});
$('sim-replay').onclick=()=>{run=fresh();s.simRunRetries=0;s.simRunHints=0;simPager.go(0);score();};
next.onclick=()=>{const i=run.done.indexOf(false);if(i<0){run.finish=true;saveRun();showSim();$('sim-trophy-title').focus();}else simPager.go(i);};
document.addEventListener('grade9:sim-hint',()=>{s.simRunHints=Math.min(10000,s.simRunHints+1);$('sim-hint-count').textContent=s.simRunHints;saveRun();});
window.CyfroWordSimHelp10=()=>{const i=run.index,t=sim[i];return run.done[i]?['Завдання зараховано.','Скористайся кнопкою Байта «Далі».',next]:issueInfo(t,run.steps[i],panel);};
const practice=$('practice'),footer=practice.querySelector('.adventure-footer');
practice.replaceChildren();
n('p','04 / Самостійна робота',practice,{class:'eyebrow'});n('h2','Практика в навчальному редакторі',practice,{tabindex:'-1'});
n('p','Працюй у редакторі в браузері. Пояснення кроків не зменшують бал. Лише залікова підказка БІПа зменшує результат наступної завершеної перевірки на 10 відсоткових пунктів.',practice,{class:'note'});
const pane=n('section',null,practice,{class:'lw-panel word10-work','data-practice-card':'0'});practice.append(footer);
const job=s.jobs[0];
let raw=null;try{raw=JSON.parse(job.draft.editor||'null');}catch{}
let state=E.restore('full',raw);
function saveJob(){job.draft.editor=JSON.stringify(state);save();}
function showJob(){
 pane.replaceChildren();workspace(pane,project,state,saveJob,window.CyfroWordExport10.download);
 const status=n('p',job.best===null?'Ще не перевірено.':'Зараховано: '+job.best+'%.',pane,{class:'note',role:'status'});
 const check=btn(pane,'Перевірити роботу',()=>{
  const criteria=E.criteria('full',state),missing=criteria.filter(x=>!x.ok);
  if(missing.length){status.textContent=missing[0].fix+' Спробу не витрачено.';dispatch('feedback',{stage:'practice',item:0,status:'error',message:missing[0].fix});return;}
  if(app.job(0,criteria)){
   job.hint=false;save();score();check.disabled=job.best===100||job.attempts>=3;status.textContent='Зараховано: '+job.best+'%. Усі вимоги виконано.';
   dispatch('feedback',{stage:'practice',item:0,status:'success',message:'Документ перевірено й зараховано.'});
   const title=E.inherited(state,'head',0)?.text;
   if(E.titleMatch(title,c.docTitle).layout)window.CyfroAnswer.notice(window.CyfroAnswer.accepted);
  }
 },true);
 check.disabled=job.best===100||job.attempts>=3;
 btn(pane,'Почати цю чернетку заново',()=>{if(!confirm('Повернути вихідний стан? Зарахований бал залишиться.'))return;state=E.fresh('full');delete job.draft.editor;save();showJob();const h=pane.querySelector('h3');h.tabIndex=-1;h.focus();});
}
showJob();
window.CyfroWordPracticeHelp10=()=>issueInfo(project,state,pane);
document.addEventListener('grade9:practice-hint',()=>{if(job.best!==100&&job.attempts<3){job.hint=true;save();}});
A.theory($('theory-reference'),{index:s.theoryPage,onPage(i){s.theoryPage=i;save();}});
boot();
})();
