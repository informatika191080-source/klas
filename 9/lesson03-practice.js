'use strict';
window.CyfroLesson03Practice=({A,s,app,save,score,dispatch})=>{
const $=id=>document.getElementById(id);
const node=(tag,text,parent,attrs={})=>{
 const e=document.createElement(tag);if(text)e.textContent=text;
 for(const [k,v] of Object.entries(attrs))if(v!==undefined)e.setAttribute(k,v);
 parent?.append(e);return e;
};
const btn=(parent,text,key,primary=false,attrs={})=>node('button',text,parent,{type:'button',class:primary?'btn':'navbtn','data-work-action':key,...attrs});
const programs=[['wav','Медіапрогравач «Хвиля»',24],['draw','Редактор «Нарис»',36],['zip','Архіватор «Пакунок»',12]];
const stock=[['tftp','Клієнт TFTP'],['tcp','Прості служби TCP/IP'],['xps','Засіб створення документів XPS'],['pdf','Microsoft Print to PDF']];
const initial=[false,false,true,true],requested=[true,true,false,true],same=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
const files={pack:'recuva-setup-x64.exe',note:'Пам’ятка кабінету.txt'};
const work=[
 {title:'Перевір навчальний ПК і поверни налаштування',intro:'Збери реєстр установлених програм. Потім випробуй три зміни у «Засобах Windows»: увімкни «Клієнт TFTP» і «Прості служби TCP/IP», вимкни «Засіб створення документів XPS». Друк до PDF не змінюй. Після випробування поверни всі позначки до початкового стану.'},
 {title:'Передай кабінету ПК із робочою Recuva',intro:'Recuva вже встановили. Підтвердь це у списку програм. У «Завантаженнях» прибери в Кошик лише її інсталятор, а пам’ятку залиш. Після цього запусти Recuva з меню «Пуск» і закрий без сканування.'}
];
const makeData=i=>i===0?{tab:'inventory',sort:false,rows:[],inventory:false,snapshot:false,draft:[...initial],committed:[...initial],trial:false,returned:false,submitted:false}
 :{tab:'apps',inspected:false,bin:[],selected:'',confirm:false,running:false,launchAfterCleanup:false,launched:false,submitted:false};
const validTabs=[['inventory','features'],['apps','files','bin','start']];
function restore(i){
 const d=makeData(i),raw=s.jobs[i].draft.work03;
 if(raw?.version!==1)return d;
 if(validTabs[i].includes(raw.tab))d.tab=raw.tab;
 Object.keys(d).forEach(k=>{if(typeof d[k]==='boolean')d[k]=raw[k]===true;});
 if(i===0){
  d.rows=programs.map(p=>p[0]).filter(x=>raw.rows?.includes(x));d.inventory=d.inventory&&d.rows.length===programs.length;
  for(const k of ['draft','committed'])if(Array.isArray(raw[k])&&raw[k].length===initial.length)d[k]=raw[k].map(x=>x===true);
 }else{
  d.bin=Object.keys(files).filter(k=>raw.bin?.includes(k));
  d.selected=files[raw.selected]?raw.selected:'';d.confirm=d.confirm&&Boolean(d.selected)&&!d.bin.includes(d.selected);
 }
 return d;
}
const data=work.map((_,i)=>restore(i));
let current=s.practicePage;
const msgs=['',''];
const saveWork=i=>{s.jobs[i].draft.work03={version:1,...data[i]};save();};
const practice=$('practice'),pager=$('practice-pager');
for(const el of [...practice.children])if(el!==pager&&!el.matches('.eyebrow,.adventure-footer'))el.remove();
const body=node('div','',null,{class:'practice03'});
pager.before(body);
node('h2','Практика: дві заявки від кабінету',body,{tabindex:'-1'});
node('p','Почни з будь-якої роботи. Для повного результату потрібні обидві. Ти працюєш у моделі Windows: справжні програми, файли й налаштування не змінюються.',body,{class:'note'});
const menu=node('div','',body,{class:'practice-choices',role:'group','aria-label':'Обери практичне завдання'});
const switches=work.map((_,i)=>node('button','Практичне завдання '+(i+1),menu,{type:'button',class:'navbtn','data-practice-go':i,'aria-controls':'practical-task-'+(i+1)}));
const panels=work.map((w,i)=>{
 const root=node('article','',body,{class:'lw-panel practice03-task',id:'practical-task-'+(i+1),'data-practice-card':i,hidden:''});
 node('h3',w.title,root,{tabindex:'-1'});
 node('p',w.intro,root,{class:'practice03-brief'});
 node('ol','',root,{class:'practice03-checklist','aria-label':'Результати роботи'});
 node('div','',root,{class:'actions practice03-tools',role:'group','aria-label':'Вікна навчального ПК'});
 node('div','',root,{class:'practice03-window',tabindex:'-1','data-practice-window':''});
 node('p','',root,{class:'note practice03-message','data-practice-message':'',role:'status',tabindex:'-1'});
 node('div','',root,{class:'practice03-report','data-practice-report':''});
 node('div','',root,{class:'actions practice03-actions'});
 node('p','',root,{class:'practice-score','data-job-score':''});
 const details=node('details','',root,{class:'practice03-criteria'});
 node('summary','Як зараховується робота',details);
 node('p','Спочатку виконай заявку. Оцінка нараховується після здачі готової роботи. Кожна робота дає половину результату за практику. Межа за спробами: 100%, 70%, 40%. Оцінювана підказка віднімає 10 відсоткових пунктів. Раніше зароблений результат не зменшується.',details);
 const labels=i===0?
  {count:'Кількість',size:'Розмір',enabled:'Увімкнені',disabled:'Вимкнені',restore:'Відновлення'}:
  {name:'Назва',source:'Джерело',purpose:'Призначення',proof:'Доказ',difference:'Різниця'};
 const legacy=Object.entries(s.jobs[i].draft).filter(([k,v])=>Object.hasOwn(labels,k)&&typeof v==='string'&&v.trim());
 if(legacy.length){
  const prev=node('details','',root);
  node('summary','Мої записи з попередньої версії',prev);
  legacy.forEach(([k,v])=>node('p',labels[k]+': '+v,prev));
 }
 return root;
});
const get=(i,q)=>panels[i].querySelector(q);
const results=i=>{
 const d=data[i];
 return i===0?[
  [d.inventory,'Реєстр програм збережено','Додай до реєстру всі встановлені програми.'],
  [d.snapshot,'Початковий стан зафіксовано','Збережи початковий стан засобів Windows.'],
  [d.trial,'Потрібні зміни застосовано','Застосуй три зміни із заявки.'],
  [d.returned&&same(d.committed,initial)&&same(d.draft,initial),'Початковий стан відновлено','Віднови всі позначки й застосуй їх.']
 ]:[
  [d.inspected,'Recuva підтверджено в списку програм','Знайди Recuva в списку програм і відкрий її відомості.'],
  [d.bin.includes('pack'),'Інсталятор переміщено в Кошик','Знайди інсталятор Recuva в «Завантаженнях» і перемісти в Кошик.'],
  [!d.bin.includes('note'),'Пам’ятка лишилася в папці','Поверни пам’ятку з Кошика в «Завантаження».'],
  [d.launched&&!d.running&&d.bin.includes('pack'),'Recuva запущено й закрито після прибирання','Запусти Recuva з меню «Пуск» після прибирання й закрий вікно.']
 ];
};
const report=i=>i===0?[
 'Збережено реєстр: '+programs.length+' програми, '+programs.reduce((n,p)=>n+p[2],0)+' МБ.',
 ...programs.map(([,title,size])=>title+' · '+size+' МБ'),
 'Під час випробування: TFTP і прості служби TCP/IP увімкнено; XPS вимкнено. Друк до PDF не змінено.',
 'Після перевірки: усі початкові стани відновлено.'
 ]:[
 'Recuva є в списку встановлених програм.',
 files.pack+' переміщено до Кошика. '+files.note+' залишено в папці «Завантаження».',
 'Після переміщення файла Recuva відкрилася з меню «Пуск» і була закрита без сканування.'
 ];
function windowTitle(parent,label){
 node('h4',label,parent,{class:'practice03-window-title'});return node('div','',parent,{class:'practice03-inner'});
}
function toggle(parent,label,key,checked,disabled=false,kind='checkbox'){
 const l=node('label','',parent,{class:'install-toggle practice03-row'});
 const e=node('input','',l,{type:kind,'data-work-change':key,disabled:disabled?'':undefined});e.checked=checked;
 node('span',label,l);return e;
}
function inventory(d,w,showSnapshot){
 if(d.tab==='inventory'){
  const p=windowTitle(w,'Панель керування · Програми та засоби');
  node('p','Відсортуй список за розміром і додай усі рядки до реєстру.',p);
  btn(p,d.sort?'За розміром: від більшого':'Сортувати за розміром','sort',false,{'aria-pressed':String(d.sort)});
  const set=node('fieldset','',p,{class:'practice03-set'});node('legend','Установлені програми',set);
  const rows=d.sort?[...programs].sort((a,b)=>b[2]-a[2]):programs;
  rows.forEach(([id,name,size])=>toggle(set,name+' · '+size+' МБ','row:'+id,d.rows.includes(id),d.inventory));
  node('p','У реєстрі: '+d.rows.length+' із '+programs.length+' · '+programs.reduce((n,[id,,size])=>n+(d.rows.includes(id)?size:0),0)+' МБ',p,{class:'note'});
  if(!d.inventory)btn(p,'Зберегти реєстр','registry',true);
  else node('p','Реєстр збережено. Тепер перевір «Засоби Windows».',p,{class:'practice03-proof'});
  return;
 }
 const p=windowTitle(w,'Панель керування · Засоби Windows');
 if(!d.snapshot){
  node('p','Перед змінами зафіксуй, які засоби ввімкнені. Цей знімок потрібен, щоб потім повернути ПК до початкового стану.',p);
  stock.forEach(([,label],i)=>node('p',label+': '+(initial[i]?'увімкнено':'вимкнено'),p,{class:'practice03-state'}));
  btn(p,'Зберегти початковий стан','snapshot',true);return;
 }
 const set=node('fieldset','',p,{class:'practice03-set'});
 node('legend',d.trial?'Віднови налаштування за знімком':'Підготуй зміни із заявки',set);
 stock.forEach(([,label],i)=>toggle(set,label,'feat:'+i,d.draft[i],d.returned));
 const saved=node('details','',p,{'data-practice-snapshot':'',open:showSnapshot?'':undefined});node('summary','Початковий і застосований стани',saved);
 const list=node('ul','',saved);stock.forEach(([,label],i)=>node('li',label+': '+(initial[i]?'увімкнено':'вимкнено')+' → '+(d.committed[i]?'увімкнено':'вимкнено'),list));
 if(d.returned){node('p','Усі налаштування збігаються з початковим знімком.',p,{class:'practice03-proof'});return;}
 if(d.trial)node('p','Пробну конфігурацію застосовано. Поверни позначки за початковим знімком і застосуй ще раз.',p);
 btn(p,'Застосувати зміни','apply',true);
}
function service(d,w){
 if(d.tab==='apps'){
  const p=windowTitle(w,'Панель керування · Програми та засоби');
  const list=node('ul','',p,{class:'practice03-list'});programs.slice(1).forEach(([,title])=>node('li',title,list));
  const item=node('li','',list);btn(item,'Recuva · Piriform','inspect',false,{'aria-pressed':String(d.inspected)});
  if(d.inspected)node('p','Запис Recuva є у списку встановлених програм. Інсталятор у «Завантаженнях» є окремим файлом.',p,{class:'practice03-proof'});
  return;
 }
 if(d.tab==='files'){
  const p=windowTitle(w,'Провідник · Завантаження');
  if(d.confirm){
   node('p','Перемістити в Кошик «'+files[d.selected]+'»?',p,{class:'note'});
   const row=node('div','',p,{class:'actions'});
   btn(row,'Перемістити в Кошик','remove',true);btn(row,'Скасувати','cancel');return;
  }
  const set=node('fieldset','',p,{class:'practice03-set'});node('legend','Файли в папці',set);
  for(const [id,name] of Object.entries(files))if(!d.bin.includes(id)){
   const e=toggle(set,name+(id==='pack'?' · застосунок-інсталятор':' · текстовий документ'),'file:'+id,d.selected===id,false,'radio');e.name='practice03-file';
  }
  if(d.bin.length===2)node('p','Папка порожня.',set);
  if(d.bin.length<2)btn(p,'Видалити вибраний файл','confirm',true);
  if(d.bin.includes('pack'))node('p','Інсталятора у папці більше немає.',p,{class:'practice03-proof'});
  return;
 }
 if(d.tab==='bin'){
  const p=windowTitle(w,'Робочий стіл · Кошик');
  if(!d.bin.length)node('p','Кошик порожній.',p);
  for(const id of d.bin)btn(node('div','',p,{class:'actions practice03-bin'}),'Відновити '+files[id],'restore:'+id);
  return;
 }
 const p=windowTitle(w,d.running?'Recuva · Майстер відновлення':'Пуск · Усі програми');
 if(d.running){
  node('p','Recuva відкрилася. Для перевірки запуску сканування не потрібне.',p);
  btn(p,'Закрити Recuva','close',true);
 }else{
  btn(p,'Запустити Recuva','launch',true);
  if(d.launched)node('p','Повторний запуск після прибирання перевірено. Вікно закрите.',p,{class:'practice03-proof'});
 }
}
const tabs=[['Програми та засоби','Засоби Windows'],['Програми та засоби','Завантаження','Кошик','Пуск']];
function render(i,focus=''){
 const d=data[i],j=s.jobs[i],checks=get(i,'.practice03-checklist'),tools=get(i,'.practice03-tools'),w=get(i,'[data-practice-window]');
 checks.replaceChildren();for(const [ok,label] of results(i)){
  const li=node('li',label,checks,{'data-done':String(ok)});
  node('span',ok?'Виконано':'Ще ні',li);
 }
 tools.replaceChildren();validTabs[i].forEach((k,n)=>btn(tools,tabs[i][n],'tab:'+k,false,{'aria-pressed':String(d.tab===k)}));
 const opened=w.querySelector('[data-practice-snapshot]')?.open;
 w.replaceChildren();(i===0?inventory:service)(d,w,opened??(i===0&&d.trial&&!d.returned));
 // A submitted report is a saved artifact. Keep the workspace read-only until an explicit replay.
 if(d.submitted)w.querySelectorAll('button,input').forEach(el=>{el.disabled=true;});
 const m=get(i,'[data-practice-message]');m.textContent=msgs[i];m.hidden=!msgs[i];
 const r=get(i,'[data-practice-report]');r.replaceChildren();r.hidden=!d.submitted;
 if(d.submitted){node('h4','Журнал виконаної роботи',r);const list=node('ul','',r);report(i).forEach(t=>node('li',t,list));}
 const actions=get(i,'.practice03-actions');actions.replaceChildren();
 if(d.submitted){
  btn(actions,'Завантажити журнал','download',false,{'data-download':''});
  btn(actions,'Повторити роботу','reset');
 }else{
  if(j.best!==100&&j.attempts<3)btn(actions,j.hint?'Показати підказку':'Підказка (−10 в. п.)','hint');
  btn(actions,'Здати роботу','submit',true,{'data-check':''});
 }
 get(i,'[data-job-score]').textContent=(j.best===null?'Ще не перевірено':'Найкращий результат: '+j.best+'%')+' · Спроб: '+j.attempts+'/3';
 if(focus==='window')w.focus({preventScroll:true});
 else if(focus==='message')m.focus({preventScroll:true});
 else if(focus)panels[i].querySelector('[data-work-'+focus+']')?.focus({preventScroll:true});
}
const lastNote=(i,text,kind='')=>{
 msgs[i]=text;render(i,text?'message':'window');saveWork(i);
 if(kind)dispatch('feedback',{stage:'practice',item:i,status:kind,message:text});
};
function hints(i){
 const d=data[i],w=get(i,'[data-practice-window]');
 let a,b,target=w;
 const tab=k=>get(i,'[data-work-action="tab:'+k+'"]');
 if(d.submitted){a='Заявку виконано. Журнал доступний для завантаження.';b='Щоб виконати роботу знову, натисни «Повторити роботу». Бал збережеться.';target=get(i,'[data-work-action=download]');}
 else if(i===0&&!d.inventory){a='Почни зі списку встановлених програм.';b='Відсортуй програми за розміром, познач кожну й збережи реєстр.';if(d.tab!=='inventory')target=tab('inventory');}
 else if(i===0&&!d.snapshot){a='Перед змінами потрібна копія поточних налаштувань.';b='У «Засобах Windows» натисни «Зберегти початковий стан».';if(d.tab!=='features')target=tab('features');}
 else if(i===0&&!d.trial){a='Звір зміни із заявкою і не чіпай друк до PDF.';b='Познач TFTP та прості служби TCP/IP, зніми позначку XPS та застосуй зміни.';if(d.tab!=='features')target=tab('features');}
 else if(i===0&&!d.returned){a='Відкрий початковий знімок і порівняй позначки.';b='Вимкни TFTP і прості служби TCP/IP, поверни XPS. Друк до PDF лиши увімкненим.';if(d.tab!=='features')target=tab('features');}
 else if(i===1&&!d.inspected){a='Файл у «Завантаженнях» не підтверджує встановлення.';b='Відкрий «Програми та засоби» і натисни запис Recuva.';if(d.tab!=='apps')target=tab('apps');}
 else if(i===1&&d.bin.includes('note')){a='Пам’ятка має лишитися в «Завантаженнях».';b='Відкрий Кошик і віднови файл пам’ятки.';if(d.tab!=='bin')target=tab('bin');}
 else if(i===1&&!d.bin.includes('pack')){a='Прибираємо файл-пакет, а не встановлену програму.';b='У «Завантаженнях» вибери recuva-setup-x64.exe й підтвердь переміщення в Кошик.';if(d.tab!=='files')target=tab('files');}
 else if(i===1&&(!d.launched||d.running)){a='Тепер перевір, що Recuva працює без інсталятора.';b='Відкрий «Пуск», запусти Recuva та закрий вікно без сканування.';if(d.tab!=='start')target=tab('start');}
 else{a='Усі ознаки готовності зібрано.';b='Натисни «Здати роботу», щоб побачити оцінку та журнал.';target=get(i,'[data-check]');}
 return [a,b,target];
}
window.CyfroPractice03Help=()=>hints(current);
panels.forEach((p,i)=>{
 p.addEventListener('change',e=>{
  const source=e.target.dataset.workChange;if(!source||data[i].submitted)return;
  const [kind,id]=source.split(':'),d=data[i];
  if(kind==='row')d.rows=e.target.checked?[...d.rows,id]:d.rows.filter(k=>k!==id);
  if(kind==='feat')d.draft[Number(id)]=e.target.checked;
  if(kind==='file')d.selected=id;
  msgs[i]='';saveWork(i);render(i,'change="'+source+'"');
 });
 p.addEventListener('click',e=>{
  const key=e.target.closest('[data-work-action]')?.dataset.workAction;
  if(!key)return;
  const d=data[i],j=s.jobs[i];
  if(key.startsWith('tab:')){d.tab=key.slice(4);d.confirm=false;lastNote(i,'');return;}
  if(key==='reset'){data[i]=makeData(i);lastNote(i,'Почато повторне виконання. Зароблений бал не скинуто.');return;}
  if(key==='download'&&d.submitted){
   const u=URL.createObjectURL(new Blob([[work[i].title,...report(i)].join('\n')],{type:'text/plain;charset=utf-8'}));
   const a=node('a','',document.body,{href:u,download:'cyfropomich-03-practice-'+(i+1)+'.txt'});a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),1500);return;
  }
  if(d.submitted)return;
  if(key==='hint'){j.hint=true;lastNote(i,hints(i)[1]);return;}
  if(key==='submit'){
   const check=results(i),missing=check.find(x=>!x[0]);
   if(missing)return lastNote(i,missing[2]+' Спробу не витрачено.','error');
   d.submitted=true;saveWork(i);
   const graded=app.job(i,check.map(([ok,label,fix])=>({ok,label,fix})));
   score();
   return lastNote(i,graded?'Заявку зараховано. Журнал складено з виконаних дій.':'Заявку виконано. Попередня оцінка збережена.','success');
  }
  if(i===0){
   if(key==='sort'){d.sort=!d.sort;return lastNote(i,'');}
   if(key==='registry'){
    if(d.rows.length!==programs.length||!d.sort)return lastNote(i,'Відсортуй за розміром і додай до реєстру всі три програми.','error');
    d.inventory=true;return lastNote(i,'Реєстр збережено: 3 програми, 72 МБ.');
   }
   if(key==='snapshot'){d.snapshot=true;return lastNote(i,'Знімок збережено. До застосування галочки не змінюють стан Windows.');}
   if(key==='apply'){
    const goal=d.trial?initial:requested;
    d.committed=[...d.draft];
    if(!same(d.committed,goal)){
     return lastNote(i,d.trial?'Стан не збігається з початковим. Звір позначки зі знімком і застосуй ще раз.':'Застосований стан не збігається із заявкою. Звір усі чотири засоби, включно з друком до PDF.','error');
    }
    if(d.trial)d.returned=true;else d.trial=true;
    return lastNote(i,d.returned?'Початковий стан відновлено.':'Зміни застосовано. Тепер віднови початковий стан.');
   }
   return;
  }
  if(key==='inspect'){d.inspected=true;return lastNote(i,'Recuva знайдено в списку програм.');}
  if(key==='confirm'){
   if(!d.selected)return lastNote(i,'Спочатку вибери файл.','error');
   d.confirm=true;return lastNote(i,'');
  }
  if(key==='cancel'){d.confirm=false;return lastNote(i,'Жоден файл не переміщено.');}
  if(key==='remove'&&d.confirm&&d.selected&&!d.bin.includes(d.selected)){
   const id=d.selected;d.bin.push(id);d.selected='';d.confirm=false;
   return lastNote(i,id==='note'?'До Кошика потрапила пам’ятка. Віднови її: за заявкою прибираємо лише інсталятор.':'Інсталятор у Кошику. Це не деінсталювало Recuva.',id==='note'?'error':'');
  }
  if(key.startsWith('restore:')){
   const id=key.slice(8);d.bin=d.bin.filter(x=>x!==id);
   if(id==='pack'){d.launched=false;d.launchAfterCleanup=false;}
   return lastNote(i,files[id]+' повернено в «Завантаження».');
  }
  if(key==='launch'){d.running=true;d.launchAfterCleanup=d.bin.includes('pack');return lastNote(i,'Вікно Recuva відкрилося.');}
  if(key==='close'&&d.running){
   d.running=false;d.launched=d.launchAfterCleanup&&d.bin.includes('pack');
   return lastNote(i,d.launched?'Запуск після прибирання підтверджено.':'Вікно закрито. Після прибирання інсталятора повтори перевірку запуску.');
  }
 });
});
let ready=false;
const nav=A.pager(pager,{count:panels.length,index:current,previousLabel:'Попередня практична робота',nextLabel:'Наступна практична робота',change(i){
 current=i;panels.forEach((p,j)=>p.hidden=i!==j);switches.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
 s.practicePage=i;render(i);save();dispatch('stage','practice');
 if(ready)get(i,'h3').focus({preventScroll:true});ready=true;
}});
switches.forEach((b,i)=>b.onclick=()=>{if(i!==current)nav.go(i);});
};
