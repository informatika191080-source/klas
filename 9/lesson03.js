'use strict';
(() => {
const $=id=>document.getElementById(id), host=$('main-content');
if(!host?.matches('[data-mission]')||document.documentElement.dataset.grade9Lesson!=='03')return;
const c=window.CyfroLesson03,A=window.CyfroAdventure,app=A.open(c),s=app.s;
const save=()=>{if(!app.save())$('storage-note').hidden=false;};
const dispatch=(name,detail)=>document.dispatchEvent(new CustomEvent('grade9:'+name,{detail}));
const {score,boot}=window.CyfroGrade9Run({A,c,app,save,dispatch});
const E=(tag,t,parent)=>{const el=document.createElement(tag);if(t)el.textContent=t;parent?.append(el);return el;};
const button=(label,key)=>'<button type="button" class="navbtn" data-install-action="'+key+'">'+label+'</button>';
host.dataset.mission='install';
document.title=c.title+' · ЦифроПоміч, 9 клас';
host.querySelector('.lw-hero h1').textContent=c.title;
host.querySelector('.lw-hero p').textContent='Пригода 3 · Досліди навчальний ПК: підготуй програму до роботи, перевір засоби Windows і відрізни ярлик від установленої програми.';
document.querySelectorAll('[data-theory-card]').forEach(x=>x.remove());
$('theory-reference').insertAdjacentHTML('beforeend',c.cards.map(([title,flow,rule,example],i)=>{
const words=flow.split(/\s[→↔↗]\s/);
const art='<svg class="systems-diagram" viewBox="0 0 420 180" role="img" aria-label="'+flow+'"><rect x="1" y="1" width="418" height="178" rx="16" fill="'+(i%2?'#e8fbf3':'#eaf5ff')+'" stroke="#afccec"/>'+
words.map((word,j)=>'<rect x="44" y="'+(17+j*55)+'" width="332" height="35" rx="8" fill="#fff" stroke="#527fa9"/><text x="210" y="'+(40+j*55)+'" text-anchor="middle">'+word+'</text>'+(j+1<words.length?'<path d="M210 '+(54+j*55)+'v13m-5-5 5 5 5-5" fill="none" stroke="#285d8f" stroke-width="2"/>':'')).join('')+'</svg>';
return '<template data-theory-card><h2>'+title+'</h2><figure>'+art+'</figure><div><p>'+rule+'</p><p class="note"><b>Приклад.</b> '+example+'</p></div></template>';
}).join(''));
const components=['Клієнт TFTP','Прості служби TCP/IP','Засіб створення документів XPS (Microsoft)'];
const freshPdf=()=>({step:0,checked:false,enable:false,printer:'',confirm:false,folder:'downloads',filename:''});
const freshSetup=()=>({phase:'plan',package:'',extra:true});
const titles=['Установи й перевір Recuva','Створи PDF засобами Windows','Видали програму, збережи файл'];
const prompts=[
 'Мета: встанови Recuva на навчальному ПК. Спочатку склади план, потім виконай його. Потрібен пакет від видавця, без додаткових програм. Перевір запуск без сканування.',
 'Мета: збережи «Пам’ятку класу» як PDF у навчальних «Документах» і перевір, що файл відкривається.',
 'Мета: видали з навчального ПК тільки програму «Нарис 2.4». Програму «Нарис Перегляд» і файл «Шкільна афіша.png» залиш. Афішу відкриєш наприкінці, щоб перевірити, що файл збережено.'
];
const planCards={
 source:'Звірити видавця та вимоги пакета Windows x64',
 get:'Завантажити перевірений пакет Windows x64',
 start:'Відкрити завантажений інсталятор',
 options:'У майстрі зняти пропозицію встановити додаткову програму',
 install:'Підтвердити встановлення й дочекатися завершення',
 run:'Відкрити Recuva, перевірити запуск і закрити вікно',
 ad:'Завантажити пакет із рекламного банера',
 arm:'Вибрати пакет Windows Arm64, бо він теж 64-розрядний',
 scan:'Запустити сканування диска для перевірки встановлення'
};
const order=['source','get','start','options','install','run'];
const firstBank=['options','scan','get','arm','install','ad','run','source','start'];
const samePlan=cards=>cards.length===order.length&&cards.every((k,i)=>k===order[i]);
const installPackageIds=['arm','x64','mirror'];
const explain=[
 'Recuva з’явилася у списку програм і відкрилася. Ти вибрав сумісний пакет від видавця, не встановив зайвого ПЗ і не запускав сканування.',
 'Ти знайшов причину, увімкнув потрібний засіб Windows і відкрив готовий PDF. Файл створено без паперового друку й без змін інших компонентів.',
 'Програму «Нарис 2.4» видалено зі списку. Файл «Шкільна афіша.png» залишився на робочому столі та відкривається.'
];
const state=s.scenario?.install03||{};
const fresh=()=>({bank:[...firstBank],plan:[],selected:'',setup:freshSetup(),pdf:freshPdf(),fileView:'desktop',removed:false,target:'',done:[false,false,false]});
let data=fresh();
if([2,3,4,5,6].includes(state.version)){
 const keys=[...(Array.isArray(state.bank)?state.bank:[]),...(Array.isArray(state.plan)?state.plan:[])];
 if(keys.length===firstBank.length&&new Set(keys).size===keys.length&&keys.every(k=>firstBank.includes(k))){
  data.bank=state.bank.slice();data.plan=state.plan.slice();
 }
 data.done=data.done.map((_,i)=>state.done?.[i]===true);
 data.selected=keys.includes(state.selected)?state.selected:'';
 if(state.version>=6&&state.setup&&samePlan(data.plan)){
  const m=state.setup;
  if(['catalog','downloads','wizard','apps','running','finished'].includes(m.phase)&&
     (m.phase==='catalog'||m.package==='x64')&&(m.phase==='finished')===data.done[0]){
   data.setup={phase:m.phase,package:installPackageIds.includes(m.package)?m.package:'',extra:m.extra!==false};
  }
 }
 if(state.version>=4&&state.pdf){
  const p=state.pdf;
  data.pdf.step=Number.isInteger(p.step)&&p.step>=0&&p.step<4?p.step:0;
  data.pdf.checked=p.checked===true;data.pdf.enable=p.enable===true;
  data.pdf.printer=['paper','pdf'].includes(p.printer)?p.printer:'';
  data.pdf.confirm=p.confirm===true;
  data.pdf.folder=p.folder==='documents'?'documents':'downloads';
  data.pdf.filename=typeof p.filename==='string'?p.filename.slice(0,75):'';
 }else if(state.version===3&&data.done[1]&&state.pdf?.file===true){
  data.pdf={step:3,checked:true,enable:true,printer:'pdf',confirm:true};
 }
 data.fileView=['desktop','list','confirm','document'].includes(state.fileView)?state.fileView:'desktop';
 data.removed=data.done[2]||state.removed===true;
 if(!data.removed&&data.fileView==='document')data.fileView='desktop';
 data.target=['nar','view','archive'].includes(state.target)?state.target:'';
}else{
 data.done=[6,4,4].map((n,i)=>state.steps?.[i]===n);
 if(data.done[0]){data.plan=[...order];data.bank=firstBank.filter(k=>!order.includes(k));}
 if(data.done[2]){data.removed=true;data.fileView='document';}
}
const done=()=>data.done;
// A saved complete run has a summary even if the learner left before pressing Byte's Next.
let current=0,trophy=done().every(Boolean);
const record=()=>{s.scenario={install03:{version:6,...data,index:current,trophy}};save();};
document.querySelectorAll('[data-sim-exercise]').forEach(x=>x.remove());
$('sim-byte-feedback').insertAdjacentHTML('beforebegin',titles.map((t,i)=>'<section class="lw-panel" data-sim-exercise="'+i+'" hidden><p class="install-objective">'+prompts[i]+'</p><div class="g9-lab install-workspace"><div class="os-screen" data-install-screen tabindex="-1"></div><div class="actions" data-install-tools></div><p class="note" data-install-feedback role="status"></p></div></section>').join(''));
const panels=[...document.querySelectorAll('[data-sim-exercise]')];
$('sim-exercise-title').insertAdjacentHTML('afterend','<div class="actions" id="install-replay-actions" hidden><button type="button" class="navbtn" id="install-task-replay" hidden>Повторити це завдання</button><button type="button" class="navbtn" id="install-replay">Пройти ще раз</button></div>');
$('rental-next').hidden=true;
$('sim-trophy').innerHTML=window.CyfroSimFinish.markup({grade9:true,title:'Симулятор завершено!',description:'Підсумок роботи з програмами й засобами навчального ПК.',skills:[['Інсталяція','Результат зараховано'],['Засоби Windows','Друк до PDF'],['Деінсталяція','Програму видалено, файл відкривається']]});
const byte=window.CyfroSuccessCard.create({role:'bayt'}),next=byte.querySelector('button');
$('sim-byte-feedback').append(byte);byte.querySelector('p').setAttribute('role','status');
function screen(root,title,rows){
 root.replaceChildren();E('h4',title,root);const list=E('dl','',root);
 rows.forEach(([label,value])=>{E('dt',label,list);E('dd',value,list);});
}
const nav=(label,key)=>button(label,key);
const row=(i,vals)=>[featureNames[i],vals[i]?'Увімкнено':'Вимкнено'];
function renderPlan(root,box){
 const lists=['bank','plan'];
 root.innerHTML='<div class="install-board">'+lists.map(k=>{
  const title=k==='bank'?'Банк карток':'Порядок інсталяції';
  return '<section class="install-column"><h4 id="install-'+k+'">'+title+'</h4><ol data-install-list="'+k+'" aria-labelledby="install-'+k+'">'+data[k].map((id)=>'<li data-install-card="'+id+'" draggable="'+!done()[0]+'"><button class="install-card" type="button" data-install-action="pick:'+id+'" aria-pressed="'+(data.selected===id)+'" '+(done()[0]?'disabled':'')+'><span aria-hidden="true">⠿</span> '+planCards[id]+'</button></li>').join('')+'<li class="install-drop-end" data-install-end="'+k+'">'+(data[k].length?'Кінець списку':'Перетягни картку сюди')+'</li></ol></section>';
 }).join('')+'</div>';
 if(!done()[0]){
  const at=data.plan.indexOf(data.selected);const move=(name,key,ok)=>nav(name,key).replace('<button ','<button '+(ok?'':'disabled '));
  box.innerHTML=move('Додати до плану','move:plan',data.bank.includes(data.selected))+move('До банку','move:bank',at>=0)+move('Вище','up',at>0)+move('Нижче','down',at>=0&&at<data.plan.length-1)+nav('Перевірити план','check-plan');
 }
}
const pdfSteps=['Перевірити друк','Увімкнути засіб','Зберегти PDF','Відкрити файл'];
const pdfButton=(label,key)=>nav(label,key).replace('class="navbtn"','class="btn"');
const pdfLabels=['Microsoft Print to PDF · зберігає у файл PDF','Принтер кабінету · друкує на папері'];
function renderSteps(root,labels,step,complete,title){
 const road=E('ol','',root);road.className='install-pdf-steps';road.dataset.count=String(labels.length);road.setAttribute('aria-label',title);
 labels.forEach((label,i)=>{
  const li=E('li','',road);E('span',String(i+1),li);E('strong',label,li);
  if(i<step||complete)li.dataset.complete='true';
  if(i===step&&!complete)li.setAttribute('aria-current','step');
 });
}
const installSteps=['План','Пакет','Майстер','Перевірка'];
const installPackages=[
 ['arm','Recuva · Windows Arm64','Видавець: Piriform · Для ПК з ARM-процесором'],
 ['x64','Recuva · Windows x64','Видавець: Piriform · Для 64-розрядної Windows на Intel або AMD'],
 ['mirror','Recuva · Windows x64 (реклама)','Видавця пакета не підтверджено · Сторонній сайт']
];
const installStep=()=>data.setup.phase==='plan'?0:['catalog','downloads'].includes(data.setup.phase)?1:data.setup.phase==='wizard'?2:3;
function renderInstaller(root,box){
 const m=data.setup;
 root.replaceChildren();
 renderSteps(root,installSteps,installStep(),done()[0]&&m.phase!=='plan','Маршрут інсталяції Recuva');
 if(done()[0]&&m.phase==='plan'){
  const archive=E('div','',root);archive.className='install-pdf-window';
  screen(archive,'План зараховано раніше',[['Поступ збережено','Натисни «Повторити це завдання», щоб випробувати інсталяцію у новому симуляторі.']]);return;
 }
 if(m.phase==='plan'){
  const body=E('div','',root);
  E('h4','План перед роботою з ПК',body);
  E('p','Перетягни потрібні картки в план у правильному порядку. Зайві залиш у банку. Або обери картку та скористайся кнопками переміщення.',body);
  const grid=E('div','',body);renderPlan(grid,box);return;
 }
 const desktop=E('div','',root);desktop.className='install-desktop';
 const bar=E('header','',desktop);E('strong','Навчальний ПК · Windows 10 x64',bar);
 const statebar=E('dl','',desktop);statebar.className='install-evidence';
 const installed=['apps','running','finished'].includes(m.phase);
 [['Завантаження',m.phase==='catalog'?'Порожньо':'recuva-setup-x64.exe'],['Установлені програми',installed?'Є Recuva':'Recuva немає']].forEach(([label,value])=>{
  const item=E('div','',statebar);E('dt',label,item);E('dd',value,item);
 });
 const label={catalog:'Браузер · пакети Recuva',downloads:'Провідник · Завантаження',wizard:'Майстер · Recuva Setup',apps:'Windows · Програми та засоби',running:'Recuva · Майстер відновлення',finished:'Windows · Програми та засоби'}[m.phase];
 const frame=E('section','',desktop);frame.className='install-pdf-window';
 E('h4',label,frame);
 function localButtons(html){const row=E('div','',frame);row.className='actions install-in-window';row.innerHTML=html;}
 if(m.phase==='catalog'){
  E('p','Параметри ПК: процесор Intel, Windows 10 x64. Обери пакет від видавця.',frame);
  const choices=E('fieldset','',frame);E('legend','Доступні пакети',choices);
  for(const [id,name,desc] of installPackages){
   const lab=E('label','',choices);lab.className='install-toggle install-option';const input=E('input','',lab);
   input.type='radio';input.name='recuva-source';input.dataset.setupPackage=id;input.checked=m.package===id;
   const copy=E('span','',lab);E('strong',name,copy);E('small',desc,copy);
  }
  localButtons(pdfButton('Завантажити вибраний пакет','setup:download'));return;
 }
 if(m.phase==='downloads'){
  const table=E('ul','',frame);table.className='install-files';
  const packageFile=E('li','',table);packageFile.innerHTML=nav('recuva-setup-x64.exe','setup:open-installer');
  E('li','Пам’ятка.txt · текстовий документ',table);
  E('p','Пакет з’явився в папці. Програма ще не встановлена. Відкрий файл інсталятора.',frame);
  return;
 }
 if(m.phase==='wizard'){
  E('p','Видавець: Piriform · Програма: Recuva · Платформа: Windows x64',frame);
  const lab=E('label','',frame);lab.className='install-toggle';const input=E('input','',lab);
  input.type='checkbox';input.dataset.setupExtra='true';input.checked=m.extra;
  lab.append(' Додати пробну програму «Очищувач»');
  E('p','На навчальному ПК потрібна тільки Recuva.',frame);
  localButtons(pdfButton('Установити','setup:install')+nav('Скасувати','setup:cancel'));return;
 }
 if(m.phase==='running'){
  E('p','Вікно Recuva відкрилося. Для перевірки достатньо запуску: дані шукати не потрібно.',frame);
  localButtons(nav('Почати сканування','setup:scan')+pdfButton('Закрити Recuva','setup:close'));return;
 }
 const list=E('ul','',frame);list.className='install-files';
 for(const item of ['Архіватор «Пакунок»','Нарис Перегляд','Recuva · Piriform'])E('li',item,list);
 if(m.phase==='apps'){
  E('p','Recuva з’явилася у списку встановлених програм. Перевір, чи відкривається вона.',frame);
  localButtons(pdfButton('Запустити Recuva','setup:launch'));return;
 }
 E('p','Перевірку завершено: Recuva є у списку, відкрилася і закрита. Сканування не запускалося, додаткову програму не встановлено.',frame);
}
function setupAction(key){
 const m=data.setup;
 if(m.phase==='catalog'&&key==='setup:download'){
  if(!m.package)return feedback('Спочатку обери пакет за вимогами навчального ПК.');
  if(m.package==='arm')return feedback('Файл не завантажено: пакет Arm64 не підходить ПК з Intel. Звір архітектуру в описі пакета.','error');
  if(m.package==='mirror')return feedback('Файл не завантажено: на рекламному сайті не підтверджено видавця. Звір джерело пакета із заявкою.','error');
  m.phase='downloads';return feedback('Пакет збережено. У списку програм ще немає Recuva.');
 }
 if(m.phase==='downloads'&&key==='setup:open-installer'){m.phase='wizard';m.extra=true;return feedback();}
 if(m.phase==='wizard'&&key==='setup:cancel'){m.phase='downloads';return feedback('Майстер закрито. Пакет залишився, а програма ще не встановлена.');}
 if(m.phase==='wizard'&&key==='setup:install'){
  if(m.extra)return feedback('Встановлення не розпочато: вибрано ще й «Очищувач», якого немає в заявці. Перевір налаштування майстра.','error');
  m.phase='apps';return feedback('Установлено лише Recuva. Звір запис у списку програм і перевір запуск.');
 }
 if(m.phase==='apps'&&key==='setup:launch'){m.phase='running';return feedback();}
 if(m.phase==='running'&&key==='setup:scan')return feedback('Сканування не запущено. Ця перевірка має підтвердити лише те, що програма відкрилася.','error');
 if(m.phase==='running'&&key==='setup:close'){m.phase='finished';return feedback('','success');}
}

function renderFeatures(root,box){
 const p=data.pdf;
 if(done()[1]&&p.step!==3){
  screen(root,'Друге завдання вже зараховано',[['Нова вправа','Щоб виконати новий алгоритм, натисни «Повторити це завдання».']]);
  return;
 }
 root.replaceChildren();
 renderSteps(root,pdfSteps,p.step,done()[1],'Алгоритм друку до PDF');
 const card=E('div','',root);card.className='install-pdf-window';
 E('h4',done()[1]?'Результат · Пам’ятка класу.pdf':'Крок '+(p.step+1)+' із 4. '+pdfSteps[p.step],card);
 if(done()[1]){
  const preview=E('figure','',card);preview.className='install-poster';E('strong','Пам’ятка класу',preview);E('figcaption','Перед виходом збережи свою роботу й закрий програми.',preview);
  E('p','Документи / Пам’ятка класу.pdf · 1 сторінка',card);return;
 }
 if(p.step===0){
  if(!p.checked){
   E('p','Відкрито «Пам’ятка класу.txt». Спочатку перевір, чи можна надрукувати її у файл PDF.',card);
   box.innerHTML=pdfButton('Перевірити список принтерів','pdf:check');return;
  }
  const list=E('ul','',card);E('li','Принтер кабінету · друк на папері',list);
  E('p','Друку до PDF у списку немає. Щоб він з’явився, відкрий засоби Windows.',card);
  box.innerHTML=pdfButton('Відкрити засоби Windows','pdf:features');return;
 }
 if(p.step===1){
  E('p','Увімкни вбудований засіб друку до PDF. Галочка підготує зміну, а «Застосувати» її підтвердить.',card);
  const label=E('label','',card);label.className='install-toggle';const input=E('input','',label);
  input.type='checkbox';input.dataset.installFeature='pdf';input.checked=p.enable;label.append(' Microsoft Print to PDF');
  box.innerHTML=pdfButton('Застосувати','pdf:apply');return;
 }
 if(p.step===2){
  if(!p.confirm){
   E('p','Microsoft Print to PDF тепер доступний. Для цієї пам’ятки потрібен файл, а не паперовий примірник. Обери, куди спрямувати друк.',card);
   const choices=E('fieldset','',card);E('legend','Принтер',choices);
   ['paper','pdf'].forEach((kind,i)=>{
    const label=E('label','',choices);label.className='install-toggle';const input=E('input','',label);
    input.type='radio';input.name='install-pdf-printer';input.checked=p.printer===kind;input.dataset.installPrinter=kind;
    label.append(' '+pdfLabels[1-i]);
   });
   box.innerHTML=pdfButton('Друкувати','pdf:send');return;
  }
  E('p','У вікні збереження вибери папку «Документи» та введи «Пам’ятка класу.pdf».',card);
  const fields=E('div','',card);fields.className='install-save-fields';
  const folder=E('label','Папка',fields);const select=E('select','',folder);select.dataset.installFolder='true';
  for(const [k,title] of [['downloads','Завантаження'],['documents','Документи']]){
   const option=E('option',title,select);option.value=k;
  }
  select.value=p.folder||'downloads';
  const name=E('label','Ім’я файла',fields);const input=E('input','',name);input.type='text';input.dataset.installFilename='true';
  input.maxLength=75;input.value=p.filename||'';input.autocomplete='off';
  input.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();pdfAction('pdf:save');}});
  box.innerHTML=pdfButton('Зберегти PDF','pdf:save');return;
 }
 E('p','Файл збережено. Відкрий його й переконайся, що на сторінці є текст пам’ятки. Лише тоді вправу буде зараховано.',card);
 box.innerHTML=pdfButton('Відкрити «Пам’ятка класу.pdf»','pdf:verify');
}
function pdfAction(key){
 const p=data.pdf;
 if(p.step===0&&key==='pdf:check'&&!p.checked){p.checked=true;feedback();return;}
 if(p.step===0&&key==='pdf:features'&&p.checked){p.step=1;feedback();return;}
 if(p.step===1&&key==='pdf:apply'){
  if(!p.enable){feedback('Постав галочку біля Microsoft Print to PDF і натисни «Застосувати» ще раз.','error');return;}
  p.step=2;feedback();return;
 }
 if(p.step===2&&key==='pdf:send'&&!p.confirm){
  if(!p.printer){feedback('Вибери принтер, перш ніж натиснути «Друкувати».');return;}
  if(p.printer!=='pdf'){feedback('Паперовий принтер не створить файл. Обери варіант, який зберігає в PDF.','error');return;}
  p.confirm=true;feedback();return;
 }
 if(p.step===2&&key==='pdf:save'&&p.confirm){
  if(p.folder!=='documents')return feedback('Файл ще не збережено. Вибери папку «Документи», щоб його було легко знайти.','error');
  const filename=(p.filename||'').trim().toLocaleLowerCase('uk').replace(/\s+/g,' ');
  if(!/^пам[’ʼ']ятка класу(?:\.pdf)?$/u.test(filename))return feedback('Файл ще не збережено. Введи ім’я «Пам’ятка класу». Якщо не дописати .pdf, воно додасться автоматично.','error');
  p.step=3;feedback();return;
 }
 if(p.step===3&&key==='pdf:verify'){feedback('','success');}
}
const installedApps=[['view','Нарис Перегляд'],['archive','Архіватор «Пакунок»'],['nar','Нарис 2.4']];
const removalSteps=['Знайти програму','Видалити програму','Перевірити файл'];
const removeStep=()=>data.removed?2:data.fileView==='desktop'?0:1;
function renderRemove(root,box){
 const step=removeStep(),v=data.fileView;
 root.replaceChildren();
 renderSteps(root,removalSteps,step,done()[2],'Алгоритм деінсталяції програми');
 const card=E('div','',root);card.className='install-pdf-window';
 if(done()[2]){
  E('h4','Перегляд збереженого файла · Шкільна афіша.png',card);
  const preview=E('figure','',card);preview.className='install-poster';E('strong','Шкільна виставка',preview);E('figcaption','П’ятниця · 14:00 · актова зала',preview);
  E('p','Програму «Нарис 2.4» видалено. Файл «Шкільна афіша.png» залишився і відкривається.',card);return;
 }
 E('h4','Крок '+(step+1)+' із 3. '+removalSteps[step],card);
 if(step===0){
  const list=E('ul','',card);E('li','«Нарис» · ярлик на робочому столі',list);E('li','«Шкільна афіша.png» · файл зображення',list);
  E('p','Якщо прибрати ярлик, програма залишиться. Щоб знайти саму програму, відкрий список установлених застосунків.',card);
  box.innerHTML=pdfButton('Відкрити список програм','file:list');return;
 }
 if(step===1&&v==='confirm'){
  const app=installedApps.find(([k])=>k===data.target);
  E('p','Вибрана програма: '+(app?.[1]||'не вибрано')+'.',card);
  E('p','Звір повну назву із заявкою. Підтвердження стосується програми, а не файла афіші.',card);
  box.innerHTML=pdfButton('Підтвердити видалення програми','confirm')+nav('Скасувати','file:list');return;
 }
 if(step===1){
  E('p','Обери програму, яку треба видалити. «Нарис Перегляд» має залишитися.',card);
  const choices=E('fieldset','',card);E('legend','Установлені програми',choices);
  installedApps.forEach(([k,name])=>{
   const label=E('label','',choices);label.className='install-toggle';const input=E('input','',label);
   input.type='radio';input.name='install-remove-app';input.dataset.installApp=k;input.checked=data.target===k;label.append(' '+name);
  });
  box.innerHTML=pdfButton('Видалити вибрану програму','remove');return;
 }
 E('p','«Нарис 2.4» зник зі списку програм. «Нарис Перегляд» і архіватор залишилися.',card);
 const list=E('ul','',card);installedApps.filter(([id])=>id!=='nar').forEach(([,name])=>E('li',name,list));
 E('p','На робочому столі залишився файл «Шкільна афіша.png». Відкрий його, щоб перевірити, що зображення збережено.',card);
 box.innerHTML=pdfButton('Відкрити файл «Шкільна афіша.png»','doc');
}
function removeAction(key){
 if(key==='file:list'&&!data.removed){data.fileView='list';feedback();return;}
 if(key==='remove'&&!data.removed){
  if(!data.target){feedback('Спочатку вибери програму в списку.');return;}
  data.fileView='confirm';feedback();return;
 }
 if(key==='confirm'&&data.fileView==='confirm'){
  if(data.target!=='nar'){
   data.fileView='list';data.target='';feedback('Цю програму залишаємо. Звір назву: видалити потрібно «Нарис 2.4».','error');return;
  }
  data.removed=true;data.target='';data.fileView='list';feedback();return;
 }
 if(key==='doc'&&data.removed){data.fileView='document';feedback('','success');}
}
function paint(msg='',focus=false){
 $('sim').dataset.exercise=String(current);
 panels.forEach((p,i)=>p.hidden=trophy||i!==current);
 $('sim-trophy').hidden=!trophy;
 $('install-replay-actions').hidden=trophy||!(done().some(Boolean)||s.sim.some(Boolean)||s.simBest!==null);
 $('install-task-replay').hidden=trophy||!done()[current];
 $('install-replay').hidden=!trophy&&current===1&&!done()[current];
 if(current===1&&!done()[current])$('install-replay-actions').hidden=true;
 for(const id of ['sim-pager','sim-activities-count','sim-stage-footer','sim-exercise-title'])$(id).hidden=trophy;
 $('sim-exercise-title').textContent='Завдання '+(current+1)+' із 3 · '+titles[current];
 $('sim-activities-count').textContent='У цьому проходженні виконано '+done().filter(Boolean).length+' із 3 завдань.';
 $('sim-retry-count').textContent=s.simRunRetries;$('sim-hint-count').textContent=s.simRunHints;
 const p=panels[current],box=p.querySelector('[data-install-tools]');
 p.classList.toggle('install-with-plan',current===0&&data.setup.phase==='plan'&&!done()[0]);
 box.replaceChildren();[renderInstaller,renderFeatures,renderRemove][current](p.querySelector('[data-install-screen]'),box);
 p.querySelector('[data-install-feedback]').textContent=msg;
 $('sim-byte-feedback').hidden=trophy||!done()[current];
 if(!trophy&&done()[current]){
  const n=done().indexOf(false);next.textContent=n<0?'Далі: підсумок симулятора →':'Далі: '+titles[n]+' →';
  byte.querySelector('p').textContent=current===0&&data.setup.phase==='plan'?'Результат за план інсталяції збережено. Можеш випробувати нову вправу або перейти далі.':explain[current];if(focus)next.focus({preventScroll:true});
 }else if(focus){p.querySelector('input,button')?.focus({preventScroll:true});}
}
let ready=false;
const pager=A.pager($('sim-pager'),{count:3,index:Number.isInteger(state.index)?state.index:0,previousLabel:'Попереднє завдання',nextLabel:'Наступне завдання',change(i){
 current=i;paint();record();dispatch('rental',0);
 if(ready){$('sim-exercise-title').tabIndex=-1;$('sim-exercise-title').focus({preventScroll:true});$('sim').scrollIntoView({block:'start'});}ready=true;
}});
next.onclick=()=>{const n=done().indexOf(false);if(n>=0){pager.go(n);return;}trophy=true;paint();record();$('sim-trophy-title').focus();};
function replay(){
 data=fresh();trophy=false;s.simRunHints=0;s.simRunRetries=0;
 pager.go(0);
 $('sim-exercise-title').tabIndex=-1;$('sim-exercise-title').focus({preventScroll:true});
}
$('sim-replay').onclick=$('install-replay').onclick=replay;
$('install-task-replay').onclick=()=>{
 if(trophy||!done()[current])return;
 const reset=fresh();
 const keys=[
  ['bank','plan','selected','setup'],
  ['pdf'],
  ['fileView','removed','target']
 ][current];
 for(const key of keys)data[key]=reset[key];
 data.done[current]=false;
 // Only the simulation state is reset. Previously credited tasks and score remain.
 pager.go(current);
};
document.addEventListener('grade9:sim-hint',()=>{s.simRunHints=Math.min(10000,s.simRunHints+1);record();});
function feedback(text,kind){
 const p=panels[current];
 if(kind==='error'){if(!s.sim[current])app.simulator(current,false);s.simRunRetries=Math.min(10000,s.simRunRetries+1);}
 if(kind==='success'){data.done[current]=true;if(!s.sim[current])app.simulator(current,true);}
 paint(text,kind==='success');record();score();dispatch('rental',0);
 if(!kind||kind==='error'){const region=p.querySelector(text?'[data-install-feedback]':'[data-install-screen]');region.tabIndex=-1;region.focus({preventScroll:true});}
 if(kind)dispatch('feedback',{stage:'sim',item:current,status:kind,message:text||explain[current]});
}
const same=(a,b)=>a.length===b.length&&a.every((x,i)=>x===b[i]);
function moveCard(id,to,before,focus=true){
 if(!firstBank.includes(id)||!['bank','plan'].includes(to)||before===id||done()[0])return;
 for(const k of ['bank','plan'])data[k]=data[k].filter(x=>x!==id);
 const n=data[to].indexOf(before);data[to].splice(n<0?data[to].length:n,0,id);data.selected=id;
 paint(planCards[id]+' · '+(to==='bank'?'у банку':'позиція '+(data.plan.indexOf(id)+1)+' у плані')+'.');record();
 if(focus)panels[0].querySelector('[data-install-action="pick:'+id+'"]')?.focus({preventScroll:true});
}
const board=panels[0];
let dragging='',touchDrag=null,suppressTouchClick=0;
const cardAt=el=>el?.closest('[data-install-card]')?.dataset.installCard;
const targetAt=el=>{
 const list=el?.closest('[data-install-list]');
 return list&&board.contains(list)?[list.dataset.installList,cardAt(el)]:null;
};
board.addEventListener('dragstart',e=>{dragging=cardAt(e.target)||'';if(dragging){e.dataTransfer.setData('text/plain',dragging);e.dataTransfer.effectAllowed='move';}});
board.addEventListener('dragover',e=>{if(dragging&&targetAt(e.target)){e.preventDefault();e.dataTransfer.dropEffect='move';}});
board.addEventListener('drop',e=>{const t=targetAt(e.target);if(dragging&&t){e.preventDefault();moveCard(dragging,...t,false);}dragging='';});
board.addEventListener('dragend',()=>{dragging='';});
board.addEventListener('pointerdown',e=>{const id=cardAt(e.target);if(e.pointerType==='touch'&&id&&!done()[0])touchDrag={id,pointer:e.pointerId,x:e.clientX,y:e.clientY,active:false};});
board.addEventListener('pointermove',e=>{
 if(!touchDrag||touchDrag.pointer!==e.pointerId)return;
 if(Math.hypot(e.clientX-touchDrag.x,e.clientY-touchDrag.y)>8){touchDrag.active=true;board.setPointerCapture(e.pointerId);}
 if(touchDrag.active)board.dataset.dragTarget=targetAt(document.elementFromPoint(e.clientX,e.clientY))?.[0]||'';
});
board.addEventListener('pointerup',e=>{
 if(!touchDrag||touchDrag.pointer!==e.pointerId)return;
 const {id,active}=touchDrag;touchDrag=null;delete board.dataset.dragTarget;
 if(active){suppressTouchClick=Date.now()+400;const t=targetAt(document.elementFromPoint(e.clientX,e.clientY));if(t)moveCard(id,...t,false);}
});
board.addEventListener('pointercancel',()=>{touchDrag=null;delete board.dataset.dragTarget;});
panels[0].onchange=e=>{
 if(e.target.dataset.setupPackage&&e.target.checked)data.setup.package=e.target.dataset.setupPackage;
 if(e.target.dataset.setupExtra)data.setup.extra=e.target.checked;
 record();
};
panels[1].onchange=e=>{
 const {installFeature:i,installPrinter:k,installFolder:f}=e.target.dataset;
 if(f){data.pdf.folder=e.target.value;record();}
 if(i==='pdf'){data.pdf.enable=e.target.checked;record();}
 if(k&&e.target.checked){data.pdf.printer=k;record();}
};
panels[1].oninput=e=>{if(e.target.dataset.installFilename){data.pdf.filename=e.target.value;record();}};
panels[2].onchange=e=>{
 const k=e.target.dataset.installApp;if(k&&e.target.checked){data.target=k;record();}
};
panels.forEach((p,i)=>p.onclick=e=>{
 const key=e.target.closest('[data-install-action]')?.dataset.installAction;if(!key||current!==i||done()[i])return;
 if(i===0){
  if(data.setup.phase!=='plan'){setupAction(key);return;}
  if(key.startsWith('pick:')){
   if(Date.now()<suppressTouchClick)return;
   data.selected=key.slice(5);paint('Вибрано: '+planCards[data.selected]+'.');record();p.querySelector('[data-install-action="'+key+'"]').focus({preventScroll:true});return;
  }
  if(key.startsWith('move:')){moveCard(data.selected,key.slice(5));return;}
  if(key==='up'||key==='down'){
   const k=data.plan.indexOf(data.selected);if(k>=0)moveCard(data.selected,'plan',data.plan[k+(key==='up'?-1:2)]);return;
  }
  if(data.plan.length!==order.length){feedback('У плані має бути шість потрібних дій. Решта залишаються в банку.');return;}
  if(!same(data.plan,order)){
   const msg=data.plan.some(x=>!order.includes(x))?'У плані є дія, що не відповідає заявці. Звір джерело пакета, архітектуру й мету перевірки.':'Дії підібрано, але порядок не працює. Перевір, що має статися до завантаження, запуску майстра та першого відкриття програми.';
   feedback(msg,'error');return;
  }
  if(key!=='check-plan')return;
  data.setup.phase='catalog';feedback('План правильний. Тепер виконай його на навчальному ПК.');return;
 }
 if(i===1){pdfAction(key);return;}
 removeAction(key);
});
window.CyfroInstallHelp=()=>{
 const p=panels[current],target=p.querySelector('[data-install-screen]');
 if(done()[current])return ['Завдання виконано. Перейди далі.','Натисни жовту кнопку Байта.',next];
 if(current===0){
  const hints={
   plan:['Спочатку перевір, чи картка потрібна за заявкою.','Відділи підготовку пакета, налаштування майстра і перевірку запуску. Які дії залежать від попередніх?'],
   catalog:['Знайди в заявці архітектуру й вимогу до джерела.','Звір Windows x64 для Intel і назву видавця в описі пакета.'],
   downloads:['Завантаження саме по собі ще не встановлює програму.','Відкрий у Провіднику файл recuva-setup-x64.exe.'],
   wizard:['Заявка містить лише одну програму.','Перевір, чи позначено додаткову програму, і виріши, чи потрібна вона за заявкою.'],
   apps:['Запис у списку показує, що встановлення пройшло.','Відкрий Recuva, щоб окремо перевірити запуск.'],
   running:['Програма відкрилася. Повноцінне відновлення файлів зараз не потрібне.','Закрий вікно Recuva, не запускаючи сканування.']
  };
  return [...hints[data.setup.phase],target];
 }
 if(current===1){
  const hints=[
   ['Спочатку перевір наявні принтери.','Якщо в списку лише паперовий принтер, переходь до засобів Windows.'],
   ['Тут потрібно ввімкнути друк до PDF.','Постав галочку біля Microsoft Print to PDF та застосуй зміну.'],
   data.pdf.confirm?['Відкрито вікно збереження.','Звір папку й ім’я файла із заявкою.']:['Потрібен файл, а не аркуш.','Вибери Microsoft Print to PDF і збережи результат у папку «Документи».'],
   ['У навчальних «Документах» уже є PDF.','Відкрий його, щоб перевірити вміст пам’ятки.']
  ];
  return [...hints[data.pdf.step],target];
 }
 if(data.removed)return ['Програми «Нарис 2.4» більше немає в списку.','Відкрий файл «Шкільна афіша.png», щоб перевірити, що його збережено.',target];
 return ['Файл і ярлик не треба видаляти.','У списку застосунків звір повну назву «Нарис 2.4». «Нарис Перегляд» не видаляй.',target];
};

const work=[
 {title:'Реєстр програм і засобів Windows',intro:'Відкрий обидва вікна навчального ПК. Порахуй програми й додай їхні розміри. Потім запиши, які два засоби увімкнули та який вимкнули. У кінці звіту занотуй, що сталося після відновлення.',
 data:{programs:['Програми та засоби',[['Медіапрогравач «Хвиля»','24 МБ'],['Редактор «Нарис»','36 МБ'],['Архіватор «Пакунок»','12 МБ']]],features:['Журнал змін',[[components[0],'Вимкнено → увімкнено → вимкнено'],[components[1],'Вимкнено → увімкнено → вимкнено'],[components[2],'Увімкнено → вимкнено → увімкнено']]]},
 fields:[['count','Кількість програм'],['size','Сумарний розмір, МБ'],['enabled','Два увімкнені засоби (через кому)'],['disabled','Вимкнений засіб'],['restore','Що змінилося після відновлення?']],
 hint:'Порахуй три рядки. Для станів порівняй перше, друге й останнє значення в журналі.'},
 {title:'Звіт про встановлення прикладної програми',intro:'Відкрий журнал майстра. Запиши назву програми, джерело пакета, для чого вона потрібна і як видно, що встановлення вдалося. Додай короткий висновок про різницю між отриманим пакетом і робочою програмою.',
 data:{wizard:['Журнал майстра',[['Програма','Recuva'],['Джерело','Офіційна сторінка видавця'],['Призначення','Пошук і спроба відновлення випадково видалених файлів'],['Після встановлення','Є запис у списку програм; навчальне вікно відкривається']]]},
 fields:[['name','Назва програми'],['source','Звідки отримано пакет?'],['purpose','Призначення програми'],['proof','Ознака успішного встановлення'],['difference','Чим пакет відрізняється від установленої програми?']],
 hint:'У журналі є і назва джерела, і результат. Не плутай запис у списку програм із файлом у папці «Завантаження».'}
];
const norm=x=>String(x??'').normalize('NFKC').trim().toLowerCase().replace(/\s+/g,' ');
function criteria(i,d){
 const r=(ok,label,fix)=>({ok,label,fix});
 const n=k=>norm(d[k]);
 if(i===0)return [
  r(/^3(?: програм\p{L}*)?$/u.test(n('count')),'Кількість правильна.','Перелічи рядки у «Програми та засоби».'),
  r(/^72(?: ?(?:мб|mb))?$/.test(n('size')),'Розміри додано правильно.','Додай три розміри в МБ.'),
  r(/tftp/.test(n('enabled'))&&/tcp\s*\/\s*ip/.test(n('enabled'))&&!/xps/.test(n('enabled')),'Обидва ввімкнені засоби записано.','Знайди два рядки, у яких перша зміна — з вимкненого на увімкнений.'),
  r(/xps/.test(n('disabled'))&&!/tftp|tcp/.test(n('disabled')),'Вимкнений засіб на місці.','Знайди засіб, що після підтвердження був вимкнений.'),
  r(/початков|поверн|відновл/.test(n('restore'))&&n('restore').split(' ').length>=4,'Пояснено повернення до попереднього стану.','Порівняй стан компонентів до зміни й після відновлення.')
 ];
 return [
  r(/^recuva$/.test(n('name')),'Назва програми збігається.','Перенеси назву з першого рядка журналу.'),
  r(/офіційн|ccleaner|виробник|видав/.test(n('source'))&&!/сторон|реклам/.test(n('source')),'Указано джерело програми.','Поглянь на рядок «Джерело».'),
  r(/віднов/.test(n('purpose'))&&/файл|дані|даних/.test(n('purpose')),'Призначення описано.','Запиши, що програма допомагає відновлювати.'),
  r(/спис|запус|відкр/.test(n('proof'))&&n('proof').split(' ').length>=3,'Зазначено результат із журналу.','Запиши, що стало видно після встановлення або запуску.'),
  r(/встанов|інстал|установ/.test(n('difference'))&&/пакет|файл/.test(n('difference'))&&n('difference').split(' ').length>=6,'Є пояснення про пакет і встановлення.','Одним реченням порівняй призначення файла-пакета та готової до запуску програми.')
 ];
}
for(const el of [...$('practice').children])if(el.id!=='practice-pager'&&!el.matches('.eyebrow,.adventure-footer'))el.remove();
$('practice-pager').insertAdjacentHTML('beforebegin','<h2 tabindex="-1">Практика: оформи результати роботи</h2><p class="note"><b>Два практичні завдання.</b> Почни з будь-якого. Для підсумкової оцінки потрібні обидва. Усе виконується в браузері. Дані бери з навчальних вікон, а не зі свого пристрою.</p><p>Кожна робота дає половину бала за практику. Межа за спробами: 100%, 70%, 40%. Кнопка оцінюваної підказки віднімає 10 відсоткових пунктів. Пояснення своїми словами перевіряються орієнтовно.</p><div class="practice-choices" role="group" aria-label="Обери практичне завдання">'+work.map((_,i)=>'<button type="button" class="navbtn" data-practice-go="'+i+'" aria-controls="practical-task-'+(i+1)+'">Практичне завдання '+(i+1)+'</button>').join('')+'</div>'+work.map((w,i)=>
 '<article class="lw-panel city-practice-window" id="practical-task-'+(i+1)+'" data-practice-card="'+i+'" hidden><h3>'+w.title+'</h3><p>'+w.intro+'</p><details><summary>Критерії перевірки</summary><ul>'+w.fields.map(([,label])=>'<li>'+label+'</li>').join('')+'</ul></details><div class="g9-lab"><div class="actions">'+Object.entries(w.data).map(([k,[label]])=>'<button class="navbtn" type="button" aria-pressed="false" data-read="'+k+'">'+label+'</button>').join('')+'</div><div class="os-screen" data-read-screen aria-live="polite">Відкрий навчальне вікно.</div></div><div class="os-fields">'+w.fields.map(([k,label])=>'<label class="practice-field">'+label+'<textarea data-field="'+k+'" rows="2" maxlength="360"></textarea></label>').join('')+'</div><div class="practice-actions actions"><button type="button" class="navbtn" data-hint>Підказка (−10 в. п.)</button><button type="button" class="navbtn" data-download>Завантажити роботу</button><button type="button" class="btn" data-check>Перевірити матеріал</button></div><p class="note" data-hint-text role="status" hidden>'+w.hint+'</p><p class="practice-score" data-job-score></p><div class="note" data-job-feedback role="status" hidden></div></article>').join(''));
const jobs=[...document.querySelectorAll('[data-practice-card]')],choices=[...document.querySelectorAll('[data-practice-go]')];
const qs=(p,k)=>p.querySelector('[data-'+k+']');
function fill(p,j){
 const locked=j.attempts>=3||j.best===100;
 p.querySelectorAll('[data-field]').forEach(f=>{f.value=j.draft[f.dataset.field]??'';f.disabled=locked;});
 qs(p,'check').disabled=locked;qs(p,'hint').disabled=locked||j.hint;qs(p,'hint-text').hidden=!j.hint;
 qs(p,'job-score').textContent=(j.best===null?'Ще не перевірено':'Найкращий результат: '+j.best+'%')+' · Спроб: '+j.attempts+'/3';
 const f=qs(p,'job-feedback');f.replaceChildren();f.hidden=!j.feedback.length;
 if(j.feedback.length){const list=E('ul','',f);j.feedback.forEach(t=>E('li',t,list));}
}
jobs.forEach((p,i)=>{
 const j=s.jobs[i],w=work[i];fill(p,j);
 const readers=[...p.querySelectorAll('[data-read]')];
 readers.forEach(b=>b.onclick=()=>{readers.forEach(x=>x.setAttribute('aria-pressed',String(x===b)));screen(qs(p,'read-screen'),...w.data[b.dataset.read]);});
 p.addEventListener('input',e=>{const k=e.target.dataset.field;if(k){j.draft[k]=e.target.value.slice(0,360);save();}});
 qs(p,'hint').onclick=()=>{j.hint=true;save();fill(p,j);};
 qs(p,'download').onclick=()=>{
  const body=[w.title,...w.fields.map(([k,label])=>label+': '+(j.draft[k]||'—'))].join('\n\n');
  const u=URL.createObjectURL(new Blob([body],{type:'text/plain;charset=utf-8'}));const a=E('a','',document.body);
  a.href=u;a.download='cyfropomich-03-practice-'+(i+1)+'.txt';a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),1500);
 };
 qs(p,'check').onclick=()=>{
  if(!Object.values(j.draft).some(v=>norm(v))){qs(p,'job-feedback').hidden=false;qs(p,'job-feedback').textContent='Спочатку заповни поля. Спробу не витрачено.';return;}
  const result=criteria(i,j.draft),bad=result.find(x=>!x.ok);
  if(!app.job(i,result))return;
  fill(p,j);score();dispatch('feedback',{stage:'practice',item:i,status:bad?'error':'success',message:bad?.fix||'Матеріал пройшов перевірку.'});
 };
});
let practiceReady=false;
const pnav=A.pager($('practice-pager'),{count:jobs.length,index:s.practicePage,previousLabel:'Попередня практична робота',nextLabel:'Наступна практична робота',change(i){
 jobs.forEach((p,j)=>p.hidden=j!==i);choices.forEach((p,j)=>p.setAttribute('aria-pressed',String(j===i)));
 s.practicePage=i;save();dispatch('stage','practice');
 if(practiceReady){const h=jobs[i].querySelector('h3');h.tabIndex=-1;h.focus();}
 practiceReady=true;
}});
choices.forEach((b,i)=>b.onclick=()=>{if(b.getAttribute('aria-pressed')!=='true')pnav.go(i);});
A.theory($('theory-reference'),{index:s.theoryPage,onPage(i){s.theoryPage=i;save();}});
boot();
})();
