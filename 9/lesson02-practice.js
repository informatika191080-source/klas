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
 const criteria=i=>i===0?keys.map(k=>[!!draft[0].report[k],devices[k].title+' перевірено', 'Відкрий вкладку «Драйвер», перевір роботу і додай результат: '+devices[k].title+'.']):[
  [draft[1].identity,'Відомості про систему додано','Додай у паспорт відомості з вікна «Про систему».'],
  [draft[1].bootDone&&same(draft[1].options,startGoal),'Результат входу перевірено','Перевір контрольний вхід з автозапуском лише «Сповіщень школи».'],
  [draft[1].path,'Папку з драйвером зафіксовано','Відкрий папку, що містить pv310.sys, і додай її шлях до паспорта.']
 ];
 const info=[
  ['Діагностика трьох пристроїв','Підготуй кабінет до уроку: відкрий внутрішню сторінку через мережу кабінету, перевір підключені навушники й виведи контрольний візерунок на проєктор. Для кожного пристрою відкрий вкладку «Драйвер» і додай перевірений запис до журналу.'],
  ['Підготуй паспорт ПК до передавання','Додай відомості про Windows. Вимкни автозапуск «Нотатника класу», не змінюючи інші програми, і виконай контрольний вхід. У Провіднику знайди папку з pv310.sys і додай її шлях, а не ім’я файла.']
 ];
 const source=s.scenario?.practice02;
 const fresh=i=>i===0?{device:'net',tab:'props',opened:{},options:{net:0,audio:0,video:0},checked:{},report:{},submitted:false}:{tab:'info',identity:false,options:[...startDefault],bootDone:false,bootTried:false,path:false,dir:'system',submitted:false};
 const draft=[fresh(0),fresh(1)];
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
  b.bootDone=y.bootDone===true&&same(b.options,startGoal);b.dir=y.dir==='drivers'?'drivers':'system';
  for(const i of [0,1])draft[i].submitted=source.draft[i]?.submitted===true&&criteria(i).every(q=>q[0]);
 }
 const persist=()=>{s.scenario={...s.scenario,practice02:{version:1,draft}};save();};
 const note=(p,t)=>E('p',t,p,{class:'note'});
 const labelText={os:'Операційна система',version:'Версія',maker:'Розробник',bits:'Розрядність',arch:'Архітектура',apps:'Автозапуск',path:'Папка драйвера',why:'Пояснення'};
 const legacyLabel=k=>/^\d(?:name|vendor|date|ver|role)$/.test(k)?'Пристрій '+(+k[0]+1)+' · '+({name:'Назва',vendor:'Постачальник',date:'Дата',ver:'Версія',role:'Призначення'})[k.slice(1)]:labelText[k];
 const reportRows=i=>i===0?keys.filter(k=>draft[0].report[k]).map(k=>[devices[k].model,[devices[k].vendor,devices[k].date,'версія '+devices[k].version,devices[k].result].join(' · ')]):[
  ...(draft[1].identity?[[pc[0][0],pc[0][1]+' · '+pc[1][1]+' · '+pc[2][1]+' · '+pc[3][1]]]:[]),
  ...(draft[1].bootDone?[['Контрольний вхід','Запустилися лише «Сповіщення школи».']]:[]),
  ...(draft[1].path?[['Папка драйвера',folder]]:[])
 ];
 function table(parent,rows){
  const dl=E('dl','',parent);
  for(const [name,value] of rows){E('dt',name,dl);E('dd',value,dl);}
 }
 const mount=$('practice-pager');
 const holder=E('div','');holder.className='os-action-jobs';mount.before(holder);
 E('h2','Практика: дві заявки навчального кабінету',holder,{tabindex:'-1'});
 note(holder,'Почни з будь-якої заявки. Для повного бала за практику виконай обидві. Усе відбувається в моделі, без доступу до твого ПК.');
 const menu=E('div','',holder,{class:'practice-choices',role:'group','aria-label':'Обери практичне завдання'});
 const choices=info.map((_,i)=>E('button','Практичне завдання '+(i+1),menu,{type:'button',class:'navbtn','data-practice-go':i,'aria-controls':'practical-task-'+(i+1)}));
 const msgs=['',''];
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
  E('p','Залікова спроба витрачається лише після завершення заявки. Кожна робота дає половину бала за практику. Межі за спробами: 100%, 70%, 40%; оцінювана підказка віднімає 10 відсоткових пунктів.',rubric);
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
   startup.forEach(([title],i)=>{const l=E('label','',w,{class:'os-job-check'});const input=E('input','',l,{type:'checkbox','data-l02-start':i});input.checked=d.options[i];E('span',title,l);});
   button(w,'Виконати контрольний вхід','login',true);
   if(d.bootTried)E('p','Після входу відкрито: '+(startup.filter((_,i)=>d.options[i]).map(([name])=>name).join(', ')||'жодної програми')+'.',w,{class:d.bootDone?'os-job-ok':'note'});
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
 function render(i){
  const p=panels[i],d=draft[i],j=s.jobs[i],list=p.querySelector('[data-l02-status]'),w=p.querySelector('[data-l02-window]');
  list.replaceChildren();for(const [ok,title] of criteria(i))E('span',title+' · '+(ok?'готово':'ще ні'),list,{'data-done':String(ok)});
  w.replaceChildren();(i===0?diag:passport)(w,d);
  if(d.submitted)w.querySelectorAll('button,input,select').forEach(x=>{if(!/^(page|device|dir):/.test(x.dataset.l02JobAction||''))x.disabled=true;});
  const m=p.querySelector('[data-l02-message]');m.textContent=msgs[i];m.hidden=!msgs[i];
  const r=p.querySelector('[data-l02-report]');r.replaceChildren();
  const rows=reportRows(i);r.hidden=rows.length===0;if(rows.length){E('h4',i?'Паспорт ПК':'Журнал перевірок',r);table(r,rows);}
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
  if(i===0){
   const k=d.report[d.device]?keys.find(k=>!d.report[k]):d.device;
   if(k!==d.device)return ['Перейди до пристрою без запису.','Відкрий «'+devices[k].title+'» та перевір його.',w];
   if(!d.opened[k])return ['Відкрий дані встановленого драйвера.','На вкладці властивостей натисни «Відкрити вкладку “Драйвер”».',w];
   if(!d.checked[k])return ['Виконай функціональну перевірку пристрою.','Перейди до «'+devices[k].tool+'» і вибери «'+devices[k].labels[devices[k].target]+'».',w];
   return ['Відомості та результат тесту є.','Додай перевірку до журналу.',w];
  }
  if(!d.identity)return ['Додай відомості про Windows.','У вікні «Про систему» натисни «Додати відомості до паспорта».',w];
  if(!d.bootDone)return ['Перевір фактичний запуск програм.','В автозапуску вимкни лише «Нотатник класу» і виконай контрольний вхід.',w];
  return ['Знайди папку з файлом драйвера.','У Провіднику відкрий drivers і додай шлях папки до паспорта.',w];
 }
 window.CyfroPractice02Help=()=>help(current);
 function finish(i,msg='',status='',focus='window'){
  msgs[i]=msg;persist();render(i);
  const q=focus==='message'?'[data-l02-message]':'[data-l02-window]';
  panels[i].querySelector(q).focus({preventScroll:true});
  if(status)dispatch('feedback',{stage:'practice',item:i,status,message:msg});
 }
 function download(i){
  const doc=document.implementation.createHTMLDocument(info[i][0]);doc.documentElement.lang='uk';E('meta','',doc.head,{charset:'utf-8'});
  E('style','body{font:16px system-ui;max-width:850px;margin:2rem auto;padding:1rem}dt{font-weight:700}dd{margin:0 0 .6rem}',doc.head);
  E('h1',info[i][0],doc.body);table(doc.body,reportRows(i));
  const u=URL.createObjectURL(new Blob(['<!doctype html>'+doc.documentElement.outerHTML],{type:'text/html;charset=utf-8'}));
  const a=E('a','',document.body,{href:u,download:'cyfropomich-02-practice-'+(i+1)+'.html'});a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),1500);
 }
 panels.forEach((p,i)=>{
  p.addEventListener('change',e=>{
   const d=draft[i];if(d.submitted)return;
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
    if(key==='login'){d.bootTried=true;d.bootDone=same(d.options,startGoal);
     return finish(i,d.bootDone?'Після входу відкрилися лише «Сповіщення школи».':'Стан не збігається із заявкою. Залиши в автозапуску лише «Сповіщення школи».',d.bootDone?'':'error','message');}
    if(key==='path'&&d.dir==='drivers'){d.path=true;return finish(i,'Шлях папки додано до паспорта.');}
   }
  });
 });
 let ready=false;
 const pnav=A.pager(mount,{count:2,index:current,previousLabel:'Попередня практична робота',nextLabel:'Наступна практична робота',change(i){
  current=i;panels.forEach((p,j)=>p.hidden=j!==i);choices.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
  s.practicePage=i;render(i);save();dispatch('stage','practice');
  if(ready)panels[i].querySelector('h3').focus({preventScroll:true});ready=true;
 }});
 choices.forEach((b,i)=>b.onclick=()=>{if(i!==current)pnav.go(i);});
};
