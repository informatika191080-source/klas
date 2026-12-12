'use strict';
(()=>{
if(document.documentElement.dataset.grade9Lesson!=='06')return;
const $=id=>document.getElementById(id),A=window.CyfroAdventure,c=window.CyfroReview06,app=A.open(c),s=app.s;
const save=()=>{if(!app.save())$('storage-note').hidden=false;};
const dispatch=(name,detail)=>document.dispatchEvent(new CustomEvent('grade9:'+name,{detail}));
const {score,boot}=window.CyfroGrade9Run({A,c,app,save,dispatch});
function n(tag,value,parent,attrs={}){
 const e=document.createElement(tag);if(value!==null)e.textContent=value;
 for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);
 parent?.append(e);return e;
}
const btn=(p,t,fn,primary=false)=>{const b=n('button',t,p,{class:primary?'btn':'navbtn',type:'button'});b.onclick=fn;return b;};
const main=$('main-content');main.dataset.mission='software-review';
main.querySelector('.lw-hero h1').textContent=c.title;
main.querySelector('.lw-hero p').textContent='Пригода 6 · Три заняття: повторення й симулятор, шість практичних кейсів, підсумковий тест.';
document.title=c.title+' · ЦифроПоміч, 9 клас';
document.querySelectorAll('[data-theory-card],[data-sim-exercise]').forEach(el=>el.remove());
c.cards.forEach(([title,diagram,intro,example,points,pitfall,question,answer])=>{
 const t=n('template',null,$('theory-reference'),{'data-theory-card':''}),f=t.content;
 n('h2',title,f);
 const figure=n('figure',null,f),scheme=n('section',null,figure,{class:'review06-scheme',role:'img','aria-label':diagram});
 const parts=diagram.split(/ (→|·|\+|≠) /);
 for(let i=0;i<parts.length;i+=2){
  const row=n('p',null,scheme,{class:'review06-scheme-step'});
  if(i)n('span',' '+parts[i-1]+' ',row,{class:'review06-scheme-connector','aria-hidden':'true'});
  n('span',parts[i],row);
 }
 const article=n('div',null,f);
 n('p',intro,article);
 n('h3','Що варто знати',article);
 const list=n('ul',null,article);
 for(const [label,body] of points){
  const item=n('li',null,list);
  n('b',label+'. ',item);
  item.append(document.createTextNode(body));
 }
 const warning=n('p',null,article);
 n('b','Типова помилка. ',warning);
 warning.append(document.createTextNode(pitfall));
 n('h3','Перевір себе',article);
 n('p',question,article,{class:'review06-question'});
 const check=n('details',null,article);
 n('summary','Показати пояснення',check);
 const feedback=n('p',null,check);
 n('b','Пояснення. ',feedback);
 feedback.append(document.createTextNode(answer));
 const sample=n('p',null,article,{class:'note'});
 n('b','Розібраний приклад. ',sample);
 sample.append(document.createTextNode(example));
});
const titles=['Підготуй сумісний пакет','Звільни місце без втрати роботи','Передай оголошення без звуку'];
const prompts=[
 'Навчальний ПК: Windows 11 x64, 8 ГБ RAM, 20 ГБ вільного місця. Потрібен редактор для уроку. Спочатку переглянь відомості про пакети, потім познач один придатний пакет до встановлення.',
 'Забери старий редактор із навчального ПК. Спочатку зроби резервну копію документа, потім скористайся списком програм. Ярлик не є програмою.',
 'Шкільне відео показуватимуть без звуку. Увімкни послідовно потрібні засоби й перевір, що повідомлення про час і кабінет видно на екрані.'
];
const hints=['Пакет має відмовитися від ARM64 для x64 та мати достатнє місце. Звір видавця й умови.','Спочатку захисти документ, потім видали програму штатним способом.','Збільшення тексту саме по собі не перетворює мовлення у видимий текст.'];
const explanations=['Пакет з офіційного каталогу виконує всі вимоги й дозволений для уроку.','Застосунок видалено, а документ і резервна копія залишились.','Субтитри передали зміст, а більший текст полегшив читання.'];
const packages=[['Типове видання','Windows 11 x64 · 4 ГБ RAM · 12 ГБ місця · офіційний каталог · для уроку дозволено.'],['Велике видання','Windows 11 x64 · 8 ГБ RAM · 28 ГБ місця · офіційний каталог.'],['Пакет для ARM','Windows 11 ARM64 · 4 ГБ RAM · 8 ГБ місця · офіційний каталог.']];
const fresh=()=>({index:0,seen:[false,false,false],backup:false,removed:false,subtitles:false,larger:false,done:[false,false,false],finish:false,run:null});
let d=fresh();const prev=s.scenario?.review06;
if(prev&&[0,1,2].includes(prev.index)&&prev.done?.length===3&&prev.seen?.length===3)d={...d,...prev};
const persist=()=>{s.scenario={...s.scenario,review06:d};save();};
const panel=n('section',null,null,{class:'lw-panel review06-zone','data-sim-exercise':'0'});
$('sim-byte-feedback').before(panel);$('rental-next').hidden=true;
const byte=window.CyfroSuccessCard.create({role:'bayt'}), next=byte.querySelector('button');$('sim-byte-feedback').append(byte);
$('sim-trophy').innerHTML=window.CyfroSimFinish.markup({grade9:true,title:'Підсумкову розминку пройдено',description:'Ти підібрав пакет, зберіг документ і зробив оголошення доступним.',skills:[['Сумісність','Перевірка вимог'],['Безпека','Резервна копія'],['Доступність','Субтитри й текст']]});
const runScore=n('p','',null,{class:'note'});$('sim-trophy').querySelector('nav').before(runScore);
function answer(ok,message){
 const i=d.index;
 if(ok){d.done[i]=true;s.sim[i]=true;if(d.done.every(Boolean)){d.run=Math.max(40,100-10*s.simRunRetries);s.simBest=Math.max(s.simBest??0,d.run);}}
 else{s.simErrors=Math.min(1000,s.simErrors+1);s.simRunRetries=Math.min(10000,s.simRunRetries+1);}
 render(message,true);score();dispatch('feedback',{stage:'sim',item:i,status:ok?'success':'error',message});
}
function render(msg='',focus=false){
 const i=d.index,done=d.done[i],fin=d.finish;
 $('sim').dataset.exercise=i;panel.dataset.simExercise=i;
 panel.hidden=fin;$('sim-trophy').hidden=!fin;
 for(const id of ['sim-pager','sim-activities-count','sim-stage-footer','sim-exercise-title'])$(id).hidden=fin;
 $('sim-exercise-title').textContent='Завдання '+(i+1)+' із 3 · '+titles[i];
 $('sim-activities-count').textContent='У цьому проходженні виконано '+d.done.filter(Boolean).length+' із 3.';
 $('sim-retry-count').textContent=s.simRunRetries;$('sim-hint-count').textContent=s.simRunHints;
 runScore.textContent=(d.run===null?'':'Це проходження: '+d.run+'%. ')+(s.simBest===null?'':'Найкращий результат: '+s.simBest+'%.');
 $('sim-byte-feedback').hidden=fin||!done;
 panel.replaceChildren();n('p',prompts[i],panel);
 if(i===0){
  const row=n('div',null,panel,{class:'review06-grid'});
  packages.forEach(([title,details],j)=>{
   const box=n('section',null,row,{class:'practice-exchange'});n('h4',title,box);
   const b=btn(box,'Переглянути відомості',()=>{d.seen[j]=true;render(details,true);});
   b.dataset.reviewPackage=j;b.setAttribute('aria-label','Переглянути відомості: '+title);b.setAttribute('aria-expanded',String(d.seen[j]));
   if(d.seen[j])n('p',details,box);
   if(d.seen[j]&&!done){const action=btn(box,'Позначити пакет',()=>{
    const ok=j===0;answer(ok,ok?explanations[i]:j===1?'28 ГБ не вміщуються у 20 ГБ. Звір вільне місце.':'Для ПК x64 потрібна сумісна версія, а це ARM64.');
   },true);action.dataset.reviewSelect=j;action.setAttribute('aria-label','Позначити пакет: '+title);}
  });
  if(done)n('p','У заявці: Типове видання.',panel,{class:'practice-exchange'});
 }else if(i===1){
  const box=n('p','Старий редактор: '+(d.removed?'видалено':'встановлено')+' · Документ: збережено · Резервна копія: '+(d.backup?'є':'ще немає'),panel,{class:'practice-exchange'});
  box.setAttribute('role','status');
  if(!done){
   const row=n('div',null,panel,{class:'actions review06-actions'});
   const backup=btn(row,'Зробити резервну копію',()=>{d.backup=true;render('Копія документа готова.',true);});backup.disabled=d.backup;
   btn(row,'Прибрати ярлик',()=>answer(false,'Щезне лише ярлик. Список установлених програм не зміниться.'));
   btn(row,'Видалити зі списку програм',()=>{
    if(!d.backup){answer(false,'Спершу зроби резервну копію документа.');return;}
    d.removed=true;answer(true,explanations[i]);
   },true);
  }
 }else{
  const screen=n('div',null,panel,{class:'practice-exchange review06-preview','data-larger':String(d.larger),'aria-live':'polite'});
  n('strong','Навчальне відео · звук вимкнено',screen);
  n('p',d.subtitles?'«Зустріч починається о 10:15 у кабінеті 203».':'Репліка поки не відображається.',screen);
  if(!done){
   const row=n('div',null,panel,{class:'actions review06-actions'});
   const cap=btn(row,'Увімкнути субтитри',()=>{d.subtitles=true;render('Тепер репліку видно.',true);});
   const zoom=btn(row,'Збільшити текст субтитрів',()=>{if(!d.subtitles){render('Спочатку увімкни субтитри.',true);return;}d.larger=true;render('Текст збільшено.',true);});
   cap.disabled=d.subtitles;zoom.disabled=d.larger;
   btn(row,'Підтвердити читабельність',()=>{const ok=d.subtitles&&d.larger;answer(ok,ok?explanations[i]:'На екрані має бути і сама репліка, і збільшений текст.');},true);
  }
 }
 const note=n('p',msg,panel,{class:'note review06-feedback',role:'status',tabindex:'-1'});note.hidden=!msg;
 if(done){byte.querySelector('p').textContent=explanations[i];const k=d.done.indexOf(false);next.textContent=k<0?'Далі: підсумок симулятора →':'Далі: '+titles[k]+' →';if(focus&&!fin)next.focus({preventScroll:true});}
 else if(msg&&focus)note.focus({preventScroll:true});
 persist();
}
const pager=A.pager($('sim-pager'),{count:3,index:d.index,previousLabel:'Попереднє завдання',nextLabel:'Наступне завдання',change(i){d.index=i;render();dispatch('rental',0);}});
$('sim-replay').onclick=()=>{d=fresh();s.simRunRetries=0;s.simRunHints=0;pager.go(0);score();};
next.onclick=()=>{const k=d.done.indexOf(false);if(k>=0){pager.go(k);$('sim-exercise-title').tabIndex=-1;$('sim-exercise-title').focus({preventScroll:true});}else{d.finish=true;render();$('sim-trophy-title').focus();}};
document.addEventListener('grade9:sim-hint',()=>{s.simRunHints=Math.min(10000,s.simRunHints+1);$('sim-hint-count').textContent=s.simRunHints;persist();});
window.CyfroReviewSimHelp06=()=>d.done[d.index]?['Завдання зараховано.','Використай жовту кнопку Байта.',next]:[prompts[d.index],hints[d.index],panel.querySelector('button:not([disabled])')];
window.CyfroReviewPractice06({A,app,s,score,save,dispatch,n,btn});
A.theory($('theory-reference'),{index:s.theoryPage,onPage(i){s.theoryPage=i;save();}});
boot();
})();
