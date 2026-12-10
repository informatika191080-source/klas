'use strict';
(()=>{
if(document.documentElement.dataset.grade9Lesson!=='07')return;
const $=id=>document.getElementById(id),A=window.CyfroAdventure,c=window.CyfroText07,app=A.open(c),s=app.s;
const save=()=>{if(!app.save())$('storage-note').hidden=false;};
const dispatch=(name,detail)=>document.dispatchEvent(new CustomEvent('grade9:'+name,{detail}));
const {score,boot}=window.CyfroGrade9Run({A,c,app,save,dispatch});
function n(tag,value,parent,attrs={}){
 const e=document.createElement(tag);if(value!==null)e.textContent=value;
 for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);
 parent?.append(e);return e;
}
const btn=(p,t,fn,primary=false)=>{const b=n('button',t,p,{class:primary?'btn':'navbtn',type:'button'});b.onclick=fn;return b;};
const main=$('main-content');main.dataset.mission='text-documents';
main.querySelector('.lw-hero h1').textContent=c.title;
main.querySelector('.lw-hero p').textContent='Пригода 7 · Редагуй документ, розглянь його об’єкти й порівняй формати в навчальному редакторі.';
document.title=c.title+' · ЦифроПоміч, 9 клас';
document.querySelectorAll('[data-theory-card],[data-sim-exercise]').forEach(el=>el.remove());
c.cards.forEach(([title,diagram,intro,points,example,source])=>{
 const t=n('template',null,$('theory-reference'),{'data-theory-card':''}),f=t.content;
 n('h2',title,f);
 const figure=n('figure',null,f),scheme=n('section',null,figure,{class:'word07-scheme',role:'img','aria-label':diagram});
 const parts=diagram.split(/ (→|·|\+|≠) /);
 for(let i=0;i<parts.length;i+=2){
  const row=n('p',null,scheme,{class:'word07-scheme-step'});
  if(i)n('span',' '+parts[i-1]+' ',row,{class:'word07-scheme-connector','aria-hidden':'true'});
  n('span',parts[i],row);
 }
 if(title.includes('зорієнтуватися'))n('img',null,figure,{src:'word-window.svg',width:'520',height:'380',alt:'Навчальна схема вікна: вкладки й стрічка вгорі, документ посередині, рядок стану внизу.',class:'word07-window'});
 const article=n('div',null,f);
 n('p',intro,article);
 n('h3','Що варто знати',article);
 const list=n('ul',null,article);
 for(const [label,body] of points){
  const item=n('li',null,list);
  n('b',label+'. ',item);
  item.append(document.createTextNode(body));
 }
 if(source){
  const link=n('a','Інтерфейс Microsoft Word: офіційні зображення',article,{class:'word07-reference',href:source});
  link.setAttribute('aria-label','Інтерфейс Microsoft Word: офіційні зображення');
  if(title.includes('зорієнтуватися'))n('a','Відкрити реальний знімок стрічки',article,{class:'word07-reference',href:'https://support.microsoft.com/uk-ua/word/media/word-365-ribbon-description-example.png'});
 }
 const sample=n('p',null,article,{class:'note'});
 n('b','Розібраний приклад. ',sample);sample.append(document.createTextNode(example));
});
const E=window.CyfroTextEditor07;
const titles=['Виділи зразок абзацу','Знайди об’єкт і його властивості','Відкрий дві області одного файла'];
const prompts=[
 'На аркуші знайди абзац «У випуску є короткі інтерв’ю…». Виділи весь абзац і зроби його напівжирним. Заголовок не змінюй.',
 'Клацни безпосередньо в таблиці розкладу на аркуші. У властивостях звір кількість рядків і стовпців, включно з рядком заголовків.',
 'Підготуй одночасний перегляд початку й кінця одного файла: розділи вікно, у верхній області залиш початок, нижню прокрути в кінець.'
];
const tips=[
 'Постав курсор у потрібний абзац. Виділи весь текст цього абзацу мишею або Ctrl+A всередині нього. Далі: «Основне» → «Шрифт» → «Ж».',
 'Клацни в клітинці таблиці на аркуші або сфокусуй її й натисни Enter. Відкриється панель властивостей.',
 'На вкладці «Подання» обери «Розділити», а потім «На початок» у верхній області та «У кінець» у нижній.'
];
const explanations=[
 'Ти відформатував потрібний об’єкт, не змінюючи слів.',
 'Таблиця має 3 рядки й 2 стовпці. Властивості залежать від вибраного об’єкта.',
 'Ти бачиш початок і кінець того самого документа в окремих областях.'
];
const s0=s.scenario?.text07;
const fresh=()=>({index:0,steps:Array.from({length:3},E.defaults),done:[false,false,false],finish:false,bestRun:null});
let run=fresh();
if(s0&&Array.isArray(s0.steps)&&[0,1,2].includes(s0.index)){
 run={index:s0.index,steps:run.steps.map((_,i)=>E.restore(s0.steps[i])),done:run.done.map((_,i)=>s0.done?.[i]===true),finish:s0.finish===true,bestRun:Number.isInteger(s0.bestRun)?s0.bestRun:null};
}
const saveRun=()=>{s.scenario={...s.scenario,text07:run};save();};
const panel=n('section',null,null,{class:'lw-panel word07-lab','data-sim-exercise':'0'});
$('sim-byte-feedback').before(panel);$('rental-next').hidden=true;
const byte=window.CyfroSuccessCard.create({role:'bayt'}),next=byte.querySelector('button');
$('sim-byte-feedback').append(byte);
$('sim-trophy').innerHTML=window.CyfroSimFinish.markup({grade9:true,title:'Майстерню документів пройдено',description:'Ти навчився вибирати об’єкти, перевіряти їхні властивості та працювати з двома областями документа.',skills:[['Форматування','Вибір абзацу'],['Об’єкти','Властивості таблиці'],['Подання','Розділене вікно']]});
const simInfo=n('p','',null,{class:'note'});$('sim-trophy').querySelector('nav').before(simInfo);
function simRender(){
 const i=run.index,d=run.steps[i],final=run.finish,done=run.done[i],remaining=run.done.indexOf(false);
 $('sim').dataset.exercise=i;panel.dataset.simExercise=i;
 $('sim-activities-count').textContent='У цьому проходженні виконано '+run.done.filter(Boolean).length+' із 3.';
 $('sim-exercise-title').textContent='Завдання '+(i+1)+' із 3 · '+titles[i];
 $('sim-retry-count').textContent=s.simRunRetries;$('sim-hint-count').textContent=s.simRunHints;
 simInfo.textContent=(run.bestRun===null?'':'Це проходження: '+run.bestRun+'%. ')+(s.simBest===null?'':'Найкращий результат: '+s.simBest+'%.');
 for(const id of ['sim-pager','sim-activities-count','sim-stage-footer','sim-exercise-title'])$(id).hidden=final;
 panel.hidden=final;$('sim-trophy').hidden=!final;$('sim-byte-feedback').hidden=final||!done;
 byte.querySelector('p').textContent=explanations[i];
 next.textContent=remaining===-1?'Далі: підсумок симулятора →':'Далі: '+titles[remaining]+' →';
 panel.replaceChildren();
 if(final)return;
 const workspace=n('div',null,panel,{class:'word07-workspace'});
 const task=n('aside',null,workspace,{class:'word07-task','aria-label':'Умова завдання'});
 n('h4','Завдання',task);n('p',prompts[i],task);
 E.mount(workspace,{n,btn,d,update:saveRun,kind:'sim'+(i+1)});
 const feedback=n('p','',panel,{class:'note word07-feedback',role:'status',tabindex:'-1'});
 if(!done)btn(panel,'Перевірити дію',()=>{
  const areas=[...panel.querySelectorAll('.word07-scroll')];
  const changed=d.docs[0].find(b=>b.id==='middle');
  const sameWords=changed?.text===E.master.find(b=>b.id==='middle').text;
  const titleUnchanged=JSON.stringify(d.docs[0][0])===JSON.stringify(E.master[0]);
  const ok=i===0?Boolean(changed?.bold&&sameWords&&titleUnchanged):i===1?d.selected==='schedule':d.split&&areas.length===2&&areas[0].scrollTop<2&&areas[1].scrollTop>20;
  if(ok){
   run.done[i]=s.sim[i]=true;
   if(run.done.every(Boolean)){run.bestRun=Math.max(40,100-10*s.simRunRetries);s.simBest=Math.max(s.simBest??0,run.bestRun);}
   saveRun();score();simRender();next.focus({preventScroll:true});
  }else{
   s.simErrors=Math.min(1000,s.simErrors+1);s.simRunRetries=Math.min(10000,s.simRunRetries+1);$('sim-retry-count').textContent=s.simRunRetries;
   feedback.textContent=tips[i];feedback.focus({preventScroll:true});saveRun();score();
  }
  dispatch('feedback',{stage:'sim',item:i,status:ok?'success':'error',message:ok?explanations[i]:tips[i]});
 },true);
}
const simPager=A.pager($('sim-pager'),{count:3,index:run.index,previousLabel:'Попереднє завдання',nextLabel:'Наступне завдання',change(i){run.index=i;saveRun();simRender();dispatch('rental',0);}});
$('sim-replay').onclick=()=>{run=fresh();s.simRunRetries=0;s.simRunHints=0;simPager.go(0);score();};
next.onclick=()=>{const i=run.done.indexOf(false);if(i<0){run.finish=true;saveRun();simRender();$('sim-trophy-title').focus();}else simPager.go(i);};
document.addEventListener('grade9:sim-hint',()=>{s.simRunHints=Math.min(10000,s.simRunHints+1);$('sim-hint-count').textContent=s.simRunHints;saveRun();});
window.CyfroTextSimHelp07=()=>run.done[run.index]?['Завдання зараховано.','Скористайся жовтою кнопкою Байта.',next]:[prompts[run.index],tips[run.index],panel.querySelector('.word07-ribbon button')];
const jobs=[
 {
  title:'Досліди об’єкти та формати файла',
  intro:'Відкрий навчальний зразок «вправа 2.1-1». Розглянь, як вихідний документ і його копії зберігають вміст та оформлення.',
  steps:[
   'Клацни кожен об’єкт прямо на аркуші: заголовок, основний абзац, таблицю та ілюстрацію. На панелі «Властивості об’єкта» зафіксуй їхні параметри.',
   'Файл → «Зберегти як»: вибери формат і створи копію. Повтори для DOCX, TXT, ODT, RTF та PDF. Порівняй розміри в списку копій.',
   'Переглянь кожну копію. Знайди, у якій ілюстрація й оформлена таблиця зникли. Запиши, чим різняться вигляд і розмір копій.',
   'Повернися до документа. На вкладці «Подання» перемкни всі три режими й запиши, який найзручніший для тебе та чому.'
  ],
  fields:[['format','У копії якого формату не залишилося ілюстрації й оформленої таблиці?'],['size','Наведи два формати, їхні фактичні розміри в байтах і коротке пояснення, чому копії можуть мати різний розмір.'],['appearance','Опиши, що сталося з таблицею й рисунком після перетворення.'],['mode','Який режим ти б обрав чи обрала та для якої роботи?']]
 },
 {
  title:'Розділи вікно та порівняй два документи',
  intro:'Створи «вправу 2.1-2» на основі першого файла й порівняй два зразки, як у настільному текстовому процесорі.',
  steps:[
   'У «Поданні» розділи вікно «вправи 2.1-1». Пересунь межу поділу. Скористайся обома областями: прокрути або перейди до початку й кінця.',
   'На аркуші виділи перший абзац. На «Основне» натисни «Копіювати». Постав курсор у кінець тексту й натисни «Вставити». Потім скопіюй початковий останній абзац і встав його перед заголовком. Стрілки під аркушем переносять курсор у початок і кінець.',
   'У «Файл» завантаж результат як «вправа 2.1-2.docx». Повернися до «Подання» і в списку вікон перейди до «вправи 2.1-3», а потім до «вправи 2.1-4».',
   'Відкрий два документи поруч. Прокрути разом, зміни масштаб одного документа, вимкни синхронне прокручування і знову прокрути один із них.'
  ]
 }
];
const work=$('practice'), pagerHost=$('practice-pager');
for(let el=work.querySelector('h2').nextElementSibling;el&&el!==pagerHost;){const old=el;el=el.nextElementSibling;old.remove();}
const workIntro=n('p','Дві роботи в навчальному редакторі. У залік ідуть обидві. Підказка БІПа для роботи зменшує її результат на 10 відсоткових пунктів.',null);
pagerHost.before(workIntro);
const jobNav=n('div',null,null,{class:'word07-job-nav',role:'group','aria-label':'Практичні завдання'});
pagerHost.before(jobNav);
const panes=jobs.map((job,i)=>{const section=n('section',null,null,{'data-practice-card':i,class:'lw-panel word07-lab'});pagerHost.before(section);return section;});
let jobDraft=s.jobs.map(j=>E.restore(j.draft.text07));
const saveJob=i=>{s.jobs[i].draft.text07=jobDraft[i];save();};
const checks=i=>{
 const d=jobDraft[i], valid=(ok,label,fix)=>({ok:Boolean(ok),label,fix});
 if(i===0)return [
  valid(d.seen.length===4,'Зафіксовано чотири об’єкти.','Зафіксуй властивості всіх чотирьох об’єктів.'),
  valid(d.saved.length===5,'Створено всі п’ять копій.','Створи всі п’ять форматів.'),
  valid(d.opened.length===5,'Переглянуто всі копії.','Відкрий кожну копію з переліку.'),
  valid(d.modes.length===3,'Перевірено три режими.','Перемкни всі три режими в «Поданні».'),
  valid(/(?:^|[^\p{L}])(?:txt|тхт|текстов(?:ий|ому))(?:$|[^\p{L}])/iu.test(d.reflections.format||''),'Розпізнано простий текст.','Звір, який формат лишив тільки текст.'),
  valid(['size','appearance','mode'].every(k=>(d.reflections[k]||'').trim().length>=12),'Записано спостереження для вчителя.','Додай три осмислені спостереження; зміст перевіряє вчитель.')
 ];
 const o=d.docs[0], first=o.find(b=>b.id==='first'),last=o.find(b=>b.id==='last');
 return [
  valid(d.flags.splitScroll&&d.splitAt!==50,'Перевірено обидві області й змінено межу.','Зміни межу й прокрути окремо в обох областях.'),
  valid(d.copyStart&&d.copyEnd&&o.length===E.master.length+2&&o[0].id.startsWith('copy-')&&o.at(-1).id.startsWith('copy-')&&o[0].text===last.text&&o.at(-1).text===first.text&&first.text===E.text1.text&&last.text===E.text2.text,'Копії на правильних місцях.','На початку має бути копія останнього абзацу, у кінці — копія першого. Не стирай оригінали.'),
  valid(d.flags.exported,'Створено вихідний файл.','Завантаж «вправа 2.1-2.docx».'),
  valid(d.flags.switched&&d.pair,'Перемкнуто документи й відкрито їх поруч.','Перемкни документи й залиш відкритий перегляд поруч.'),
  valid(d.flags.syncScroll&&!d.sync&&d.flags.independent,'Перевірено синхронне й окреме прокручування.','Прокрути разом, вимкни синхронізацію і прокрути лише один документ.'),
  valid(d.flags.zoomed,'Змінено масштаб одного файла.','Зміни масштаб одного з двох документів.')
 ];
};
const jobButtons=jobs.map((job,i)=>btn(jobNav,'Завдання '+(i+1),()=>jobPager.go(i)));
function drawJob(i){
 const host=panes[i],job=jobs[i],d=jobDraft[i],j=s.jobs[i];host.replaceChildren();
 const workspace=n('div',null,host,{class:'word07-workspace'});
 const task=n('aside',null,workspace,{class:'word07-task','aria-label':'Умова практичної роботи'});
 n('h3',job.title,task);n('p',job.intro,task);
 const directions=n('details',null,task);directions.open=!matchMedia('(max-width: 850px)').matches;
 n('summary','Кроки виконання',directions);
 const list=n('ol',null,directions,{class:'word07-instructions'});job.steps.forEach(step=>n('li',step,list));
 E.mount(workspace,{n,btn,d,update:()=>saveJob(i),kind:'work'+(i+1)});
 if(job.fields){
  const fieldset=n('fieldset',null,host,{class:'word07-reflections'});
  n('legend','Спостереження',fieldset);
  for(const [k,label] of job.fields){
   const field=n('label',label,fieldset,{class:'practice-field'});
   const t=n('textarea',null,field,{maxlength:'400',rows:'2','data-word-reflection':k});t.value=d.reflections[k]||'';t.oninput=()=>{d.reflections[k]=t.value;saveJob(i);};
  }
 }
 const feedback=n('div',null,host,{class:'word07-results',role:'status'});
 function report(){
  feedback.replaceChildren();
  if(j.best===null)return;
  n('strong','Найкращий результат: '+j.best+'% · використано '+j.attempts+' із 3 перевірок.',feedback);
  const list=n('ul',null,feedback);j.feedback.forEach(x=>n('li',x,list));
 }
 report();
 const row=n('div',null,host,{class:'word07-job-nav'});
 const submit=btn(row,'Перевірити роботу',()=>{
  const criteria=checks(i);
  if(!criteria.every(c=>c.ok)){
   feedback.replaceChildren();
   n('p','Робота ще не готова. Спробу не витрачено.',feedback);
   const list=n('ul',null,feedback);criteria.filter(c=>!c.ok).forEach(c=>n('li',c.fix,list));
   dispatch('feedback',{stage:'practice',item:i,status:'error',message:criteria.find(c=>!c.ok).fix});return;
  }
  if(app.job(i,criteria)){score();report();submit.disabled=j.best===100||j.attempts>=3;dispatch('feedback',{stage:'practice',item:i,status:'success',message:'Дії зараховано. Вільні відповіді переглядає вчитель.'});}
 },true);
 submit.disabled=j.best===100||j.attempts>=3;
 if(i===1)btn(row,'Почати вправу заново',()=>{
  if(!window.confirm('Відновити вихідні документи цієї вправи? Найкращий бал не зміниться.'))return;
  jobDraft[i]=E.defaults();saveJob(i);drawJob(i);panes[i].querySelector('h3').tabIndex=-1;panes[i].querySelector('h3').focus();
 });
}
function showJob(i){
 s.practicePage=i;save();
 panes.forEach((p,j)=>{p.hidden=j!==i;jobButtons[j].setAttribute('aria-pressed',String(j===i));});
}
panes.forEach((_,i)=>drawJob(i));
const jobPager=A.pager(pagerHost,{count:2,index:s.practicePage,previousLabel:'Попередня практична робота',nextLabel:'Наступна практична робота',change:showJob});
window.CyfroTextPracticeHelp07=()=>{
 const i=s.practicePage,m=checks(i).find(x=>!x.ok);
 return [m?.fix||'Усі умови виконано. Перевір роботу.',jobs[i].steps[i===0?0:1],panes[i].querySelector('.word07-ribbon button')];
};
document.addEventListener('grade9:practice-hint',()=>{s.jobs[s.practicePage].hint=true;save();});
A.theory($('theory-reference'),{index:s.theoryPage,onPage(i){s.theoryPage=i;save();}});
boot();
})();
