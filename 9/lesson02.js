'use strict';
(() => {
 const $=id=>document.getElementById(id), host=$('main-content');
 if(!host?.matches('[data-mission]')||document.documentElement.dataset.grade9Lesson!=='02')return;
 const c=window.CyfroLesson02,A=window.CyfroAdventure,view=window.CyfroLesson02View;
 host.dataset.mission='os';document.title=c.title+' · ЦифроПоміч, 9 клас';
 host.querySelector('.lw-hero h1').textContent=c.title;
 host.querySelector('.lw-hero p').textContent='Пригода 2 · Підготуй навчальний ПК: знайди відомості про систему, перевір сумісність і задокументуй драйвери.';
 document.querySelectorAll('[data-theory-card]').forEach(x=>x.remove());
 $('theory-reference').insertAdjacentHTML('beforeend',view.theory);
 document.querySelectorAll('[data-sim-exercise]').forEach(x=>x.remove());
 $('sim-byte-feedback').insertAdjacentHTML('beforebegin',view.sim);
 for(const el of [...$('practice').children])if(el.id!=='practice-pager'&&!el.matches('.eyebrow,.adventure-footer'))el.remove();
 $('practice-pager').insertAdjacentHTML('beforebegin',view.practice);
 $('rental-next').hidden=true;
 const app=A.open(c),s=app.s;
 const E=(tag,t,parent)=>{const x=document.createElement(tag);if(t)x.textContent=t;parent?.append(x);return x;};
 const save=()=>{if(!app.save())$('storage-note').hidden=false;};
 const dispatch=(name,detail)=>document.dispatchEvent(new CustomEvent('grade9:'+name,{detail}));
 const ds=[
  {name:'NetLink N120',vendor:'NetLink',date:'12.08.2025',ver:'2.4.1'},
  {name:'SoundWave S200',vendor:'SoundWave',date:'04.11.2025',ver:'5.1.0'},
  {name:'PixelView V310',vendor:'PixelView',date:'19.02.2026',ver:'31.0.4'}
 ];
 const driverLabels=['Пристрій','Постачальник','Дата драйвера','Версія'];
 const pc=[['ОС','Windows 11 Pro'],['Версія','24H2'],['Розробник','Microsoft'],['Тип системи','64-розрядна, x64'],['ОЗП','8 ГБ'],['Вільно на диску','32 ГБ']];
 const startup=[['Нотатник класу','Увімкнено'],['Сповіщення школи','Увімкнено'],['Редактор афіш','Вимкнено']];
 const folder='C:\\Windows\\System32\\drivers';
 function screen(root,title,rows){
  root.replaceChildren();E('h4',title,root);
  if(!rows?.length)return;
  const l=E('dl',null,root);for(const [k,v] of rows){E('dt',k,l);E('dd',v,l);}
 }
 let sim=(s.scenario?.lesson02);
 const flags=['cat','props','tab','ticket','pc','req','pkg','project','os','osCopy','auto','autoCopy','saved'];
 const init=()=>Object.fromEntries(flags.map(k=>[k,false]));
 sim=Object.assign(init(),Object.fromEntries(flags.map(k=>[k,sim?.[k]===true])));
 let trophy=s.scenario?.trophy===true&&[sim.ticket,sim.project,sim.saved].every(Boolean),current=0;
 const record=()=>{s.scenario={lesson02:sim,trophy,index:current};save();};
 const status=(i,t,k='info')=>{const x=document.querySelector('[data-os-status="'+i+'"]');x.textContent=t;x.dataset.kind=k;};
 const lab=(i,title,rows)=>screen(document.querySelector('[data-os-screen="'+i+'"]'),title,rows);
 const titles=['Диспетчер пристроїв','Майстерня сумісності','Паспорт шкільного ПК'];
 const done=()=>[sim.ticket,sim.project,sim.saved];
 const explanations=[
  'Ти знайшов відомості про драйвер USB-камери й зберіг їх у заявці. Перед оновленням важливо встановити точну модель і версію драйвера.',
  'Редактор запустився: пакет відповідає Windows і x64, а пам’яті та місця на диску достатньо для цього навчального проєкту.',
  'Паспорт збережено: ти знайшов версію й тип системи, а в автозапуску відрізнив увімкнені записи від вимкнених.'
 ];
 const {score,boot}=window.CyfroGrade9Run({A,c,app,save,dispatch});
 const feedback=(status,message)=>dispatch('feedback',{stage:'sim',item:current,status,message});
 function error(t){
  if(!s.sim[current])app.simulator(current,false);
  s.simRunRetries=Math.min(10000,s.simRunRetries+1);record();score();status(current,t,'error');feedback('error',t);
 }
 function render(){
  const cam=[['Пристрій','USB-камера C40'],['Постачальник','VisionLab'],['Дата драйвера','11.09.2025'],['Версія','3.2.6']];
  if(sim.ticket)lab(0,'Журнал заявки · запис збережено',cam);
  else if(sim.tab)lab(0,'Властивості USB-камери · Драйвер',cam);
  else if(sim.props)lab(0,'Властивості USB-камери',[['Вкладка','Загальні'],['Стан','Камера знайдена. Потрібна перевірка драйвера.']]);
  else if(sim.cat)lab(0,'Камери',[['Пристрій','USB-камера C40']]);
  else lab(0,'Диспетчер пристроїв',[['Категорії','Камери, звукові пристрої']]);
  const requirements=[['ОС і версія','Залежать від пакета: Windows 11 або Linux'],['ОЗП','4 ГБ або більше'],['Місце на диску','2 ГБ або більше']];
  lab(1,sim.project?'Пробний проєкт відкрито':sim.pkg?'Застосовано пакет Windows · x64':'Ноутбук і редактор',
   [...(sim.pc?pc:[]),...(sim.req?requirements:[]),...(sim.project?[['Редактор','Проєкт «Шкільна афіша» відкрито']]:[])]);
  lab(2,sim.saved?'Паспорт ПК · збережено':'Налаштування навчального ПК',[
   ...(sim.os?pc:[]),...(sim.auto?startup:[]),['У паспорті',[sim.osCopy?'ОС':null,sim.autoCopy?'автозапуск':null].filter(Boolean).join(', ')||'Ще немає записів']
  ]);
  status(0,sim.ticket?'Дані про драйвер записано.':sim.tab?'Відомості відкрито. Запиши їх у журнал.':sim.props?'Знайди вкладку «Драйвер».':sim.cat?'Тепер відкрий властивості камери.':'Обери категорію пристрою.');
  status(1,sim.project?'Перевірку роботи виконано.':sim.pkg?'Пакет застосовано. Запусти пробний проєкт.':'Порівняй дані ноутбука й вимоги редактора.');
  status(2,sim.saved?'Паспорт готовий.':'Збери відомості з двох вікон і збережи паспорт.');
  $('sim-activities-count').textContent='Виконано '+done().filter(Boolean).length+' із 3 завдань.';
  document.querySelectorAll('[data-os-action]').forEach(b=>{if(flags.includes(b.dataset.osAction))b.setAttribute('aria-pressed',String(sim[b.dataset.osAction]));});
 }
 const panels=[...document.querySelectorAll('[data-sim-exercise]')];
 $('sim-trophy').innerHTML=window.CyfroSimFinish.markup({grade9:true,title:'Симулятор завершено!',description:'Ти зібрав дані про драйвер, перевірив сумісність редактора й підготував паспорт шкільного ПК.',skills:[['Пристрої','Перевірено драйвер'],['Сумісність','Відкрито пробний проєкт'],['Операційна система','Збережено паспорт ПК']]});
 const byte=window.CyfroSuccessCard.create({role:'bayt'});
 $('sim-byte-feedback').append(byte);
 const next=byte.querySelector('button'),byteText=byte.querySelector('p');
 byteText.setAttribute('role','status');
 function paint(focus=false){
  $('sim').dataset.exercise=String(current);
  panels.forEach((p,i)=>p.hidden=trophy||i!==current);
  $('sim-trophy').hidden=!trophy;
  for(const id of ['sim-pager','sim-activities-count','sim-stage-footer','sim-exercise-title'])$(id).hidden=trophy;
  $('sim-exercise-title').textContent='Завдання '+(current+1)+' із 3 · '+titles[current];
  $('sim-byte-feedback').hidden=trophy||!done()[current];
  if(!trophy&&done()[current]){
   const n=done().findIndex(x=>!x);
   next.textContent=n<0?'Далі: підсумок симулятора →':'Далі: '+titles[n]+' →';
   byteText.textContent=explanations[current];
   if(focus){next.focus({preventScroll:true});byte.scrollIntoView({block:'nearest'});}
  }
  $('sim-retry-count').textContent=s.simRunRetries;$('sim-hint-count').textContent=s.simRunHints;
 }
 let ready=false;
 const pager=A.pager($('sim-pager'),{count:3,index:Number.isInteger(s.scenario?.index)?s.scenario.index:Math.max(0,done().indexOf(false)),previousLabel:'Попереднє завдання',nextLabel:'Наступне завдання',change(i){
  current=i;paint();record();dispatch('rental',0);
  if(ready){const h=$('sim-exercise-title');h.tabIndex=-1;h.focus({preventScroll:true});$('sim').scrollIntoView({block:'start'});}
  ready=true;
 }});
 next.onclick=()=>{const n=done().indexOf(false);if(n>=0){pager.go(n);return;}trophy=true;paint();record();$('sim-trophy-title').focus();};
 $('sim-replay').onclick=()=>{sim=init();trophy=false;s.simRunRetries=0;s.simRunHints=0;render();pager.go(0);paint();record();};
 document.addEventListener('grade9:sim-hint',()=>{s.simRunHints=Math.min(10000,s.simRunHints+1);record();paint();});
 const actions={
  cameras:()=>{sim.cat=true;},
  sound:()=>{if(!sim.ticket)return 'Це звукові пристрої. У заявці йдеться про камеру.';},
  camera:()=>{if(!sim.cat)return 'Спочатку розгорни категорію «Камери».';sim.props=true;},
  driver:()=>{if(!sim.props)return 'Спочатку відкрий властивості USB-камери.';sim.tab=true;},
  'save-driver':()=>{if(!sim.tab)return 'Спочатку прочитай відомості на вкладці «Драйвер».';sim.ticket=true;},
  pc:()=>{sim.pc=true;},requirements:()=>{sim.req=true;},
  'pkg-arm':()=> 'У ноутбука архітектура x64, а цей пакет призначений для Arm64.',
  'pkg-linux':()=> 'Ноутбук працює під Windows, а цей пакет призначений для Linux.',
  'pkg-x64':()=>{if(!sim.pc||!sim.req)return 'Перед вибором пакета відкрий дані ноутбука й вимоги.';sim.pkg=true;},
  run:()=>{if(!sim.pkg)return 'Спочатку застосуй сумісний пакет редактора.';sim.project=true;},
  about:()=>{sim.os=true;},
  'copy-os':()=>{if(!sim.os)return 'Спочатку відкрий «Система → Про систему».';sim.osCopy=true;},
  startup:()=>{sim.auto=true;},
  'copy-start':()=>{if(!sim.auto)return 'Спочатку відкрий «Програми → Автозапуск».';sim.autoCopy=true;},
  submit:()=>{if(!sim.osCopy||!sim.autoCopy)return 'Додай у паспорт відомості з обох вікон, потім збережи.';sim.saved=true;}
 };
 panels.forEach(p=>p.querySelectorAll('[data-os-action]').forEach(b=>b.onclick=()=>{
  if(done()[current])return;
  const msg=actions[b.dataset.osAction]();if(msg)return error(msg);
  render();record();dispatch('rental',0);
  if(done()[current]){if(!s.sim[current])app.simulator(current,true);record();score();paint(true);feedback('success',explanations[current]);}
 }));
 const simHints=[
  ()=>sim.tab?['Запиши відомості в журнал заявки.','Потрібна кнопка «Записати в журнал».','save-driver']:sim.props?['Відкрий вкладку з відомостями драйвера.','Шукай кнопку «Вкладка “Драйвер”».','driver']:sim.cat?['Знайди USB-камеру в категорії.','Відкрий її «Властивості».','camera']:['Почни з категорії пристрою.','Розгорни «Камери», а не «Звукові пристрої».','cameras'],
  ()=>sim.pkg?['Перевір, чи запускається проєкт.','Натисни «Запустити пробний проєкт».','run']:!sim.pc?['Дізнайся, яка система на ноутбуці.','Відкрий «Відомості про ноутбук».','pc']:!sim.req?['Тепер порівняй вимоги програми з даними ПК.','Відкрий «Вимоги редактора».','requirements']:['Зістав назву ОС і архітектуру з написом на пакеті.','Відомості показують Windows 11 і x64.','pkg-x64'],
  ()=>!sim.os?['Відкрий відомості про ОС.','Шукай «Система → Про систему».','about']:!sim.osCopy?['Додай знайдені відомості в паспорт.','Натисни «Додати відомості про ОС».','copy-os']:!sim.auto?['Ще потрібен список автозапуску.','Шукай «Програми → Автозапуск».','startup']:!sim.autoCopy?['Додай стан автозапуску в паспорт.','Натисни «Додати стан автозапуску».','copy-start']:['У паспорті є відомості з обох вікон.','Натисни «Зберегти паспорт ПК».','submit']
 ];
 window.CyfroOSHelp=()=>done()[current]?['Завдання виконано. Перейди далі.','Натисни жовту кнопку під поясненням Байта.',next]:((a)=>[a[0],a[1],panels[current].querySelector('[data-os-action="'+a[2]+'"]')])(simHints[current]());
 render();paint();
 const norm=x=>String(x??'').normalize('NFKC').trim().toLowerCase().replace(/\s+/g,' ');
 const dates=x=>norm(x).replace(/[\/-]/g,'.').replace(/\s/g,'');
 const path=x=>norm(x).replace(/\//g,'\\').replace(/\\+$/,'');
 const criteria=(i,d)=>{
  const r=(ok,label,fix)=>({ok,label,fix});
  if(i===0)return ds.flatMap((device,j)=>[
   r(norm(d[j+'name'])===norm(device.name)&&norm(d[j+'vendor'])===norm(device.vendor),'Рядок '+(j+1)+': назва й постачальник збігаються.','Рядок '+(j+1)+': звір назву й постачальника у властивостях пристрою.'),
   r(dates(d[j+'date'])===device.date&&norm(d[j+'ver'])===device.ver,'Рядок '+(j+1)+': дату й версію записано правильно.','Рядок '+(j+1)+': звір дату та версію драйвера.'),
   r([/мереж|wi.?fi|інтернет|ethernet/i,/звук|аудіо|динамік|навушник/i,/відео|зображ|графік|екран/i][j].test(norm(d[j+'role'])),'Рядок '+(j+1)+': у поясненні є роль пристрою.','Рядок '+(j+1)+': поясни, що допомагає робити цей пристрій.')
  ]);
  const apps=String(d.apps??'').split(/[,;\n]+/).map(norm).filter(Boolean);
  return [
   r(/^windows 11 (pro|професійна)$/.test(norm(d.os))&&norm(d.version)==='24h2'&&norm(d.maker)==='microsoft','ОС, її версію та розробника записано.','Звір назву, версію та розробника у вікні «Про систему».'),
   r(/^64(?:\s*(?:-?\s*розряд\p{L}*|біт\p{L}*|bit))?$/u.test(norm(d.bits))&&/^(x64|amd64|x86-64)$/.test(norm(d.arch)),'Тип системи записано правильно.','Вкажи окремо число бітів і архітектуру.'),
   r(apps.length>=1&&apps.length<=2&&new Set(apps).size===apps.length&&apps.every(a=>startup.slice(0,2).some(([n])=>norm(n)===a)),'Вказано програми з увімкненим автозапуском.','Запиши одну або дві ввімкнені програми. Дві назви розділи комою.'),
   r(path(d.path)===norm(folder),'Шлях вказує на папку, а не на окремий файл.','Перенеси шлях із вікна відомостей, але без назви файла.'),
   r(norm(d.why).split(' ').length>=4&&/суміс|авто|версі|драйвер|архітект|програм|установ|оновл|запуск/.test(norm(d.why)),'У поясненні є зв’язок із роботою ПК.','Поясни одним реченням, навіщо потрібні ці відомості.')
  ];
 };
 const jobs=[...document.querySelectorAll('[data-practice-card]')],choices=[...document.querySelectorAll('[data-practice-go]')];
 const readers={
  ...Object.fromEntries(['net','audio','video'].map((k,i)=>[k,['Властивості · Драйвер',Object.values(ds[i]).map((v,j)=>[driverLabels[j],v])]])),
  info:['Про систему',pc],auto:['Автозапуск',startup],folder:['Файл драйвера',[['Відеоадаптер','PixelView V310'],['Файл',folder+'\\pv310.sys']]]
 };
 function fill(p,j){
  const locked=j.attempts>=3||j.best===100;
  p.querySelectorAll('[data-field]').forEach(f=>{f.value=j.draft[f.dataset.field]??'';f.disabled=locked;});
  p.querySelector('[data-check]').disabled=locked;p.querySelector('[data-clear]').disabled=locked;p.querySelector('[data-hint]').disabled=locked||j.hint;
  p.querySelector('[data-hint-text]').hidden=!j.hint;
  p.querySelector('[data-job-score]').textContent=(j.best===null?'Ще не перевірено':'Найкращий результат: '+j.best+'%')+' · Спроб: '+j.attempts+'/3';
  const f=p.querySelector('[data-job-feedback]');f.replaceChildren();f.hidden=!j.feedback.length;
  if(j.feedback.length){const list=E('ul',null,f);j.feedback.forEach(t=>E('li',t,list));}
 }
 function download(p,j,i){
  const doc=document.implementation.createHTMLDocument('Практичне завдання '+(i+1));doc.documentElement.lang='uk';
  const meta=E('meta',null,doc.head);meta.charset='utf-8';
  E('style','body{font:16px system-ui;margin:2rem}table{border-collapse:collapse;width:100%}th,td{border:1px solid #718797;padding:.5rem;text-align:left}',doc.head);
  E('h1',p.querySelector('h3').textContent,doc.body);
  const table=E('table',null,doc.body),head=E('tr',null,E('thead',null,table)),body=E('tbody',null,table);
  const labels=i?['Поле','Значення']:['Назва пристрою','Постачальник','Дата','Версія','Призначення'];
  labels.forEach(v=>E('th',v,head));
  if(i===0)ds.forEach((_,k)=>{const row=E('tr',null,body);['name','vendor','date','ver','role'].forEach(x=>E('td',j.draft[k+x]??'',row));});
  else p.querySelectorAll('[data-field]').forEach(f=>{const row=E('tr',null,body);E('th',f.closest('label').firstChild.textContent,row);E('td',j.draft[f.dataset.field]??'',row);});
  const u=URL.createObjectURL(new Blob(['<!doctype html>'+doc.documentElement.outerHTML],{type:'text/html;charset=utf-8'}));const a=E('a',null,document.body);a.href=u;a.download='cyfropomich-02-practice-'+(i+1)+'.html';a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),1500);
 }
 jobs.forEach((p,i)=>{
  const j=s.jobs[i];fill(p,j);
  p.querySelectorAll('[data-read]').forEach(b=>{b.setAttribute('aria-pressed','false');b.onclick=()=>{
   p.querySelectorAll('[data-read]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
   screen(p.querySelector('[data-read-screen]'),...readers[b.dataset.read]);
  };});
  p.addEventListener('input',e=>{const k=e.target.dataset.field;if(k){j.draft[k]=e.target.value.slice(0,360);save();}});
  p.querySelector('[data-clear]').onclick=()=>{j.draft={};save();fill(p,j);};
  p.querySelector('[data-hint]').onclick=()=>{j.hint=true;save();fill(p,j);p.querySelector('[data-hint-text]').setAttribute('role','status');};
  p.querySelector('[data-download]').onclick=()=>download(p,j,i);
  p.querySelector('[data-check]').onclick=()=>{
   if(!Object.values(j.draft).some(v=>norm(v))){const f=p.querySelector('[data-job-feedback]');f.hidden=false;f.textContent='Спочатку заповни поля. Спробу не витрачено.';return;}
   const result=criteria(i,j.draft),bad=result.find(x=>!x.ok);
   if(!app.job(i,result))return;
   // The shared engine keeps the best mark; keep every criterion visible for corrections.
   fill(p,j);score();dispatch('feedback',{stage:'practice',item:i,status:bad?'error':'success',message:bad?.fix||'Матеріал пройшов перевірку.'});
  };
 });
 let practiceReady=false;
 const pnav=A.pager($('practice-pager'),{count:jobs.length,index:s.practicePage,previousLabel:'Попередня практична робота',nextLabel:'Наступна практична робота',change(i){
  jobs.forEach((p,j)=>p.hidden=j!==i);choices.forEach((p,j)=>p.setAttribute('aria-pressed',String(j===i)));
  s.practicePage=i;save();dispatch('stage','practice');
  if(practiceReady){const h=jobs[i].querySelector('h3');h.tabIndex=-1;h.focus();}practiceReady=true;
 }});
 choices.forEach((b,i)=>b.onclick=()=>{if(b.getAttribute('aria-pressed')!=='true')pnav.go(i);});
 A.theory($('theory-reference'),{index:s.theoryPage,onPage(i){s.theoryPage=i;save();}});
 boot();
})();
