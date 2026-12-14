'use strict';
(() => {
 const routes=['theory','sim','quiz','practice','progress'],weights={practice:50,sim:20,quiz:30};
 const questionForm=new Intl.PluralRules('uk');
 const questionCount=n=>n+' '+({one:'запитання',few:'запитання',many:'запитань',other:'запитання'}[questionForm.select(n)]);
 const labels={theory:'Теорія',sim:'Симулятор',quiz:'Тест',practice:'Практика',progress:'Результат'};
 const gradeData=(s,c)=> {
  const completedSim=c.length>0&&s.sim.every(Boolean),sc=s.simBest??(s.sim.some(Boolean)?Math.round(s.sim.filter(Boolean).length/c.length*Math.max(40,100-10*s.simErrors)):null);
  const scoredJobs=s.jobs.map((j,i)=>{
   const old=s.archivedJobBest?.[i]??null;
   return old===null?j.best:j.best===null?old:Math.max(old,j.best);
  });
  const currentPr=scoredJobs.some(x=>x!==null)?scoredJobs.reduce((v,x)=>v+(x??0),0)/s.jobs.length:null;
  const previous=s.previousPracticeResult??null;
  const pr=previous===null?currentPr:Math.max(previous,currentPr??0);
  const answered=s.answers.length,correct=s.answers.reduce((v,x,i)=>v+Number(x===c.quiz[i]?.answer),0);
  const test=answered?100*correct/c.quiz.length:null,raw=(pr??0)*.5+(sc??0)*.2+(test??0)*.3;
  const complete={sim:completedSim,quiz:answered===c.quiz.length,practice:s.previousPracticeComplete===true||scoredJobs.every(x=>x!==null)};
  const final=Object.values(complete).every(Boolean),pending=[];
  const missing=scoredJobs.filter(x=>x===null).length;
  if(missing&&!complete.practice)pending.push(missing>2?missing+(missing<5?' практичні роботи':' практичних робіт'):missing===2?'дві практичні роботи':'одну практичну роботу');
  if(!complete.sim)pending.push('симулятор');
  if(!complete.quiz)pending.push('тест ('+answered+' із '+c.quiz.length+' відповідей)');
  return {p:pr,s:sc,t:test,answered,correct,complete,pending,final,mark:Math.max(1,Math.round(12*raw/100)),pct:Math.round(raw),has:[pr,sc,test].some(x=>x!==null)};
 };
 // Balanced, non-cyclic display positions. Banks and stored answer IDs remain canonical.
 const quizPresentation={
  'cyfropomich/9/install-remove-v1':'102120121002',
  'cyfropomich/9/accessibility-v1':'022010121102',
  'cyfropomich/9/software-review-06-v1':'113300120332213210012203',
  'cyfropomich/9/text-documents-07-v1':'110312232003',
  'cyfropomich/9/word-layout-10-v1':'102331023201',
  'cyfropomich/9/list-sorting-20-v1':'131203102032'
 };
 function displayOrder(q,target){
  const ids=q.choices.map((_,i)=>i);
  if(Number.isInteger(target)&&target>=0&&target<ids.length){
   ids.splice(q.answer,1);ids.splice(target,0,q.answer);
  }
  return ids;
 }
 const range=(x,lo,hi)=>Number.isInteger(x)&&x>=lo&&x<=hi;
 function open(c,storage=localStorage){
  const emptyJob=()=>({draft:{},best:null,attempts:0,hint:false,feedback:[]});
  let raw;try{raw=JSON.parse(storage.getItem(c.key)||(c.oldKey&&storage.getItem(c.oldKey))||'null');}catch{}
  const s={opened:false,tab:'theory',theory:false,sim:Array(c.length).fill(false),simErrors:0,simRunRetries:0,simRunHints:0,simBest:null,rentalStep:0,theoryPage:0,practicePage:0,labDone:[false,false],labFiles:[false,false],labInstall:["",""],legacySim:false,begun:false,answers:[],jobs:Array.from({length:c.jobCount||2},emptyJob)};
  if(raw?.schema===2){
   Object.assign(s,{opened:raw.opened===true,theory:raw.theory===true,tab:routes.includes(raw.tab)?raw.tab:'theory',sim:s.sim.map((_,i)=>raw.sim?.[i]===true),
    rentalStep:range(raw.rentalStep,0,c.length)?raw.rentalStep:0,simErrors:range(raw.simErrors,0,1000)?raw.simErrors:0,simBest:range(raw.simBest,0,100)?raw.simBest:null,begun:raw.begun===true,
    answers:Array.isArray(raw.answers)?raw.answers.slice(0,c.quiz.length).filter((x,i)=>range(x,0,c.quiz[i].choices.length-1)):[],
    jobs:s.jobs.map((j,i)=>{const k=raw.jobs?.[i];if(!k)return j; return {draft:k.draft&&typeof k.draft==='object'?k.draft:{},best:range(k.best,0,100)?k.best:null,attempts:range(k.attempts,0,3)?k.attempts:0,hint:k.hint===true,feedback:Array.isArray(k.feedback)?k.feedback.filter(x=>typeof x==='string').slice(0,c.feedbackLimit||8):[]};})});
  }else if(raw){
   // No retroactive conversion of the four-question test or the former multiple-choice practice.
   s.sim=s.sim.map((_,i)=>raw.sim?.[i]===true);
   if(s.sim.every(Boolean))s.simBest=100;
   s.rentalStep=range(raw.rentalStep,0,c.length)?raw.rentalStep:0;
  }
  if(c.previousPracticeCount&&raw?.schema===2){
   if(typeof raw.previousPracticeResult==='number'&&raw.previousPracticeResult>=0&&raw.previousPracticeResult<=100) s.previousPracticeResult=raw.previousPracticeResult;
   else if(raw.jobs?.length===c.previousPracticeCount&&s.jobs.slice(0,c.previousPracticeCount).some(j=>j.best!==null)){
    const old=s.jobs.slice(0,c.previousPracticeCount);
    s.previousPracticeResult=old.reduce((n,j)=>n+(j.best??0),0)/old.length;
    s.previousPracticeComplete=old.every(j=>j.best!==null);
   }
   if(raw.previousPracticeComplete===true)s.previousPracticeComplete=true;
  }
  if(c.archivedPracticeJobs){
   s.currentPracticeRevision=1;
   s.archivedJobBest=s.jobs.map((j,i)=>{
    if(raw?.currentPracticeRevision===1)return range(raw.archivedJobBest?.[i],0,100)?raw.archivedJobBest[i]:null;
    if(!c.archivedPracticeJobs(i,j.draft)||(j.attempts===0&&!j.hint&&j.best===null))return null;
    const best=j.best;j.best=null;j.attempts=0;j.hint=false;j.feedback=[];
    return best;
   });
  }
  if(range(raw?.simRunRetries,0,10000))s.simRunRetries=raw.simRunRetries;
  else s.simRunRetries=s.simErrors;
  if(range(raw?.simRunHints,0,10000))s.simRunHints=raw.simRunHints;
  if(raw?.schema===2&&raw.quizPresentation===1)s.quizPresentation=1;
  if(raw?.quizReview===true&&s.begun&&s.answers.length)s.quizReview=true;
  if(range(raw?.practicePage,0,(c.practiceCount||s.jobs.length)-1))s.practicePage=raw.practicePage;
  if(range(raw?.theoryPage,0,100))s.theoryPage=raw.theoryPage;
  if(raw?.theoryConfirmed===true)s.theoryConfirmed=true;
  if(c.scenario && raw?.scenario && typeof raw.scenario==='object')s.scenario=raw.scenario;
  if(c.legacySimLength){
   const old=c.legacySimLength;
   s.labFiles=s.labFiles.map((_,i)=>raw?.labFiles?.[i]===true);
   s.labInstall=s.labInstall.map((_,i)=>["single","school"].includes(raw?.labInstall?.[i])?raw.labInstall[i]:"");
   s.labDone=s.labDone.map((_,i)=>raw?.labDone?.[i]===true);
   s.legacySim=raw?.legacySim===true||(raw?.sim?.length===old&&raw.sim.every(v=>v===true));
   if(s.legacySim){
    s.sim.fill(true);
    if(s.simBest===null)s.simBest=raw?.schema===2?Math.max(40,100-10*s.simErrors):100;
   }
  }
  const grade=()=>gradeData(s,c);
  function save(){try{storage.setItem(c.key,JSON.stringify({schema:2,...s}));return true;}catch{return false;}}
  function snapshot(){
   const g=grade(),n=Object.values(g.complete).filter(Boolean).length;
   const started=s.opened||s.theory||s.sim.some(Boolean)||s.begun||s.jobs.some(j=>Object.values(j.draft).some(x=>String(x).trim()));
   const t=routes.slice(1,4).includes(s.tab)&&!g.complete[s.tab]?s.tab:routes.slice(1,4).find(k=>!g.complete[k]);
   const theoryDone=s.theory&&(s.theoryConfirmed||g.has);
   return {g,n,started,target:g.final?'progress':!theoryDone&&s.tab==='theory'?'theory':t??'theory'};
  }
  function job(i,criteria){
   const j=s.jobs[i];if(j.attempts>=3||j.best===100)return false;
   const ratio=criteria.filter(x=>x.ok).length/criteria.length;
   const value=Math.max(0,Math.round(ratio*[100,70,40][j.attempts])-(j.hint?10:0));j.attempts++;j.best=Math.max(j.best??0,value);
   j.feedback=criteria.map(x=>(x.ok?'✓ ':'• ')+(x.ok?x.label:(x.fix||x.label)));save();return true;
  }
  function simulator(i,ok){
   if(ok){s.sim[i]=true;if(s.sim.every(Boolean))s.simBest=Math.max(s.simBest??0,Math.max(40,100-10*s.simErrors));}
   else s.simErrors=Math.min(1000,s.simErrors+1);
   save();
  }
  return {s,save,grade,snapshot,job,simulator};
 }
 const levels=['початковий','середній','достатній','високий'];
 const rubrics=['Розпізнає окремі поняття та виконує прості дії зі зразком і допомогою.','Відтворює основні дії, виконує типові завдання за інструкцією, пояснює вибір із підтримкою.','Застосовує знання самостійно, добирає спосіб дії й перевіряє результат.','Обґрунтовує рішення, переносить знання в нову ситуацію та вдосконалює результат.'];
 const value=x=>x===null?'—':Math.round(x)+'%';
 const heading=g=>!g.has?'Ще не оцінено':(g.final?'Підсумкова':'Поточна')+' оцінка за урок: '+g.mark+' ('+g.pct+'%)';
 const pending=g=>g.final?'Усі складники завершено.':'Для підсумкової оцінки залишилося виконати: '+g.pending.join(', ')+'.';
 const breakdown=g=>'Практика: '+(g.p===null?'не виконано':value(g.p))+' × 50%; симулятор: '+(g.s===null?'не виконано':value(g.s))+' × 20%; тест: '+(g.t===null?'не виконано':value(g.t))+' × 30%. Разом: '+g.pct+'%.';
 function result(el,g,s,c){
  if(!el)return;el.replaceChildren();
  const make=(tag,t,p=el)=>{const n=document.createElement(tag);n.textContent=t;p.append(n);return n;};
  make('p',(g.has?'Рівень: '+levels[Math.min(3,Math.floor((g.mark-1)/3))]+'. ':'')+pending(g));
  make('p',breakdown(g));
  make('h3','Що вже вдалося');const list=make('ul','');
  make('li','Практика: '+s.jobs.filter(x=>x.best!==null).length+' із '+s.jobs.length+' робіт перевірено.',list);
  make('li','Симулятор: '+s.sim.filter(Boolean).length+' із '+c.length+' етапів виконано.',list);
  make('li','Тест: '+g.answered+' із '+c.quiz.length+' відповідей. Правильних відповідей: '+g.correct+'.',list);
  make('h3','Орієнтири 12-бальної шкали НУШ');
  const criteria=make('ul','');
  levels.forEach((x,i)=>make('li',(i*3+1)+'–'+(i*3+3)+', '+x+': '+rubrics[i],criteria));
  const d=make('details','');make('summary','Групи результатів інформатичної галузі',d);
  const groups=make('ul','',d);
  ['Працює з інформацією, даними, моделями','Створює інформаційні продукти','Працює в цифровому середовищі','Безпечно та відповідально працює з інформаційними технологіями'].forEach(x=>make('li',x,groups));
  make('p','Учитель співвідносить конкретну роботу з групами результатів. Гра не виставляє окремі бали за групами.',d);
  make('small','Це навчальний бал у «ЦифроПомочі», а не оцінка в журналі. Оцінку в журналі виставляє вчитель.');
 }

 function pager(host,{count,index=0,previousLabel,nextLabel,change,cardCounter=null}){
  if(!host||!count)return;
  host.classList.add('lw-pager');if(!cardCounter)host.classList.add('adventure-pager');
  const button=(text,label,cls)=>{
   const n=document.createElement('button');n.type='button';n.className=cls;n.textContent=text;n.setAttribute('aria-label',label);host.append(n);return n;
  };
  if(!Number.isInteger(index)||index<0||index>=count)index=0;
  const prev=button('←',previousLabel,'navbtn');
  const dots=document.createElement('span');dots.setAttribute('aria-hidden','true');host.append(dots);
  for(let i=0;i<count;i++)dots.append(document.createElement('i'));
  const next=button('→',nextLabel,'btn'),counter=document.createElement('small');
  if(!cardCounter){host.append(counter);counter.setAttribute('role','status');}
  const update=()=>{prev.disabled=index===0;next.disabled=index===count-1;[...dots.children].forEach((dot,i)=>dot.classList.toggle('current',i===index));(cardCounter||counter).textContent=(cardCounter?'Картка ':'')+(index+1)+' із '+count;change(index);};
  function go(i){index=Math.max(0,Math.min(count-1,i));update();}
  prev.addEventListener('click',()=>{go(index-1);if(prev.disabled)next.focus({preventScroll:true});});
  next.addEventListener('click',()=>{go(index+1);if(next.disabled)prev.focus({preventScroll:true});});
  update();return {go};
 }
 function theory(host,{index=0,onPage=()=>{}}={}){
  if(!host)return;
  const cards=[...host.querySelectorAll('[data-theory-card]')],find=id=>host.querySelector('#'+id);
  const copy=el=>[...el.childNodes].map(n=>n.cloneNode(true));
  return pager(find('theory-pager'),{count:cards.length,index,cardCounter:find('theory-position'),previousLabel:'Попередня картка',nextLabel:'Наступна картка',change(i){
   const card=cards[i].content;
   // A diagram can contain its own divs. Only the card's top-level block is theory text.
   const explanation=Array.from(card.children).find(el=>el.matches('[data-theory-body], div, article'));
   if(!explanation)throw new Error('Missing theory explanation on card '+(i+1));
   const body=explanation.cloneNode(true),example=body.querySelector('.note');
   const scene=document.createElement('div');scene.className='lw-illustration';
   scene.append(...copy(card.querySelector('figure')));
   if(example){example.className='lw-illustration-example';scene.append(example);}
   find('theory-title').textContent=card.querySelector('h2').textContent;
   find('theory-art').replaceChildren(scene);
   find('theory-content').replaceChildren(...body.childNodes);
   onPage(i);
  }});
 }
 function header(host, cfg){
  if(!host)return;
  const E=(tag,cls,parent,txt)=>{const x=document.createElement(tag);if(cls)x.className=cls;if(txt)x.textContent=txt;parent.append(x);return x;};
  const link=(nav,r,cls,icon)=>{const a=E('a',cls,nav);a.href=r[1];if(r[2])a.setAttribute('aria-current','page');const i=E('span',icon, a,r[3]||'');i.setAttribute('aria-hidden','true');E('span','',a,r[0]);return a;};
  const logo=E('a','logo grade-logo-link',host);
  logo.href=cfg.portal;logo.setAttribute('aria-label','ЦифроПоміч — головна порталу');
  E('div','logo-icon',logo).setAttribute('aria-hidden','true');const label=E('span','',logo,'ЦифроПоміч');E('small','',label,'ІНФОРМАТИКА · '+cfg.grade+' КЛАС');
  const toggle=E('button','city-menu-toggle',host);E('span','',toggle).innerHTML=window.CyfroVisual.icon('menu');E('span','',toggle,'Меню');toggle.type='button';toggle.id='g9MenuToggle';toggle.setAttribute('aria-controls','city-main-menu');toggle.setAttribute('aria-expanded','false');
  const quick=E('button','city-menu-toggle g9-bip-dock class-bip-dock',host);
  quick.type='button';quick.dataset.headerHelp='';quick.setAttribute('aria-label','БІП · швидка допомога');quick.setAttribute('aria-controls','bip-dialog');quick.setAttribute('aria-expanded','false');
  E('span','nav-icon adventure-icon-bip',quick).setAttribute('aria-hidden','true');E('span','',quick,'БІП');
  const local=E('nav','toplinks adventure-class-nav',host);local.id='city-main-menu';local.setAttribute('aria-label','Головне меню');
  const add=(label,url,page,icon)=>link(local,[label,url,(cfg.page===page||(page==='catalog'&&cfg.page==='adventure'))],'navbtn'+((cfg.page===page||(page==='catalog'&&cfg.page==='adventure'))?' active':''),'nav-icon adventure-icon-'+icon);
  add(cfg.grade==='9'?'Уроки':'Пригоди','./','catalog','missions');add('Мій поступ','progress.html','progress','progress');
  const help=E('button','navbtn',local);help.type='button';help.dataset.headerHelp='';help.setAttribute('aria-label','БІП · Допомога');help.setAttribute('aria-controls','bip-dialog');help.setAttribute('aria-expanded','false');
  E('span','nav-icon adventure-icon-bip',help).setAttribute('aria-hidden','true');E('span','',help,'Допомога');
  add('Як грати','guide.html','guide','help');add('Інші класи',cfg.portal,null,'home');
  const close=()=>{host.dataset.menuOpen='false';toggle.setAttribute('aria-expanded','false');};
  toggle.addEventListener('click',()=>{const open=host.dataset.menuOpen!=='true';host.dataset.menuOpen=String(open);toggle.setAttribute('aria-expanded',String(open));});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&host.dataset.menuOpen==='true'&&!window.CyfroBip9?.isOpen()){close();toggle.focus();}});
  local.querySelectorAll('a').forEach(a=>a.addEventListener('click',close));
 }
