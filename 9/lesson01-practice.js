'use strict';
window.CyfroLesson01Practice=({A,s,app,save,score,dispatch})=>{
 const $=id=>document.getElementById(id), root=$('practice'), pager=$('practice-pager');
 const el=(tag,text,parent,atts={})=>{const x=document.createElement(tag);if(text)x.textContent=text;for(const [k,v] of Object.entries(atts))x.setAttribute(k,v);parent?.append(x);return x;};
 const button=(parent,text,key,primary=false)=>el('button',text,parent,{type:'button',class:primary?'btn':'navbtn','data-system-action':key});
 const defaults=[{device:'',app:'',data:'',user:'',open:false,book:'',record:false,receipt:false,done:false},
 {archive:false,editor:false,time:'',edit:false,license:'',files:[],preview:false,sent:false,done:false}];
 const titles=['Налаштуй видачу книжки в бібліотеці','Підготуй матеріали до шкільної виставки'];
 const briefs=['Учениця з карткою Ч-12 просить видати «Атлас зоряного неба» (К-37). Під’єднай складові бібліотечної системи, знайди книжку, запиши видачу і передай підтвердження. Усе відбувається в навчальній моделі.',
 'Команді потрібен ZIP із відредагованою афішею та планом виставки. Відкрий вихідний архів, обери афішу з дозволом на зміни й поширення, додай час початку о 16:00 і перевір склад пакета перед передаванням. Чернетка зі списком учасників має залишитися в робочій папці.'];
 const desks=[
  ['device','Місце вводу',['scan','Сканер штрихкодів на стійці'],['speaker','Колонки в читальній залі']],
  ['app','Програма',['library','Бібліотечний каталог'],['paint','Графічний редактор']],
  ['data','Джерело даних',['books','Реєстр книжок і читацьких карток'],['times','Розклад уроків']],
  ['user','Обліковий запис',['librarian','Бібліотекар · може оформити видачу'],['guest','Гість · лише перегляд']]
 ];
 const works=defaults.map((x,i)=>{
  const old=s.jobs[i].draft.work01;if(!old||old.version!==1)return structuredClone(x);
  const copy=structuredClone(x);
  for(const k in x){if(typeof old[k]===typeof x[k])copy[k]=old[k];}
  if(i===1)copy.files=Array.isArray(copy.files)?copy.files.filter(k=>['poster','plan','people'].includes(k)):[];
  return copy;
 });
 let selected=s.practicePage;
 const msgs=['',''];
 for(const child of [...root.children])if(child!==pager&&child.id!=='previous-work'&&!child.matches('.eyebrow,.adventure-footer'))child.remove();
 const wrap=el('div',null);pager.before(wrap);
 el('h2','Практика: дві заявки від школи',wrap,{tabindex:'-1'});
 el('p','Тут два практичні завдання. Почни з будь-якого. Для повної оцінки виконай обидва.',wrap,{class:'note'});
 const menu=el('div',null,wrap,{class:'practice-choices',role:'group','aria-label':'Практичні завдання'});
 const buttons=titles.map((_,i)=>el('button','Практичне завдання '+(i+1),menu,{class:'navbtn',type:'button','data-practice-go':i,'aria-controls':'system-work-'+i}));
 const panes=titles.map((t,i)=>{
  const frame=el('article',null,wrap,{'data-practice-card':i,id:'system-work-'+i,class:'lw-panel practice03-task',hidden:''});
  el('h3',t,frame,{tabindex:'-1'});el('p',briefs[i],frame,{class:'practice03-brief'});
  el('ol',null,frame,{class:'practice03-checklist','aria-label':'Результати роботи'});
  el('div',null,frame,{class:'practice03-window','data-system-window':'',tabindex:'-1'});
  el('p',null,frame,{class:'note','data-system-status':'',role:'status',tabindex:'-1'});
  el('div',null,frame,{class:'practice03-report','data-system-report':''});
  el('div',null,frame,{class:'actions practice03-actions'});
  el('p',null,frame,{'data-job-score':''});
  const d=el('details',null,frame);el('summary','Як зараховується робота',d);
  el('p','Оцінка з’явиться після здачі готової заявки; перевірки в робочому вікні не витрачають спробу. Кожна робота дає половину результату практики. Межа за спробами: 100%, 70%, 40%. Оцінювана підказка віднімає 10 відсоткових пунктів. Зароблений бал не зменшується.',d);
  const archived=Object.entries(s.jobs[i].draft).filter(([k,v])=>k!=='work01'&&typeof v==='string'&&v.trim());
  if(archived.length){
   const a=el('details',null,frame);el('summary','Мої записи з попередньої версії',a);
   const named={org:'Установа',data:'Дані',people:'Користувачі',purpose:'Мета',device:'Обладнання',app:'Програма',records:'Записи',users:'Учасники','in-who':'Відправник','in-what':'Вхідні дані','out-who':'Отримувач','out-what':'Вихідні дані'};
   const inv=['Windows 11','Google Chrome','Paint','Безпека у Windows','Microsoft Excel','7-Zip','Microsoft Word','VLC Media Player'];
   const lic=['Windows 11 (попередньо встановлена)','7-Zip','LibreOffice','Google Chrome'];
   archived.forEach(([k,v])=>{
    const m=/^([il])(\d)([tp])$/.exec(k);
    const label=m?((m[1]==='i'?inv:lic)[+m[2]]||'Запис')+(m[3]==='t'?' · тип':' · пояснення'):named[k]||'Запис';
    el('p',label+': '+v,a);
   });
  }
  return frame;
 });
 const q=(i,selector)=>panes[i].querySelector(selector);
 const checkpoint=(i)=>{
  const x=works[i];
  return i===0?[[x.open,'Робоче місце під’єднано','Налаштуй складові видачі.'],[x.record,'Видачу записано до реєстру','Знайди правильну книжку й запиши видачу.'],[x.receipt,'Читачка отримала підтвердження','Передай підтвердження з реєстру.']]
  :[[x.archive,'Вихідний архів відкрито','Відкрий вихідний ZIP.'],[x.edit,'Афішу підготовано до поширення','Звір умови афіші, відкрий її та збережи.'],[x.preview,'Склад пакета перевірено','Перевір два потрібні файли у пакеті.'],[x.sent,'Готовий ZIP передано команді','Передай перевірений пакет.']];
 };
 const report=i=>i===0?['Сканер → код К-37 → бібліотечний каталог.','Бібліотекар записав видачу: «Атлас зоряного неба», К-37 → Ч-12.','Каталог → підтвердження В-037 → читацький кабінет Ч-12.']:
 ['Вихідний ZIP відкрито у 7-Zip.','Афішу з дозволом на зміни й поширення адаптовано, авторство збережено.','Передано «Виставка.zip»: Афіша.png, План.txt. Чернетка «Учасники.txt» залишилася в робочій папці.'];
 const advice=i=>{
  const x=works[i];
  if(x.done)return ['Журнал готовий.','Можна завантажити журнал або виконати заявку знову.'];
  if(i===0){
   if(!x.open)return ['Для видачі потрібні обладнання, програма, дані та людина з правом запису.','Обери сканер, бібліотечний каталог, реєстр книжок і запис бібліотекаря.'];
   if(!x.record)return ['Звір код книжки із заявкою, а не лише назву.','«Атлас зоряного неба» має код К-37. Перевір цей рядок і запиши видачу.'];
   if(!x.receipt)return ['Спершу переконайся, що видача збережена.','Передай підтвердження у читацький кабінет Ч-12.'];
  }else{
   if(!x.archive)return ['Матеріали запаковані в ZIP.','Потрібен архіватор, а не переглядач PDF.'];
   if(!x.edit)return x.editor?['Поглянь, чого ще бракує на афіші.','Додай час 16:00 і збережи зміни разом з авторством.']:['Доступ до файла не означає дозволу на зміни.','Обери варіант з дозволом на редагування та передачу і відкрий його в редакторі.'];
   if(!x.preview)return ['Звір склад пакета із заявкою.','Додай афішу і план. Внутрішній список учасників залиш у робочій папці.'];
   if(!x.sent)return ['Передавай вже перевірений ZIP.','Натисни «Передати команді».'];
  }
  return ['Усі потрібні дії виконано.','Натисни «Здати роботу», щоб отримати журнал і результат.'];
 };
 window.CyfroPractice01Help=()=>[...advice(selected),q(selected,'[data-system-window]')];
 function selector(parent,label,key,value,options){
  const lab=el('label',label,parent,{class:'practice-field'});
  const sel=el('select',null,lab,{'data-system-select':key});
  for(const [id,t] of [['','Обери варіант'],...options]){const opt=el('option',t,sel);opt.value=id;}
  sel.value=value;
 }
 function library(x,p){
  if(!x.open){
   el('p','Обери складові, з якими можна зчитати код, знайти книжку та записати видачу.',p);
   desks.forEach(([key,label,...options])=>selector(p,label,key,x[key],options));button(p,'Запустити робоче місце','connect',true);return;
  }
  el('p','Каталог відкрито · бібліотекар · картка Ч-12',p);
  if(!x.record){
   selector(p,'Запис у каталозі','book',x.book,[['31','К-31 · Атлас України · доступно'],['37','К-37 · Атлас зоряного неба · доступно'],['73','К-73 · Атлас зоряного неба · уже видано']]);
   button(p,'Записати видачу','loan',true);return;
  }
  el('p','Реєстр: К-37 · Атлас зоряного неба · видано читачці Ч-12',p,{class:'practice03-proof'});
  if(x.receipt)el('p','У кабінеті Ч-12: підтвердження В-037, «Атлас зоряного неба» видано.',p,{class:'practice03-proof'});
  else button(p,'Передати підтвердження Ч-12','receipt',true);
 }
 function expo(x,p){
  if(!x.archive){
   el('p','Отримано «Матеріали.zip». Відкрий його потрібною програмою.',p);
   const a=el('div',null,p,{class:'actions'});button(a,'Відкрити у 7-Zip','unpack');button(a,'Відкрити у переглядачі PDF','wrong-app');return;
  }
  if(!x.edit){
   if(x.editor){
    const preview=el('div','Шкільна виставка',p,{class:'install-poster'});
    el('p',x.time?'Початок о '+x.time:'Час не вказано',preview);el('small','Автор: учасники медіагуртка',preview);
    selector(p,'Час початку на афіші','time',x.time,[['15:00','15:00'],['16:00','16:00'],['17:00','17:00']]);
    button(p,'Зберегти афішу з авторством','edit',true);return;
   }
   el('p','У папці є два варіанти афіші. Прочитай умови й обери файл, який можна адаптувати й передати.',p);
   selector(p,'Афіша для редагування','license',x.license,[['closed','Афіша А · лише перегляд, без поширення'],['open','Афіша Б · можна змінювати й поширювати зі збереженням авторства']]);
   button(p,'Відкрити афішу в редакторі','editor',true);return;
  }
  if(x.sent){el('p','Команда отримала «Виставка.zip»: Афіша.png і План.txt.',p,{class:'practice03-proof'});return;}
  const fs=el('fieldset',null,p,{class:'practice03-set'});
  el('legend','Вміст пакета Виставка.zip',fs);
  for(const [k,v] of [['poster','Афіша.png · із зазначенням автора'],['plan','План.txt · публічний'],['people','Учасники.txt · внутрішня чернетка']]){
   const label=el('label',null,fs,{class:'practice03-row'});
   const c=el('input',null,label,{type:'checkbox','data-system-file':k});c.checked=x.files.includes(k);
   el('span',v,label);
  }
  const a=el('div',null,p,{class:'actions'});button(a,'Переглянути склад ZIP','preview');
  if(x.preview){el('p','У пакеті: Афіша.png та План.txt. Чернетку не додано.',p,{class:'practice03-proof'});button(a,'Передати команді','send',true);}
 }
 function render(i,focus){
  const x=works[i],j=s.jobs[i],pane=panes[i], win=q(i,'[data-system-window]'), list=q(i,'ol');
  list.replaceChildren();for(const [ok,t] of checkpoint(i)){const li=el('li',t,list,{'data-done':String(ok)});el('span',ok?'Виконано':'Ще ні',li);}
  win.replaceChildren();el('h4',i===0?'Бібліотечна система':'Робоча папка команди',win,{class:'practice03-window-title'});
  const content=el('div',null,win,{class:'practice03-inner'});(i===0?library:expo)(x,content);
  const m=q(i,'[data-system-status]');m.textContent=msgs[i];m.hidden=!msgs[i];
  const out=q(i,'[data-system-report]');out.hidden=!x.done;out.replaceChildren();
  const a=q(i,'.practice03-actions');a.replaceChildren();
  if(x.done){
   el('h4','Підсумок роботи',out);const ul=el('ul',null,out);report(i).forEach(t=>el('li',t,ul));
   button(a,'Завантажити журнал','download');button(a,'Повторити роботу','reset');
  }else{
   if(j.attempts<3&&j.best!==100)button(a,j.hint?'Показати підказку':'Підказка (−10 в. п.)','hint');
   button(a,'Здати роботу','submit',true).dataset.check=i;
  }
  q(i,'[data-job-score]').textContent=(j.best===null?'Ще не перевірено':'Найкращий результат: '+j.best+'%')+' · Спроб: '+j.attempts+'/3';
  if(focus==='message'&&!m.hidden)m.focus({preventScroll:true});
  if(focus==='next')win.focus({preventScroll:true});
  if(focus?.startsWith('file:'))q(i,'[data-system-file="'+focus.slice(5)+'"]')?.focus({preventScroll:true});
 }
 function record(i){s.jobs[i].draft.work01={version:1,...works[i]};save();}
 function note(i,text,kind=''){msgs[i]=text;record(i);render(i,text?'message':'next');if(kind)dispatch('feedback',{stage:'practice',item:i,status:kind,message:text});}
 panes.forEach((pane,i)=>{
  pane.addEventListener('change',e=>{
   const x=works[i],key=e.target.dataset.systemSelect,file=e.target.dataset.systemFile;
   if(x.done)return;
   if(key){x[key]=e.target.value;record(i);if(key==='time')q(i,'.install-poster p').textContent=x.time?'Початок о '+x.time:'Час не вказано';}
   if(file){x.files=e.target.checked?[...new Set([...x.files,file])]:x.files.filter(y=>y!==file);x.preview=false;msgs[i]='';record(i);render(i,'file:'+file);}
  });
  pane.addEventListener('click',e=>{
   const key=e.target.closest('[data-system-action]')?.dataset.systemAction;
   if(!key)return;
   const x=works[i], j=s.jobs[i];
   const error=t=>note(i,t,'error');
   if(key==='download'&&x.done){
    const u=URL.createObjectURL(new Blob([[titles[i],...report(i)].join('\n')],{type:'text/plain;charset=utf-8'}));
    const a=el('a',null,document.body,{href:u,download:'cyfropomich-01-practice-'+(i+1)+'.txt'});a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),1500);return;
   }
   if(key==='reset'&&x.done){works[i]=structuredClone(defaults[i]);return note(i,'Повторне виконання. Зароблений бал збережено.');}
   if(x.done)return;
   if(key==='hint'){j.hint=true;return note(i,advice(i)[1]);}
   if(key==='submit'){
    const checks=checkpoint(i),missing=checks.find(v=>!v[0]);
    if(missing)return error(missing[2]+' Спроба не витрачена.');
    x.done=true;record(i);
    const graded=app.job(i,checks.map(([ok,label,fix])=>({ok,label,fix})));score();
    return note(i,graded?'Роботу зараховано. Журнал сформовано з виконаних дій.':'Роботу виконано. Попередній бал збережено.','success');
   }
   if(key==='connect'){
    const mismatch=desks.find(([k,,right])=>x[k]!==right[0]);
    if(mismatch)return error('Робоче місце не готове. Перевір «'+mismatch[1]+'»: має підходити для оформлення видачі.');
    x.open=true;return note(i,'Робоче місце під’єднано. Знайди книжку за кодом.');
   }
   if(key==='loan'){
    if(x.book!=='37')return error(x.book==='73'?'К-73 уже видано, і це не примірник із заявки.':'Видачу не записано: звір код книжки із заявкою.');
    x.record=true;return note(i,'Видачу К-37 записано. Тепер передай підтвердження.');
   }
   if(key==='receipt'){x.receipt=true;return note(i,'Підтвердження з’явилося у читацькому кабінеті Ч-12.');}
   if(key==='wrong-app')return error('Переглядач PDF не відкрив ZIP. Потрібна програма для архівів.');
   if(key==='unpack'){x.archive=true;return note(i,'Матеріали розпаковано. Перевір дозволи для двох афіш.');}
   if(key==='editor'){
    if(x.license!=='open')return error('Афішу не відкрито для редагування. Для завдання потрібен дозвіл і на зміну, і на поширення.');
    x.editor=true;return note(i,'Афішу відкрито. Додай час початку, щоб відвідувачі знали, коли прийти.');
   }
   if(key==='edit'){
    if(x.time!=='16:00')return error('Афішу ще не збережено: звір час початку із заявкою.');
    x.edit=true;return note(i,'Адаптовану афішу з позначенням авторства збережено.');
   }
   if(key==='preview'){
    if(x.files.includes('people'))return error('Пакет не готовий: внутрішній список учасників не можна включати.');
    if(!x.files.includes('poster')||!x.files.includes('plan'))return error('У пакеті бракує афіші або плану.');
    x.preview=true;return note(i,'Вміст ZIP перевірено.');
   }
   if(key==='send'&&x.preview){x.sent=true;return note(i,'Пакет передано команді.');}
  });
 });
 let ready=false;
 const nav=A.pager(pager,{count:2,index:selected,previousLabel:'Попередня практична робота',nextLabel:'Наступна практична робота',change(i){
  selected=i;s.practicePage=i;
  panes.forEach((p,j)=>{p.hidden=i!==j;buttons[j].setAttribute('aria-pressed',String(i===j));});
  render(i);save();dispatch('stage','practice');
  if(ready)q(i,'h3').focus({preventScroll:true});ready=true;
 }});
 buttons.forEach((b,i)=>b.onclick=()=>{if(selected!==i)nav.go(i);});
};
