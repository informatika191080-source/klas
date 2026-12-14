'use strict';
window.CyfroLesson01Practice=({A,s,app,save,score,dispatch})=>{
 const p=document.getElementById('practice'), pager=document.getElementById('practice-pager'), F=window.CyfroTextFormats07;
 const E=(tag,text,parent,attrs={})=>{const n=document.createElement(tag);n.textContent=text||'';Object.entries(attrs).forEach(([k,v])=>n.setAttribute(k,v));parent?.append(n);return n;};
 const button=(p,t,fn,primary=false)=>{const b=E('button',t,p,{type:'button',class:primary?'btn':'navbtn'});b.onclick=fn;return b;};
 const titles=['Досліди інформаційну систему установи','Досліди встановлені програми','З’ясуй умови ліцензій'];
 const desc=['Обери школу, магазин, поліклініку або автостанцію. З’ясуй, для чого потрібна її інформаційна система, які дані вона використовує та хто з ними працює. Оформи відповіді в документі, додай таблицю складових і схему обміну даними.',
 'Відкрий «Пуск» → «Усі програми» або переглянь навчальний перелік. Обери вісім різних установлених програм, визнач тип ПЗ і запиши призначення кожної.',
 'Обери чотири програми з різними умовами використання. Знайди умови на сайті виробника, у тексті ліцензії або в меню «Про програму». Для кожної запиши тип ліцензії, джерело й правило, яке підтверджує твій висновок.'];
 const types=['Системне ПЗ','Службове ПЗ','Прикладне ПЗ','Системи програмування'];
 const licenses=['Комерційна (платна)','Безкоштовна пропрієтарна','Пробна (trial / shareware)','Вільна / відкрита'];
 const parts=['Апаратне забезпечення','Програмне забезпечення','Дані','Користувачі'];
 const flowLabels=['Відправник','Вхідні дані','Інформаційна система','Вихідні дані','Отримувач'];
 const questions=['Установа','Які дані опрацьовує система?','Хто з нею працює?','Для чого вона потрібна?'];
 const cols=[null,['Назва програми','Тип ПЗ','Призначення'],['Назва програми','Тип ліцензії','Джерело (назва сторінки, меню або URL)','Умова, яка підтверджує твій висновок']];
 const names=titles.map((_,i)=>'вправа 1.'+(i+1)+'.docx');
 const fresh=i=>({rows:i===0?[questions.map(()=>''),parts.map(()=>''),flowLabels.map(()=>'')]:Array.from({length:i===1?8:4},()=>cols[i].map(()=>'')),done:false});
 const work=titles.map((_,i)=>s.jobs[i].draft.lesson01Card?.version===1?s.jobs[i].draft.lesson01Card:fresh(i));
 const persist=i=>{s.jobs[i].draft.lesson01Card={version:1,...work[i]};save();};
 const present=x=>x.trim().length>0;
 const different=xs=>new Set(xs.map(x=>x.trim().toLowerCase())).size;
 const criteria=i=>{
  const r=work[i].rows, result=[];
  function add(ok,label,fix){result.push({ok,label,fix});}
  if(!i){
   [questions,parts,flowLabels].forEach((labels,n)=>{
    const j=r[n].findIndex(v=>!present(v));
    add(j<0,['На запитання є відповіді','Описано чотири складові','Побудовано схему'][n],j<0?'':'Заповни поле «'+labels[j]+'».');
   });
  }else{
   r.forEach((v,n)=>{const j=v.findIndex(x=>!present(x));add(j<0,'Рядок '+(n+1)+' заповнено',j<0?'':'Доповни рядок '+(n+1)+': «'+cols[i][j]+'».');});
   add(different(r.map(v=>v[0]))===r.length,'Назви не повторюються','Добери різні програми: назви повторюються.');
   if(i===1)add(different(r.map(v=>v[2]))>1,'Описано різні призначення програм','Укажи, що саме виконує кожна програма. Не повторюй той самий опис у всіх рядках.');
   else add(different(r.map(v=>v[1]))===4,'Досліджено чотири різні типи ліцензій','Добери чотири різні типи ліцензій.');
  }
  return result;
 };
 function draw(c,data){
  const x=c.getContext('2d');x.fillStyle='#eef7ff';x.fillRect(0,0,860,170);x.textAlign='center';
  [115,430,745].forEach((px,n)=>{
   x.fillStyle='#215989';x.fillRect(px-102,57,204,87);x.fillStyle='white';x.font='bold 15px Arial';x.fillText(flowLabels[n*2],px,82);
   x.font='14px Arial';x.fillText(data[n*2]||'…',px,112,182);
  });
  [272,588].forEach((px,n)=>{
   x.fillStyle='#193a60';x.font='14px Arial';x.fillText(data[n*2+1]||'…',px,87,102);
   x.font='bold 30px Arial';x.fillText('→',px,120);
  });
  c.setAttribute('aria-label','Схема: '+data.map(x=>x||'порожньо').join(' → '));
 }
 const field=(p,label,value,set,options)=>{
  const l=E('label',label,p,{class:'practice-field'});
  const n=options?E('select','',l):E('textarea','',l,{rows:2,maxlength:420,style:'width:100%;box-sizing:border-box'});
  if(options){E('option','Обери тип',n,{value:''});options.forEach(t=>E('option',t,n,{value:t}));}
  n.value=value;n.addEventListener(options?'change':'input',()=>set(n.value));return n;
 };
 function download(i){
  const r=work[i].rows, h=text=>({type:'text',text,bold:true,size:16}), t=text=>({type:'text',text}), tb=rows=>({type:'table',rows});
  const blocks=[h(titles[i])];
  if(!i){
   blocks.push(...questions.flatMap((q,j)=>[h(q),t(r[0][j])]),h('Складові інформаційної системи'),tb([['Складова','Приклад'],...parts.map((x,j)=>[x,r[1][j]])]),h('Схема обміну даними'));
   const c=E('canvas',null,null,{width:860,height:170});draw(c,r[2]);
   blocks.push({type:'image',data:Uint8Array.from(atob(c.toDataURL().split(',')[1]),z=>z.charCodeAt(0)),alt:r[2].join(' → '),width:5200000,height:1028000},t(r[2].join(' → ')));
  }else blocks.push(tb([cols[i],...r]));
  F.download(F.writers.docx(blocks),names[i]);
 }
 for(const child of [...p.children])if(child!==pager&&child.id!=='previous-work'&&!child.matches('.eyebrow,.adventure-footer'))child.remove();
 const root=E('div');pager.before(root);
 E('h2','Практика: інформаційні системи та програми',root);
 E('p','Виконай три завдання в будь-якому порядку. Збережи кожен документ окремо.',root,{class:'note'});
 const menu=E('div','',root,{class:'practice-choices',role:'group','aria-label':'Практичні завдання'});
 const buttons=titles.map((_,i)=>E('button','Практичне завдання '+(i+1),menu,{class:'navbtn',type:'button','data-practice-go':i,'aria-controls':'system-work-'+i}));
 const panes=titles.map((_,i)=>E('article','',root,{class:'lw-panel practice03-task','data-practice-card':i,id:'system-work-'+i,hidden:''}));
 function render(i){
  const pane=panes[i],{rows,done}=work[i],job=s.jobs[i];pane.replaceChildren();
  E('h3',titles[i],pane,{tabindex:'-1'});E('p',desc[i],pane,{class:'practice03-brief'});
  const frame=E('div','',pane,{class:'practice03-window'});E('h4','Документ · '+names[i],frame,{class:'practice03-window-title'});
  const w=E('div','',frame,{class:'practice03-inner'});
  if(i){
   const d=E('details','',w);E('summary','Пуск → Усі програми · навчальний перелік',d);
   E('p','Браузер не бачить установлених програм на твоєму ПК. За можливості використовуй власний перелік Windows.',d);
   E('p','Windows, Word, Блокнот, Paint, Безпека Windows, Excel, 7-Zip, Chrome, VLC, LibreOffice, WinRAR, Python IDLE, Visual Studio Code.',d);
  }
  rows.forEach((r,j)=>{
   const g=E('fieldset','',w,{class:'practice03-set'});
   E('legend',i?'Рядок '+(j+1):['Відомості про установу','Таблиця складових','Схема обміну'][j],g);
   const canvas=i===0&&j===2?E('canvas','',null,{width:860,height:170,role:'img',style:'width:100%;height:auto'}):null;
   const labels=i?cols[i]:[questions,parts,flowLabels][j];
   r.forEach((value,k)=>{const x=field(g,labels[k],value,v=>{r[k]=v;persist(i);if(canvas)draw(canvas,r);},i&&k===1?(i===1?types:licenses):null);x.disabled=done;});
   if(canvas){g.append(canvas);draw(canvas,r);}
  });
  E('p','Система перевіряє, чи документ заповнено. Відомості про програми й ліцензії звір із джерелами.',pane,{class:'note'});
  const note=E('p',done?'Роботу зараховано. Збережи свій документ.':'',pane,{role:'status',tabindex:'-1',class:'note'});
  const buttons=E('div','',pane,{class:'actions'});
  if(done){
   button(buttons,'Завантажити «'+names[i]+'»',()=>download(i),true);
   button(buttons,'Повторити роботу',()=>{work[i]=fresh(i);persist(i);render(i);pane.querySelector('h3').focus();});
  }else{
   button(buttons,'Перевірити документ',()=>{
    const checks=criteria(i),f=checks.find(c=>!c.ok);
    if(f){note.textContent=f.fix+' Спробу не витрачено.';note.focus();dispatch('feedback',{stage:'practice',item:i,status:'error',message:f.fix});return;}
    work[i].done=true;persist(i);app.job(i,checks);score();render(i);pane.querySelector('[role=status]').focus();dispatch('feedback',{stage:'practice',item:i,status:'success',message:'Роботу зараховано. Збережи документ.'});
   },true).dataset.check=i;
  }
  E('p',job.best===null?'Ще не перевірено':'Найкращий результат: '+job.best+'%',pane,{'data-job-score':''});
  const old=Object.entries(job.draft).filter(([k,v])=>k!=='lesson01Card'&&typeof v==='string'&&v.trim());
  if(old.length){const d=E('details','',pane);E('summary','Мої попередні записи',d);old.forEach(([,x])=>E('p',x,d));}
 }
 let current=s.practicePage,ready=false;
 window.CyfroPractice01Help=()=>{
  const f=criteria(current).find(c=>!c.ok);
  return [f?f.fix:'Перевір документ і збережи його.',f?'Доповни цей пункт у своєму документі.':'Кнопка завантаження доступна після перевірки.',panes[current].querySelector('.practice03-window')];
 };
 const nav=A.pager(pager,{count:3,index:current,previousLabel:'Попередня практична робота',nextLabel:'Наступна практична робота',change(i){
  current=i;s.practicePage=i;
  panes.forEach((p,j)=>{p.hidden=i!==j;buttons[j].setAttribute('aria-pressed',String(i===j));});
  render(i);save();dispatch('stage','practice');if(ready)panes[i].querySelector('h3').focus({preventScroll:true});ready=true;
 }});
 buttons.forEach((b,i)=>b.onclick=()=>{if(current!==i)nav.go(i);});
};
