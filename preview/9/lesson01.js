'use strict';
(()=>{
const A=window.CyfroAdventure,c=window.CyfroLesson01,$=id=>document.getElementById(id);
const app=A.open(c),s=app.s;
const save=()=>{if(!app.save())$('storage-note').hidden=false;};
const dispatch=(type,detail)=>document.dispatchEvent(new CustomEvent('grade9:'+type,{detail}));
function node(tag,txt,parent,cls){const el=document.createElement(tag);if(txt)el.textContent=txt;if(cls)el.className=cls;if(parent)parent.append(el);return el;}
function score(){
 const g=app.grade();
 $('grade9-live-score').textContent=A.heading(g);
 ['sim','quiz','practice'].forEach((k,i)=>{$('g9-part-'+k).textContent=A.weights[k]+'% · '+A.value([g.s,g.t,g.p][i]);});
 $('g9-pending').textContent=A.pending(g);
 $('result-heading').textContent='Результат пригоди: '+(!g.has?'ще не оцінено':(g.final?'':'поточний ')+g.mark+' із 12 балів');
 $('result-success').hidden=!g.final;
 A.result($('adventure-result'),g,s,c);
 const done={theory:s.theory,...g.complete,progress:g.final};
 const count=Object.values(done).filter(Boolean).length;
 $('adventure-section-count').textContent='9 клас · '+count+' із 5 розділів';
 document.querySelectorAll('[data-route]').forEach((b,i)=>{b.textContent=(done[b.dataset.route]?'✓ ':'')+(i+1)+'. '+A.labels[b.dataset.route];});
}
const controls=['rental-scan','rental-save','rental-send'];
const good=[
 'Бірку зчитано: B-017. Сканер передав код програмі. Журнал поки не змінився.',
 'Повернення записано: велосипед доступний, час 14:12. Кількість вільних велосипедів зросла з 1 до 2.',
 'Готово! Відвідувач отримав квитанцію. Ти зібрав дані, оновив журнал і передав підтвердження.'
];
const pending=['Спочатку зчитай бірку: без номера система не знає, який запис оновити.','Спочатку запиши повернення в журнал: квитанція підтверджує лише зареєстровану дію.'];
let step=s.rentalStep;let attempting=!s.sim.every(Boolean);
function rentalRender(){
 s.rentalStep=step;const done=step===3;
 $('rental-scan-output').textContent=step>=1?'B-017 · код отримано':'Ще не зчитано';
 $('rental-state').textContent=step>=2?'Доступний':'У прокаті';
 $('rental-time').textContent=step>=2?'14:12':'—';
 $('rental-available').textContent=step>=2?'2':'1';
 $('rental-record').dataset.returned=String(step>=2);
 $('rental-receipt').dataset.issued=String(done);
 $('rental-receipt-text').textContent=done?'№ R-017 · B-017 · повернено о 14:12. Дякуємо!':'Квитанцію ще не видано.';
 $('rental-reset').hidden=step===0;
 controls.forEach((id,i)=>{const c=document.querySelector('[data-rental-card="'+i+'"]');c.dataset.state=i<step?'done':i===step?'active':'pending';if(i===step)c.setAttribute('aria-current','step');else c.removeAttribute('aria-current');$(id).dataset.rentalCurrent=String(i===step);});
 $('rental-feedback').textContent=step?good[step-1]:'Почни зі стійки: зчитай бірку велосипеда.';
 $('rental-feedback').dataset.kind=step?'success':'info';
 dispatch('rental',step);
}
controls.forEach((id,i)=>$(id).addEventListener('click',()=>{
 if(i!==step){
  const msg=i<step?'Цю дію вже виконано; повторний натиск не створює зайвого запису.':pending[step===0?0:1];
  $('rental-feedback').textContent=msg;$('rental-feedback').dataset.kind='error';
  if(step<3&&i>step){if(attempting){app.simulator(step,false);score();}dispatch('feedback',{stage:'sim',item:step,status:'error',message:msg});}return;
 }
 step++;s.rentalStep=step;
 if(attempting)app.simulator(i,true);
 rentalRender();save();score();
 dispatch('feedback',{stage:'sim',item:i,status:'success',message:good[i]});
}));
$('rental-reset').addEventListener('click',()=>{step=0;attempting=!s.sim.every(Boolean);if(attempting)s.simErrors=0;rentalRender();save();$('rental-scan').focus();});
rentalRender();
const inv=[["Windows 11","Керує пристроями й запускає програми","операційн|системн","пристро|комп’ютер|комп'ютер|компютер|запуск|ресурс"],["Google Chrome","Відкриває вебсторінки","браузер|приклад","брауз|веб|сайт|інтернет"],["Paint","Створює та редагує малюнки","графіч|приклад","зображ|малю|графіч"],["Безпека у Windows","Виявляє загрози для пристрою","служб|захист|антивірус|системн","захист|вірус|загроз|безпек|шкідлив"],["Microsoft Excel","Виконує обчислення за формулами та будує діаграми","таблич|приклад","таблиц|обчисл|діаграм|формул"],["7-Zip","Пакує та розпаковує файли","архів|служб|системн","архів|паков|стис|запак"],["Microsoft Word","Допомагає оформлювати текстові документи","текстов|приклад","текст|документ"],["VLC Media Player","Відтворює звук і відео","програвач|приклад|медіа","відео|звук|аудіо|медіа"]];
const lic=[["Windows 11 (попередньо встановлена)","Переглянь умови попередньо встановленої копії. Шукай зв’язок дозволу з пристроєм.","https://www.microsoft.com/en-us/useterms","oem|оем|попередньо встанов","пристро|обладнан|ноутбук|попередньо"],["7-Zip","Перевір назву основної ліцензії та чи дозволено змінювати код за її умовами.","https://www.7-zip.org/license.txt","lgpl|вільн|відкрит","lgpl|змін|код|пошир"],["LibreOffice","На сторінці ліцензій знайди умови для основного коду. Запиши назву або поясни дозвіл.","https://www.libreoffice.org/about-us/licenses/","mpl|mozilla|вільн|відкрит","mpl|mozilla|код|змін|пошир"],["Google Chrome","Звір умови самого Chrome, а не відкритого проєкту Chromium.","https://www.google.com/chrome/terms/","пропрієтар|закрит|власниць|freeware|безоплат|безкоштов","chromium|власниць|пропрієтар|код|змін|умов"]];

const read=(d,k)=>typeof d[k]==='string'?d[k].trim():'';
const has=(d,...keys)=>keys.every(k=>/[А-Яа-яІіЇїЄєҐґA-Za-z0-9]{2}/.test(read(d,k)));
function validEntry(d,k,pattern){return new RegExp(pattern,'iu').test(read(d,k));}
function criterion(ok,label,fix){return {ok,label,fix};}
function checks(i){
 const d=s.jobs[i].draft;
 if(i===0)return [
  criterion(has(d,'org','data','people','purpose'),'Опис установи має всі частини.','Додай дані, користувачів і мету вибраної установи.'),
  criterion(has(d,'device','app','records','users'),'У таблиці є приклади чотирьох складових.','Додай приклади до всіх чотирьох рядків таблиці.'),
  criterion(has(d,'in-who','in-what','out-who','out-what'),'Схема має два підписані напрямки.','Додай, хто й що передає до системи, а також хто й що від неї отримує.')
 ];
 return [
  ...inv.map(([n,_,t,p],k)=>criterion(validEntry(d,'i'+k+'t',t)&&validEntry(d,'i'+k+'p',p),n+': тип і призначення розпізнано.',n+': звір тип і призначення.')),
  ...lic.map(([n,_,u,t,p],k)=>criterion(validEntry(d,'l'+k+'t',t)&&validEntry(d,'l'+k+'p',p),n+': тип і доказ розпізнано.',n+': звір тип ліцензії й запиши конкретну ознаку з умов.'))
 ];
}
function flow(){
 const d=s.jobs[0].draft, el=$('practice-flow');el.replaceChildren();
 node('p',(read(d,'in-who')||'Користувач')+' → '+(read(d,'in-what')||'дані')+' → Інформаційна система',el);
 node('p','Інформаційна система → '+(read(d,'out-what')||'дані')+' → '+(read(d,'out-who')||'Користувач'),el);
}
function fill(i){
 const root=document.querySelector('[data-practice-card="'+i+'"]'),j=s.jobs[i],locked=j.attempts>=3||j.best===100;
 root.querySelectorAll('[data-field]').forEach(x=>{x.value=read(j.draft,x.dataset.field);x.disabled=locked;});
 root.querySelector('[data-check]').disabled=locked;root.querySelector('[data-clear]').disabled=locked;root.querySelector('[data-hint]').disabled=locked||j.hint;
 root.querySelector('[data-hint-text]').hidden=!j.hint;
 root.querySelector('[data-job-score]').textContent=(j.best===null?'Ще не перевірено':'Найкращий результат: '+j.best+'%')+' · Спроб: '+j.attempts+'/3';
 const fb=root.querySelector('[data-job-feedback]');fb.replaceChildren();fb.hidden=!j.feedback.length;
 if(j.feedback.length){const ul=node('ul',null,fb);j.feedback.forEach(x=>node('li',x,ul));}
 if(i===0)flow();
}
function download(n){
 const d=s.jobs[n===1?0:1].draft;
 const get=k=>read(d,k);
 const build=(tag,children)=>'<'+tag+'>'+children+'</'+tag+'>';
 const esc=x=>String(x).replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[m]);
 const table=(header,rows)=>build('table',build('thead',build('tr',header.map(x=>build('th',esc(x))).join('')))+build('tbody',rows.map(x=>build('tr',x.map(y=>build('td',esc(y))).join(''))).join('')));
 const title='Вправа 1.'+n;let body='';
 if(n===1)body=build('h2',esc(get('org')))+['data','people','purpose'].map((key,i)=>build('p',build('b',['Дані: ','Користувачі: ','Мета: '][i])+esc(get(key)))).join('')+table(['Складова','Приклад'],[['Обладнання',get('device')],['Програми',get('app')],['Дані',get('records')],['Користувачі',get('users')]])+build('h2','Схема обміну даними')+build('p',esc(get('in-who')+' → '+get('in-what')+' → Інформаційна система'))+build('p',esc('Інформаційна система → '+get('out-what')+' → '+get('out-who')));
 if(n===2)body=table(['Програма','Тип ПЗ','Призначення'],inv.map(([name],i)=>[name,get('i'+i+'t'),get('i'+i+'p')]));
 if(n===3)body=table(['Програма','Тип ліцензії','Обґрунтування'],lic.map(([name],i)=>[name,get('l'+i+'t'),get('l'+i+'p')]));
 const html='<!doctype html><html lang="uk"><meta charset="utf-8"><title>'+title+'</title><style>body{font:16px system-ui;margin:2rem;color:#162649}td,th{border:1px solid #879ab8;padding:.5rem;text-align:left}table{border-collapse:collapse;max-width:100%}</style><h1>'+title+'</h1>'+body+'</html>';
 const url=URL.createObjectURL(new Blob([html],{type:'text/html;charset=utf-8'}));
 const a=node('a',null,document.body);a.href=url;a.download=title+'.html';a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
document.querySelectorAll('[data-practice-card]').forEach((root,i)=>{
 const j=s.jobs[i];fill(i);
 root.addEventListener('input',e=>{const x=e.target;if(!x.dataset.field)return;j.draft[x.dataset.field]=x.value.slice(0,360);if(i===0)flow();save();});
 root.querySelector('[data-clear]').onclick=()=>{j.draft={};save();fill(i);};
 root.querySelector('[data-hint]').onclick=()=>{j.hint=true;save();fill(i);};
 root.querySelectorAll('[data-download]').forEach(b=>b.onclick=()=>download(Number(b.dataset.download)));
 root.querySelector('[data-check]').onclick=()=>{
  if(!Object.values(j.draft).some(v=>String(v).trim())){const fb=root.querySelector('[data-job-feedback]');fb.hidden=false;fb.textContent='Спершу заповни хоча б частину чернетки. Спробу не витрачено.';return;}
  const result=checks(i);if(!app.job(i,result))return;save();fill(i);score();
  dispatch('feedback',{stage:'practice',item:i,status:result.every(x=>x.ok)?'success':'error',message:result.find(x=>!x.ok)?.fix||'Матеріал пройшов перевірку.'});
 };
});
try{
 const prior=JSON.parse(localStorage.getItem(c.oldKey)||'null');const a=$('previous-work');
 if(prior&&(prior.quiz||prior.practice||prior.drafts?.some(x=>x?.trim()))){a.hidden=false;node('b','Попередня пробна версія',a);node('p','Старі тестові результати не перераховано за новими завданнями. Попередні дані залишилися в цьому браузері.',a);
  if(prior.quiz||prior.practice)node('p','Старий тест: '+(prior.quiz?prior.quiz.filter(Boolean).length+' із 4':'—')+'. Стара практика: '+(prior.practice?prior.practice.filter(Boolean).length+' із 4':'—')+'.',a);
  if(prior.drafts?.some(x=>x?.trim())){const d=node('details',null,a);node('summary','Моя попередня чернетка',d);prior.drafts.filter(x=>typeof x==='string'&&x.trim()).forEach(x=>node('p',x,d));}
 }
}catch{}
function route(focus=false){
 const hash=location.hash.slice(1),id=A.routes.includes(hash)?hash:'theory';
 for(const r of A.routes)$(r).hidden=r!==id;
 document.querySelectorAll('button[data-route]').forEach(b=>{const current=b.dataset.route===id;b.classList.toggle('active',current);if(current)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');});
 if(focus)$(id).querySelector('h2').focus();
 s.opened=true;s.tab=id;if(id==='theory')s.theory=true;save();score();dispatch('stage',id);
}
document.querySelectorAll('button[data-route]').forEach(b=>b.addEventListener('click',()=>{if(location.hash==='#'+b.dataset.route)route(true);else location.hash=b.dataset.route;}));
window.addEventListener('hashchange',()=>route(true));A.quiz(app,c,$('quiz-body'),score,save);route();
})();