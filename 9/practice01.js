'use strict';
(()=>{
const A=window.CyfroAdventure,V=window.CyfroVisual,$=id=>document.getElementById(id);
if(!A||!V)return;
const KEY='cyfropomich/9/practice01-voice-v1', DK=KEY+':draft', QK=KEY+':quiz';
const q=(prompt,choices,answer,explain)=>({prompt,choices,answer,explain});
const quiz=[
 q('Що відбувається під час голосового введення?',['Мовлення перетворюється на текст.','У документ додається аудіофайл.','Текст з екрана читається вголос.','Зображення перетворюється на текст.'],0,'Диктування створює текст, який можна відредагувати.'),
 q('Що допоможе розпізнати українські слова точніше?',['Поставити більший шрифт.','Вимкнути мікрофон.','Вибрати українську мову і говорити чітко, без фонового шуму.','Диктувати швидше.'],2,'Потрібні відповідна мова, робочий мікрофон і чітке мовлення.'),
 q('Що роблять «Динамічні субтитри» Windows 11?',['Друкують слова в активному документі.','Показують розпізнане мовлення на екрані.','Збільшують усі значки.','Записують голосове повідомлення.'],1,'Субтитри допомагають стежити за мовленням без прослуховування.'),
 q('Де в Windows 11 збільшити текст інтерфейсу?',['Параметри → Час і мова.','Робочий стіл → Сортування піктограм.','Параметри → Мережа й Інтернет.','Параметри → Спеціальні можливості → Розмір тексту.'],3,'Налаштування розміру тексту відрізняється від масштабу всього дисплея.'),
 q('У Google Документах «крапка» з’явилася словом. Що зробити?',['Перейти на інший шрифт.','Після диктування замінити слово знаком «.» з клавіатури.','Залишити слово: воно автоматично зникне.','Видалити весь текст.'],1,'Якщо голосова команда не підтримується, розділовий знак можна вставити вручну.'),
 q('Що варто зробити одразу після диктування?',['Залишити мікрофон активним.','Надіслати текст, не читаючи.','Вимкнути мікрофон, перечитати й виправити розпізнавання.','Відкрити доступ до документа всім.'],2,'Розпізнавання може помилятись у словах і пунктуації. Не потрібно відкривати публічний доступ.')
];
const config={key:QK,quiz,length:0}, quizApp=A.open(config), qs=quizApp.s;
const fields=['mode','name','a0','a1','a2','edit','first','reflect'];
const modes={docs:'Диктування в Google Документах (за твоєю позначкою)',system:'Диктування системною клавіатурою (за твоєю позначкою)',rehearsal:'Тренування без мікрофона'};
const fallbackText='розпізнаваня мовленя перетворює голос на текст крапка';
const initial=()=>({best:null,mode:'',started:false,theory:false,theoryConfirmed:true,theoryPage:0,section:'theory'});
function read(storage,key){
 try{return JSON.parse(storage().getItem(key)||'null');}catch{return null;}
}
function record(){
 const x=read(()=>localStorage,KEY)||{};
 return {...initial(),best:Number.isInteger(x.best)&&x.best>=0&&x.best<=6?x.best:null,
 mode:Object.hasOwn(modes,x.mode)?x.mode:'',started:x.started===true||x.theory===true,
 theory:x.theory===true&&(x.theoryConfirmed===true||x.theoryPage===5||Number.isInteger(x.best)&&x.best>=0&&x.best<=6),
 theoryPage:Number.isInteger(x.theoryPage)&&x.theoryPage>=0&&x.theoryPage<6?x.theoryPage:0,
 section:['theory','work','control','result'].includes(x.section)?x.section:'theory'};
}
const fmt=new Intl.NumberFormat('uk-UA',{maximumFractionDigits:2});
const m=k=>$('voice-'+k);
const set=(e,t)=>{if(e)e.textContent=t;};
function el(tag,t){const e=document.createElement(tag);e.textContent=t;return e;}
function snapshot(s,qstate){
 const n=qstate.answers.length,c=qstate.answers.filter((v,i)=>quiz[i].answer===v).length,complete=n===quiz.length,final=s.best===6&&complete;
 const p=s.best===null?0:8.4*s.best/6, points=3.6*c/quiz.length;
 const mark=s.best!==null||n?Math.max(1,Math.round(p+points)):null;
 return {n,c,complete,final,mark,p,points,
 label:mark===null?'Ще немає оцінки':(final?'Підсумок самоперевірки: ':'Поточний результат: ')+mark+' із 12',
 missing:final?'Практичну й контрольні питання завершено.':s.best!==6&&!complete?'Заверши практичну й контрольні питання.':s.best!==6?'Заверши практичну.':'Заверши контрольні питання.'};
}
function breakdown(s,g){
 return [
  'Практична робота · 70%: '+(s.best===null?'не перевірено':s.best+' із 6 критеріїв · '+fmt.format(g.p)+' із 8,4 бала')+'.',
  'Контрольні питання · 30%: '+(g.n?'правильних відповідей: '+g.c+'; дано '+g.n+' із 6 відповідей · '+fmt.format(g.points)+' із 3,6 бала':'ще немає відповідей')+'.'
 ];
}
const modeLabel=s=>s.mode?modes[s.mode]+'.':'Спосіб введення ще не зафіксовано.';
const card=m('catalog'),report=m('progress');
if(card||report){
 if(card){
  const next=[...card.parentElement.querySelectorAll('[data-lesson-number]')].find(x=>Number(x.dataset.lessonNumber)>5)||$('pr4-catalog-card');
  card.parentElement.insertBefore(card,next||null);
 }
 const refresh=()=>{
  const a=record(),b=A.open(config).s,g=snapshot(a,b),started=a.started||a.theory||b.begun;
  if(card){
   const badge=m('catalog-badge'),state=g.final?'complete':started?'active':'new';card.dataset.status=state;card.classList.toggle('is-complete',g.final);
   badge.replaceChildren();badge.innerHTML=V.icon({complete:"check",active:"progress",new:"spark"}[state]);badge.append(document.createTextNode(' '+(g.final?'Роботу завершено':started?'Робота триває':'Нова робота')));
   const l=m('catalog-link');l.textContent=g.final?'Повернутися до роботи':started?'Продовжити практичну':'Розпочати практичну';
   l.href='practice01.html'+(g.final?'#voice-result':started?'#voice-'+a.section:'');
   set(m('catalog-points'), Number(a.best===6)+Number(g.complete)+' із 2 оцінюваних розділів');
   m('catalog-meter').value=Number(a.best===6)+Number(g.complete);
  }
  if(report){
   set(m('progress-mark'),g.label);m('progress-mark').classList.toggle('is-final',g.final);
   m('progress-list').replaceChildren(...breakdown(a,g).map(x=>el('li',x)));set(m('progress-note'),a.mode?modeLabel(a)+' '+g.missing:g.missing);
  }
 };refresh();window.addEventListener('storage',refresh);window.addEventListener('pageshow',refresh);return;
}
if(!m('work'))return;
const s=record();
let draft=read(()=>sessionStorage,DK)||{}, lastChecks=null;
for(const f of fields)if(typeof draft[f]==='string')m(f).value=draft[f].slice(0,m(f).maxLength>0?m(f).maxLength:40);
const persist=()=>{try{localStorage.setItem(KEY,JSON.stringify(s));}catch{/* scores unavailable after reload */}};
const storeDraft=()=>{try{sessionStorage.setItem(DK,JSON.stringify(Object.fromEntries(fields.map(f=>[f,m(f).value]))));}catch{/* current fields still editable */}};
const currentText=k=>m(k).value.trim().replace(/\s+/g,' ');
const norm=t=>t.toLocaleLowerCase('uk').normalize('NFC');
const fullSentence=t=>(t.match(/\p{L}{2,}/gu)||[]).length>=4&&/[.!?…]$/.test(t);
function criteria(){
 const answers=['a0','a1','a2'].map(currentText), mode=m('mode').value;
 return [
 ...answers.map((t,i)=>({ok:fullSentence(t)&&answers.findIndex(a=>norm(a)===norm(t))===i,label:'Відповідь '+(i+1)+': окреме завершене речення.',tip:'Напиши окрему відповідь '+(i+1)+' своїми словами й постав розділовий знак.'})),
 {ok:window.CyfroAnswer.compare(currentText('edit'),'Розпізнавання мовлення перетворює голос на текст.',{caseSensitive:true}).ok,label:'Тренувальний рядок виправлено.',tip:'У тренувальному рядку звір «Розпізнавання», «мовлення», велику літеру та крапку.'},
 {ok:window.CyfroAnswer.compare(currentText('name'),'практична 1').ok,label:'Правильна назва «практична 1».',tip:'Назви документ «практична 1».'},
 {ok:Object.hasOwn(modes,mode)&&(['first','retry','unavailable'].includes(m('first').value)&&mode!=='rehearsal'||m('first').value==='no-mic'&&mode==='rehearsal')&&(currentText('reflect').match(/\p{L}{2,}/gu)||[]).length>=4,label:'Спосіб роботи й короткий висновок зазначено.',tip:'Укажи, як вводив текст, що вдалося та чому цей спосіб був зручним або складним.'}
 ];
}
function paint(){
 const g=snapshot(s,qs);set(m('mark'),g.label);set(m('result-score'),g.label);
 m('result-score').classList.toggle('is-final',g.final);
 set(m('work-points'),s.best===null?'Роботу ще не перевірено':s.best+' із 6 критеріїв');
 set(m('quiz-points'),g.n+' із 6 відповідей');
 set(m('pending'),g.missing);set(m('result-next'),g.missing);
 set(m('count'),'9 клас · Практична робота № 1 · '+(Number(s.theory)+Number(s.best===6)+Number(g.complete)+Number(g.final))+' із 4 розділів');
 set(m('result-mode'),modeLabel(s)+(s.mode==='rehearsal'?' Навичку диктування можна показати вчителю окремо.':''));
 m('breakdown').replaceChildren(...breakdown(s,g).map(x=>el('li',x)));
 m('trophy').hidden=!g.final;
 const marks={theory:s.theory,work:s.best===6,control:g.complete,result:g.final};
 document.querySelectorAll('[data-pr4-stage]').forEach(b=>{
  if(!b.dataset.label)b.dataset.label=b.textContent;
  b.textContent=(marks[b.dataset.pr4Stage]?'✓ ':'')+b.dataset.label;
 });
 window.CyfroStudentResult?.mount(m('result-title'),{key:KEY,title:'Практична робота № 1 «Використання голосового введення тексту»',score:g.label});
}
function check(){
 if(!['a0','a1','a2'].some(f=>currentText(f))&&currentText('edit')===fallbackText){set(m('note'),'Спочатку виконай завдання або відредагуй тренувальний рядок.');return;}
 lastChecks=criteria();const points=lastChecks.filter(x=>x.ok).length;
 if(s.best===null||points>=s.best){s.best=points;s.mode=m('mode').value;}
 s.started=true;persist();paint();
 m('feedback').replaceChildren(...lastChecks.map(c=>el('li',(c.ok?'✓ ':'• ')+(c.ok?c.label:c.tip))));
 set(m('note'),points===6?'Роботу перевірено. Можна зберегти текст.':'Перевірено '+points+' із 6 критеріїв. Подивись, що ще виправити.');
 m('export').disabled=points!==6;
 const layout=window.CyfroAnswer.compare(currentText('edit'),'Розпізнавання мовлення перетворює голос на текст.',{caseSensitive:true}).layout||window.CyfroAnswer.compare(currentText('name'),'практична 1').layout;
 const issue=lastChecks.find(c=>!c.ok)?.tip;
 if(issue)window.CyfroAnswer.notice(issue);
 else if(layout)window.CyfroAnswer.notice(window.CyfroAnswer.accepted);
}
m('check').onclick=check;
m('export').onclick=()=>{
 if(!lastChecks||!criteria().every(x=>x.ok))return;
 const txt=['Практична робота № 1 · Використання голосового введення тексту',modeLabel({mode:m('mode').value}),'',...['a0','a1','a2'].map((k,i)=>(i+1)+'. '+currentText(k)),'','Відредагований рядок: '+currentText('edit'),'Самоконтроль: '+m('first').selectedOptions[0].textContent+'. '+currentText('reflect')].join('\r\n');
 const url=URL.createObjectURL(new Blob(['\ufeff',txt],{type:'text/plain;charset=utf-8'})),a=el('a','');a.href=url;a.download='практична 1.txt';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
};
for(const f of fields)m(f).addEventListener('input',()=>{
 s.started=true;storeDraft();persist();
 if(lastChecks){lastChecks=null;m('export').disabled=true;m('feedback').replaceChildren();set(m('note'),'Чернетку змінено. Перевір її ще раз, щоб зберегти файл.');}
});
const display=['theory','work','control','result'];
let stage='theory';
function stageView(focus=true){
 const id=location.hash.slice('#voice-'.length),next=location.hash.startsWith('#voice-')&&display.includes(id)?id:'theory';
 if(stage!==next&&stage==='control')answerInfo=null;
 stage=next;display.forEach(k=>m(k).hidden=k!==next);
 for(const b of document.querySelectorAll('[data-pr4-stage]')){
  const yes=b.dataset.pr4Stage===next;b.classList.toggle('active',yes);
  if(yes)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');
 }
 s.section=next;
 if(next==='theory'||next==='work')s.started=true;
 if(next==='theory'&&s.theoryPage===lastTheoryCard)s.theory=true;
 persist();paint();if(focus)m(next).querySelector('h2').focus();
 if(helpOpen)drawHelp();
}
document.querySelectorAll('[data-pr4-stage]').forEach(b=>b.onclick=()=>{const hash='#voice-'+b.dataset.pr4Stage;if(hash===location.hash)stageView();else location.hash=hash;});
window.addEventListener('hashchange',()=>stageView());
const lastTheoryCard=m('theory').querySelectorAll('[data-theory-card]').length-1;
A.theory(m('theory'),{index:s.theoryPage,onPage(i){
 s.theoryPage=i;
 if(!m('theory').hidden&&stage==='theory'&&i===lastTheoryCard)s.theory=true;
 persist();paint();
}});
A.quiz(quizApp,config,m('quiz'),paint,quizApp.save,{title:'Контрольні питання',intro:'Питання дають 30% результату. Зараховується перша відповідь, а після неї можна прочитати пояснення.',begin:'Почати контрольні питання →',finish:'Переглянути підсумок →',completed:'Контрольні питання завершено'});
m('retry').onclick=()=>{
 if(!confirm('Очистити чернетку практичної й почати знову? Попередній бал і контрольні відповіді залишаться.'))return;
 fields.forEach(k=>m(k).value=k==='edit'?fallbackText:'');lastChecks=null;storeDraft();
 m('feedback').replaceChildren();set(m('note'),'');m('export').disabled=true;location.hash='voice-work';
};
m('reset').onclick=()=>{
 if(!confirm('Скинути результат і чернетку тільки практичної роботи № 1? Інші уроки не зміняться.'))return;
 try{localStorage.removeItem(KEY);localStorage.removeItem(QK);sessionStorage.removeItem(DK);}catch{set(m('result-next'),'Не вдалося очистити сховище браузера.');return;}
 history.replaceState(null,'','#voice-theory');location.reload();
};

const root=$('live-bip-root'), tips={
 theory:['Відрізни субтитри від диктування.','Субтитри показують почуте; диктування вводить текст туди, де стоїть курсор.'],
 work:['Почни з вибору способу введення. Напиши три різні відповіді.','Якщо «крапка» записалася словом, заміни її знаком. У полі тренування перевір також написання «розпізнавання» й «мовлення».'],
 control:['Прочитай питання й обери одну відповідь.','Після відповіді прочитай пояснення і натисни «Далі».'],
 result:['Звір два складники підсумку.','Якщо робота ще часткова, повернись до незавершеного розділу.']
};
let helpOpen=false,helpFrom=null,helpText='',answerInfo=null;
function drawHelp(){
 root.innerHTML=V.bipMarkup({context:{title:'БІП · Голосове введення',text:tips[stage][0]},open:helpOpen,reply:helpText,locate:true,mode:'mission',branches:stage==='work'?'<div class="live-bip-actions"><button type="button" data-bip-action="error">Поясни результат перевірки</button></div>':''});
 document.querySelectorAll('[data-header-help]').forEach(b=>b.setAttribute('aria-expanded',String(helpOpen)));
}
function changeHelp(open,origin){
 helpOpen=open;helpText='';
 if(open){helpFrom=origin;helpText=answerInfo?.message||'';drawHelp();root.querySelector('[data-bip-close]')?.focus();}
 else{drawHelp();if(helpFrom?.isConnected)helpFrom.focus();}
}
document.addEventListener('cyfro:answer-feedback',({detail:d})=>{
 if(d.clear){answerInfo=null;return;}
 if(!['work','control'].includes(stage)||!d.message)return;
 answerInfo=d;
 if(d.auto){helpFrom=d.target||document.activeElement;helpOpen=true;helpText=d.message;drawHelp();root.querySelector('[data-bip-close]')?.focus();}
 else if(helpOpen){helpText=d.message;drawHelp();}
});
for(const b of [...document.querySelectorAll('[data-header-help]'),m('hint')])b.onclick=()=>changeHelp(!helpOpen,b);
root.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.hasAttribute('data-bip-close'))changeHelp(false);
 else if(b.hasAttribute('data-bip-open'))changeHelp(true,b);
 else if(b.dataset.bipAction==='locate'){changeHelp(false);(stage==='work'?m('mode'):m(stage).querySelector('h2')).focus();}
 else if(b.dataset.bipAction){helpText=b.dataset.bipAction==='error'?(answerInfo?.message||tips[stage][1]):tips[stage][1];set(root.querySelector('.live-bip-message'),helpText);}
});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&helpOpen){e.preventDefault();changeHelp(false);}});
drawHelp();stageView(false);
})();
