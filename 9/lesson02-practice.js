'use strict';
window.CyfroLesson02Practice=({A,s,app,save,score,dispatch,pc,startup,folder})=>{
 const $=id=>document.getElementById(id);
 const E=(tag,text,p,attrs={})=>{const n=document.createElement(tag);n.textContent=text??'';Object.entries(attrs).forEach(([k,v])=>n.setAttribute(k,v));p?.append(n);return n;};
 const button=(p,label,key,primary=false,pressed)=>E('button',label,p,{type:'button',class:primary?'btn':'navbtn','data-l02-job-action':key,...(pressed===undefined?{}:{'aria-pressed':pressed})});
 const devices={
  net:{title:'Мережевий адаптер',model:'NetLink N120',vendor:'NetLink',date:'12.08.2025',version:'2.4.1',tool:'Мережа',run:'Відкрити внутрішню сторінку',labels:['Без підключення','Гостьова мережа','Мережа кабінету'],target:2,result:'Внутрішня сторінка кабінету відкрилася.'},
  audio:{title:'Аудіопристрій',model:'SoundWave S200',vendor:'SoundWave',date:'04.11.2025',version:'5.1.0',tool:'Виведення звуку',run:'Перевірити сигнал',labels:['Не підключені колонки','Підключені навушники'],target:1,result:'Обидва канали навушників отримали тестовий сигнал.'},
  video:{title:'Відеоадаптер',model:'PixelView V310',vendor:'PixelView',date:'19.02.2026',version:'31.0.4',tool:'Екрани',run:'Показати контрольний візерунок',labels:['Лише екран ПК','Екран ПК і проєктор'],target:1,result:'Контрольний візерунок видно на проєкторі.'}
 };
 const keys=Object.keys(devices), startDefault=[true,true,false], startGoal=[false,true,false];
 const same=(a,b)=>a.length===b.length&&a.every((x,i)=>x===b[i]);
 const regions=[['Світ','https://gs.statcounter.com/os-market-share/mobile/worldwide'],['Україна','https://gs.statcounter.com/os-market-share/mobile/ukraine']];
 const validShare=v=>/^(?:\d{1,3})(?:[.,]\d{1,3})?$/.test(v)&&Number(v.replace(',','.'))<=100;
 const criteria=i=>i===2?[
  [draft[2].months.every(m=>/^\d{4}-\d{2}$/.test(m))&&draft[2].months[1].slice(0,4)-draft[2].months[0].slice(0,4)===2&&draft[2].months[1].slice(5)===draft[2].months[0].slice(5),'Вибрано місяці з інтервалом два роки','Вкажи той самий місяць двох років з інтервалом у два роки.'],
  ...regions.map(([name],n)=>[draft[2].regions[n].os.every(v=>v.trim())&&draft[2].regions[n].os[0].trim().toLowerCase()!==draft[2].regions[n].os[1].trim().toLowerCase()&&draft[2].regions[n].values.every(validShare),'Зібрано показники: '+name,'Для регіону «'+name+'» запиши дві різні ОС і їхні частки в обох місяцях (від 0 до 100%).']),
  [draft[2].conclusion.trim().length>=12,'Сформульовано висновок','Порівняй початкові й кінцеві частки у світі та Україні, а потім запиши висновок.']
 ]:i===0?keys.map(k=>[!!draft[0].report[k],devices[k].title+' перевірено', 'Відкрий вкладку «Драйвер», перевір роботу і додай результат: '+devices[k].title+'.']):[
  [draft[1].identity,'Відомості про систему додано','Додай у паспорт відомості з вікна «Про систему».'],
  [draft[1].bootDone,'Програми автозапуску записано','Переглянь список автозапуску й додай увімкнені програми до паспорта.'],
  [draft[1].path,'Папку з драйвером зафіксовано','Відкрий папку, що містить pv310.sys, і додай її шлях до паспорта.']
 ];
 const info=[
  ['Діагностика трьох пристроїв','Підготуй кабінет до уроку: відкрий внутрішню сторінку через мережу кабінету, перевір підключені навушники й виведи контрольний візерунок на проєктор. Для кожного пристрою відкрий вкладку «Драйвер» і додай перевірений запис до журналу.'],
  ['Підготуй паспорт ПК до передавання','Збери назву, версію, розробника й архітектуру ОС. Переглянь, які програми запускаються автоматично, та запиши їх, не змінюючи налаштувань. У Провіднику знайди папку з pv310.sys і додай її шлях.'],
  ['Досліди популярність мобільних ОС','За даними Statcounter порівняй поширені мобільні ОС у світі й Україні за два роки. Запиши частки, побудуй дві діаграми, поясни зміни та збережи презентацію.']
 ];
 const source=s.scenario?.practice02;
 const fresh=i=>i===2?{months:['',''],regions:[0,1].map(()=>({os:['',''],values:['','','','']})),conclusion:'',submitted:false}:i===0?{device:'net',tab:'props',opened:{},options:{net:0,audio:0,video:0},checked:{},report:{},submitted:false}:{tab:'info',identity:false,options:[...startDefault],bootDone:false,bootTried:false,path:false,dir:'system',submitted:false};
 const draft=[fresh(0),fresh(1),fresh(2)];
 if(source?.version===1&&Array.isArray(source.draft)){
  const x=source.draft[0]||{},y=source.draft[1]||{},a=draft[0],b=draft[1];
  a.device=keys.includes(x.device)?x.device:'net';a.tab=x.tab==='tools'?'tools':'props';
  for(const k of keys){
   if(x.opened?.[k]===true)a.opened[k]=true;
   if(Number.isInteger(x.options?.[k])&&x.options[k]>=0&&x.options[k]<devices[k].labels.length)a.options[k]=x.options[k];
   if(a.options[k]===devices[k].target&&x.checked?.[k]===true)a.checked[k]=true;
   if(a.checked[k]&&a.opened[k]&&x.report?.[k]===true)a.report[k]=true;
  }
  if(['info','startup','files'].includes(y.tab))b.tab=y.tab;
  if(Array.isArray(y.options)&&y.options.length===3)b.options=y.options.map(v=>v===true);
  for(const k of ['identity','bootTried','path'])b[k]=y[k]===true;
  b.bootDone=y.bootDone===true;b.dir=y.dir==='drivers'?'drivers':'system';
  const t=source.draft[2], accept=(a,n,m)=>Array.isArray(a)&&a.length===n?a.map(v=>typeof v==='string'?v.slice(0,m):''):Array(n).fill('');
  if(t){draft[2].months=accept(t.months,2,7);draft[2].conclusion=typeof t.conclusion==='string'?t.conclusion.slice(0,1200):'';draft[2].regions=regions.map((_,n)=>({os:accept(t.regions?.[n]?.os,2,60),values:accept(t.regions?.[n]?.values,4,10)}));}
  for(const i of [0,1,2])draft[i].submitted=source.draft[i]?.submitted===true&&criteria(i).every(q=>q[0]);
 }
 const persist=()=>{s.scenario={...s.scenario,practice02:{version:1,draft}};save();};
 const note=(p,t)=>E('p',t,p,{class:'note'});
 const labelText={os:'Операційна система',version:'Версія',maker:'Розробник',bits:'Розрядність',arch:'Архітектура',apps:'Автозапуск',path:'Папка драйвера',why:'Пояснення'};
 const legacyLabel=k=>/^\d(?:name|vendor|date|ver|role)$/.test(k)?'Пристрій '+(+k[0]+1)+' · '+({name:'Назва',vendor:'Постачальник',date:'Дата',ver:'Версія',role:'Призначення'})[k.slice(1)]:labelText[k];
 const reportRows=i=>i===0?keys.filter(k=>draft[0].report[k]).map(k=>[devices[k].model,[devices[k].vendor,devices[k].date,'версія '+devices[k].version,devices[k].result].join(' · ')]):[
  ...(draft[1].identity?[[pc[0][0],pc[0][1]+' · '+pc[1][1]+' · '+pc[2][1]+' · '+pc[3][1]]]:[]),
  ...(draft[1].bootDone?[['Автозапуск',startup.filter((_,i)=>startDefault[i]).map(([name])=>name).join(', ')]]:[]),
  ...(draft[1].path?[['Папка драйвера',folder]]:[])
 ];
 function table(parent,rows){
  const dl=E('dl','',parent);
  for(const [name,value] of rows){E('dt',name,dl);E('dd',value,dl);}
 }
 const mount=$('practice-pager');
 const holder=E('div','');holder.className='os-action-jobs';mount.before(holder);
 E('h2','Практика: драйвери, паспорт ПК і мобільні ОС',holder,{tabindex:'-1'});
 note(holder,'Почни з будь-якого завдання. Перші два виконай на навчальній моделі, не змінюючи свій комп’ютер. Для третього потрібні дані з відкритої статистики.');
 const menu=E('div','',holder,{class:'practice-choices',role:'group','aria-label':'Обери практичне завдання'});
 const choices=info.map((_,i)=>E('button','Практичне завдання '+(i+1),menu,{type:'button',class:'navbtn','data-practice-go':i,'aria-controls':'practical-task-'+(i+1)}));
 const msgs=['','',''];
 const panels=info.map(([title,brief],i)=>{
  const p=E('article','',holder,{class:'lw-panel os-action-job',id:'practical-task-'+(i+1),'data-practice-card':i,hidden:''});
  E('h3',title,p,{tabindex:'-1'});E('p',brief,p,{class:'os-job-brief'});
  E('div','',p,{'data-l02-status':'',class:'os-job-progress'});
  E('div','',p,{'data-l02-window':'',class:'os-job-window',tabindex:'-1'});
  E('p','',p,{'data-l02-message':'',class:'note',role:'status',tabindex:'-1',hidden:''});
  E('div','',p,{'data-l02-report':'',class:'os-screen',hidden:''});
  E('div','',p,{'data-l02-buttons':'',class:'actions'});
  E('p','',p,{'data-job-score':'',class:'practice-score'});
  const rubric=E('details','',p);E('summary','Як зараховується робота',rubric);
  E('p','Залікова спроба витрачається лише після завершення заявки. Кожна робота дає третину бала за практику. Межі за спробами: 100%, 70%, 40%; оцінювана підказка віднімає 10 відсоткових пунктів.',rubric);
  const old=Object.entries(s.jobs[i].draft).filter(([k,v])=>legacyLabel(k)&&typeof v==='string'&&v.trim());
  if(old.length){
   const d=E('details','',p);E('summary','Чернетка з попередньої версії',d);table(d,old.map(([k,v])=>[legacyLabel(k),v]));
  }
  return p;
 });
 const win=(p,title)=>{E('h4',title,p,{class:'os-job-title'});return E('div','',p,{class:'os-job-body'});};
 const actions=p=>E('div','',p,{class:'actions os-job-controls'});
 const select=(p,label,values,value,action)=>{
  const field=E('label',label,p,{class:'os-job-select'}),n=E('select','',field,{'data-l02-job-option':action});
  values.forEach((v,i)=>E('option',v,n,{value:i}));n.value=value;
 };
 const diag=(p,d)=>{
  const row=actions(p);keys.forEach(k=>button(row,devices[k].title,'device:'+k,false,d.device===k));
  const k=d.device,x=devices[k],w=win(p,'Диспетчер пристроїв · '+x.model);
  const tabs=actions(w);button(tabs,'Властивості → Драйвер','props',false,d.tab==='props');button(tabs,x.tool,'tools',false,d.tab==='tools');
  if(d.tab==='props'){
   if(!d.opened[k]){E('p','Переглянь відомості про встановлений драйвер. Нічого не оновлюй.',w);button(w,'Відкрити вкладку «Драйвер»','open');}
   else table(w,[['Модель',x.model],['Постачальник',x.vendor],['Дата',x.date],['Версія',x.version]]);
  }else{
   select(w,'Вибери конфігурацію для перевірки',x.labels,d.options[k],k);
   button(w,x.run,'run',true);
   if(d.checked[k]){E('p',x.result,w,{class:'os-job-ok'});
    if(k==='net'){
     const preview=E('div','',w,{class:'os-job-preview'});
     E('strong','Внутрішня сторінка кабінету',preview);E('p','Мережа кабінету · матеріали до уроку доступні',preview);
    }
    if(k==='audio'){
     const meter=E('div','',w,{class:'os-job-meter',role:'img','aria-label':'Тестовий сигнал присутній в обох каналах'});
     for(const side of ['Лівий канал','Правий канал']){const row=E('div','',meter);E('span',side,row);E('span','Сигнал є',row,{class:'os-job-meter-bar'});}
    }
    if(k==='video'){const g=E('div','',w,{class:'os-job-pattern',role:'img','aria-label':'Контрольний шаховий візерунок на проєкторі'});for(let i=0;i<8;i++)E('span','',g,{'aria-hidden':'true'});}
   }
  }
  if(d.opened[k]&&d.checked[k]&&!d.report[k])button(w,'Додати перевірку до журналу','capture',true);
  if(d.report[k])E('p','Запис для цього пристрою збережено.',w,{class:'os-job-ok'});
 };
 const passport=(p,d)=>{
  const tabs=actions(p);for(const [k,t] of [['info','Про систему'],['startup','Автозапуск'],['files','Провідник']])button(tabs,t,'page:'+k,false,d.tab===k);
  if(d.tab==='info'){
   const w=win(p,'Налаштування · Система → Про систему');table(w,pc);button(w,d.identity?'Відомості додано':'Додати відомості до паспорта','identity',true);return;
  }
  if(d.tab==='startup'){
   const w=win(p,'Налаштування · Програми → Автозапуск');
   table(w,startup.map(([title],i)=>[title,startDefault[i]?'Увімкнено':'Вимкнено']));
   button(w,d.bootDone?'Запис додано':'Додати увімкнені програми до паспорта','login',true);
   return;
  }
  const w=win(p,'Провідник · '+(d.dir==='drivers'?folder:'C:\\Windows\\System32'));
  if(d.dir==='system'){
   E('p','Властивості PixelView V310 показують файл '+folder+'\\pv310.sys. Знайди папку, у якій він лежить.',w);
   button(w,'drivers · папка','dir:drivers');
  }else{
   E('p','pv310.sys · файл системного драйвера',w);
   button(w,'Додати шлях поточної папки','path',true);button(w,'На рівень вище','dir:system');
   if(d.path)E('p','Шлях папки додано до паспорта.',w,{class:'os-job-ok'});
  }
 };
 function charts(doc,p,d){
  for(const [ix,[name,href]] of regions.entries()){
   const part=doc.createElement('section');p.append(part);
   const heading=doc.createElement('h3');heading.textContent=name;part.append(heading);
   const row=d.regions[ix];
   for(const [j,value] of row.values.entries()){
    if(!validShare(value))continue;
    const label=doc.createElement('label'),meter=doc.createElement('meter');
    label.textContent=(row.os[Math.floor(j/2)]||'ОС')+' · '+(d.months[j%2]||'Місяць')+' · '+value+'% ';
    meter.max=100;meter.value=Number(value.replace(',','.'));label.append(meter);part.append(label,doc.createElement('br'));
   }
   const a=doc.createElement('a');a.href=href;a.textContent='Джерело: Statcounter Global Stats';part.append(a);
  }
 }
 function trends(p,d){
  const w=win(p,'Джерела, дані й діаграми');
  const help=E('p','Відкрий графік відповідного регіону. Обери той самий місяць у двох роках із різницею у два роки. Наведи вказівник або торкнися точки графіка, щоб побачити відсоток. Запиши частки двох ОС для обох дат. Портал перевіряє заповнення й формат чисел, а точні значення звір із джерелом.',w);
  const field=(host,label,value,set,kind='text')=>{
   const l=E('label',label,host,{class:'os-job-select'});
   const n=kind==='textarea'?E('textarea','',l,{rows:4,maxlength:1200}):E('input','',l,{type:kind,maxlength:60});
   n.value=value;
   n.addEventListener('input',()=>{set(n.value);persist();preview.replaceChildren();charts(document,preview,d);});
  };
  field(w,'Початковий місяць',d.months[0],v=>d.months[0]=v,'month');
  field(w,'Кінцевий місяць',d.months[1],v=>d.months[1]=v,'month');
  for(const [i,[label,url]] of regions.entries()){
   const group=E('fieldset','',w);E('legend',label,group);
   E('a','Статистика: '+label+' (нова вкладка)',group,{href:url,target:'_blank',rel:'noopener noreferrer'});
   const r=d.regions[i];
   for(let j=0;j<2;j++){
    field(group,'Назва ОС '+(j+1),r.os[j],v=>r.os[j]=v);
    for(let k=0;k<2;k++)field(group,'Частка ОС '+(j+1)+' у '+(k?'кінцевому':'початковому')+' місяці (%)',r.values[j*2+k],v=>r.values[j*2+k]=v);
   }
  }
  field(w,'Висновок: що саме змінилося?',d.conclusion,v=>d.conclusion=v,'textarea');
  E('h4','Діаграми презентації',w);
  const preview=E('div','',w,{class:'os-job-preview'});charts(document,preview,d);
 }
 function render(i){
  const p=panels[i],d=draft[i],j=s.jobs[i],list=p.querySelector('[data-l02-status]'),w=p.querySelector('[data-l02-window]');
  list.replaceChildren();for(const [ok,title] of criteria(i))E('span',title+' · '+(ok?'готово':'ще ні'),list,{'data-done':String(ok)});
  w.replaceChildren();(i===0?diag:i===1?passport:trends)(w,d);
  if(d.submitted)w.querySelectorAll('button,input,select,textarea').forEach(x=>{if(!/^(page|device|dir):/.test(x.dataset.l02JobAction||''))x.disabled=true;});
  const m=p.querySelector('[data-l02-message]');m.textContent=msgs[i];m.hidden=!msgs[i];
  const r=p.querySelector('[data-l02-report]');r.replaceChildren();
  const rows=i===2?[]:reportRows(i);r.hidden=rows.length===0;if(rows.length){E('h4',i?'Паспорт ПК':'Журнал перевірок',r);table(r,rows);}
  const b=p.querySelector('[data-l02-buttons]');b.replaceChildren();
  if(d.submitted){const dl=button(b,'Завантажити роботу','download');dl.dataset.download='';button(b,'Повторити роботу','reset');}
  else{if(j.best!==100&&j.attempts<3)button(b,j.hint?'Показати підказку':'Підказка (−10 в. п.)','hint');const submit=button(b,'Здати роботу','submit',true);submit.dataset.check='';}
  p.querySelector('[data-job-score]').textContent=(j.best===null?'Ще не перевірено':'Найкращий результат: '+j.best+'%')+' · Спроб: '+j.attempts+'/3';
 }
 let current=s.practicePage;
 function help(i){
  const d=draft[i],w=panels[i].querySelector('[data-l02-window]');
  if(d.submitted)return ['Заявку виконано.','Завантаж готовий звіт або повтори роботу, не втрачаючи бала.',panels[i].querySelector('[data-download]')];
  if(criteria(i).every(x=>x[0]))return ['Усі докази вже зібрано.','Натисни «Здати роботу».',panels[i].querySelector('[data-check]')];
  if(i===2)return ['Знайди дані на Statcounter.','Заповни показники, порівняй діаграми та запиши висновок.',w];
  if(i===0){
   const k=d.report[d.device]?keys.find(k=>!d.report[k]):d.device;
   if(k!==d.device)return ['Перейди до пристрою без запису.','Відкрий «'+devices[k].title+'» та перевір його.',w];
   if(!d.opened[k])return ['Відкрий дані встановленого драйвера.','На вкладці властивостей натисни «Відкрити вкладку “Драйвер”».',w];
   if(!d.checked[k])return ['Виконай функціональну перевірку пристрою.','Перейди до «'+devices[k].tool+'» і вибери «'+devices[k].labels[devices[k].target]+'».',w];
   return ['Відомості та результат тесту є.','Додай перевірку до журналу.',w];
  }
  if(!d.identity)return ['Додай відомості про Windows.','У вікні «Про систему» натисни «Додати відомості до паспорта».',w];
  if(!d.bootDone)return ['Переглянь програми автозапуску.','Запиши увімкнені програми до паспорта, не змінюючи налаштувань.',w];
  return ['Знайди папку з файлом драйвера.','У Провіднику відкрий drivers і додай шлях папки до паспорта.',w];
 }
 window.CyfroPractice02Help=()=>help(current);
 function finish(i,msg='',status='',focus='window'){
  msgs[i]=msg;persist();render(i);
  const q=focus==='message'?'[data-l02-message]':'[data-l02-window]';
  panels[i].querySelector(q).focus({preventScroll:true});
  if(status)dispatch('feedback',{stage:'practice',item:i,status,message:msg});
 }
 function presentation(d){
  const title='Популярність мобільних операційних систем';
  const slides=[{title,subtitle:d.months.join(' → '),body:'Світ і Україна · частка мобільних ОС (%)\nДжерело: Statcounter Global Stats'}];
  for(const [i,[name,href]] of regions.entries()){
   const r=d.regions[i], c=document.createElement('canvas');c.width=1000;c.height=570;const g=c.getContext('2d');
   g.fillStyle='#F3F8FF';g.fillRect(0,0,1000,570);
   g.font='22px Arial';g.fillStyle='#193E5C';g.textBaseline='middle';
   [0,25,50,75,100].forEach(n=>{const x=225+n*6.5;g.lineWidth=2;g.strokeStyle='#CFDCE9';g.beginPath();g.moveTo(x,35);g.lineTo(x,505);g.stroke();g.fillStyle='#193E5C';g.fillText(n+'%',x-17,530);});
   r.values.forEach((text,j)=>{
    const value=Number(text.replace(',','.')),y=45+j*120;
    g.fillStyle='#193E5C';g.fillText(r.os[Math.floor(j/2)],15,y+22,200);g.fillText(d.months[j%2],15,y+56);
    g.fillStyle=j%2?'#245D8B':'#287A68';g.fillRect(225,y+10,value*6.5,55);
    g.fillStyle='#193E5C';g.fillText(text+'%',Math.min(895,235+value*6.5),y+41,85);
   });
   slides.push({title:name,subtitle:'Частка мобільних ОС (%)',body:['Місяці спостереження:',...d.months,'Джерело: Statcounter Global Stats',href.replace('https://','')],images:[{dataURL:c.toDataURL('image/png'),alt:'Порівняння часток мобільних ОС: '+name,x:.47,y:.30,w:.51,h:.52}]});
  }
  slides.push({title:'Висновок',body:d.conclusion});
  window.CyfroPresentation.download({filename:'завдання 1.2.3.pptx',slides});
 }
 function download(i){
  if(i===2)return presentation(draft[2]);

  const F=window.CyfroTextFormats07;
  const header={type:'text',text:info[i][0],size:17,bold:true};
  const columns=i===0?['Пристрій','Відомості й результат перевірки']:['Поле паспорта','Зафіксовані відомості'];
  const rows=[columns,...reportRows(i)];
  const blocks=[header,{type:'table',rows}];
  if(i===0)blocks.push({type:'text',text:'Драйвер дає операційній системі змогу працювати з конкретним пристроєм. Версію та дату драйвера можна переглянути у його властивостях.'});
  F.download(F.writers.docx(blocks),i===1?'завдання 1.2.1.docx':'Драйвери трьох пристроїв.docx');
 }
 panels.forEach((p,i)=>{
  p.addEventListener('change',e=>{
   const d=draft[i];if(d.submitted||i===2)return;
   const k=e.target.dataset.l02JobOption;
   if(k&&keys.includes(k)){d.options[k]=Number(e.target.value);delete d.checked[k];delete d.report[k];}
   const n=Number(e.target.dataset.l02Start);
   if(i===1&&[0,1,2].includes(n)){d.options[n]=e.target.checked;d.bootDone=false;d.bootTried=false;}
   msgs[i]='';persist();render(i);
   (k?p.querySelector('[data-l02-job-option="'+k+'"]'):p.querySelector('[data-l02-start="'+n+'"]'))?.focus({preventScroll:true});
  });
  p.addEventListener('click',e=>{
   const key=e.target.closest('[data-l02-job-action]')?.dataset.l02JobAction;
   if(!key)return;
   const d=draft[i],j=s.jobs[i],k=d.device,x=devices[k];
   if(key.startsWith('device:')){d.device=key.slice(7);d.tab='props';return finish(i);}
   if(key.startsWith('page:')){d.tab=key.slice(5);return finish(i);}
   if(key.startsWith('dir:')){d.dir=key.slice(4);return finish(i);}
   if(key==='download'&&d.submitted)return download(i);
   if(key==='reset'){draft[i]=fresh(i);return finish(i,'Почато повтор. Найкращий бал збережено.');}
   if(d.submitted)return;
   if(key==='hint'){j.hint=true;return finish(i,help(i)[1],'','message');}
   if(key==='submit'){
    const checks=criteria(i),missing=checks.find(x=>!x[0]);
    if(missing)return finish(i,missing[2]+' Спробу не витрачено.','error','message');
    d.submitted=true;persist();const graded=app.job(i,checks.map(([ok,label,fix])=>({ok,label,fix})));score();
    return finish(i,graded?'Заявку зараховано.':'Заявку виконано. Попередній бал збережено.','success','message');
   }
   if(i===0){
    if(key==='props'||key==='tools'){d.tab=key;return finish(i);}
    if(key==='open'){d.opened[k]=true;return finish(i);}
    if(key==='run'){
     if(d.options[k]!==x.target)return finish(i,({net:'Сторінку не відкрито. Перевір, чи ти підключився саме до мережі кабінету.',audio:'Сигнал не надійшов. Вибери підключений пристрій виведення.',video:'На проєкторі зображення немає. Перевір, куди виводиться візерунок.'})[k],'error','message');
     d.checked[k]=true;return finish(i,x.result,'','message');
    }
    if(key==='capture'&&d.opened[k]&&d.checked[k]){d.report[k]=true;return finish(i,'Перевірку додано до журналу.','','message');}
   }else{
    if(key==='identity'){d.identity=true;return finish(i,'Відомості про систему додано.');}
    if(key==='login'){d.bootDone=true;return finish(i,'Увімкнені програми автозапуску записано. Налаштування не змінено.');}
    if(key==='path'&&d.dir==='drivers'){d.path=true;return finish(i,'Шлях папки додано до паспорта.');}
   }
  });
 });
 let ready=false;
 const pnav=A.pager(mount,{count:3,index:current,previousLabel:'Попередня практична робота',nextLabel:'Наступна практична робота',change(i){
  current=i;panels.forEach((p,j)=>p.hidden=j!==i);choices.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
  s.practicePage=i;render(i);save();dispatch('stage','practice');
  if(ready)panels[i].querySelector('h3').focus({preventScroll:true});ready=true;
 }});
 choices.forEach((b,i)=>b.onclick=()=>{if(i!==current)pnav.go(i);});
};