const node=(tag,txt,parent,cls)=>{const el=document.createElement(tag);if(txt)el.textContent=txt;if(cls)el.className=cls;if(parent)parent.append(el);return el;};
function quiz(app,c,host,score,save,presentation={}){
 const s=app.s;
 function quizView(focus=false){
 host.replaceChildren();
 const p=node('section',null,host,'lw-panel');
 const reviewing=s.quizReview===true&&s.answers.length>0;
 const n=s.answers.length-Number(reviewing);
 const action=(label,cls='btn')=>{const b=node('button',label,p,cls);b.type='button';return b;};
 if(!s.begun){
  node('h3',(presentation.title||'Тест')+' · '+questionCount(c.quiz.length),p);
  node('p',presentation.intro||'Тест дає 30% оцінки за урок. Зараховується перша відповідь на кожне запитання.',p);
  const begin=action(presentation.begin||'Почати тест →');begin.id='quiz-begin';begin.onclick=()=>{s.begun=true;if(quizPresentation[c.key])s.quizPresentation=1;save();quizView(true);};return;
 }
 if(n===c.quiz.length){
  node('h3',(presentation.completed||'Тест завершено')+' · '+app.grade().correct+' із '+c.quiz.length,p);
  const d=node('details',null,p);node('summary','Розібрати відповіді',d);
  c.quiz.forEach((q,i)=>{const box=node('div',null,d,'quiz-review');node('b',(s.answers[i]===q.answer?'✓ ':'✗ ')+q.prompt,box);node('p','Твоя відповідь: '+q.choices[s.answers[i]]+'. Правильна відповідь: '+q.choices[q.answer]+'. '+q.explain,box);});
  if(focus){p.tabIndex=-1;p.focus();}return;
 }
 const q=c.quiz[n];node('small','Запитання '+(n+1)+' із '+c.quiz.length,p);
 const h=node('h3',q.prompt,p);h.tabIndex=-1;
 const choices=node('div',null,p,'lw-answers');
 const position=s.quizPresentation===1?Number(quizPresentation[c.key]?.[n]):NaN;
 displayOrder(q,position).forEach((i,display)=>{
  const v=q.choices[i];
  const chosen=reviewing&&s.answers[n]===i;
  const b=node('button',chosen?v+' · Твоя відповідь':v,choices,'navbtn');
  b.type='button';b.dataset.quizAnswer=String(i);b.dataset.choiceLetter=['А','Б','В','Г'][display];b.disabled=reviewing;
  b.onclick=()=>{if(s.answers.length!==n)return;s.answers.push(i);s.quizReview=true;save();score();quizView(true);if(i!==q.answer)window.CyfroAnswer?.notice(document.getElementById("quiz-feedback")?.textContent);};
 });
 if(reviewing){
  const ok=s.answers[n]===q.answer;
  const message=ok?'Правильно!':'Ще не так. Правильна відповідь: '+q.choices[q.answer]+'.';
  const feedback=node('p',message+' '+q.explain,p,'note');feedback.setAttribute('role','status');feedback.id='quiz-feedback';
  const next=action(n===c.quiz.length-1?(presentation.finish||'Переглянути підсумок тесту →'):'Далі →');
  next.dataset.quizNext='';next.setAttribute('aria-describedby',feedback.id);
  next.onclick=()=>{delete s.quizReview;save();window.CyfroAnswer?.clear();quizView(true);};
  if(focus)next.focus();
 }else if(focus)h.focus();
}

 quizView();
 }
 window.CyfroAdventure={questionCount,routes,labels,weights,open,levels,rubrics,value,heading,pending,breakdown,result,pager,theory,header,quiz};
})();
