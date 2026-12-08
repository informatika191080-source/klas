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
 $('rental-next').hidden=true;
 const app=A.open(c),s=app.s;
 const E=(tag,t,parent)=>{const x=document.createElement(tag);if(t)x.textContent=t;parent?.append(x);return x;};
 const save=()=>{if(!app.save())$('storage-note').hidden=false;};
 const dispatch=(name,detail)=>document.dispatchEvent(new CustomEvent('grade9:'+name,{detail}));
 const pc=[['ОС','Windows 11 Pro'],['Версія','24H2'],['Розробник','Microsoft'],['Тип системи','64-розрядна, x64'],['ОЗП','8 ГБ'],['Вільно на диску','32 ГБ']];
 const startup=[['Нотатник класу','Увімкнено'],['Сповіщення школи','Увімкнено'],['Редактор афіш','Вимкнено']];
 const folder='C:\\Windows\\System32\\drivers';
 function screen(root,title,rows){
  root.replaceChildren();E('h4',title,root);
  if(!rows?.length)return;
  const l=E('dl',null,root);for(const [k,v] of rows){E('dt',k,l);E('dd',v,l);}
 }
 let sim=(s.scenario?.lesson02);
 const flags=['cat','soundOpen','props','tab','ticket','pc','req','pkg','project','os','osCopy','auto','autoCopy','saved'];
 const init=()=>({...Object.fromEntries(flags.map(k=>[k,false])),marks:[false,false,false],model:'usb'});
 const prior=sim;
 sim=Object.assign(init(),Object.fromEntries(flags.map(k=>[k,prior?.[k]===true])));
 const savedMarks=Array.isArray(prior?.marks)&&prior.marks.length===3?prior.marks.map(v=>v===true):null;
 sim.marks=savedMarks??[sim.autoCopy,sim.autoCopy,false];
 sim.model=prior?.model==='builtin'&&!sim.ticket?'builtin':'usb';
 let trophy=[sim.ticket,sim.project,sim.saved].every(Boolean),current=0;
 let runScore=[40,50,60,70,80,90,100].includes(s.scenario?.runScore)?s.scenario.runScore:null;
 const record=()=>{s.scenario={...s.scenario,lesson02:sim,trophy,index:current,runScore};save();};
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
  const builtin=sim.model==='builtin',camName=builtin?'Вбудована камера I20':'USB-камера C40';
  const cam=builtin?[['Пристрій',camName],['Постачальник','LensCore'],['Дата драйвера','03.03.2025'],['Версія','2.7.2']]:[['Пристрій',camName],['Постачальник','VisionLab'],['Дата драйвера','11.09.2025'],['Версія','3.2.6']];
  const visible=(key,enabled)=>{document.querySelector('[data-os-action="'+key+'"]').hidden=!enabled;};
  visible('camera',sim.cat&&!sim.soundOpen);visible('built-in',sim.cat&&!sim.soundOpen);
  visible('driver',sim.props);visible('save-driver',sim.tab);
  document.querySelector('[data-os-package-shelf]').hidden=!sim.req;
  visible('run',sim.pkg&&!sim.project);
  if(sim.ticket)lab(0,'Журнал заявки · запис збережено',cam);
  else if(sim.tab)lab(0,'Властивості · '+camName+' · Драйвер',cam);
  else if(sim.props)lab(0,'Властивості · '+camName,[['Вкладка','Загальні'],['Пристрій',camName],['Стан','Відомості про драйвер ще не відкрито.']]);
  else if(sim.soundOpen)lab(0,'Звукові пристрої',[['Виведення','Динаміки кабінету'],['Введення','Мікрофон класу']]);
  else if(sim.cat)lab(0,'Камери',[['Зовнішня камера','USB-камера C40'],['Камера ноутбука','Вбудована камера I20']]);
  else lab(0,'Диспетчер пристроїв',[['Категорії','Камери, звукові пристрої']]);
  const requirements=[['ОС і версія','Залежать від пакета: Windows 11 або Linux'],['ОЗП','4 ГБ або більше'],['Місце на диску','2 ГБ або більше']];
  lab(1,sim.project?'Пробний проєкт відкрито':sim.pkg?'Застосовано пакет Windows · x64':'Ноутбук і редактор',
   [...(sim.pc?pc:[]),...(sim.req?requirements:[]),...(sim.project?[['Редактор','Проєкт «Шкільна афіша» відкрито']]:[])]);
  if(sim.project){
   const w=document.querySelector('[data-os-screen="1"]'),preview=E('figure','',w);preview.className='os-project-preview';
   E('strong','Шкільна афіша',preview);E('figcaption','Пробний проєкт · макет відображається',preview);
  }
  lab(2,sim.saved?'Паспорт ПК · збережено':'Налаштування навчального ПК',[
   ...(sim.os?pc:[]),...(sim.auto?startup:[]),['У паспорті',[sim.osCopy?'ОС':null,sim.autoCopy?'автозапуск':null].filter(Boolean).join(', ')||'Ще немає записів']
  ]);
  status(0,sim.ticket?'Дані про драйвер записано.':sim.tab?'Відомості відкрито. Запиши їх у журнал.':sim.props?'Знайди вкладку «Драйвер».':sim.soundOpen?'Тут звукові пристрої, а не камери.':sim.cat?'Тепер відкрий властивості пристрою із заявки.':'Обери категорію пристрою.');
  status(1,sim.project?'Перевірку роботи виконано.':sim.pkg?'Пакет застосовано. Запусти пробний проєкт.':'Порівняй дані ноутбука й вимоги редактора.');
  status(2,sim.saved?'Паспорт готовий.':sim.auto&&!sim.autoCopy?'Зафіксуй лише записи зі станом «Увімкнено».':'Збери відомості з двох вікон і збережи паспорт.');
  document.querySelector('[data-os-start-evidence]').hidden=!sim.auto;
  document.querySelector('[data-os-action="copy-start"]').hidden=!sim.auto;
  document.querySelectorAll('[data-os-start-item]').forEach((b,i)=>{b.checked=sim.marks[i];b.disabled=sim.saved;});
  $('sim-activities-count').textContent='Виконано '+done().filter(Boolean).length+' із 3 завдань.';
  document.querySelectorAll('[data-os-action]').forEach(b=>{if(flags.includes(b.dataset.osAction))b.setAttribute('aria-pressed',String(sim[b.dataset.osAction]));});
 }
 const panels=[...document.querySelectorAll('[data-sim-exercise]')];
 $('sim-trophy').innerHTML=window.CyfroSimFinish.markup({grade9:true,title:'Симулятор завершено!',description:'Ти зібрав дані про драйвер, перевірив сумісність редактора й підготував паспорт шкільного ПК.',skills:[['Пристрої','Перевірено драйвер'],['Сумісність','Відкрито пробний проєкт'],['Операційна система','Збережено паспорт ПК']]});
 const scoreLine=E('p','');scoreLine.id='os-run-score';scoreLine.setAttribute('aria-live','polite');$('sim-trophy').querySelector('nav').before(scoreLine);
 const scoreRule=E('p','До оцінки йде найкраще повне проходження.');scoreRule.id='os-replay-rule';scoreRule.className='note';$('sim-trophy').querySelector('nav').before(scoreRule);
 $('sim-replay').setAttribute('aria-describedby',scoreRule.id);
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
  scoreLine.textContent=(runScore===null?'':'Це проходження: '+runScore+'%. ')+(s.simBest===null?'':'Найкращий результат: '+s.simBest+'%.');
 }
 let ready=false;
 const pager=A.pager($('sim-pager'),{count:3,index:Number.isInteger(s.scenario?.index)?s.scenario.index:Math.max(0,done().indexOf(false)),previousLabel:'Попереднє завдання',nextLabel:'Наступне завдання',change(i){
  current=i;paint();record();dispatch('rental',0);
  if(ready){const h=$('sim-exercise-title');h.tabIndex=-1;h.focus({preventScroll:true});$('sim').scrollIntoView({block:'start'});}
  ready=true;
 }});
 next.onclick=()=>{const n=done().indexOf(false);if(n>=0){pager.go(n);return;}trophy=true;paint();record();$('sim-trophy-title').focus();};
 $('sim-replay').onclick=()=>{sim=init();trophy=false;runScore=null;s.simRunRetries=0;s.simRunHints=0;render();pager.go(0);paint();record();};
 document.addEventListener('grade9:sim-hint',()=>{s.simRunHints=Math.min(10000,s.simRunHints+1);record();paint();});
 const actions={
  cameras:()=>{sim.cat=true;sim.soundOpen=false;sim.props=false;sim.tab=false;},
  sound:()=>{sim.soundOpen=true;sim.cat=false;sim.props=false;sim.tab=false;},
  camera:()=>{if(!sim.cat)return 'Спочатку розгорни категорію «Камери».';sim.props=true;sim.model='usb';sim.tab=false;},
  'built-in':()=>{if(!sim.cat)return 'Спочатку розгорни категорію «Камери».';sim.props=true;sim.model='builtin';sim.tab=false;},
  driver:()=>{if(!sim.props)return 'Спочатку відкрий властивості USB-камери.';sim.tab=true;},
  'save-driver':()=>{if(!sim.tab)return 'Спочатку прочитай відомості на вкладці «Драйвер».';if(sim.model!=='usb')return 'Журнал не оновлено: вбудована камера не є USB-камерою C40. Звір модель із заявкою.';sim.ticket=true;},
  pc:()=>{sim.pc=true;},requirements:()=>{sim.req=true;},
  'pkg-arm':()=> 'У ноутбука архітектура x64, а цей пакет призначений для Arm64.',
  'pkg-linux':()=> 'Ноутбук працює під Windows, а цей пакет призначений для Linux.',
  'pkg-x64':()=>{if(!sim.pc||!sim.req)return 'Перед вибором пакета відкрий дані ноутбука й вимоги.';sim.pkg=true;},
  run:()=>{if(!sim.pkg)return 'Спочатку застосуй сумісний пакет редактора.';sim.project=true;},
  about:()=>{sim.os=true;},
  'copy-os':()=>{if(!sim.os)return 'Спочатку відкрий «Система → Про систему».';sim.osCopy=true;},
  startup:()=>{sim.auto=true;},
  'copy-start':()=>{if(!sim.auto)return 'Спочатку відкрий «Програми → Автозапуск».';if(!sim.marks[0]||!sim.marks[1]||sim.marks[2])return 'У паспорт додають лише записи, що стартують автоматично. Звір позначки зі станом у вікні.';sim.autoCopy=true;},
  submit:()=>{if(!sim.osCopy||!sim.autoCopy)return 'Додай у паспорт відомості з обох вікон, потім збережи.';sim.saved=true;}
 };
 document.querySelectorAll('[data-os-start-item]').forEach((b,i)=>b.onchange=()=>{if(!sim.auto||sim.saved)return;sim.marks[i]=b.checked;sim.autoCopy=false;render();record();});
 panels.forEach(p=>p.querySelectorAll('[data-os-action]').forEach(b=>b.onclick=()=>{
  if(done()[current])return;
  const msg=actions[b.dataset.osAction]();if(msg)return error(msg);
  render();record();dispatch('rental',0);
  if(done()[current]){
   s.sim[current]=true;
   if(done().every(Boolean)&&runScore===null){runScore=Math.max(40,100-10*s.simRunRetries);s.simBest=Math.max(s.simBest??0,runScore);}
   record();score();paint(true);feedback('success',explanations[current]);
  }
 }));
 const simHints=[
  ()=>sim.tab&&sim.model==='builtin'?['Відкрито іншу модель.','У категорії «Камери» обери USB-камеру C40.','camera']:sim.tab?['Запиши відомості в журнал заявки.','Потрібна кнопка «Записати в журнал».','save-driver']:sim.props?['Відкрий вкладку з відомостями драйвера.','Шукай кнопку «Вкладка “Драйвер”».','driver']:sim.cat?['Знайди USB-камеру в категорії.','Відкрий її «Властивості».','camera']:['Почни з категорії пристрою.','Розгорни «Камери», а не «Звукові пристрої».','cameras'],
  ()=>sim.pkg?['Перевір, чи запускається проєкт.','Натисни «Запустити пробний проєкт».','run']:!sim.pc?['Дізнайся, яка система на ноутбуці.','Відкрий «Відомості про ноутбук».','pc']:!sim.req?['Тепер порівняй вимоги програми з даними ПК.','Відкрий «Вимоги редактора».','requirements']:['Зістав назву ОС і архітектуру з написом на пакеті.','Відомості показують Windows 11 і x64.','pkg-x64'],
  ()=>!sim.os?['Відкрий відомості про ОС.','Шукай «Система → Про систему».','about']:!sim.osCopy?['Додай знайдені відомості в паспорт.','Натисни «Додати відомості про ОС».','copy-os']:!sim.auto?['Ще потрібен список автозапуску.','Шукай «Програми → Автозапуск».','startup']:!sim.autoCopy?['Зістав позначки зі станом кожного запису.','Познач лише два ввімкнені записи й натисни «Додати вибране в паспорт».','copy-start']:['У паспорті є відомості з обох вікон.','Натисни «Зберегти паспорт ПК».','submit']
 ];
 window.CyfroOSHelp=()=>done()[current]?['Завдання виконано. Перейди далі.','Натисни жовту кнопку під поясненням Байта.',next]:((a)=>[a[0],a[1],panels[current].querySelector('[data-os-action="'+a[2]+'"]')])(simHints[current]());
 render();paint();
 window.CyfroLesson02Practice({A,s,app,save,score,dispatch,pc,startup,folder});
 A.theory($('theory-reference'),{index:s.theoryPage,onPage(i){s.theoryPage=i;save();}});
 boot();
})();
