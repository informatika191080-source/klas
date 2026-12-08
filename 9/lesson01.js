'use strict';
(()=>{
if(document.documentElement.dataset.grade9Lesson)return;
const A=window.CyfroAdventure,c=window.CyfroLesson01,$=id=>document.getElementById(id);
const app=A.open(c),s=app.s;
const save=()=>{if(!app.save())$('storage-note').hidden=false;};
const dispatch=(type,detail)=>document.dispatchEvent(new CustomEvent('grade9:'+type,{detail}));
function node(tag,txt,parent,cls){const el=document.createElement(tag);if(txt)el.textContent=txt;if(cls)el.className=cls;if(parent)parent.append(el);return el;}
const {score,boot}=window.CyfroGrade9Run({A,c,app,save,dispatch});
const controls=['rental-scan','rental-save','rental-send'];
const good=[
 'Бірку зчитано: B-017. Сканер передав код програмі. Журнал поки не змінився.',
 'Повернення записано: велосипед доступний, час 14:12. Кількість вільних велосипедів зросла з 1 до 2.',
 'Готово! Відвідувач отримав квитанцію. Ти зібрав дані, оновив журнал і передав підтвердження.'
];
const pending=['Спочатку зчитай бірку: без номера система не знає, який запис оновити.','Спочатку запиши повернення в журнал: квитанція підтверджує лише зареєстровану дію.'];
let simPagerReady=false;
let step=Math.min(s.rentalStep,3);
const savedRun=s.scenario?.systems01;
let runScore=[40,50,60,70,80,90,100].includes(savedRun?.runScore)?savedRun.runScore:null;
const bikeIds=['B-009','B-017','B-021'];
let bike=bikeIds.includes(savedRun?.bike)?savedRun.bike:'', journal=bikeIds.includes(savedRun?.journal)?savedRun.journal:'';
let file=['doc','zip'].includes(savedRun?.file)?savedRun.file:'',pkg=['single','school'].includes(savedRun?.pkg)?savedRun.pkg:'';
let simIndex=[0,1,2].includes(savedRun?.index)?savedRun.index:null;
const saveRun=()=>{s.scenario={...s.scenario,systems01:{runScore,bike,journal,file,pkg,index:simIndex}};save();};
const rentalChoice=(control,label,id)=>{
 const wrap=node('label',label);
 wrap.htmlFor=id;wrap.className='practice-field';
 const sel=node('select',null,wrap);sel.id=id;
 for(const [value,name] of [['','Обери бірку'],...bikeIds.map(k=>[k,k])]){const opt=node('option',name,sel);opt.value=value;}
 $(control).before(wrap);return sel;
};
const bikeSelect=rentalChoice('rental-scan','Бірка велосипеда на стійці','rental-bike-select');
const journalSelect=rentalChoice('rental-save','Запис у журналі для оновлення','rental-journal-select');
bikeSelect.onchange=()=>{bike=bikeSelect.value;saveRun();};
journalSelect.onchange=()=>{journal=journalSelect.value;saveRun();};
function credit(i){
 s.sim[i]=true;
 if(step===3&&s.labDone.every(Boolean)&&runScore===null){
  runScore=Math.max(40,100-10*s.simRunRetries);
  s.simBest=Math.max(s.simBest??0,runScore);
 }
 saveRun();
}
function mistake(i,msg,assessed=true){
 if(assessed){
  if(!s.sim[i])s.simErrors=Math.min(1000,s.simErrors+1);
  s.simRunRetries=Math.min(10000,s.simRunRetries+1);
 }
 saveRun();score();dispatch('feedback',{stage:'sim',item:i,status:'error',message:msg});
}
const rentalError=(i,msg,assessed=true)=>{
 $('rental-feedback').textContent=msg;$('rental-feedback').dataset.kind='error';mistake(i,msg,assessed);
};
function rentalRender(){
 s.rentalStep=step;const done=step===3;
 bikeSelect.value=bike;bikeSelect.disabled=step>=1;journalSelect.value=journal;journalSelect.disabled=step>=2;
 $('rental-scan-output').textContent=step>=1?'B-017 · код отримано':'Ще не зчитано';
 $('rental-state').textContent=step>=2?'Доступний':'У прокаті';
 $('rental-time').textContent=step>=2?'14:12':'—';
 $('rental-available').textContent=step>=2?'2':'1';
 $('rental-record').dataset.returned=String(step>=2);
 $('rental-receipt').dataset.issued=String(done);
 $('rental-receipt-text').textContent=done?'№ R-017 · B-017 · повернено о 14:12. Дякуємо!':'Квитанцію ще не видано.';
 $('rental-reset').hidden=step===0;
 controls.forEach((id,i)=>{const c=document.querySelector('[data-rental-card="'+i+'"]');c.dataset.state=i<step?'done':i===step?'active':'pending';if(i===step)c.setAttribute('aria-current','step');else c.removeAttribute('aria-current');$(id).dataset.rentalCurrent=String(i===step);});
 $('rental-feedback').textContent=step?good[step-1]:'Почни зі стійки: зчитай бірку велосипеда.';
 $('rental-feedback').dataset.kind=step?'success':'info';
 dispatch('rental',step);
}
controls.forEach((id,i)=>$(id).addEventListener('click',()=>{
 if(i!==step){
  const msg=i<step?'Цю дію вже виконано; повторний натиск не створює зайвого запису.':pending[step===0?0:1];
  return rentalError(Math.min(step,2),msg,step<3&&i>step);
 }
 if(i===0&&bike!=='B-017')return rentalError(0,bike?'Це бірка іншого велосипеда. Звір номер у заявці; журнал не змінено.':'Спершу обери бірку велосипеда, який повертають.',!!bike);
 if(i===1&&journal!=='B-017')return rentalError(1,journal?'Цей рядок не відповідає зчитаній бірці. Журнал не змінено.':'Вибери рядок, що відповідає зчитаній бірці.',!!journal);
 step++;s.rentalStep=step;
 credit(i);
 rentalRender();summary();save();score();
 dispatch('feedback',{stage:'sim',item:i,status:'success',message:good[i]});
 if(step===3)showByte(0,true);
}));
$('rental-reset').addEventListener('click',()=>{step=0;bike='';journal='';rentalRender();summary();showByte(0);saveRun();$('rental-scan').focus();});
rentalRender();
A.theory($('theory-reference'),{index:s.theoryPage,onPage(i){s.theoryPage=i;save();}});
const exercises=[...document.querySelectorAll('[data-sim-exercise]')];
const labels=['Пункт прокату велосипедів','Робочий стіл','Пульт ліцензій'];
$('sim-trophy').innerHTML=window.CyfroSimFinish.markup({
 grade9:true,title:'Симулятор завершено!',
 description:'Ти прийняв велосипед, відкрив файли потрібними програмами й підготував два ПК за умовами ліцензії.',
 skills:[['Дані','Оновлено журнал прокату'],['Програми','Відкрито документ і архів'],['Ліцензії','Установлено редактор на два ПК']]
});
const runNote=node('p',null,null,'note');runNote.id='systems-run-score';
$('sim-trophy').querySelector('nav').before(runNote);
const scenario=()=>[step===3,...s.labDone];
let showingSimTrophy=false;
function simTrophy(show,focus=false){
 showingSimTrophy=show;
 $('sim-trophy').hidden=!show;
 for(const id of ['sim-pager','sim-activities-count','sim-stage-footer','sim-exercise-title'])$(id).hidden=show;
 if(show){
  exercises.forEach(x=>x.hidden=true);$('sim-byte-feedback').hidden=true;
  $('sim-retry-count').textContent=s.simRunRetries;
  $('sim-hint-count').textContent=s.simRunHints;
  runNote.textContent=(runScore===null?'':'Це проходження: '+runScore+'%. ')+(s.simBest===null?'':'Найкращий результат: '+s.simBest+'%. ')+'Щоб поліпшити оцінку, повтори всі три завдання.';
  if(focus){$('sim-trophy-title').focus({preventScroll:true});$('sim-trophy').scrollIntoView({block:'start'});}
 }
}
document.addEventListener('grade9:sim-hint',()=>{
 s.simRunHints=Math.min(10000,s.simRunHints+1);$('sim-hint-count').textContent=s.simRunHints;save();
});
function summary(){
 const count=scenario().filter(Boolean).length;
 $('rental-next').hidden=count===3;
 $('sim-activities-count').textContent='Виконано '+count+' із 3 завдань.'+(s.legacySim&&count<3?' Попередній бал збережено. Кращий результат повного проходження замінить його.':'');
}
const byteCard=window.CyfroSuccessCard.create({role:'bayt'});
byteCard.querySelector('p').id='sim-byte-text';
byteCard.querySelector('p').setAttribute('role','status');
byteCard.querySelector('button').id='sim-byte-next';
$('sim-byte-feedback').append(byteCard);
const byteText=[
 'Ти зчитав бірку, оновив журнал і підтвердив повернення квитанцією. Так система збирає, зберігає, опрацьовує й передає дані.',
 'Ти відкрив текстовий документ у Word, а архів у 7-Zip. Різні програми потрібні для різної роботи з файлами.',
 'Ти підготував обидва комп’ютери й не перевищив кількість установлень, дозволену умовами пакета.'
];
function showByte(i,bringIntoView=false){
 const ready=i===0?step===3:s.labDone[i-1];
 const panel=$('sim-byte-feedback');
 panel.hidden=!ready||showingSimTrophy;
 const done=scenario().every(Boolean),next=i+1<exercises.length?i+1:scenario().indexOf(false);
 $('sim-byte-next').textContent=done?'Далі: підсумок симулятора →':'Далі: '+(labels[next]||'продовжити')+' →';
 $('sim-byte-text').textContent=ready?byteText[i]:'';
 if(ready&&bringIntoView){
  $('sim-byte-next').focus({preventScroll:true});
  byteCard.scrollIntoView({block:'nearest',behavior:'instant'});
 }
}
const simNavigation=A.pager($('sim-pager'),{count:exercises.length,index:simIndex??Math.max(0,scenario().indexOf(false)),previousLabel:'Попереднє завдання',nextLabel:'Наступне завдання',change(i){
 exercises.forEach((x,j)=>x.hidden=i!==j);$('sim').dataset.exercise=String(i);simIndex=i;saveRun();showByte(i);
 const title=$('sim-exercise-title');
 title.textContent='Завдання '+(i+1)+' із 3 · '+labels[i];summary();dispatch('rental',step);
 if(simPagerReady){title.tabIndex=-1;title.focus({preventScroll:true});$('sim').scrollIntoView();}
 simPagerReady=true;
}});
$('sim-byte-next').addEventListener('click',()=>{
 const i=Number($('sim').dataset.exercise);
 if(scenario().every(Boolean)){simTrophy(true,true);return;}
 const next=i+1<exercises.length?i+1:scenario().indexOf(false);
 if(next!==-1)simNavigation.go(next);
});
const fileButtons=[...document.querySelectorAll('[data-lab-file]')],packageButtons=[...document.querySelectorAll('[data-lab-package]')];
function labFeedback(id,msg,ok,item,assessed=true){
 $(id).textContent=msg;$(id).dataset.kind=ok?'success':'error';
 if(!ok)return mistake(item,msg,assessed);
 dispatch('feedback',{stage:'sim',item,status:'success',message:msg});save();score();
}
function completeLab(item){
 const first=!s.labDone[item-3];
 s.labDone[item-3]=true;credit(item);summary();
 showByte(item-2,first);
}
function showFiles(){
 $('lab-doc-window').textContent=s.labFiles[0]?'Відкрито у Word · Оголошення.docx: «Запрошуємо на шкільну виставку!»':'Оголошення: ще не відкрито.';
 $('lab-zip-window').textContent=s.labFiles[1]?'Відкрито у 7-Zip · Матеріали.zip: афіша.png, план.txt':'Архів: ще не відкрито.';
 fileButtons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.labFile===file)));
}
fileButtons.forEach(b=>b.onclick=()=>{file=b.dataset.labFile;saveRun();showFiles();$('lab-files-feedback').textContent='Вибрано '+b.textContent.slice(3)+'. Запусти відповідну програму.';$('lab-files-feedback').dataset.kind='info';});
document.querySelectorAll('[data-lab-app]').forEach(b=>b.onclick=()=>{
 if(!file)return labFeedback('lab-files-feedback','Спочатку обери файл, з яким працюватимеш.',false,3,false);
 const index=file==='doc'?0:1,appId=b.dataset.labApp;
 if(appId!==['word','zip'][index])return labFeedback('lab-files-feedback',index===0?'Документ не відкрився для редагування. Потрібен текстовий редактор.':'Архів не відкрився. Потрібна програма, яка розпаковує файли.',false,3);
 s.labFiles[index]=true;file='';showFiles();
 if(s.labFiles.every(Boolean))completeLab(3);
 labFeedback('lab-files-feedback',s.labDone[0]?'Готово! Обидва файли відкрито відповідними програмами.':'Файл відкрито. Тепер підготуй другий.',true,3);
});
const terms={single:'Пакет А: можна встановити лише на один ПК.',school:'Пакет Б: можна встановити на обидва ПК у цьому кабінеті.'};
function showLicense(){
 packageButtons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.labPackage===pkg)));
 if(pkg)$('lab-license-terms').textContent=terms[pkg];
 s.labInstall.forEach((p,i)=>{$('lab-pc'+i).textContent=p?'Редактор установлено · пакет '+(p==='school'?'Б':'А')+'.':'Редактор не встановлено.';});
}
packageButtons.forEach(b=>b.onclick=()=>{pkg=b.dataset.labPackage;saveRun();showLicense();$('lab-license-feedback').textContent='Умови відкрито. Тепер обери комп’ютер.';$('lab-license-feedback').dataset.kind='info';});
document.querySelectorAll('[data-lab-pc]').forEach(b=>b.onclick=()=>{
 const i=Number(b.dataset.labPc);
 if(s.labInstall[i])return labFeedback('lab-license-feedback','На цьому ПК редактор уже встановлено.',true,4);
 if(!pkg)return labFeedback('lab-license-feedback','Спочатку відкрий умови одного з пакетів.',false,4,false);
 if(pkg==='single'&&s.labInstall.includes(pkg))return labFeedback('lab-license-feedback','Установлення не відбулося: пакет А вже використано на іншому ПК. Перевір дозвіл пакета Б.',false,4);
 s.labInstall[i]=pkg;showLicense();if(s.labInstall.every(Boolean))completeLab(4);
 labFeedback('lab-license-feedback',s.labDone[1]?'Готово! Обидва ПК мають редактор, жодних умов не порушено.':'Редактор установлено. Підготуй другий ПК.',true,4);
});
window.CyfroSim01Help=()=>{
 const i=Number($('sim').dataset.exercise||0);
 if(scenario()[i])return ['Це завдання виконано.','Натисни жовту кнопку Байта.', $('sim-byte-next')];
 if(i===0){
  if(step===0)return ['Зістав бірку велосипеда із заявкою.','Обери B-017 і зчитай бірку.',bikeSelect];
  if(step===1)return ['Онови лише рядок, що відповідає коду сканера.','Обери B-017 у журналі й запиши повернення.',journalSelect];
  return ['Повернення збережено. Тепер потрібне підтвердження.','Видай квитанцію відвідувачу.',$('rental-send')];
 }
 if(i===1){
  if(!file)return ['Потрібно відкрити обидва файли.','Обери ще не відкритий файл, а тоді програму для нього.',document.querySelector('[data-lab-file="'+(s.labFiles[0]?'zip':'doc')+'"]')];
  return ['Програму обирай за форматом файла.','Для DOCX підходить текстовий редактор, для ZIP — архіватор.',document.querySelector('[data-lab-app="'+(file==='doc'?'word':'zip')+'"]')];
 }
 return ['Потрібен дозволений редактор на обох ПК.','Перевір, скільки встановлень дозволяє кожен пакет і чи вже використана його ліцензія.',document.querySelector('[data-lab-package="school"]')];
};
showFiles();showLicense();
if(scenario().every(Boolean))simTrophy(true);
$('sim-replay').addEventListener('click',()=>{
 // Start a scored run. Keep the best mark and all practice and test work.
 step=0;bike='';journal='';runScore=null;
 s.labDone=[false,false];s.labFiles=[false,false];s.labInstall=['',''];
 s.simRunRetries=0;s.simRunHints=0;file='';pkg='';
 $('lab-license-terms').textContent='Обери пакет, щоб прочитати умови.';
 $('lab-files-feedback').textContent='Спочатку обери файл.';
 $('lab-license-feedback').textContent='Переглянь умови пакетів перед установленням.';
 $('lab-files-feedback').dataset.kind='info';$('lab-license-feedback').dataset.kind='info';
 simTrophy(false);rentalRender();showFiles();showLicense();simNavigation.go(0);saveRun();score();
});
document.addEventListener('grade9:rental',summary);

window.CyfroLesson01Practice({A,s,app,save,score,dispatch});
try{
 const prior=JSON.parse(localStorage.getItem(c.oldKey)||'null');const a=$('previous-work');
 if(prior&&(prior.quiz||prior.practice||prior.drafts?.some(x=>x?.trim()))){a.hidden=false;node('b','Попередня пробна версія',a);node('p','Старі тестові результати не перераховано за новими завданнями. Попередні дані залишилися в цьому браузері.',a);
  if(prior.quiz||prior.practice)node('p','Старий тест: '+(prior.quiz?prior.quiz.filter(Boolean).length+' із 4':'—')+'. Стара практика: '+(prior.practice?prior.practice.filter(Boolean).length+' із 4':'—')+'.',a);
  if(prior.drafts?.some(x=>x?.trim())){const d=node('details',null,a);node('summary','Моя попередня чернетка',d);prior.drafts.filter(x=>typeof x==='string'&&x.trim()).forEach(x=>node('p',x,d));}
 }
}catch{}
boot();
})();
