'use strict';
(() => {
 const C=window.CyfroPractice04Control,G=window.CyfroPracticeGuide,P=window.CyfroPractice04, drafts=P.load(), get=id=>document.getElementById('pr4-'+id);
 const el=(tag,text)=>{const n=document.createElement(tag);n.textContent=text;return n;};
 const card=get('catalog'), progress=get('progress-status'), taskKey=P.KEY+':task';
 const total=()=>drafts.reduce((sum,d)=>sum+(d.best??0),0);
 const checked=()=>drafts.filter(d=>d.best!==null).length;
 // Keep the 12-point denominator and show earned contributions before every part is finished.
 const assessment=q=>{
  const n=checked(),raw=total(),hasControl=q.best!==null;
  const practice=7*raw,control=36*(q.best??0)/C.quiz.length; // tenths of a mark
  const final=n===2&&hasControl;
  const mark=n>0||hasControl?Math.max(1,Math.round((practice+control)/10)):null;
  const label=mark===null?'Ще немає оцінки':(final?'Підсумкова':'Поточна')+' оцінка: '+mark+' із 12';
  const missing=[...(n===2?[]:[n===0?'перевірити обидві програми':'перевірити ще одну програму']),...(hasControl?[]:['завершити контрольні питання'])];
  const pending=final?'Обидві програми й контрольні питання зараховано.':'Щоб отримати підсумкову оцінку, потрібно '+missing.join(' та ')+'.';
  return {n,raw,hasControl,practice:practice/10,control:control/10,final,mark,label,pending};
 };
 const fmt=new Intl.NumberFormat('uk-UA',{maximumFractionDigits:2});
 const contribution=(earned,max)=>fmt.format(earned)+' із '+fmt.format(max)+' до оцінки';
 const breakdown=(a,q)=>[
  'Програми · 70%: '+a.n+' із 2 перевірено'+(a.n?'; '+a.raw+' із 12 за код, '+contribution(a.practice,8.4):'')+'.',
  'Контрольні питання · 30%: '+(a.hasControl?q.best+' із '+C.quiz.length+' правильних; '+contribution(a.control,3.6):q.answers.length+' із '+C.quiz.length+' відповідей, ще не зараховано')+'.'
 ];
 const started=()=>drafts.some((d,i)=>d.code.trim()!==''||d.best!==null);
 if(card||progress){
  const article=card&&get('catalog-card');
  if(article){
   const next=[...article.parentElement.querySelectorAll('[data-lesson-number]')].find(el=>Number(el.dataset.lessonNumber)>19);
   article.parentElement.insertBefore(article,next||null);
  }
  const refresh=()=>{
   P.load().forEach((d,i)=>drafts[i]=d);
   const q=C.loadReady(started()),hasOpened=started()||q.begun;
   if(progress){
    const a=assessment(q);
    get('progress-mark').textContent=a.label;
    progress.replaceChildren(...breakdown(a,q).map(part=>el('li',part)));
    get('progress-pending').textContent=a.pending;
   }
   if(article){
    const completed=drafts.filter(d=>d.best===6).length;
    const replaying=drafts.some((d,i)=>d.backup&&d.verified<G.sets[i].length);
    const done=completed===2&&q.best!==null&&!replaying;
    const state=done?'complete':hasOpened?'active':'new';
    article.dataset.status=state;
    article.classList.toggle('is-complete',done);
    get('catalog-meter').value=completed;
    card.textContent=completed+' із 2 завдань виконано';
    const view=window.CyfroVisual;
    get('catalog-badge').innerHTML=view.icon(done?'check':hasOpened?'progress':'spark')+
      (done?' Роботу виконано':hasOpened?' Робота триває':' Нова робота');
    article.querySelector('.world-mission-token').innerHTML=view.icon(done?'check':'spark');
    let last=0;try{last=Number(localStorage.getItem(taskKey)||0);}catch{}
    get('catalog-link').href=done?'practice04.html#pr4-results':completed===2&&!replaying?'practice04.html#pr4-control':started()?'practice04.html#'+(last===1?'4-2':'4-1'):q.begun?'practice04.html#pr4-control':'practice04.html';
    get('catalog-link').textContent=done?'Повернутися до роботи':hasOpened?'Продовжити практичну':'Розпочати практичну';
   }
  };
  refresh();window.addEventListener('pageshow',refresh);
  window.addEventListener('storage',e=>{if(e.key===P.KEY||e.key===C.key||!e.key)refresh();});
 }
 const work=get('work');
 if(!work)return;
 const theory=get('theory'), controlPanel=get('control'), resultPanel=get('results'), go=get('to-practice');
 const stageLinks=[...document.querySelectorAll('[data-pr4-stage]')];
 const readKey=P.KEY+':theory', pageKey=readKey+':page';
 let theoryReady=false, theoryPage=0;
 try{
  const savedTheory=localStorage.getItem(readKey);
  // The old sequence blocked work until theory was read. Preserve that evidence
  // for pre-existing drafts, but do not infer completion from newly direct work.
  theoryReady=savedTheory==='1'||(savedTheory===null&&started());
  theoryPage=Number(sessionStorage.getItem(pageKey)||0);
 }catch{}
 const control=C.connected(get('quiz-body'),started(),()=>{syncControl();result();});
 function syncControl(){
  get('control-download').hidden=!C.complete(control.s);
 }
 get('control-download').addEventListener('click',control.download);
 function theoryControls(){
  const cardCount=theory.querySelectorAll('[data-theory-card]').length;
  const atEnd=theoryPage===cardCount-1;
  go.hidden=!atEnd;
  get('step-demo').hidden=theoryPage!==2;
  if(atEnd){
   theoryReady=true;
   try{localStorage.setItem(readKey,'1');}catch{}
  }
  syncControl();
  get('theory-intro').textContent=theoryReady?'Можеш перейти до практичної або повернутися до потрібної картки.':'Спочатку пригадай, як працювати зі списками. До практичної можна перейти в будь-який момент.';
 }
 const theoryPager=window.CyfroAdventure.theory(theory,{index:theoryPage,onPage(i){
  theoryPage=i;theoryControls();
  if(stageLinks[0].dataset.ready==='true')result();
  try{sessionStorage.setItem(pageKey,String(i));}catch{}
 }});
 const taskButtons=[...document.querySelectorAll('[data-pr4-task]')];
 const editor=get('code'), values=get('data'), message=get('message'), consoleBox=get('console');
 const bipRoot=document.getElementById('live-bip-root'), help=[get('hint'),document.getElementById('python-help'),...document.querySelectorAll('[data-header-help]')];
 const attempts=[null,null];
 const runs=[null,null];
 let index=-1, active=null, assets=null, lastDiagnostic='';
 const allSteps=()=>G.sets[index];
 const currentStep=()=>allSteps()[drafts[index].verified];
 const checkLine=get('line-check'), lineStatus=get('line-status');
 const stepHeading=get('step-title');
 const feedback=(kind,text)=>{
  lineStatus.hidden=false;lineStatus.dataset.state=kind;lineStatus.textContent=text;
  if(kind==='error')lastDiagnostic=text;else if(kind==='success')lastDiagnostic='';
 };
 function guideView(){
  const d=drafts[index], steps=allSteps(),step=currentStep(),done=!step;
  work.dataset.verified=String(d.verified);
  get('step-count').textContent='Перевірено рядків: '+d.verified+' із '+steps.length;
  checkLine.hidden=done;
  get('new-attempt').textContent=done?'Пройти завдання ще раз':'Почати спочатку';
  get('restore-attempt').hidden=!d.backup;
  get('grid').dataset.complete=String(done);
  for(const name of ['output','run-actions','download'])get(name).hidden=!done;
  stepHeading.textContent=done?'Усі рядки перевірено':'Крок '+(d.verified+1)+'. '+step.title;
  get('step-explain').textContent=done?'Подивись вивід своєї програми. Випробуй її на інших даних або збережи файл .py.':'';
  get('indent-note').textContent=done?'':G.indentNote(step.indent);
  get('spell').hidden=done;
  get('pieces').replaceChildren(...(done?[]:G.points(step,index)).map(point=>{
   const li=el('li','');
   window.CyfroLineExplanations.render(li,point);
   return li;
  }));
  get('code-help').textContent=done?'Це твоя програма. Якщо зміниш перевірений рядок, БІП запропонує перевірити його ще раз.':'Напиши поточний рядок у редакторі й натисни «Перевірити рядок». Коментарі та порожні рядки не рахуються як кроки.';
 }
 function rowStart(pos){return pos===0?0:editor.value.lastIndexOf('\n',pos-1)+1;}
 function lineIndent(){
  const start=rowStart(editor.selectionStart);
  const spaces=/^ */.exec(editor.value.slice(start))[0].length;
  const word=spaces%100>=11&&spaces%100<=14?'пробілів':spaces%10===1?'пробіл':spaces%10>=2&&spaces%10<=4?'пробіли':'пробілів';
  get('current-indent').textContent='Відступ поточного рядка: '+spaces+' '+word+'.';
 }
 function caret(start,end=start,scroll=true,direction='none'){
  editor.focus({preventScroll:true});editor.setSelectionRange(start,end,direction);lineIndent();
  if(scroll)editor.scrollIntoView({block:'nearest'});
 }
 function focusLine(number,select=false){
  const lines=editor.value.split('\n');
  const start=lines.slice(0,number-1).reduce((a,b)=>a+b.length+1,0);
  const end=Math.min(start+(lines[number-1]?.length||0),editor.value.length);
  caret(select?Math.min(start,end):end,end);
  editor.scrollTop=Math.max(0,(number-3)*(parseFloat(getComputedStyle(editor).lineHeight)||22));
 }
 function focusNextStep(){
  const step=currentStep();
  if(!step){caret(editor.value.length);return;}
  const existing=G.lines(editor.value)[drafts[index].verified];
  if(existing){focusLine(existing.number);return;}
  // A blank editing row gets the expected indent, not a TAB character.
  const value=editor.value, lastStart=value.lastIndexOf('\n')+1;
  const beginsHere=!value.slice(lastStart).trim();
  const prefix=beginsHere?value.slice(0,lastStart):value+'\n';
  const next=prefix+' '.repeat(step.indent);
  if(next.length>editor.maxLength){focusLine(value.split('\n').length);return;}
  if(next!==value){editor.value=next;drafts[index].code=next;store();}
  caret(next.length);
  const number=next.split('\n').length;
  editor.scrollTop=Math.max(0,(number-3)*(parseFloat(getComputedStyle(editor).lineHeight)||22));
 }
 get('editor-jump').addEventListener('click',()=>{if(!active)focusNextStep();});

 function result(){
  const A=window.CyfroAdventure,record=control.s,a=assessment(record);
  const {n,raw,mark,final,hasControl}=a;
  const level=final?A.levels[Math.min(3,Math.floor((mark-1)/3))]:null;
  get('total').textContent=a.label+(level?'. Рівень: '+level+'.':'');
  get('result-pending').textContent=a.pending;
  window.CyfroStudentResult?.mount(get('results-title'),{key:P.KEY,title:'Практична робота № 4 «Опрацювання списків»',score:a.label});
  const [programs,questions]=breakdown(a,record);
  get('scores').replaceChildren(
   el('li',programs),
   ...drafts.map((d,i)=>el('li',P.tasks[i].title+': '+(d.best===null?'ще не перевірено':d.best+' із 6 балів'))),
   el('li',questions));
  const title=hasControl?'Контрольні питання: '+record.best+' із '+C.quiz.length+' правильних (найкращий результат).':'Контрольні питання: '+record.answers.length+' із '+C.quiz.length+' відповідей.';
  get('achieved').replaceChildren(el('li',n+' із 2 практичних завдань перевірено.'),el('li',title));
  const complete={theory:theoryReady,work:n===2,control:hasControl,results:final};
  const labels=['1. Теорія','2. Практична робота № 4','3. Контрольні питання','4. Результат'];
  stageLinks.forEach((button,i)=>button.textContent=(complete[button.dataset.pr4Stage]?'✓ ':'')+labels[i]);
  const count=Object.values(complete).filter(Boolean).length;
  get('section-count').textContent='9 клас · Практична робота № 4 · '+count+' із 4 розділів';
  get('live-mark').textContent=a.label;
  get('live-control').textContent=record.best!==null?record.best+' із '+C.quiz.length+' правильних':record.answers.length+' із '+C.quiz.length+' відповідей';
  get('live-work').textContent=n===2?raw+' із 12 за дві програми':n+' із 2 завдань перевірено';
  const left=[];if(!complete.theory)left.push('теорія');if(!complete.work)left.push('практична робота');if(!complete.control)left.push('контрольні питання');
  get('live-pending').textContent=left.length?'Залишилося виконати: '+left.join(', ')+'.':'Усі розділи завершено.';
  get('rubric').replaceChildren(...A.levels.map((level,i)=>el('li',(i*3+1)+'–'+(i*3+3)+', '+level+': '+A.rubrics[i])));
  get('medal').hidden=!final||mark<10;
  get('restore-all').hidden=!drafts.some(d=>d.backup);
 }
 function store(){
  // Store explicit incomplete state before a new direct-route draft is saved.
  try{if(!theoryReady&&localStorage.getItem(readKey)===null)localStorage.setItem(readKey,'0');}catch{}
  const saved=P.save(drafts,index);
  if(!saved){message.textContent='Браузер не зберіг чернетку. Завантаж файл .py, щоб не втратити код.';return;}
  saved.forEach((d,i)=>{if(i!==index)drafts[i]=d;});
  result();
 }
 function reports(){
  const report=get('check-report'), attempt=attempts[index];
  report.hidden=!attempt;
  if(!attempt)return;
  const task=P.tasks[index];
  get('checks').replaceChildren(...task.rows.map(([label,points],i)=>el('li',(attempt.criteria[i]?points:0)+'/'+points+' · '+label)));
  get('reports').replaceChildren(...attempt.runs.map((run,i)=>{
   const section=el('article','');
   const missing=P.judge(index,task.cases[i],run).map((pass,j)=>pass?null:task.rows[j][0]).filter(Boolean);
   section.append(el('strong',task.caseNames[i]),el('p','Вхід: '+task.cases[i].join(' ')),
    el('p',run.error?'Помилка виконання.':missing.length?'Ще не зараховано: '+missing.join('; ')+'.':'Усі перевірки цього набору пройдено.'),
    el('pre',run.error||run.output||'Програма нічого не вивела.'));
   return section;
  }));
 }
 function activate(i,focus=false) {
  if(index===i)return;
  index=i;try{localStorage.setItem(taskKey,String(i));}catch{}
  const task=P.tasks[i],d=drafts[i];
  taskButtons.forEach((button,j)=>button.setAttribute('aria-pressed',String(j===i)));
  taskPager.go(i);
  get('task-title').textContent=task.title;
  get('instruction').textContent=task.instruction;
  get('example').textContent=task.example;
  get('data-help').textContent=task.dataHelp;
  editor.value=d.code;editor.setSelectionRange(d.code.length,d.code.length);editor.scrollTop=0;values.value=d.data;lineStatus.hidden=true;guideView();lineIndent();
  get('cases').replaceChildren(...task.caseNames.map((label,j)=>{
   const b=el('button',label);b.type='button';b.className='btn ghost';
   b.addEventListener('click',()=>{if(active)return;values.value=drafts[i].data=P.showInput(i,task.cases[j]);message.textContent='Дані підставлено. Натисни «Запустити з цими даними».';store();});
   return b;
  }));
  consoleBox.textContent=d.preview||runs[i]||'Ще не запускали.';
  message.textContent=attempts[i]?'Перевірено на чотирьох наборах.': '';
  reports();
  updateBip();
  if(focus)get('task-title').focus();
 }
 function fromHash(scroll=false){
  const hash=location.hash;
  const isWork=['#pr4-work','#4-1','#4-2'].includes(hash);
  const view=hash==='#pr4-results'?'results':isWork?'work':hash==='#pr4-control'?'control':'theory';
  const views={theory,control:controlPanel,work,results:resultPanel};
  for(const [name,section] of Object.entries(views))section.hidden=name!==view;
  for(const a of stageLinks){
   const selected=a.dataset.pr4Stage===view;
   a.classList.toggle('active',selected);
   if(selected)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
  }
  if(bipOpen&&bipDemo&&view!=='theory')closeBip(false);
  if(view==='work'){
    let saved=0;try{saved=Number(localStorage.getItem(taskKey));}catch{}
    const last=index===-1?saved:index;
    activate(hash==='#4-2'||(hash==='#pr4-work'&&last===1)?1:0);
   }
  updateBip();
  if(scroll){
   const h=views[view].querySelector('h2');h.tabIndex=-1;
   document.querySelector('.pr4-stage-nav').scrollIntoView({block:'start'});h.focus({preventScroll:true});
  }
 }
 function selectTask(i){
  if(active||i===index)return;
  history.replaceState(null,'',i?'#4-2':'#4-1');activate(i,true);
 }
 const taskPager=window.CyfroAdventure.pager(get('task-pager'),{
  count:taskButtons.length,previousLabel:'Попереднє завдання',nextLabel:'Наступне завдання',
  change(i){if(index>=0&&i!==index)selectTask(i);}
 });
 taskButtons.forEach((button,i)=>button.addEventListener('click',()=>selectTask(i)));
 stageLinks.forEach(a=>a.addEventListener('click',()=>{
  const stage=a.dataset.pr4Stage;
  if(active)return;
  const next={theory:'#pr4-theory',control:'#pr4-control',work:'#pr4-work',results:'#pr4-results'}[stage];
  if(location.hash===next)fromHash(true);else location.hash=next;
 }));
 addEventListener('hashchange',()=>{if(!active)fromHash(true);});
 get('theory-intro').tabIndex=-1;
 let bipOpen=false,bipOrigin=null,bipDemo=null,controlDiagnostic='';
 document.addEventListener('cyfro:answer-feedback',({detail:d})=>{
  if(!controlPanel.hidden){controlDiagnostic=d.clear?'':(d.message||'');if(bipOpen)updateBip(true);}
 });
 stageLinks[0].dataset.ready='true';
 fromHash(['#pr4-results','#pr4-control','#pr4-work','#4-1','#4-2'].includes(location.hash));
 result();
 editor.addEventListener('input',()=>{
  if(active)return;
  const d=drafts[index];
  d.code=editor.value;d.preview='';runs[index]=null;consoleBox.textContent='Запусти оновлену програму.';
  const prefix=G.prefix(index,editor.value);
  if(prefix<d.verified){
   d.verified=prefix;
   feedback('error','Змінився перевірений рядок. Почни повторну перевірку з кроку '+(prefix+1)+'.');
  }else if(lineStatus.dataset.state!=='error')lineStatus.hidden=true;
  if(attempts[index])message.textContent='Код змінено. Перевір нову версію.';
  attempts[index]=null;reports();guideView();store();lineIndent();if(bipOpen)updateBip();
 });
 values.addEventListener('input',()=>{drafts[index].data=values.value;store();});
 function indent(add){
  if(active||editor.readOnly)return;
  const start=editor.selectionStart,end=editor.selectionEnd,direction=editor.selectionDirection,line=rowStart(start);
  const remove=add?0:(/^ {1,4}/.exec(editor.value.slice(line))?.[0].length||0);
  if(add&&editor.value.length+4>editor.maxLength)return;
  if(add||remove)editor.setRangeText(add?'    ':'',line,line+remove,'preserve');
  const position=p=>add?p+4:Math.max(line,p-remove);
  caret(position(start),position(end),true,direction);
  if(add||remove)editor.dispatchEvent(new Event('input',{bubbles:true}));
 }
 get('indent').addEventListener('click',()=>indent(true));get('unindent').addEventListener('click',()=>indent(false));
 for(const event of ['click','keyup','select','focus'])editor.addEventListener(event,lineIndent);
 let tabLeaves=false;
 editor.addEventListener('blur',()=>{tabLeaves=false;});
 function enterWithIndent(){
  const start=editor.selectionStart,end=editor.selectionEnd,begins=rowStart(start);
  const fragment=editor.value.slice(begins,start);
  const before=editor.value.slice(0,start), full=G.lines(before);
  const follows=full.length>0&&G.prefix(index,before)===full.length?allSteps()[full.length]?.indent:null;
  const statement=fragment.match(/"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|#.*$|[^"'#]+/g)?.filter(t=>!t.startsWith('#')).join('').trimEnd()||'';
  const margin=/^ */.exec(fragment)[0].length;
  const n=follows??(margin+(statement.endsWith(':')?4:0));
  const insert='\n'+' '.repeat(n);
  if(editor.value.length-end+start+insert.length>editor.maxLength)return;
  editor.setRangeText(insert,start,end,'end');lineIndent();editor.dispatchEvent(new Event('input',{bubbles:true}));
 }
 get('download').addEventListener('click',()=>{
  if(!editor.value.trim()){message.textContent='Спочатку напиши код.';return;}
  const url=URL.createObjectURL(new Blob([editor.value.endsWith('\n')?editor.value:editor.value+'\n'],{type:'text/x-python;charset=utf-8'}));
  const a=el('a','');a.href=url;a.download='практична 4-'+(index+1)+'.py';document.body.append(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),3000);
 });
 const view=window.CyfroVisual;
 function helpContext(){
  if(bipDemo)return {title:'Крок · Список Python',text:bipDemo.text,target:bipDemo.target};
  if(!theory.hidden)return {title:'Теорія',text:'Прочитай пояснення і перегортай картки кнопками під ним. До практичної можна перейти в будь-який момент.',target:theory.querySelector('#theory-title')};
  if(!controlPanel.hidden)return {title:'Контрольні питання',text:'Обери відповідь самостійно. Після кожної відповіді буде пояснення. Шість контрольних питань дають 30% підсумкової оцінки; незавершені відповіді збережуться.',target:controlPanel.querySelector('[data-quiz-answer]:not(:disabled),#quiz-begin,[data-quiz-next]')||get('control-title')};
  if(!resultPanel.hidden)return {title:'Результат',text:'Тут зберігається твій найкращий результат. «Пройти ще раз» повертає на початок, не стираючи бал.',target:get('replay')};
  const step=currentStep();
  return step?{title:'Практика · крок '+(drafts[index].verified+1),text:step.hint,target:editor,step}
    :{title:'Практика · перевірка',text:'Зміни вхідні дані й запусти свою програму ще раз. Потім збережи файл .py.',target:get('run')};
 }
 function updateBip(focus=false){
  const context=helpContext();
  const extra=(context.step||lastDiagnostic)?'<div class="live-bip-actions live-bip-extra"><button type="button" data-bip-action="error">Поясни помилку</button><button type="button" id="pr4-hint-next" data-bip-action="sample">Показати зразок цього рядка</button></div><pre class="pr4-bip-example" id="pr4-line-example" hidden></pre>':'';
  bipRoot.innerHTML=window.CyfroVisual.bipMarkup({context,open:bipOpen,reply:focus?(!controlPanel.hidden?controlDiagnostic:lastDiagnostic):'',branches:extra,locate:true,mode:context.step?'mission':'navigation'});
  bipRoot.querySelector('.live-bip-caption').textContent='За підказки в цій роботі бал не знімається.';
  bipRoot.querySelector('[data-bip-open]').setAttribute('aria-label','БІП: допомога');
  help.forEach(b=>b?.setAttribute('aria-expanded',String(bipOpen)));
  if(focus&&bipOpen)bipRoot.querySelector('[data-bip-close]').focus({preventScroll:true});
 }
 function closeBip(restore=true){
  const origin=bipOrigin;bipOpen=false;bipDemo=null;updateBip();
  if(restore)(origin?.isConnected?origin:bipRoot.querySelector('[data-bip-open]')).focus({preventScroll:true});
 }
 function toggleBip(origin,demo=null){
  if(bipOpen&&bipOrigin===origin){closeBip();return;}
  bipOrigin=origin;bipDemo=demo;bipOpen=true;updateBip(true);
 }
 for(const b of help.filter(x=>x&&x.id!=='python-help'))b.addEventListener('click',e=>toggleBip(e.currentTarget));
 document.addEventListener('practice04:demo-hint',e=>toggleBip(e.detail.origin,e.detail));
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&bipOpen){e.stopImmediatePropagation();closeBip();}},true);
 bipRoot.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.hasAttribute('data-bip-open')){if(bipOpen)closeBip();else toggleBip(b);return;}
  if(b.hasAttribute('data-bip-close')){closeBip();return;}
  const act=b.dataset.bipAction,context=helpContext();
  if(act==='locate'){
   closeBip(false);const target=context.target;if(!target)return;
   target.focus({preventScroll:true});target.scrollIntoView({block:'center'});target.classList.add('bip-highlight9');
   setTimeout(()=>target.classList.remove('bip-highlight9'),4000);return;
  }
  if(act==='sample'&&context.step){
   const pre=get('line-example');pre.textContent=context.step.line;pre.hidden=!pre.hidden;
   b.textContent=pre.hidden?'Показати зразок цього рядка':'Сховати зразок рядка';return;
  }
  const error=lastDiagnostic;
  const explanation={
   context:context.step?.title,
   hint:context.step?.hint,
   error:error||'Поки немає нової помилки. Введи поточний рядок і натисни «Перевірити рядок».',
   risk:error||(context.step?G.indentNote(context.step.indent):context.text),
   steps:'Спочатку прочитай теорію. Потім напиши дві програми й дай відповіді на контрольні питання. У редакторі перевіряй код по одному рядку. Після останнього рядка програма запуститься.',
   consequences:'Якщо змінити вже перевірений рядок, перевірка повернеться до цього кроку. Найкращий бал від цього не зменшиться.'
  };
  bipRoot.querySelector('.live-bip-message').textContent=explanation[act]||context.text;
 });
 window.CyfroBip9={isOpen:()=>bipOpen};
 for(const [id,icon] of [['line-check','check'],['download','download'],['run','play'],['check','check']]){
  const visual=document.createElement('span');visual.setAttribute('aria-hidden','true');visual.innerHTML=window.CyfroVisual.icon(icon);
  get(id).prepend(visual);
 }
 const fetchText=async url=>{const r=await fetch(url);if(!r.ok)throw Error('Середовище Python не завантажилось. Онови сторінку й спробуй ще раз.');return r.text();};
 const srcdoc='<!doctype html><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'unsafe-inline\' \'unsafe-eval\'; worker-src blob:; connect-src \'none\'; base-uri \'none\'; form-action \'none\'"><script>'+String.raw`
 onmessage=e=>{
  if(e.source!==parent||e.ports.length!==1)return;
  const p=e.ports[0],u=URL.createObjectURL(new Blob([e.data.engine,'\n',e.data.runner],{type:'text/javascript'}));
  let worker;
  const finish=(message)=>{if(worker)worker.terminate();URL.revokeObjectURL(u);p.postMessage(message);p.close();};
  try{
   worker=new Worker(u);
   worker.onmessage=ev=>finish({runs:ev.data});
   worker.onerror=()=>finish({error:'Не вдалося запустити Python. Онови сторінку й спробуй ще раз.'});
   worker.postMessage({code:e.data.code,inputs:e.data.inputs,syntaxOnly:e.data.syntaxOnly});
   p.onmessage=()=>finish({error:'Запуск зупинено.'});
  }catch(_){finish({error:'У цьому браузері не вдалося відкрити середовище Python.'});}
 };
 `+'</script>';
 // Each run has a fresh opaque frame, no network and one message port. Code stays in this browser.
 function runSandbox(task,engine,runner,code,inputs,syntaxOnly=false) {
  return new Promise((resolve,reject)=>{
   const frame=el('iframe',''), {port1,port2}=new MessageChannel();
   frame.hidden=true;frame.title='Ізольоване середовище Python';frame.setAttribute('sandbox','allow-scripts');
   const cleanup=()=>{clearTimeout(timer);port1.close();frame.remove();};
   const fail=error=>{try{port1.postMessage('stop');}catch{}cleanup();reject(Error(error));};
   const timer=setTimeout(()=>fail('Програма працює занадто довго. Перевір умову циклу.'),10000);
   task.cancel=()=>fail('Запуск зупинено.');
   port1.onmessage=e=>{cleanup();if(e.data.error)reject(Error(e.data.error));else resolve(e.data.runs);};
   frame.addEventListener('load',()=>{try{frame.contentWindow.postMessage({engine,runner,code,inputs,syntaxOnly},'*',[port2]);}catch{fail('Не вдалося запустити середовище Python.');}},{once:true});
   frame.srcdoc=srcdoc;document.body.append(frame);
  });
 }
 const run=get('run'), check=get('check'), stop=get('stop'), stopCheck=get('stop-check');
 function busy(on,grading=false,syntaxOnly=false){
  [run,check,checkLine,get('indent'),get('unindent'),get('new-attempt'),get('restore-attempt'),...taskButtons].forEach(b=>b.setAttribute('aria-disabled',String(on)));
  editor.readOnly=on; values.readOnly=on;
  stop.hidden=!on||grading||syntaxOnly;stopCheck.hidden=!on||!grading||syntaxOnly;
  work.setAttribute('aria-busy',String(on));
 }
 const loadRunner=()=>{
  assets??=Promise.all([fetchText(document.body.dataset.pythonEngine),fetchText(document.body.dataset.pythonRunner)]).catch(e=>{assets=null;throw e;});
  return assets;
 };
 async function verifyLine(){
  if(active||index<0)return;
  const d=drafts[index],step=currentStep();
  if(!step)return;
  const lines=G.lines(editor.value),line=lines[d.verified];
  if(!line){feedback('error','Напиши рядок для цього кроку в редакторі.');return;}
  const leading=/^[ \t]*/.exec(line.text)[0];
  if(leading.length!==step.indent||leading.includes('\t')){
   feedback('error','Рядок '+line.number+': неправильний відступ. '+G.indentNote(step.indent));
   focusLine(line.number,true);return;
  }
  const layout=window.CyfroAnswer.pythonIssue(line.text,step.line,candidate=>G.matches(step,candidate));
  if(layout){
   feedback('error','Рядок '+line.number+'. '+layout+' Спробу не витрачено.');
   focusLine(line.number,true);bipOrigin=editor;bipDemo=null;bipOpen=true;updateBip(true);return;
  }
  const currentCode=editor.value.split('\n').slice(0,line.number).join('\n')+'\n';
  // A control header can be checked before its first body line is written.
  const source=currentCode+(step.block?' '.repeat(step.indent+4)+'pass\n':'');
  const task=active={cancelled:false,cancel:null};
  busy(true,false,true);
  feedback('progress','Перевіряю рядок '+line.number+'…');
  let accepted=false;
  try{
   const [engine,runner]=await loadRunner();
   const [checkedLine]=await runSandbox(task,engine,runner,source,[],true);
   if(checkedLine.error){
    feedback('error','Рядок '+line.number+': Python не прийняв синтаксис. '+window.CyfroAnswer.pythonError(checkedLine.error));
    focusLine(line.number,true);
   }else if(!G.matches(step,line.text)){
    feedback('error','Рядок '+line.number+' має правильний синтаксис, але ще не виконує цей крок. '+step.hint);
    focusLine(line.number,true);
   }else{
    d.verified++;store();guideView();accepted=true;if(bipOpen)updateBip();
    feedback('success','Рядок '+line.number+' перевірено. '+(currentStep()?'Тепер переходь до наступного кроку.':'Запускаю всю програму.'));
   }
  }catch(e){feedback('error',e.message||'Не вдалося перевірити рядок. Спробуй ще раз.');}
  finally{active=null;busy(false);}
  if(!accepted)return;
  if(!currentStep()){
   await execute(true);
   if(!get('output').hidden){consoleBox.scrollIntoView({block:'center'});consoleBox.focus({preventScroll:true});}
  }else {
   // Move to the next actual editing row as soon as the previous one is accepted.
   if(matchMedia('(min-width: 950px)').matches){
    const heading=stepHeading.getBoundingClientRect();
    if(heading.top<105||heading.bottom>innerHeight-40)stepHeading.scrollIntoView({block:'start'});
   }
   focusNextStep();
  }
 }
 function applyAttempt(code,verified,preview){
  const d=drafts[index];Object.assign(d,{code,verified,preview});
  editor.value=code;editor.setSelectionRange(0,0);editor.scrollTop=0;lineIndent();consoleBox.textContent=preview||'Ще не запускали.';
  runs[index]=null;attempts[index]=null;message.textContent='';reports();guideView();store();
 }
 get('new-attempt').addEventListener('click',()=>{
  if(active)return;
  if(!editor.value.trim()){feedback('success','Редактор уже порожній. Починай із першого рядка.');return;}
  const d=drafts[index];d.backup={code:d.code,verified:d.verified,preview:d.preview};
  applyAttempt('',0,'');feedback('success','Відкрито порожній редактор. Найкращий результат і попередню чернетку збережено.');
  stepHeading.focus({preventScroll:true});stepHeading.scrollIntoView({block:'start'});
 });
 get('restore-attempt').addEventListener('click',()=>{
  const d=drafts[index];if(active||!d.backup)return;
  const previous=d.backup;
  d.backup=d.code.trim()?{code:d.code,verified:d.verified,preview:d.preview}:undefined;
  applyAttempt(previous.code,previous.verified,previous.preview);feedback('success','Попередню чернетку відновлено.');
  stepHeading.focus({preventScroll:true});
 });
 get('replay').addEventListener('click',()=>{
  if(active)return;
  for(const [i,d] of drafts.entries()){
   if(d.code.trim())d.backup={code:d.code,verified:d.verified,preview:d.preview};
   Object.assign(d,{code:'',verified:0,preview:'',data:P.showInput(i,P.tasks[i].cases[0])});
   attempts[i]=null;runs[i]=null;P.save(drafts,i);
  }
  index=-1;try{localStorage.setItem(taskKey,'0');}catch{}
  control.reset();theoryPager.go(0);history.replaceState(null,'','#pr4-theory');fromHash(true);result();
 });
 get('reset').addEventListener('click',()=>{
  if(active||!window.confirm('Скинути результат практичної роботи № 4? Бали, контрольні відповіді й чернетки цієї роботи буде видалено. Інші уроки не зміняться.'))return;
  try{
   for(const key of [P.KEY,C.key,taskKey,readKey])localStorage.removeItem(key);
  }catch{
   const status=get('reset-status');status.hidden=false;
   status.textContent='Не вдалося скинути результат. Перевір, чи браузер дозволяє зберігати дані.';
   return;
  }
  try{sessionStorage.removeItem(pageKey);}catch{}
  history.replaceState(null,'','#pr4-theory');location.reload();
 });
 get('restore-all').addEventListener('click',()=>{
  if(active)return;
  for(const [i,d] of drafts.entries()){
   if(!d.backup)continue;const previous=d.backup;
   d.backup=d.code.trim()?{code:d.code,verified:d.verified,preview:d.preview}:undefined;
   Object.assign(d,previous);attempts[i]=null;runs[i]=null;P.save(drafts,i);
  }
  control.resumeDraft();index=-1;result();history.replaceState(null,'','#4-1');fromHash(true);
  feedback('success','Попередні чернетки відновлено.');
 });
 checkLine.addEventListener('click',verifyLine);
 editor.addEventListener('keydown',e=>{
  if(e.isComposing||e.keyCode===229)return;
  if(e.key==='Escape'){tabLeaves=true;return;}
  if(e.key==='Tab'&&!e.ctrlKey&&!e.metaKey&&!e.altKey){
   if(tabLeaves){tabLeaves=false;return;}
   if(!editor.readOnly&&!active){e.preventDefault();indent(!e.shiftKey);}
   return;
  }
  if(e.key==='Control'||e.key==='Shift'||e.key==='Meta'||e.key==='Alt')return;
  tabLeaves=false;
  if(e.key!=='Enter'||active||editor.readOnly)return;
  if(e.ctrlKey||e.metaKey){if(!checkLine.hidden){e.preventDefault();verifyLine();}return;}
  if(!e.altKey){e.preventDefault();enterWithIndent();}
 });
 const noteProblem=error=>window.CyfroAnswer.pythonError(error);
 async function execute(grading){
  if(active||index<0||currentStep())return;
  const i=index,code=editor.value;
  if(G.lines(code).length!==allSteps().length){message.textContent='Після останнього кроку залишився зайвий рядок коду. Прибери його або перетвори на коментар, а потім запусти програму.';return;}
  if(!code.replace(/^\s*#.*$/gm,'').trim()){message.textContent='Спочатку напиши або доповни програму в редакторі.';return;}
  let inputs;
  try{inputs=grading?P.tasks[i].cases.map(x=>x.map(String)):[P.readInputs(i,values.value)];}
  catch(e){message.textContent=e.message;lastDiagnostic=e.message;values.focus();return;}
  const act=active={cancelled:false,cancel:null};
  busy(true,grading);message.textContent=grading?'Перевіряю програму на чотирьох наборах…':'Запускаю Python…';
  try{
   const [engine,runner]=await loadRunner();
   if(act.cancelled)throw Error('Запуск зупинено.');
   const outputs=await runSandbox(act,engine,runner,code,inputs);
   const first=outputs[0];lastDiagnostic=outputs.find(r=>r.error)?.error?noteProblem(outputs.find(r=>r.error).error):'';
   drafts[i].preview=runs[i]=consoleBox.textContent=[first.output,first.error?noteProblem(first.error):''].filter(Boolean).join('\n')||'Програма нічого не вивела. Перевір, чи є print().';
   if(!grading){
    message.textContent=first.error?'Є помилка. Подивись повідомлення у виводі.':('Запуск завершено. Зчитано '+first.read+' із '+inputs[0].length+' чисел.');
    store();return;
   }
   const criteria=P.tasks[i].rows.map((_,k)=>outputs.every((out,j)=>P.judge(i,P.tasks[i].cases[j],out)[k]));
   const score=criteria.reduce((sum,ok,j)=>sum+(ok?P.tasks[i].rows[j][1]:0),0);
   attempts[i]={criteria,runs:outputs};
   if(!outputs.every(x=>x.error)) drafts[i].best=Math.max(drafts[i].best??0,score);
   message.textContent=score===6?'Усі набори пройдено: 6 із 6 за це завдання.':outputs.every(x=>x.error)?'Спершу виправ помилку виконання. Попередній результат не змінено.':'Ця спроба: '+score+' із 6. Нижче видно, що ще перевірити.';
   store();reports();result();
  }catch(e){message.textContent=e.message||'Не вдалося запустити Python. Спробуй знову.';}
  finally{active=null;busy(false);if(document.activeElement===stop||document.activeElement===stopCheck)(grading?check:run).focus();}
 }
 run.addEventListener('click',()=>execute(false));
 check.addEventListener('click',()=>execute(true));
 for(const b of [stop,stopCheck])b.addEventListener('click',()=>{if(active){active.cancelled=true;active.cancel?.();}});
})();
