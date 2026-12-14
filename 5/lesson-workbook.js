/* Lesson sections share the existing mission's route, simulator and save keys. */
(function(){
'use strict';
const units=window.CyfroUnits;
const cityUnits=['networks','networks','communication-hub','download-rescue','web-search','web-search','networks','communication-hub'];
const routes=[...Object.keys(units).filter(x=>x!=='networks'),...cityUnits.map((_,i)=>'city/'+(i+1))];
const sectionOrder=[0,1,3,2,4],tabs=['Теорія','Симулятор','Практика','Тест','Результат'];
const applications={
 'digital-class':[['Після пересування м’яча що змінилося?',['Його розташування','Матеріал м’яча','Діаметр м’яча']],['У картці предмета записано «синій». Що потрібно додати, аби опис став зрозумілим?',['Назву властивості: колір','Ще одну випадкову цифру','Назву програми']]],
 objects:[['На афіші треба змінити колір лише одного слова. Що зробити спочатку?',['Виділити це слово','Видалити всю афішу','Перемістити файл']],['Що станеться після команди копіювання виділеного слова?',['З’явиться його копія','Увесь текст зникне','Зміниться назва файла']]],
 messages:[['Диктор говорить, а на екрані показує карту. Яку частину можна сприйняти без звуку?',['Позначення на карті','Слова диктора','Тишу в аудіозаписі']],['Як сприйняти рельєфний напис без зображення?',['Дотиком','Слухом','Лише через вебкамеру']]],
 'data-processes':[['Учитель змінив дату в розкладі. Який інформаційний процес відбувся?',['Опрацювання','Лише зберігання','Лише приймання']],['Учень надіслав однокласниці новий розклад. Яка його роль у цій дії?',['Джерело повідомлення','Лише носій інформації','Приймач власного повідомлення']]],
 networks:[['Учитель дозволив читати спільний файл, але заборонив редагувати оригінал. Як внести власні правки?',['Створити копію у своїй папці','Змінити оригінал усім','Видалити спільну папку']],['Два комп’ютери в одному кабінеті обмінюються файлами через мережу школи. Яка це мережа?',['Локальна','Лише глобальна','Поштова']]],
 'web-search':[['Потрібен саме текст міфу про Дажбога. Який запит найточніший?',['Дажбог давньослов’янський міф текст','сонце','цікаві картинки']],['Ти знайшов зображення у видачі пошуку. Де перевірити його походження?',['На сторінці, де його опубліковано','У назві вкладки пошуку','У кількості результатів']]],
 'media-detective':[['«Подія відбулася 15 травня». Що перевірити насамперед?',['Дату за первинним повідомленням','Колір заголовка','Кількість смайлів']],['Два сайти скопіювали одну помилкову новину. Чи стали вони незалежними підтвердженнями?',['Ні, вони повторюють одне джерело','Так, це автоматично два факти','Так, якщо різні шрифти']]],
 'download-rescue':[['Зображення знайдено в інтернеті. Яку інформацію додати під ним?',['Автора й джерело з урахуванням умов використання','Лише свій підпис','Слово «Інтернет»']],['Тобі потрібен лише абзац сторінки. Що скопіювати?',['Виділений абзац із посиланням на джерело','Усю сторінку без посилання','Лише адресу браузера']]],
 'communication-hub':[['Чуже приватне посилання на зустріч просять викласти у відкриту групу. Як учинити?',['Не публікувати та уточнити у власника','Викласти разом із паролем','Надіслати всім невідомим']],['Який коментар справді допоможе покращити допис?',['«Додай час початку зустрічі»','«Щось не так»','«Поганий допис»']]],
 'learning-resources':[['Потрібно перевірити написання нового слова. Який ресурс обрати?',['Електронний словник','Лише фотогалерею','Гру без словника']],['Два прямокутники мають по чотири клітинки, але різну форму. Що порівняти?',['Їхні зовнішні сторони','Колір екрана','Назву браузера']]]
};
const isMain=id=>!id.startsWith('city/');
const buildSpecs=id=>isMain(id)?window.CyfroMainPractice?.[id]:null;
const legacyUnitFor=id=>units[cityUnits[Number(id.split('/')[1])-1]||id];
const cityUnitFor=id=>window.CyfroCityUnitsA?.[id]||window.CyfroCityUnitsB?.[id];
// Quiz positions are presentation only; existing saves continue to use canonical bank IDs.
const cityQuizPresentation={'city/5':'020120221011','city/6':'122001120012','city/7':'011022110022','city/8':'002211021120'};
function quizDisplayOrder(id,q,n,s){
 const ids=q.choices.map((_,i)=>i),position=Number(cityQuizPresentation[id]?.[n]);
 if(s.cityQuizPresentation===1&&s.cityQuizVersion===2&&Number.isInteger(position)&&position>=0&&position<ids.length){
  ids.splice(q.answer,1);ids.splice(position,0,q.answer);
 }
 return ids;
}
const unitFor=id=>cityUnitFor(id)||legacyUnitFor(id);
const assessmentUnitFor=(id,s)=>s.cityPracticeVersion===1?legacyUnitFor(id):unitFor(id);
const prefix='cyfropomich5_workbook_v1/';
const ram=new Map();
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const bound=(n,max)=>Number.isInteger(n)&&n>=0&&n<=max?n:0;
const fresh=()=>({layout:2,tab:0,card:0,seen:[],opened:false,jobs:[0,1].map(()=>({choices:[-1,-1],attempts:0,best:null,hint:false,file:'',note:''})),answers:[],begun:false,sim:null});
// Values are stable material IDs, not screen positions. A clean draft gets a
// permutation once; legacy in-progress drafts retain their original order.
function legacyOrders(builder,i){
 if(builder)return [i===0?[2,3,0,1]:[1,3,2,0]];
 return [0,1].map(k=>(i+k)%2?[2,0,1]:[1,2,0]);
}
function randomOrder(n, previous){
 const order=Array.from({length:n},(_,i)=>i);
 for(let i=n-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[order[i],order[j]]=[order[j],order[i]];}
 if(previous&&order.every((v,i)=>v===previous[i]))order.push(order.shift());
 return order;
}
function orderOK(a,n){return Array.isArray(a)&&a.length===n&&new Set(a).size===n&&a.every(v=>Number.isInteger(v)&&v>=0&&v<n);}
// Newly authored assessed tasks must not share a retry budget with replaced exercises.
const cardPracticeRevision=id=>id==='slide-studio'?'studioPractice':id==='information-systems'?'systemsPractice':window.CyfroSourceCardPractice?.has(id)?'sourceCard':null;
const practiceBest=(s,i)=>{
 const current=s.jobs[i].best,history=s.previousCardPractice?.[i]?.best??null;
 return current===null?history:history===null?current:Math.max(current,history);
};
const practiceCount=s=>s.jobs.reduce((n,_,i)=>n+Number(practiceBest(s,i)!==null),0);
function clean(id,value){
 const s=fresh(),x=value||{},u=unitFor(id);const oldTab=bound(x.tab,5);s.tab=x.layout===2?bound(x.tab,4):oldTab===1?0:Math.max(0,oldTab-1);s.card=bound(x.card,u.cards.length-1);s.seen=Array.isArray(x.seen)&&x.seen.includes(0)?[0]:[];
 if(id==='information-systems'){s.quizVersion=2;s.systemsPractice=window.CyfroSystemsPractice.clean(x.systemsPractice);}
 if(window.CyfroSourceCardPractice?.has(id))s.sourceCard=window.CyfroSourceCardPractice.clean(x.sourceCard);
 if(id==='slide-studio'&&window.CyfroSlidePractice)s.studioPractice=window.CyfroSlidePractice.clean(x.studioPractice);
 if(window.CyfroInternetPractice?.has(id))s.internetPractice=window.CyfroInternetPractice.clean(x.internetPractice);
 if(buildSpecs(id)){
  s.practiceVersion=x.practiceVersion===1||(!x.practiceVersion&&x.jobs?.some(j=>j?.attempts>0||j?.note||j?.choices?.some(v=>[0,1,2].includes(v))))?1:2;
  s.quizVersion=x.quizVersion===2||(!x.quizVersion&&!x.begun&&!x.answers?.length)?2:1;
 }
 if(cityUnitFor(id)){
  const oldPractice=!x.cityPracticeVersion&&x.jobs?.some(j=>j?.attempts>0||j?.hint||j?.note||j?.choices?.some(v=>[0,1,2].includes(v)));
  s.cityPracticeVersion=x.cityPracticeVersion===1||oldPractice?1:2;
  s.cityQuizVersion=x.cityQuizVersion===1||(!x.cityQuizVersion&&(x.begun||x.answers?.length))?1:2;
  if(x.cityQuizPresentation===1)s.cityQuizPresentation=1;
  s.cityTheoryVersion=2;if(x.cityTheoryVersion!==2){s.card=0;s.seen=[];}
 }
 s.opened=x.opened===true;s.begun=x.begun===true;s.answers=(Array.isArray(x.answers)?x.answers:[]).slice(0,12).filter(n=>Number.isInteger(n)&&n>=0&&n<3);
 s.sim=Number.isInteger(x.sim)&&x.sim>=0&&x.sim<=100?x.sim:null;
 s.jobs.forEach((j,i)=>{const a=x.jobs?.[i]||{};j.choices=j.choices.map((_,k)=>[0,1,2].includes(a.choices?.[k])?a.choices[k]:-1);j.attempts=bound(a.attempts,3);j.best=j.attempts&&Number.isInteger(a.best)?Math.min(100,Math.max(0,a.best)):null;j.note=typeof a.note==='string'?a.note.slice(0,1200):'';j.hint=a.hint===true;j.file=typeof a.file==='string'?a.file.slice(0,140):'';
  j.hintPending=j.hint&&(typeof a.hintPending==='boolean'?a.hintPending:j.attempts===0);
  if(s.practiceVersion===2){const used=new Set();j.draft=Array.from({length:3},(_,k)=>{const v=a.draft?.[k];if(![0,1,2,3].includes(v)||used.has(v))return -1;used.add(v);return v;});}
  const builder=s.practiceVersion===2,n=builder?4:3;
  const stable=j.attempts||j.hint||j.note||j.choices.some(v=>v>=0)||j.draft?.some(v=>v>=0);
  j.orders=legacyOrders(builder,i).map((old,k)=>orderOK(a.orders?.[k],n)?[...a.orders[k]]:stable?old:randomOrder(n));
 });
 const revision=cardPracticeRevision(id);
 if(revision){
  s.cardPracticeRevision=1;
  const saved=x.previousCardPractice;
  s.previousCardPractice=s.jobs.map((j,i)=>{
   const old=saved?.[i];
   if(x.cardPracticeRevision===1)return Number.isInteger(old?.best)?{best:Math.max(0,Math.min(100,old.best)),attempts:bound(old.attempts,3)}:null;
   const legacy=j.attempts>0&&(!x[revision]||(revision==='systemsPractice'&&!Array.isArray(x[revision]?.slides))||j.choices.some(v=>v>=0)||j.draft?.some(v=>v>=0)||j.hint||j.note);
   if(!legacy)return null;
   const record=j.best===null?null:{best:j.best,attempts:j.attempts};
   j.attempts=0;j.best=null;j.hint=false;j.hintPending=false;
   return record;
  });
 }
 return s;
}
function get(id){if(!ram.has(id)){let v;try{v=JSON.parse(localStorage.getItem(prefix+id));}catch{}ram.set(id,clean(id,v));}return ram.get(id);}
function save(id){try{localStorage.setItem(prefix+id,JSON.stringify(get(id)));}catch{}}
function systemsActive(id,s){return (id==='information-systems'&&window.CyfroSystemsPractice.started?.(s))||
 (id==='slide-studio'&&window.CyfroSlidePractice?.started?.(s))||
 (window.CyfroInternetPractice?.has(id)&&window.CyfroInternetPractice.started(s))||
 Boolean(Object.keys(s.sourceCard||{}).some(k=>!['job','index0','index1','preview','feedback'].includes(k)));}
function recordSim(id,score){if(id!=='information-systems'||!Number.isInteger(score)||score<40||score>100)return;const s=get(id);s.sim=Math.max(s.sim??0,score);save(id);}
function snapshot(){return Object.fromEntries(routes.filter(id=>{try{return ram.has(id)||localStorage.getItem(prefix+id)!==null;}catch{return ram.has(id);}}).map(id=>[id,get(id)]));}
function reset(){ram.clear();buildSelection.clear();for(const id of routes)try{localStorage.removeItem(prefix+id);}catch{}}
function restore(data){reset();for(const id of routes)if(data?.[id]){ram.set(id,clean(id,data[id]));save(id);}}
function simStatus(id){
 const progress=window.CyfroProgress;
 if(progress){
  const city=id.startsWith('city/'),index=city?Number(id.slice(5))-1:0;
  let entry;if(city)entry=progress.cityEntry('',index,state);
  else{const def=window.CyfroAcademy.catalog().find(x=>x.id===id);let raw;try{raw=JSON.parse(localStorage.getItem(def.storageKey));}catch{}entry=progress.lessonEntry(def,raw,window.CyfroReplay?.completed(id)?{stage:3,finished:true}:null);}
  return {part:entry.done/entry.total,done:entry.completed,started:entry.started,errors:entry.errors};
 }
 if(id.startsWith('city/')){const i=Number(id.slice(5))-1;const result=[0,1,2].map(j=>state.results[(i+1)+'-'+j]);const done=result.filter(x=>typeof x==='boolean').length;return {part:done/3,errors:result.filter(x=>x===false).length,done:done===3,started:done>0};}
 const st=window.CyfroAcademy.lessonStatus(id);return {part:st.finished?1:st.stage/3,done:st.finished,started:st.started,errors:st.errors};
}
/* Reading the map does not create empty saves. Keep the three assessed
   parts and the diploma rule separate from simple visits to theory. */
function peek(id){
 if(ram.has(id))return ram.get(id);
 let raw;try{raw=JSON.parse(localStorage.getItem(prefix+id));}catch{}
 return clean(id,raw);
}
function cardProgress(id,s=peek(id)){
 const sim=simStatus(id);
 const milestones={1:sim.done,2:practiceCount(s)===2,3:s.answers.length===12};
 const parts=Object.values(milestones).filter(Boolean).length;
 const started=!!(systemsActive(id,s)||parts||sim.started||sim.part||s.opened||s.card||s.seen.length||s.begun||s.answers.length||s.sim!==null||
   s.jobs.some(j=>j.attempts||j.hint||j.note||j.choices.some(x=>x>=0)||j.draft?.some(x=>x>=0)));
 const status=parts===3?'complete':started?'active':'new';
 let tab=0;
 if(status==='complete')tab=4;
 else if(status==='active'){
  const assessedStarted=!!(systemsActive(id,s)||parts||sim.started||sim.part||s.begun||s.answers.length||s.jobs.some(j=>j.attempts||j.hint||j.note||j.choices.some(x=>x>=0)||j.draft?.some(x=>x>=0)));
  if(s.tab>=1&&s.tab<=3&&!milestones[s.tab])tab=s.tab;
  else if(s.tab===0&&!s.seen.includes(0)&&!assessedStarted)tab=0;
  else tab=sectionOrder.find(n=>n>=1&&n<=3&&!milestones[n])??0;
 }
 return {status,parts,total:3,tab};
}
function openFromCard(id){
 if(!routes.includes(id))return;
 const s=get(id);s.tab=cardProgress(id,s).tab;s.opened=true;save(id);
}
function visit(id){
 if(!routes.includes(id))return;
 const s=get(id);if(!s.opened){s.opened=true;save(id);}
}
function question(u,i){
 const cards=u.cards,n=cards.length,extra=i-n;
 if(i===0&&cards[0][0]==='Безпечне робоче місце')return {prompt:'Ти помітив пошкоджений кабель біля комп’ютера. Як діяти?',choices:['Не торкатися кабелю та повідомити вчителя','Полагодити кабель самостійно','Продовжити роботу й нікому не казати'],answer:0};
 if(extra>=0){const fields=u.tasks.flatMap(t=>t[2]);let prompt,choices;
  if(extra<fields.length){const [label,options]=fields[extra];prompt='У практичній ситуації «'+u.tasks[Math.floor(extra/2)][0]+'» що обрати для поля «'+label+'»?';choices=options;}
  else {const key=Object.keys(units).find(k=>units[k]===u);[prompt,choices]=applications[key][extra-fields.length];}
  const shift=(i*2+1)%3,order=[0,1,2].slice(shift).concat([0,1,2].slice(0,shift));return {prompt,choices:order.map(j=>choices[j]),answer:order.indexOf(0)};
 }
 const k=i,others=[(k+1)%n,(k+3)%n],order=[k,...others],shift=(i*2+1)%3,rot=order.slice(shift).concat(order.slice(0,shift));return {prompt:cards[k][3],choices:rot.map(j=>cards[j][0]),answer:rot.indexOf(k),explain:cards[k][1]};
}
function quizQuestion(id,i,s=get(id)){
 if(isMain(id)){const bank=s.quizVersion===2?window.CyfroMainQuiz:window.CyfroLegacyMainQuiz;if(bank?.[id]?.[i])return bank[id][i];}
 return (!isMain(id)&&s.cityQuizVersion===2&&cityUnitFor(id)?.quiz?.[i])||question(legacyUnitFor(id),i);
}
function hasGrade(g){return g.p!==null||g.s!==null||g.t!==null;}
function grade(id,s=get(id)){
 const u=unitFor(id),sim=simStatus(id);
 const sp=s.sim??(sim.part?Math.round(sim.part*Math.max(40,100-10*sim.errors)):null);
 const pp=practiceCount(s)?s.jobs.reduce((a,_,i)=>a+(practiceBest(s,i)??0),0)/2:null;
 const correct=s.answers.reduce((a,v,i)=>a+Number(v===quizQuestion(id,i,s).answer),0);
 const tp=s.answers.length?100*correct/12:null,raw=(pp??0)*.5+(sp??0)*.2+(tp??0)*.3;
 return {p:pp,s:sp,t:tp,correct,pct:Math.round(raw),mark:Math.max(1,Math.round(raw*12/100)),final:practiceCount(s)===2&&sim.done&&s.answers.length===12};
}
function remaining(id,s=get(id)){
 const pending=[];
 const jobs=2-practiceCount(s);
 if(jobs)pending.push(jobs===2?'дві практичні роботи':'одну практичну роботу');
 if(!simStatus(id).done)pending.push('симулятор');
 if(s.answers.length<12)pending.push('тест ('+s.answers.length+' із 12 відповідей)');
 return pending;
}
function gradeDetails(id,s=get(id)){
 const g=grade(id,s),sim=simStatus(id),count=practiceCount(s);
 return {g,pending:remaining(id,s),parts:{
  sim:{done:sim.done,started:sim.started||g.s!==null,detail:sim.done?'Усі етапи виконано':sim.part?'Зараховано частину етапів':'Ще немає зарахованих етапів'},
  quiz:{done:s.answers.length===12,started:s.begun||s.answers.length>0,detail:s.answers.length+' із 12 відповідей · '+g.correct+' правильних'},
  practice:{done:count===2,started:count>0||systemsActive(id,s)||s.jobs.some(j=>j.note||j.hint||j.choices.some(v=>v>=0)||j.draft?.some(v=>v>=0)),detail:count+' із 2 робіт перевірено'}
 }};
}
function scoreRows(){return Object.keys(snapshot()).map(id=>{const g=grade(id);return [id.startsWith('city/')?'Міська заявка '+id.slice(5):units[id].title,g.p??'—',g.s??'—',g.t===null?'—':Math.round(g.t),g.pct,!hasGrade(g)?'—':g.mark,!hasGrade(g)?'Ще не оцінено':g.final?'Підсумкова':'Поточна'];});}
function bar(id){const g=grade(id),pending=remaining(id),fmt=x=>x===null?'—':Math.round(x)+'%';return '<div class="lw-score" aria-live="polite"><strong>'+(!hasGrade(g)?'Ще не оцінено':(g.final?'Підсумкова':'Поточна')+' оцінка за пригоду: '+g.mark+' ('+g.pct+'%)')+'</strong><div class="city-score-part sim"><i class="city-score-icon" aria-hidden="true"></i><div><b>Симулятор</b><em>20% · '+fmt(g.s)+'</em></div></div><div class="city-score-part test"><i class="city-score-icon" aria-hidden="true"></i><div><b>Тест</b><em>30% · '+fmt(g.t)+'</em></div></div><div class="city-score-part practice"><i class="city-score-icon" aria-hidden="true"></i><div><b>Практика</b><em>50% · '+fmt(g.p)+'</em></div></div><small>'+(pending.length?'Для підсумкової оцінки залишилося виконати: '+esc(pending.join(', '))+'. ':'Усі складники завершено. ')+(g.t!==null?'Тест: '+g.correct+' правильних відповідей із 12. ':'')+'Практика — дві роботи; симулятор — виконані етапи з урахуванням помилок (−10%, мінімум 40% за завершений симулятор).</small></div>';}
function btn(action,label,cls='navbtn',attrs=''){return '<button type="button" class="'+cls+'" data-lw="'+action+'" '+attrs+'>'+label+'</button>';}
function header(id){
 const u=unitFor(id),s=get(id),done=[s.seen.includes(0),simStatus(id).done,practiceCount(s)===2,s.answers.length===12,grade(id).final];
 const main=isMain(id),steps=done.filter(Boolean).length+' із 5 розділів';
 const art=cityTopicImage(id,'city-hero-topic');
 const text='<small>'+(main?'5 клас':'Додаткова місія')+' · '+steps+'</small><h1>'+esc(u.title)+'</h1><p>'+esc(u.goal)+'</p>';
 const banner=main
  ?'<div class="lw-hero city-topic-hero">'+art+'<button type="button" class="navbtn" data-go="academy">← До пригод</button>'+text+'</div>'
  :'<div class="lw-hero city-topic-hero city-mission-banner"><div class="city-mission-banner-copy">'+text+'</div><div class="city-mission-banner-picture">'+art+'</div></div>';
 const map=main?'':'<button type="button" class="navbtn city-map-tab" data-go="home">До мапи місій</button>';
 const controls='<nav class="lw-tabs'+(main?'':' city-mission-tabs')+'" aria-label="'+(main?'Розділи пригоди':'Мапа й розділи місії')+'">'+map+sectionOrder.map((i,pos)=>btn('tab'+i,(done[i]?'✓ ':'')+(pos+1)+'. '+tabs[i],'navbtn',s.tab===i?'aria-current="page"':'')).join('')+'</nav>';
 return '<section class="lw-header">'+banner+'<div data-lw-score>'+bar(id)+'</div>'+controls+'</section>';
}
function cityLessonArt(id){const key=Object.keys(units).find(k=>units[k]===unitFor(id));return key==='learning-resources'?'':key==='digital-class'&&get(id).card>0?'properties':key;}
const citySceneMap={"networks":"network","objects":"objects","web-search":"internet","download-rescue":"download","communication-hub":"communication","slide-studio":"slides","media-detective":"media","learning-resources":"website"};
function cityTopicImage(id,cls){
 const city=window.CyfroAcademy?.cityCoverSrc?.(id);
 if(city)return '<img class="'+cls+' city-extra-art" src="'+city+'" alt="" decoding="async">';
 const cover=window.CyfroAcademy?.mainCoverSrc?.(id);if(cover)return '<img class="'+cls+'" src="'+cover+'" alt="" decoding="async">';const key=Object.keys(units).find(k=>units[k]===unitFor(id));const scene=citySceneMap[key];return scene?'<img class="'+cls+'" src="../assets/scenes/'+scene+'.png" alt="" decoding="async">':'<img class="'+cls+'" src="../assets/lessons/'+key+'.webp" alt="" decoding="async">';}
const cityExamples={"digital-class":[["Клавіатура","Склянка","Інший стіл"],["Рама","Колеса","Кермо"],["Початок руху","15 хв","Кінець руху"],["М’яч","Матеріал · діаметр · колір"],["Гума","20 см"],["Початкове положення","Нове положення"]],"objects":[["Текст","Папка","Фігура"],["Розмір шрифту","24 пт"],["Виділення слова","Зміна кольору"],["Файл","Права кнопка","Відкрити"],["Основне","Шрифт","Колір шрифту"],["Ctrl+C","Буфер обміну","Ctrl+V"]],"messages":[["Вказівник","Каса"],["Жест","Водії"],["Дзвінок","Початок перерви"],["Рельєфна кнопка","Дотик"],["Колір","Запах","Смак"],["Напис","Розуміння"]],"data-processes":[["+8 °C","+10 °C"],["Диктор","Радіосигнал","Слухач"],["Датчик","Комп’ютер"],["Лист","Учениця"],["Голос","Диктофон","Прослуховування"],["+8 °C","+10 °C","Середнє +9 °C"]],"networks":[["Комп’ютери","Спільний принтер"],["Кабінет","Сервер"],["Учні різних країн","Інтернет"],["ПК-05","Комп’ютер біля вікна"],["Провідник","Мережа","Інший ПК"],["Перегляд","Дозволена копія"]],"web-search":[["Браузер","Сторінка казки"],["Музей","Колекція · новини · контакти"],["Адресний рядок","Enter"],["Назва експоната","Опис експоната"],["Дажбог","Дажбог давньослов’янський міф"],["Фото предмета","Пошук за зображенням"]],"media-detective":[["Новина","Фото","Підпис"],["12 травня","Календар музею"],["Найзахопливіша виставка","Особиста оцінка"],["Оголошення","Рік публікації"],["Новина","Повідомлення організатора"],["Повідомлення музею","Програма події"]],"download-rescue":[["Абзац","Виділений абзац"],["Ctrl+C","Новий документ","Ctrl+V"],["Зберегти зображення як","Моя виставка","експонат.jpg"],["PDF","Власна папка","Відкрити"],["Фото","Авторство"],["Назва","Автор","Джерело","Умови"]],"communication-hub":[["Адреса","Тема","Текст","Вкладення за потреби"],["Група","Зміна аудиторії"],["Зустріч","Камера й мікрофон"],["Групи","Спільна дошка"],["Конкретне прохання","Ввічлива розмова"],["Підозрілий запит","Не вводити пароль"]],"learning-resources":[["Вторинна сировина","Стаття","Джерела"],["Каталог","Книжка"],["Слово","Значення","Контекст"],["Музей","Експонат","Опис"],["4 клітинки","1 × 4 / 2 × 2","Периметр"],["Бобер","Інформатика"]],"slide-studio":[["Виступ","Фото досліду","Висновок"],["Ескізи","Вибраний слайд"],["Слайд 3","Фото лупи","Підпис"],["Методи вивчення природи","Оля · 5 клас"],["Заголовок","Область 1","Область 2"],["Конструктор","Теми"],["Ескіз","Дублювати слайд"],["Світле тло","Темний великий напис"],["Мета","Матеріали","Структура","Створення","Перевірка"],["Збереження","Почати показ","Перевірка"]]};
function diagram(id,title,example){
 const city=cityUnitFor(id);
 if(city){
  const index=city.cards.findIndex(c=>c[0]===title);
  const nodes=city.models?.[index]||[];
  return '<div class="lw-illustration city-concept"><span class="city-concept-icon" aria-hidden="true"></span><strong>'+esc(title)+'</strong>'+(nodes.length?'<ul class="city-concept-nodes" aria-label="Схема поняття">'+nodes.map(label=>'<li>'+esc(label)+'</li>').join('')+'</ul>':'')+'<span class="lw-illustration-example">'+esc(example)+'</span></div>';
 }
 const key=Object.keys(units).find(k=>units[k]===unitFor(id)),index=unitFor(id).cards.findIndex(c=>c[0]===title);const art=key==='networks'&&index>=0&&index<6?'<img class="city-topic-art" src="../assets/theory/networks-'+index+'.webp" alt="" decoding="async">':'';const nodes=cityExamples[key]?.[index]||[];const model=key==='information-systems'?window.CyfroInformationSystemsArt(index):window.CyfroCityModels.model(key,index,nodes,id);return '<div class="lw-illustration">'+art+(isMain(id)?'':'<strong>'+esc(title)+'</strong>')+(!art?model:'')+'<span class="lw-illustration-example">'+esc(example)+'</span></div>';}
function theory(id){const s=get(id),u=unitFor(id),[title,body,example]=u.cards[s.card];return '<section class="lw-card"><figure>'+diagram(id,title,example)+'</figure><article><small>Картка '+(s.card+1)+' із '+u.cards.length+'</small><h2>'+esc(title)+'</h2><p>'+esc(body)+'</p>'+pager('card',s.card,u.cards.length)+'</article></section>';}
function pager(type,index,num){return '<div class="lw-pager">'+btn(type+'-', '←','navbtn','aria-label="Попередня картка" '+(!index?'disabled':''))+'<span>'+Array.from({length:num},(_,i)=>'<i class="'+(i===index?'current':'')+'"></i>').join('')+'</span>'+btn(type+'+','→','btn','aria-label="Наступна картка" '+(index===num-1?'disabled':''))+'</div>';}
const buildSelection=new Map();
function practiceBuilder(id,specs){
 const s=get(id);
 return '<p>Збери два готові матеріали в браузері. Кожен дає половину результату за практику. Спроби: 100%, 70%, 40%; відкрита підказка зменшує результат лише наступної завершеної перевірки на 10 відсоткових пунктів.</p><div class="lw-grid main-practice-grid">'+specs.map(([name,brief,slots,bad,hint],i)=>{
  const j=s.jobs[i],locked=j.attempts>=3||j.best===100,key=id+':'+i,picked=buildSelection.get(key),pool=[...slots.map(row=>row[1]),bad];
  const board='<section class="practice-product" aria-label="Чернетка: '+esc(name)+'"><h3>'+esc(name)+'</h3><ol>'+slots.map(([label],k)=>'<li><button type="button" class="navbtn practice-slot" data-lw="put'+i+'-'+k+'" '+(locked?'disabled':'')+'><b>'+esc(label)+'</b><span>'+esc(pool[j.draft[k]]??'Вставити сюди')+'</span></button></li>').join('')+'</ol></section>';
  const remaining=j.orders[0].filter(v=>!j.draft.includes(v));
  return '<article class="lw-panel city-practice-window" data-practice-card="'+i+'"><div class="city-work-title"><span>Практична робота</span></div><small>Робота '+(i+1)+' із 2</small><p>'+esc(brief)+'</p>'+board+'<p class="tiny" role="status">'+(locked?'Перевірку завершено.':picked==null?'Вибери картку матеріалу, потім місце в чернетці.':'Матеріал вибрано. Натисни відповідний рядок чернетки.')+'</p><div class="practice-pool" aria-label="Матеріали проєкту">'+remaining.map(v=>btn('pick'+i+'-'+v,esc(pool[v]),'navbtn','aria-pressed="'+(picked===v)+'" '+(locked?'disabled':''))).join('')+'</div>'+btn('clearDraft'+i,'Очистити чернетку','navbtn',locked?'disabled':'')+'<details><summary>Критерії перевірки</summary><ul>'+slots.map(([label])=>'<li>'+esc(label)+': доречний зміст у відповідному рядку.</li>').join('')+'</ul></details><p>'+(j.best===null?'Ще не перевірено':'Найкращий результат: '+j.best+'%')+' · Спроб: '+j.attempts+'/3</p>'+btn('hint'+i,'Підказка (−10 в. п.)','navbtn',locked||j.hint?'disabled':'')+(j.hint?'<p>'+esc(hint)+'</p>':'')+btn('submit'+i,'Перевірити матеріал','btn',locked?'disabled':'')+'<p role="status" data-job-note="'+i+'"></p></article>';
 }).join('')+'</div>';
}
function practice(id){
 if(id==='slide-studio'&&window.CyfroSlidePractice)return window.CyfroSlidePractice.render(get(id));
 if(window.CyfroSourceCardPractice?.has(id))return window.CyfroSourceCardPractice.render(id,get(id));
 if(window.CyfroInternetPractice?.has(id))return window.CyfroInternetPractice.render(id,get(id));
 if(id==='information-systems')return window.CyfroSystemsPractice.render(get(id));const specs=buildSpecs(id);if(specs&&get(id).practiceVersion===2)return practiceBuilder(id,specs);const s=get(id),u=assessmentUnitFor(id,s);return '<p>Виконуй обидві роботи на сайті. Кожна дає половину результату за практику. Спроби мають вагу 100%, 70% і 40%; підказка зменшує результат лише наступної завершеної перевірки на 10 відсоткових пунктів.</p><div class="lw-grid">'+u.tasks.map(([name,desc,fields],i)=>{
 const job=s.jobs[i],locked=job.attempts>=3||job.best===100;
 return '<article class="lw-panel city-practice-window"><div class="city-work-title"><i aria-hidden="true"></i><span>Практична робота</span></div><small>Робота '+(i+1)+' із 2</small><h2>'+esc(name)+'</h2><p>'+esc(desc)+'</p><div class="cm-task-fields">'+fields.map(f=>'<span>'+esc(f[0])+'</span>').join('')+'</div>'+(id==='slide-studio'?btn('tab1','Відкрити редактор слайдів'):'')+'<details><summary>Критерії перевірки</summary><p>'+esc(fields.map(f=>f[0]).join('; '))+'. Кожне правильне рішення дає половину результату за цю роботу.</p></details>'+fields.map(([label,options],k)=>{const order=job.orders[k];return '<label>'+esc(label)+'<select data-job="'+i+'" data-field="'+k+'" '+(locked?'disabled':'')+'><option value="-1">Обери відповідь</option>'+order.map(n=>'<option value="'+n+'" '+(job.choices[k]===n?'selected':'')+'>'+esc(options[n])+'</option>').join('')+'</select></label>';}).join('')+'<label>Мій висновок<textarea data-lw-note="'+i+'" maxlength="1200" rows="3" placeholder="Як перевірив свій результат?">'+esc(job.note)+'</textarea></label><p>'+(job.best===null?'Ще не перевірено':'Найкращий результат: '+job.best+'%')+' · Спроб: '+job.attempts+'/3</p>'+btn('hint'+i,'Підказка (−10 в. п.)','navbtn',locked||job.hint?'disabled':'')+(job.hint?'<p>'+esc(u.tips?.[i]||u.steps[i?3:1]||u.steps[0])+'</p>':'')+btn('submit'+i,'Перевірити роботу','btn',locked?'disabled':'')+'<p role="status" data-job-note="'+i+'"></p></article>';}).join('')+'</div>';}
function quiz(id){const s=get(id),u=unitFor(id),n=s.answers.length;
 if(!s.begun)return '<section class="lw-panel lw-center"><h2>Тест · 12 запитань</h2><p>Тест дає 30% оцінки за пригоду. Кожна правильна відповідь дає один бал із 12. Зараховується перша відповідь на кожне питання.</p>'+btn('begin','Почати тест →','btn')+'</section>';
 if(n===12)return '<section class="lw-panel"><h2>Тест завершено · '+grade(id).correct+' із 12</h2><details><summary>Розібрати відповіді</summary>'+s.answers.map((v,i)=>{const q=quizQuestion(id,i,s);return '<p><b>'+(v===q.answer?'✓':'✗')+' '+esc(q.prompt)+'</b><br>Твоя відповідь: '+esc(q.choices[v])+'. Правильна відповідь: '+esc(q.choices[q.answer])+'.'+(!isMain(id)&&q.explain?'<br>'+esc(q.explain):'')+'</p>';}).join('')+'</details></section>';
 const q=quizQuestion(id,n,s);return '<section class="lw-panel"><small>Запитання '+(n+1)+' із 12</small><h2>'+esc(q.prompt)+'</h2><div class="lw-answers">'+quizDisplayOrder(id,q,n,s).map((i,display)=>btn('answer'+n+'-'+i,esc(q.choices[i]),'navbtn','data-choice-letter="'+['А','Б','В','Г'][display]+'"')).join('')+'</div></section>';
}
function outcome(id){const g=grade(id),s=get(id),u=unitFor(id),level=g.mark<=3?'початковий':g.mark<=6?'середній':g.mark<=9?'достатній':'високий';const labels=['Працює з інформацією, даними, моделями','Створює інформаційні продукти','Працює в цифровому середовищі','Безпечно та відповідально працює з інформаційними технологіями'];return '<section class="lw-panel">'+(g.final?'<img class="city-success-art" src="../assets/scenes/success.png" alt="" decoding="async">':'')+'<h2>Результат пригоди: '+(!hasGrade(g)?'ще не оцінено':(g.final?'':'поточний ')+g.mark+' із 12 балів')+'</h2><p>'+(!hasGrade(g)?'':'Рівень: <b>'+level+'</b>. ')+(g.final?'Усі три складники виконано.':'Для підсумкової оцінки залишилося виконати: '+esc(remaining(id,s).join(', '))+'.')+'</p><p>Практика: '+(g.p===null?'не виконано':Math.round(g.p)+'%')+' × 50%; симулятор: '+(g.s===null?'не виконано':Math.round(g.s)+'%')+' × 20%; тест: '+(g.t===null?'не виконано':Math.round(g.t)+'%')+' × 30%. Разом: '+g.pct+'%.</p><h3>Що вже вдалося</h3><ul><li>Практика: '+practiceCount(s)+' із 2 робіт перевірено.</li><li>Симулятор: '+(simStatus(id).done?'усі етапи виконано':'ще є невиконані етапи')+'.</li><li>Тест: '+s.answers.length+' із 12 відповідей. Правильних відповідей: '+g.correct+'.</li></ul><h3>Орієнтири 12-бальної шкали НУШ</h3><ul><li><b>1–3, початковий:</b> розпізнає окремі поняття та виконує прості дії зі зразком і допомогою.</li><li><b>4–6, середній:</b> відтворює основні дії, виконує типові завдання за інструкцією, пояснює вибір із підтримкою.</li><li><b>7–9, достатній:</b> застосовує знання самостійно, добирає спосіб дії й перевіряє результат.</li><li><b>10–12, високий:</b> обґрунтовує рішення, переносить знання в нову ситуацію та вдосконалює результат.</li></ul><details><summary>Групи результатів інформатичної галузі</summary><ul>'+labels.map(x=>'<li>'+x+'</li>').join('')+'</ul><p>Учитель співвідносить конкретну роботу з відповідними групами результатів.</p></details><small>Це навчальний бал у «ЦифроПомочі», а не оцінка в журналі. Оцінку в журналі виставляє вчитель.</small></section>';}
function resetAdventure(id,main){
 const city=/^city\/([1-8])$/.exec(id),i=city?Number(city[1])-1:-1;
 const def=!city&&window.CyfroAcademy.catalog().find(a=>a.id===id);
 if(!city&&!def)return;
 const title=city?levelsNames[i]:def.title;
 if(!window.confirm('Скинути результат пригоди «'+title+'»? Бали, відповіді, чернетки й поступ цієї пригоди буде стерто. Інші пригоди не зміняться.'))return;
 const before=new Map(),plan=new Map();
 const read=k=>{if(!before.has(k))before.set(k,localStorage.getItem(k));return before.get(k);};
 const remove=k=>{read(k);plan.set(k,null);};
 const update=(k,data)=>{read(k);plan.set(k,JSON.stringify(data));};
 try{
  remove(prefix+id);
  if(def?.storageKey)remove(def.storageKey);
  for(const k of ['cyfropomich5_theory_v1','cyfropomich5_completed_attempts_v1']){
   const raw=read(k),v=raw===null?null:JSON.parse(raw);
   if(v&&typeof v==='object'&&!Array.isArray(v)&&Object.prototype.hasOwnProperty.call(v,id)){
    delete v[id];if(Object.keys(v).length)update(k,v);else remove(k);
   }
  }
  const feedback='cyfropomich5_success_v1',record=JSON.parse(read(feedback)||'null');
  if(record?.route==='#'+id)remove(feedback);
  if(city){
   const raw=read(STORAGE),latest=raw!==null?JSON.parse(raw):JSON.parse(JSON.stringify(state));
   for(let step=0;step<3;step++)delete latest.results[key(i,step)];
   for(const phase of ['a','b'])if(latest.coach)delete latest.coach[i+'-'+phase];
   if(latest.reflections)delete latest.reflections[i];
   const sim=['m1','m2','m3',null,null,'m6'][i];
   if(sim)delete latest[sim];else if(latest.mNew)delete latest.mNew[i];
   latest.finishedAt=null;
   latest.ticket=i;latest.step=0;latest.selected=null;
   latest.finalePendingAfterReset=Number(latest.finale?.stage)>0;
   update(STORAGE,latest);
  }
  for(const [k,v] of plan){if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v);}
 }catch{
  for(const k of plan.keys())try{const v=before.get(k);if(v===null)localStorage.removeItem(k);else localStorage.setItem(k,v);}catch{}
  const out=main.querySelector('[data-lw-reset-error]');out.hidden=false;out.textContent='Не вдалося скинути результат. Спробуй ще раз.';return;
 }
 history.replaceState(null,'','#'+id);location.reload();
}
function footer(id){const order=sectionOrder,labels=tabs,tab=get(id).tab,pos=order.indexOf(tab);return '<nav class="lw-foot'+(tab===3?' lesson-stage-links':'')+'" aria-label="Перехід між розділами">'+(pos>0?btn('tab'+order[pos-1],'← '+labels[order[pos-1]]):'<span></span>')+(pos<4?btn('tab'+order[pos+1],labels[order[pos+1]]+' →','btn'):'<button type="button" class="btn" data-go="'+(id.startsWith('city/')?'home':'academy')+'">'+(id.startsWith('city/')?'До мапи місій':'До пригод')+' →</button>')+'</nav>'+(tab===4?'<div class="lesson-reset-zone no-print">'+btn('reset-result','Скинути результат')+'<p role="alert" data-lw-reset-error hidden></p></div>':'');}
function view(id){const s=get(id);return '<main class="panel stage lw-page'+(!isMain(id)?' city-extra-page':'')+'">'+header(id)+[theory,null,practice,quiz,outcome][s.tab](id)+footer(id)+'</main>';}
function mark(id){const s=get(id),u=unitFor(id),t=s.tab;if((t===0&&s.card===u.cards.length-1)&&!s.seen.includes(t)){s.seen.push(t);save(id);}}
window.addEventListener?.('storage',e=>{if(e.key===null)ram.clear();else if(e.key.startsWith(prefix))ram.delete(e.key.slice(prefix.length));if(typeof state!=='undefined'&&state.screen==='report')window.CyfroProgress?.refresh();});
function selectSection(id,tab){
 if(!routes.includes(id)||!Number.isInteger(tab)||tab<0||tab>4)return;
 get(id).tab=tab;mark(id);save(id);
}
function bind(id){
 const main=document.querySelector('main.stage');if(!main)return;
 const s=get(id),u=unitFor(id),assessment=assessmentUnitFor(id,s);
 if(s.tab===4){
  const g=grade(id);
  window.CyfroStudentResult?.mount(main.querySelector('.lw-panel h2'),{key:'5/'+id,title:u.title,
   score:!hasGrade(g)?'Ще не оцінено':(g.final?'Підсумкова':'Поточна')+' оцінка: '+g.mark+' із 12'});
 }
 if(s.tab===1){
  if(!isMain(id)){
   main.classList.add('city-extra-sim');
   const workspace=document.createElement('div');workspace.className='city-extra-workspace';
   workspace.append(...main.childNodes);main.append(workspace);
   const start=workspace.querySelector('button:is([data-m1="begin"],[data-m2="begin"],[data-m3="begin"],[data-m6="begin"],[data-new="begin"])');
   if(start){
    const actions=document.createElement('div');actions.className='city-task-actions';
    start.before(actions);actions.append(start);
   }
  }
  main.insertAdjacentHTML('afterbegin',header(id));main.insertAdjacentHTML('beforeend',footer(id));main.querySelectorAll('.lw-header [data-go],.lw-foot [data-go]').forEach(b=>b.onclick=()=>go(b.dataset.go));
 }
 else {
  const live=q=>[...main.querySelectorAll(q)].find(el=>el.getClientRects().length&&!el.disabled);
  const locate=()=>{
   const target=live([
    '.lw-card [data-lw="card+"]:not(:disabled), .lw-card h2',
    '',
    '[data-cp-workspace] button:not(:disabled), [data-slide-practice] input, [data-slide-practice] button:not(:disabled), [data-icp-root] [data-icpf], [data-icp-root] button:not(:disabled), [data-isp-workspace] select:not(:disabled), [data-isp-workspace] button:not(:disabled), [data-lw^="pick"]:not(:disabled), select[data-job]:not(:disabled), details > summary',
    '#quiz-begin, [data-lw="begin"], [data-lw^="answer"], details > summary',
    'h2'
   ][s.tab])||main.querySelector('h2');
   if(!target)return;
   if(!target.matches('button,select,input,textarea,summary,a'))target.tabIndex=-1;
   target.scrollIntoView({block:'center',behavior:'instant'});target.focus({preventScroll:true});
  };
  window.CyfroMission={title:u.title,help:()=>[
   u.cards[s.card][1],'',
   id==='slide-studio'&&window.CyfroSlidePractice?window.CyfroSlidePractice.help(s):window.CyfroSourceCardPractice?.has(id)?window.CyfroSourceCardPractice.help(id,s.sourceCard):window.CyfroInternetPractice?.has(id)?window.CyfroInternetPractice.help(id,s):id==='information-systems'?window.CyfroSystemsPractice.help(s):s.jobs.every(j=>j.best===100||j.attempts>=3)?'Перевірку завершено. Перейди до «Результату», щоб побачити оцінку.':s.practiceVersion===2?'Вибери картку матеріалу, потім натисни відповідний рядок чернетки.':'Відкрий критерії роботи та заповни обидва поля.',
   s.answers.length===12?'Тест завершено. Відкрий «Розібрати відповіді», щоб побачити помилки.':s.begun?'Обери відповідь на поточне запитання.':'Натисни «Почати тест». Зараховується перша відповідь.',
   'Переглянь, що вже зараховано і що залишилося зробити.'
  ][s.tab],branches:()=>[],locate};
 }
 function redraw(){save(id);render();const h=document.querySelector('.lw-card h2,.lw-panel h2,.lw-header h1');if(h){h.tabIndex=-1;h.focus({preventScroll:true});}}
 if(id==='information-systems'&&s.tab===2)window.CyfroSystemsPractice.bind(main,s,{save:()=>save(id),redraw});
 if(id==='slide-studio'&&s.tab===2)window.CyfroSlidePractice?.bind(main,s,{save:()=>save(id),redraw});
 if(window.CyfroSourceCardPractice?.has(id)&&s.tab===2)window.CyfroSourceCardPractice.bind(main,id,s,{save:()=>save(id),redraw});
 if(window.CyfroInternetPractice?.has(id)&&s.tab===2)window.CyfroInternetPractice.bind(main,id,s,{save:()=>save(id),redraw});
 let lastScore;
 function sync(){if(!main.isConnected)return;
  // Use the current attempt's stage, not the previously earned result.
  const brief=s.tab===1&&isMain(id)?main.querySelector(':scope > .mission-request'):null;
  if(brief)brief.hidden=window.CyfroAcademy.lessonStatus(id).stage===3;
  const sim=simStatus(id);if(sim.done&&s.sim===null){s.sim=Math.round(Math.max(40,100-10*sim.errors));save(id);}const box=main.querySelector('[data-lw-score]');if(box){const html=bar(id);if(lastScore!==html){lastScore=html;box.innerHTML=html;}}}
 sync();
 if(s.tab===1){const observer=new MutationObserver(sync);observer.observe(main,{childList:true,subtree:true});const dispose=window.CyfroLessonDispose;window.CyfroLessonDispose=()=>{observer.disconnect();dispose?.();};}
 main.addEventListener('input',e=>{if(e.target.matches('[data-lw-note]')){s.jobs[+e.target.dataset.lwNote].note=e.target.value;save(id);}});
 main.addEventListener('change',e=>{if(e.target.matches('select[data-job]')){s.jobs[+e.target.dataset.job].choices[+e.target.dataset.field]=+e.target.value;save(id);}});
 main.addEventListener('click',async e=>{
  const b=e.target.closest('[data-lw]');if(!b||!main.contains(b))return;const a=b.dataset.lw;
  if(a==='reset-result'){resetAdventure(id,main);return;}
  if(a.startsWith('tab')){
   const next=+a.slice(3);
   window.CyfroAcademy.syncSection(id,s.tab,next);
   if(next===s.tab)return;
   selectSection(id,next);render();
   requestAnimationFrame(()=>{
    const tabs=document.querySelector('main.stage .lw-tabs');
    const active=tabs?.querySelector('[data-lw="tab'+next+'"][aria-current="page"]');
    if(!active)return;
    tabs.scrollIntoView({block:'start',behavior:'instant'});
    active.focus({preventScroll:true});
   });
   return;
  }
  if(a.startsWith('card')){const v=a.slice(4);s.card=Math.max(0,Math.min(u.cards.length-1,v==='+'?s.card+1:v==='-'?s.card-1:Number(v)));mark(id);redraw();return;}
  if(a==='begin'){if(cityQuizPresentation[id]&&s.cityQuizVersion===2)s.cityQuizPresentation=1;if(s.quizVersion===2&&!window.CyfroMainQuiz?.[id])s.quizVersion=1;s.begun=true;redraw();return;}
  if(a.startsWith('answer')){const [n,v]=a.slice(6).split('-').map(Number);if(s.answers.length===n){s.answers.push(v);redraw();}return;}
  const specs=s.practiceVersion===2?buildSpecs(id):null;
  if(specs&&/^(pick|put)\d-[0-3]$/.test(a)){
   const [verb,i,k]=a.match(/^(pick|put)(\d)-([0-3])$/).slice(1);const key=id+':'+i,j=s.jobs[i],v=+k;
   if(j.best===100||j.attempts>=3)return;
   let target;
   if(verb==='pick'){buildSelection.set(key,v);target='[data-lw="put'+i+'-'+Math.max(0,j.draft.indexOf(-1))+'"]';}
   else{const pick=buildSelection.get(key);if(pick!=null&&!j.draft.includes(pick)){j.draft[v]=pick;buildSelection.delete(key);target='[data-practice-card="'+i+'"] .practice-pool button';}else if(j.draft[v]>=0){buildSelection.set(key,j.draft[v]);j.draft[v]=-1;target='[data-lw="put'+i+'-'+v+'"]';}else return;}
   redraw();document.querySelector(target)?.focus({preventScroll:true});return;
  }
  if(specs&&a.startsWith('clearDraft')){const j=+a.slice(10);if(s.jobs[j].best===100||s.jobs[j].attempts>=3)return;s.jobs[j].draft=[-1,-1,-1];buildSelection.delete(id+':'+j);redraw();return;}
  if(a.startsWith('hint')){const j=+a.slice(4);if(s.jobs[j].hint)return;s.jobs[j].hint=true;s.jobs[j].hintPending=true;save(id);b.disabled=true;b.insertAdjacentHTML('afterend','<p>'+esc(specs?specs[j][4]:(assessment.tips?.[j]||assessment.steps[j?3:1]||assessment.steps[0]))+'</p>');return;}
  if(!a.startsWith('submit'))return;
  const i=+a.slice(6),job=s.jobs[i],note=main.querySelector('[data-job-note="'+i+'"]');if(job.attempts>=3||job.best===100)return;
  if(!specs&&id==='slide-studio'&&simStatus(id).part<(i?1:2/3)){note.textContent='Спочатку виконай відповідну частину роботи в редакторі слайдів на вкладці «Симулятор». Спробу не витрачено.';return;}
  const resultData=specs?job.draft:job.choices;
  if(resultData.includes(-1)){note.textContent=(specs?'Заповни усі рядки чернетки.':'Заповни обидва поля.')+' Спробу не витрачено.';window.CyfroAnswer.notice(note.textContent);return;}
  const correctness=specs?resultData.map((v,k)=>v===k):resultData.map(v=>v===0);
  const misses=(specs?specs[i][2]:assessment.tasks[i][2]).filter((_,k)=>!correctness[k]).map(f=>f[0]),hits=correctness.filter(Boolean).length,total=correctness.length;
  const result=Math.max(0,Math.round(100*hits/total*[1,.7,.4][job.attempts])-(job.hintPending?10:0));job.hintPending=false;job.attempts++;job.orders=job.orders.map(order=>randomOrder(order.length,order));job.best=Math.max(job.best??0,result);redraw();const out=document.querySelector('[data-job-note="'+i+'"]');if(out)out.textContent=(hits===total?'Правильно! ':'Перевір: '+misses.join(', ')+'. ')+hits+' із '+total+' критеріїв.';
  if(hits!==total)window.CyfroAnswer.notice('Не збігається: '+misses.join(', ')+'. '+(specs?'Переклади матеріал у відповідний рядок чернетки.':'Звір кожен вибраний варіант з умовою.'));
 });
}
function report(){const entries=Object.keys(snapshot());if(!entries.length)return '';return '<details class="panel lw-report-summary"><summary>Оцінки за пригоди · 12-бальна шкала</summary><p class="tiny">Розгорни картку пригоди, щоб побачити складники оцінки та що залишилося виконати.</p><div class="lw-report-grid">'+entries.map(id=>'<details class="lw-report-item"><summary>'+esc(id.startsWith('city/')?'Міська заявка '+id.slice(5):units[id].title)+'<span>'+(!hasGrade(grade(id))?'Ще не оцінено':(grade(id).final?'Підсумкова':'Поточна')+' · '+grade(id).mark+'/12')+'</span></summary>'+bar(id)+'</details>').join('')+'</div></details>';}
window.CyfroWorkbook={get,view,bind,recordSim,cardProgress,openFromCard,visit,selectSection,reading:id=>routes.includes(id)&&get(id).tab!==1,restore,snapshot,reset,grade,gradeDetails,report,question,quizQuestion,scoreRows};
})();
