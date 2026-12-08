/* Lesson 05 · two independent, browser-only museum slide workspaces. */
(function(){
'use strict';
const labels=['Перші автори','Перший випуск','Інформаційна технологія','Для чого це сьогодні'];
const fields=['authors','year','technology','today'];
const cases=[
 {title:'VisiCalc: числа в клітинках',product:'VisiCalc',brief:'Підготуй для виставки слайд про програму, яка допомогла людям рахувати в електронних таблицях. Досліди джерело, перевір, що відбувається після зміни числа, і розмісти докази на слайді.',source:'Ден Бріклін · історія VisiCalc',url:'https://www.danbricklin.com/visicalc.htm',history:'Ідею електронної таблиці запропонував Ден Бріклін. Разом із Бобом Франкстоном вони створили VisiCalc. Програму представили у 1979 році.',
  clue:'У моделі змінюється комірка B3, а підсумок відповідає сумі B2 і B3. Так сучасні таблиці допомагають, наприклад, обчислити загальну вартість покупок.',
  evidence:{authors:'Ден Бріклін і Боб Франкстон',year:'1979 рік',technology:'Опрацювання чисел в електронних таблицях',today:'Сучасна таблиця підраховує загальну вартість покупок',other:'У музеї поруч стоїть принтер'}},
 {title:'PowerPoint: історія на слайдах',product:'PowerPoint',brief:'Підготуй другий експонат про презентації. Перегорни слайд у маленькому переглядачі: побачиш, як поєднуються заголовок, схема й пояснення. Потім збереш власний слайд із доказів.',source:'Роберт Ґаскінс · історія PowerPoint',url:'https://www.robertgaskins.com/',history:'Ідею PowerPoint і розробку очолив Роберт Ґаскінс. Першу версію розробляли Денніс Остін і Том Радкін у Forethought. PowerPoint вийшов для Macintosh у 1987 році.',
  clue:'Під час перегляду заголовки, зображення та підписи змінюються як частини слайда. Сьогодні презентації допомагають показувати схеми на уроках і пояснювати проєкти.',
  evidence:{authors:'Роберт Ґаскінс, Денніс Остін і Том Радкін',year:'1987 рік',technology:'Подання інформації через мультимедійні презентації',today:'Презентація показує й пояснює проєкт класу',other:'Екран у залі стоїть біля дверей'}}
];
const order=['year','today','other','authors','technology'];
const weights=[1,.7,.4];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const index=(x,limit)=>Number.isInteger(x)&&x>=0&&x<limit?x:0;
const fresh=()=>({read:false,tried:false,demo:0,picked:'',slots:['','','',''],valid:false,notice:''});
function clean(raw){
 return {work:index(raw?.work,2),tasks:cases.map((_,i)=>{
  const r=raw?.tasks?.[i],s=fresh();
  if(!r||typeof r!=='object')return s;
  s.read=r.read===true;s.tried=r.tried===true;
  s.demo=index(r.demo,2);
  const avail=k=>k==='other'||
    (s.read&&(k==='authors'||k==='year'))||(s.tried&&(k==='technology'||k==='today'));
  const used=new Set();
  s.slots=s.slots.map((_,i)=>{const k=r.slots?.[i];if(!order.includes(k)||!avail(k)||used.has(k))return '';used.add(k);return k;});
  s.picked=order.includes(r.picked)&&avail(r.picked)?r.picked:'';
  s.valid=r.valid===true&&s.slots.every((k,kidx)=>k===fields[kidx]);
  s.notice=typeof r.notice==='string'?r.notice.slice(0,255):'';
  return s;
 })};
}
function data(s){return s.systemsPractice||(s.systemsPractice=clean());}
function started(s){return data(s).tasks.some(t=>t.read||t.tried||t.slots.some(Boolean));}
const button=(action,label,attrs='',style='navbtn')=>'<button class="'+style+'" type="button" data-isp="'+action+'" '+attrs+'>'+esc(label)+'</button>';
const pressed=b=>'aria-pressed="'+Boolean(b)+'"';
const available=(t,k)=>k==='other'||(t.read&&['authors','year'].includes(k))||(t.tried&&['technology','today'].includes(k));
function visual(i,t,interactive=false){
 const c=cases[i];
 return '<article class="isp-slide" aria-label="Попередній перегляд слайда"><header><span>З історії інформаційних технологій</span><h3>'+esc(c.product)+'</h3></header><dl>'+labels.map((label,n)=>{
  const wording=c.evidence[t.slots[n]]||'Додай доказ';
  return '<div><dt>'+label+'</dt><dd>'+(interactive?button('place-'+n,wording,'aria-label="'+esc(label+': '+wording)+'"'):esc(wording))+'</dd></div>';
 }).join('')+'</dl>'+(t.read?'<footer>Джерело: <a href="'+esc(c.url)+'" target="_blank" rel="noopener noreferrer">'+esc(c.source)+'</a></footer>':'')+'</article>';
}
function model(i,t){
 if(i===0)return '<div class="isp-device"><table><caption>Навчальна таблиця покупок</caption><thead><tr><th scope="col">Рядок</th><th scope="col">A · Покупка</th><th scope="col">B · Вартість</th></tr></thead><tbody><tr><th scope="row">2</th><td>Папір</td><td>20 грн</td></tr><tr><th scope="row">3</th><td>Олівці</td><td>'+ (t.demo?'15':'10') +' грн</td></tr><tr><th scope="row">4</th><td>Разом <small>=B2+B3</small></td><td><strong>'+ (t.demo?'35':'30') +' грн</strong></td></tr></tbody></table></div>'+button('demo',t.demo?'Повернути 10 грн':'Змінити вартість олівців на 15 грн');
 return '<div class="isp-device isp-deck-view"><small>Навчальна презентація · '+(t.demo?'2 / 2':'1 / 2')+'</small><strong>'+(t.demo?'Як росте рослина':'Мій дослід')+'</strong>'+(t.demo?'<span aria-label="Від насінини до паростка">Насінина → Паросток</span><span>Для росту потрібна вода.</span>':'<span>Підготував клас</span>')+'</div>'+button('demo',t.demo?'Назад до титулу':'Відкрити наступний слайд');
}
function render(s){
 const draft=data(s),i=draft.work,t=draft.tasks[i],c=cases[i],j=s.jobs[i],locked=j.best===100||j.attempts>=weights.length;
 const all=draft.tasks.every(x=>x.valid);
 return '<section class="lw-panel isp" data-isp-workspace><h2>Майстерня музейних слайдів</h2><p>Виконай дві окремі роботи. У кожній досліди матеріали та створи слайд для виставки. Можна почати з будь-якої.</p><div class="actions isp-switch" aria-label="Практичні завдання">'+cases.map((a,n)=>button('work-'+n,'Практичне завдання '+(n+1),pressed(i===n))).join('')+'</div>'+
 '<h3>'+esc(c.title)+'</h3><p>'+esc(c.brief)+'</p><div class="isp-columns"><section class="isp-sources"><h4>1. Досліди матеріали</h4><div class="isp-detail">'+button('read',t.read?'Історичне джерело відкрито':'Відкрити історичне джерело',t.read?'disabled':'')+(t.read?'<p>'+esc(c.history)+' <a href="'+esc(c.url)+'" target="_blank" rel="noopener noreferrer">Відкрити першоджерело ↗</a></p>':'')+'</div><div class="isp-detail"><h5>Випробуй модель</h5>'+model(i,t)+(t.tried?'<p>'+esc(c.clue)+'</p>':'')+'</div></section>'+
 '<section><h4>2. Змонтуй слайд</h4><p>Натисни картку доказу, а тоді місце на слайді. Щоб прибрати доказ, натисни його місце без вибраної картки.</p><div class="actions isp-pool" aria-label="Картки доказів">'+order.filter(k=>!t.slots.includes(k)&&available(t,k)).map(k=>button('pick-'+k,c.evidence[k],pressed(t.picked===k))).join('')+'</div><p class="tiny">'+(t.picked?'Вибрано: '+esc(c.evidence[t.picked]):'Відкриті докази з’являються тут.')+'</p>'+visual(i,t,true)+'</section></div>'+
 '<div class="isp-result"><h4>3. Перевір і збережи</h4><p role="status" aria-live="polite">'+esc(t.notice)+'</p><p>'+(j.best===null?'Ще не перевірено.':'Найкращий результат: '+j.best+'%.')+' Спроб: '+j.attempts+'/3.</p>'+
 '<div class="actions">'+button('check',locked?'Перевірити для тренування':'Перевірити слайд','','btn')+button('reset','Почати слайд заново')+(t.valid?button('export','Завантажити цей слайд (HTML)'):'')+(all?button('deck','Завантажити обидва слайди (HTML)'):'')+'</div><p class="tiny">Роботи мають однакову вагу. Для кожної є три оцінювані спроби: 100%, 70% і 40%. Чернетка та найкращий результат залишаються після оновлення сторінки.</p></div></section>';
}
const exportCss='*{box-sizing:border-box}body{font:16px/1.5 system-ui,sans-serif;color:#17376b;background:#edf5ff;margin:0;padding:clamp(12px,4vw,36px)}main{max-width:960px;margin:auto}.isp-slide{background:#fff;border:2px solid #b8d8f1;border-radius:18px;overflow:hidden;margin:1rem 0}.isp-slide header{background:#12497a;color:white;padding:20px}.isp-slide h3{font-size:2rem;margin:0}.isp-slide dl{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,230px),1fr));gap:.75rem;padding:0 1rem}.isp-slide dl>div{background:#eaf5ff;padding:.75rem;border-radius:.5rem}.isp-slide dd{margin:0}.isp-slide dt{font-weight:700}.isp-slide footer{padding:0 1rem 1rem}@media print{body{background:white}.isp-slide{break-inside:avoid}}';
function exportSlides(draft,n){
 const slides=n===null?[0,1]:[n];
 const html='<!doctype html><html lang="uk"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>З історії інформаційних технологій</title><style>'+exportCss+'</style><body><main><h1>З історії інформаційних технологій</h1>'+slides.map(i=>visual(i,draft.tasks[i])).join('')+'</main></body></html>';
 const blob=new Blob([html],{type:'text/html;charset=utf-8'}),url=URL.createObjectURL(blob),a=document.createElement('a');
 a.href=url;a.download=n===null?'istoriia-it.html':n===0?'visicalc.html':'powerpoint.html';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);
}
function bind(main,s,{save,redraw}){
 const workspace=main.querySelector('[data-isp-workspace]');if(!workspace)return;
 workspace.addEventListener('click',e=>{
  const target=e.target.closest('button[data-isp]');if(!target||!workspace.contains(target))return;
  const a=target.dataset.isp,draft=data(s);let i=draft.work,t=draft.tasks[i],j=s.jobs[i];
  const focus=act=>Array.from(document.querySelectorAll('[data-isp]')).find(b=>b.dataset.isp===act&&!b.disabled)?.focus({preventScroll:true});
  const done=(act=a)=>{save();redraw();focus(act);};
  if(/^work-[01]$/.test(a)){draft.work=+a.slice(-1);done();return;}
  if(a==='read'){t.read=true;done('demo');return;}
  if(a==='demo'){t.demo=1-t.demo;t.tried=true;done();return;}
  if(a==='reset'){draft.tasks[i]=fresh();draft.tasks[i].notice='Розпочато нову чернетку. Оцінка й кількість використаних спроб збережені.';done('read');return;}
  if(a==='export'&&t.valid){exportSlides(draft,i);return;}
  if(a==='deck'&&draft.tasks.every(t=>t.valid)){exportSlides(draft,null);return;}
  if(a.startsWith('pick-')){
   const k=a.slice(5);
   if(!order.includes(k)||!available(t,k)||t.slots.includes(k))return;
   t.picked=t.picked===k?'':k;t.notice='';done();return;
  }
  if(/^place-[0-3]$/.test(a)){
   const n=+a.slice(-1);if(t.picked){t.slots[n]=t.picked;t.picked='';}else t.slots[n]='';
   t.notice='';t.valid=false;done();return;
  }
  if(a==='check'){
   if(!t.read||!t.tried){t.notice='Спочатку відкрий історичне джерело й виконай дію в навчальній моделі. Спробу не витрачено.';done();return;}
   if(t.slots.some(k=>!k)){t.notice='Додай по одному доказу в усі чотири місця на слайді. Спробу не витрачено.';done();return;}
   const missed=labels.filter((_,n)=>t.slots[n]!==fields[n]),hits=fields.length-missed.length;
   t.valid=!missed.length;
   if(j.best!==100&&j.attempts<weights.length){const result=Math.max(0,Math.round(25*hits*weights[j.attempts])-(j.hint?10:0));j.attempts++;j.best=Math.max(j.best??0,result);}
   t.notice=t.valid?'Слайд готовий до виставки. Його можна завантажити.':'Поміняй докази в місцях: '+missed.join(', ')+'. Правильно: '+hits+' із 4.';
   done();
  }
 });
}
function help(s){
 const {work,tasks}=data(s),t=tasks[work];
 if(!t.read)return 'Відкрий історичне джерело. Знайди імена людей та рік, коли з’явилася програма.';
 if(!t.tried)return work===0?'Зміни вартість олівців і порівняй підсумок до та після.':'Перегорни навчальний слайд і поміть, які його елементи передають інформацію.';
 if(t.valid)return 'Цей слайд готовий. Можеш завантажити його або відкрити друге практичне завдання.';
 if(t.picked)return 'Тепер вибери місце для цього доказу на слайді. Імена, рік, спосіб роботи та приклад використання мають різні місця.';
 return 'Вибери доказ і розмісти його на слайді. Одна картка описує зал музею, а не програму: залиш її поза слайдом.';
}
window.CyfroSystemsPractice={clean,render,bind,started,help};
}());
