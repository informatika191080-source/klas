'use strict';
(()=>{
if(document.documentElement.dataset.grade9Lesson!=='08')return;
const $=x=>document.getElementById(x),A=window.CyfroAdventure,c=window.CyfroWord08,E=window.CyfroWordEditor08,app=A.open(c),s=app.s;
const save=()=>{if(!app.save())$('storage-note').hidden=false;};
const dispatch=(name,detail)=>document.dispatchEvent(new CustomEvent('grade9:'+name,{detail}));
const {score,boot}=window.CyfroGrade9Run({A,c,app,save,dispatch});
function n(tag,value,parent,attrs={}){const el=document.createElement(tag);if(value!==null)el.textContent=value;Object.entries(attrs).forEach(([k,v])=>el.setAttribute(k,v));parent?.append(el);return el;}
function btn(parent,t,fn,primary=false){const b=n('button',t,parent,{class:primary?'btn':'navbtn',type:'button'});b.onclick=fn;return b;}
const main=$('main-content');main.dataset.mission='word-lists-symbols';
main.querySelector('h1').textContent=c.title;
main.querySelector('.lw-hero p').textContent='Урок №8–9 · Створи вкладений список, встав спеціальні символи й склади рівняння.';
document.title='Урок №8–9 · '+c.title+' · ЦифроПоміч';
document.querySelectorAll('[data-theory-card],[data-sim-exercise]').forEach(el=>el.remove());
c.cards.forEach(([title,figure,intro,points,example,ref],i)=>{
 const t=n('template',null,$('theory-reference'),{'data-theory-card':''}).content;
 n('h2',title,t);
 const art=n('figure',null,t),scheme=n('div',null,art,{class:'word08-theory-art',role:'img','aria-label':figure});
 const theme=i===0||i===2?'list':i>=4?'math':'ribbon';
 scheme.dataset.diagram=theme;
 if(i===5){const f=n('div',null,scheme,{class:'word08-fraction word08-diagram-fraction'});
  n('span','y + 2',f);n('span','5',f);
 }
 figure.split(' • ').forEach((k,j)=>n('span',k,scheme,{'data-diagram-step':String(j)}));
 const article=n('article',null,t,{'data-theory-body':''});n('p',intro,article);
 const ul=n('ul',null,article);
 for(const [label,desc] of points){const li=n('li',null,ul);n('strong',label+'. ',li);li.append(desc);}
 const sample=n('p',null,article,{class:'note'});n('strong','Розібраний приклад. ',sample);sample.append(example);
 n('a','Пояснення й ілюстрації Microsoft Word',article,{href:ref,class:'word08-ref'});
});
const sim=[
 {kind:'example',title:'Згрупуй пункти екскурсії',brief:'Оформи список на аркуші. «Підготовка» й «Екскурсії» мають лишитися головними пунктами, решта має стати підпунктами.',
  directions:['На «Основне» натисни «Виділити всі пункти», тоді «Багаторівневий список» → шаблон 1 → 1.1.','Зніми виділення. Виділи «Карта», «Квитки», «Музей» і «Вежа». Натисни «Збільшити відступ».','Звір: основні пункти 1 і 2, підпункти 1.1, 1.2, 2.1, 2.2.'],
  ok:'Нумерація перерахувалася автоматично: тепер видно, які пункти до чого належать.'},
 {kind:'train-symbols',title:'Знайди два спеціальні символи',brief:'Встав у рядок знаки ° та ≈ саме в такому порядку.',
  directions:['Постав курсор у рядок і відкрий «Вставлення» → «Символ» → «Інші символи…».','Знак ° у наборі «Додаток Latin-1», а ≈ у наборі «Математичні оператори».','Для кожного знака вибери його в таблиці й натисни «Вставити».'],ok:'Знаки стали частиною звичайного тексту. Для них не треба створювати формулу.'},
 {kind:'train-math',title:'Збери вертикальний дріб',brief:'Створи рівняння з одним дробом: a + 1 над рискою, 3 під рискою.',
  directions:['Відкрий «Вставлення» → «Рівняння».','На вкладці «Конструктор формул» натисни «Дріб».','Заповни чисельник і знаменник окремо, не вводь косу риску.'],ok:'Чисельник і знаменник збережено окремо. Дріб можна редагувати як математичну структуру.'}
];
const jobs=[
 {kind:'list',title:'Види надзвичайних ситуацій: список із підпунктами',
  brief:'Перетвори 22 абзаци на багаторівневий список. Чотири види надзвичайних ситуацій мають бути головними пунктами, а їхні приклади — підпунктами. Не нумеруй назву документа.',
  directions:['На «Основне» виділи всі пункти й застосуй шаблон 1 → 1.1 через «Багаторівневий список».','Натисни «Зняти виділення». Вибери тільки приклади кожного виду й застосуй «Збільшити відступ». Можна вибирати по рядку або діапазоном через Shift + клік.','Звір чотири головні номери: 1, 2, 3, 4. У кожній групі підпункти мають починатися з .1. Натисни саме номер 1-го рівня (не текст). На «Основне» → «Шрифт» задай Verdana, 14 пт, червоний. Вибери номер 2-го рівня та задай Arial, 12 пт, синій. У групі «Абзац» натисни ¶. Готовий список завантаж як DOCX через вкладку «Файл».']},
 {kind:'symbols-math',title:'Спеціальні символи та рівняння',
  brief:'Створи два окремі документи: у першому встав спеціальні символи, у другому побудуй та відформатуй рівняння. Для зарахування виконай обидві частини.',
  documents:{
   symbols:{name:'Документ 1 · Символи',brief:'Встав у рядок знаки π Σ € ∫ ≈ ∞ § ¼ ± у цьому порядку.',
    directions:['Постав курсор у рядок. Відкрий «Вставлення» → «Символ» → «Інші символи…». Шукай π і Σ у грецькому наборі, € — серед валют, ∫ ≈ ∞ — серед математичних операторів, § ¼ ± — у Latin-1. Для кожного знака вибери його й натисни «Вставити».','Відкрий «Файл» і завантаж DOCX. Потім відкрий документ «Рівняння» над редактором.']},
   equation:{name:'Документ 2 · Рівняння',brief:'Створи рівняння (3x + 7) / 4 = (x − 3)². Ліва частина має бути вертикальним дробом, а права — степенем із верхнім індексом.',
    directions:['На вкладці «Вставлення» натисни «Рівняння». У «Конструкторі формул» вибери «Дріб». У чисельнику запиши 3x + 7, у знаменнику — 4.','Після дробу додай знак рівності. У групі «Структури» відкрий «Індекс → Верхній індекс». В основу введи (x − 3), у верхнє поле — 2.','Виділи рівняння, відкрий «Основне» і задай 16 пт, напівжирне накреслення та фіолетовий колір. Відкрий «Файл» і завантаж окремий DOCX.']}
  }}

];
const fresh=()=>({index:0,done:sim.map(()=>false),finish:false,steps:sim.map(()=>E.fresh())});
const prev=s.scenario?.word08;
let run=fresh();
if(prev&&Array.isArray(prev.steps)){
 run.index=[0,1,2].includes(prev.index)?prev.index:0;
 run.done=run.done.map((_,i)=>prev.done?.[i]===true);run.finish=prev.finish===true&&run.done.every(Boolean);
 run.steps=sim.map((w,i)=>E.restore(w.kind,prev.steps[i]));
}
function saveRun(){s.scenario={...s.scenario,word08:run};save();}
const panel=n('section',null,null,{class:'lw-panel word08-work','data-sim-exercise':'0'});
$('sim-byte-feedback').before(panel);$('rental-next').hidden=true;
const byte=window.CyfroSuccessCard.create({role:'bayt'}),next=byte.querySelector('button');
$('sim-byte-feedback').append(byte);
$('sim-trophy').innerHTML=window.CyfroSimFinish.markup({grade9:true,title:'Майстерню документів пройдено',description:'Ти оформив список, вставив знаки й побудував вертикальний дріб.',skills:[['Список','Рівні та підпункти'],['Символи','Набори знаків'],['Рівняння','Редаговані дроби']]});
function workspace(host,info,state,change,download,reopen){
 const docs=info.documents;
 if(docs){
  n('p',info.brief,host,{class:'note'});
  const selector=n('div',null,host,{class:'practice-choices word08-documents','aria-label':'Вибір документа'});
  for(const [key,doc] of Object.entries(docs)){
   const b=btn(selector,doc.name,()=>{state.doc=key;state.tab='insert';change();reopen();host.querySelector('[data-word08-document="'+key+'"]')?.focus();});
   b.dataset.word08Document=key;b.setAttribute('aria-pressed',String(state.doc===key));
  }
  info={kind:info.kind,title:docs[state.doc].name,...docs[state.doc]};
 }
 const body=n('div',null,host,{class:'word08-workspace'}),task=n('aside',null,body,{class:'word08-task'});
 n('h3',info.title,task);n('p',info.brief,task);
 const guide=n('details',null,task);guide.open=!matchMedia('(max-width:760px)').matches;n('summary','Кроки виконання',guide);
 const list=n('ol',null,guide);info.directions.forEach(x=>n('li',x,list));
 E.mount(body,{kind:info.kind,d:state,change,n,btn,download});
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
 const feedback=n('p','',panel,{class:'note',role:'status',tabindex:'-1'});
 if(!run.done[i])btn(panel,'Перевірити дію',()=>{
  const issues=E.problems(t.kind,state);
  if(issues.length){
   const unchanged=t.kind==='example'?state.levels===null:t.kind==='train-symbols'?state.symbols==='':!state.equation;
   if(!unchanged){s.simErrors=Math.min(1000,s.simErrors+1);s.simRunRetries=Math.min(10000,s.simRunRetries+1);}
   feedback.textContent=issues[0]+(unchanged?' Спробу не враховано.':'');feedback.focus();saveRun();score();dispatch('feedback',{stage:'sim',item:i,status:'error',message:issues[0]});return;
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
window.CyfroWordSimHelp08=()=>{const i=run.index,t=sim[i];
 return run.done[i]?['Завдання зараховано.','Скористайся кнопкою Байта «Далі».',next]:[E.problems(t.kind,run.steps[i])[0]||'Результат готовий до перевірки.',t.directions[0],panel.querySelector('.word07-tools button,.word07-ribbon button')];};
const practice=$('practice'),footer=practice.querySelector('.adventure-footer'),pagerHost=$('practice-pager');
practice.replaceChildren();
n('p','04 / Самостійна робота',practice,{class:'eyebrow'});n('h2','Практика в навчальному редакторі',practice,{tabindex:'-1'});
n('p','Виконай дві роботи в браузері. Почати можна з будь-якої. За потреби завантаж документ як DOCX; завантаження не потрібне для зарахування. Залікова підказка БІПа зменшує результат перевірки на 10 відсоткових пунктів.',practice,{class:'note'});
const chooser=n('div',null,practice,{class:'practice-choices','aria-label':'Вибір практичного завдання'});
const pane=n('section',null,practice,{class:'lw-panel word08-work'});
practice.append(pagerHost,footer);
const states=jobs.map((j,i)=>{let raw=null;try{raw=JSON.parse(s.jobs[i].draft.editor||'null');}catch{}return E.restore(j.kind,raw);});
function saveJob(i){const x=states[i];s.jobs[i].draft.editor=(x.levels||x.symbols||x.equation||x.doc==='equation')?JSON.stringify(x):'';save();}
const buttons=jobs.map((_,i)=>btn(chooser,'Практичне завдання '+(i+1),()=>jobPager.go(i)));
const showJob=i=>{
 pane.dataset.practiceCard=i;
 s.practicePage=i;save();pane.replaceChildren();buttons.forEach((b,k)=>b.setAttribute('aria-pressed',String(i===k)));
 const info=jobs[i],job=s.jobs[i];workspace(pane,info,states[i],()=>saveJob(i),window.CyfroWordExport08.download,()=>showJob(i));
 const status=n('p',job.best===null?'Ще не перевірено.':'Зараховано: '+job.best+'%.',pane,{class:'note',role:'status'});
 if(s.archivedJobBest?.[i]!=null)n('p','Зарахований результат за попередню вправу: '+s.archivedJobBest[i]+'%.',pane,{class:'note'});
 const check=btn(pane,'Перевірити роботу',()=>{
  const problems=E.problems(info.kind,states[i]);
  if(problems.length){status.textContent=problems.join(' ')+' Спробу не витрачено.';dispatch('feedback',{stage:'practice',item:i,status:'error',message:problems[0]});return;}
  if(app.job(i,[{ok:true,label:'Усі вимоги виконано.'}])){job.hint=false;save();score();check.disabled=job.best===100||job.attempts>=3;status.textContent='Зараховано: '+job.best+'%.';dispatch('feedback',{stage:'practice',item:i,status:'success',message:'Роботу перевірено й зараховано.'});if(E.layoutMatch(info.kind,states[i]))window.CyfroAnswer.notice(window.CyfroAnswer.accepted);}
 },true);
 check.disabled=job.best===100||job.attempts>=3;
 btn(pane,'Почати цю чернетку заново',()=>{if(!confirm('Повернути вихідний стан цієї роботи? Зарахований бал залишиться.'))return;states[i]=E.fresh();saveJob(i);showJob(i);pane.querySelector('h3')?.scrollIntoView({block:'nearest'});});
};
const jobPager=A.pager(pagerHost,{count:2,index:s.practicePage,previousLabel:'Попереднє практичне завдання',nextLabel:'Наступне практичне завдання',change:showJob});
window.CyfroWordPracticeHelp08=()=>{const i=s.practicePage,info=jobs[i];return [E.problems(info.kind,states[i])[0]||'Усі умови виконано. Перевір роботу.',(info.directions||info.documents[states[i].doc].directions)[0],pane.querySelector('.word07-tools button,.word07-ribbon button')];};
document.addEventListener('grade9:practice-hint',()=>{s.jobs[s.practicePage].hint=true;save();});
A.theory($('theory-reference'),{index:s.theoryPage,onPage(i){s.theoryPage=i;save();}});
boot();
})();
