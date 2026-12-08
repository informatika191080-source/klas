'use strict';
(() => {
const $=id=>document.getElementById(id);
if(document.documentElement.dataset.grade9Lesson!=='04')return;
const c=window.CyfroLesson04,A=window.CyfroAdventure,app=A.open(c),s=app.s;
const save=()=>{if(!app.save())$('storage-note').hidden=false;};
const dispatch=(name,detail)=>document.dispatchEvent(new CustomEvent('grade9:'+name,{detail}));
const {score,boot}=window.CyfroGrade9Run({A,c,app,save,dispatch});
const n=(tag,txt,parent,attrs={})=>{
 const el=document.createElement(tag);
 if(txt)el.textContent=txt;
 for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);
 parent?.append(el);return el;
};
const btn=(parent,label,action,primary=false)=>n('button',label,parent,{type:'button',class:primary?'btn':'navbtn','data-access-action':action});
const act=(e)=>e.target.closest('[data-access-action]')?.dataset.accessAction;
const host=$('main-content');
host.dataset.mission='accessibility';
document.title=c.title+' · ЦифроПоміч, 9 клас';
host.querySelector('.lw-hero h1').textContent=c.title;
host.querySelector('.lw-hero p').textContent='Пригода 4 · Випробуй засоби доступності та підготуй матеріали, якими можна користуватися різними способами.';
document.querySelectorAll('[data-theory-card]').forEach(el=>el.remove());
const artwork=[
 '<circle cx="45" cy="38" r="14"/><path d="m41 31 12 7-12 7zm21 24h-35"/>',
 '<circle cx="43" cy="35" r="16"/><path d="m55 48 11 11M43 27v16m-8-8h16"/>',
 '<path d="M30 20h30v36H30zM37 29h16m-16 7h16m-16 7h10"/>',
 '<rect x="28" y="22" width="34" height="30" rx="5"/><path d="M33 42h11m3 0h10m-24 5h7m3 0h14"/>',
 '<rect x="26" y="26" width="38" height="25" rx="5"/><path d="M33 33h2m8 0h2m8 0h3M33 40h2m8 0h2m8 0h3M38 45h15"/>',
 '<path d="M29 32h31m-8-8 8 8-8 8m7 6H29m7-7-7 7 7 7"/>',
 '<circle cx="45" cy="25" r="6"/><path d="M30 37h30m-15-4v13m0 0-9 12m9-12 9 12"/>',
 '<rect x="30" y="22" width="30" height="33" rx="4"/><path d="m36 39 6 6 12-13"/>'
];
// SVG text does not wrap on its own. Balance long captions in two lines
// with a consistent type size, without changing the diagram's accessible name.
const diagramLabel=t=>{
 const words=t.split(' ');
 let lines=[t];
 if(t.length>11&&words.length>1){
  const pairs=words.slice(1).map((_,i)=>[words.slice(0,i+1).join(' '),words.slice(i+1).join(' ')]);
  const width=line=>Math.max(...line.map(part=>part.length));
  lines=pairs.reduce((best,pair)=>width(pair)<width(best)?pair:best);
 }
 return '<text text-anchor="middle" style="font-size:12px">'+
  lines.map((part,i)=>'<tspan x="45" y="'+(lines.length===1?75:71+i*12)+'">'+part+'</tspan>').join('')+'</text>';
};
$('theory-reference').insertAdjacentHTML('beforeend',c.cards.map(([title,a,b,d,rule,example],i)=>
 '<template data-theory-card><h2>'+title+'</h2><figure><svg class="systems-diagram access-diagram" viewBox="0 0 328 118" role="img" aria-label="'+[a,b,d].join(' → ')+'"><rect x="1" y="1" width="326" height="116" rx="16" fill="#eaf5ff" stroke="#9bbbdc"/>'+
 [a,b,d].map((t,j)=>'<g transform="translate('+(11+j*108)+' 8)"><rect width="90" height="92" rx="12" fill="'+(j===2?'#e4f8ec':'#fff')+'" stroke="#9bbbdc"/><g stroke="#17466f" stroke-width="2.7" fill="none" stroke-linecap="round" stroke-linejoin="round">'+(j===0?artwork[i]:j===1?'<path d="M30 39h28m-9-9 9 9-9 9"/>':'<path d="m32 39 9 9 17-18"/>')+'</g>'+diagramLabel(t)+'</g>').join('')+
 '</svg></figure><div><p>'+rule+'</p><p class="note"><b>Приклад.</b> '+example+'</p>'+(i===7?'<p>Довідки: <a href="https://support.microsoft.com/en-us/accessibility/windows/windows-keyboard-shortcuts-for-accessibility" target="_blank" rel="noopener">Microsoft: клавіатура й лупа</a>, <a href="https://www.w3.org/WAI/WCAG22/Understanding/captions-prerecorded.html" target="_blank" rel="noopener">W3C: субтитри</a>, <a href="https://support.google.com/docs/answer/4492226" target="_blank" rel="noopener">Google: голосове введення</a>.</p>':'')+'</div></template>'
).join(''));
const titles=['Налаштуй читабельний розклад','Переглянь оголошення із субтитрами','Випробуй навігацію без миші'];
const explain=['Ти збільшив розклад до 200%, зробив його контрастним і знайшов номер кабінету. Вміст залишився доступним, хоча вигляд змінився.',
 'Ти налаштував підписи внизу, не закривши схему, і перевірив репліки та важливий звук. Субтитри передають не лише слова.',
 'Ти пройшов елементи в логічному порядку й відкрив матеріали. Видима рамка та справжні кнопки допомагають працювати без наведення миші.'];
const fresh=()=>({done:[false,false,false],zoom:100,contrast:false,read:false,lang:'uk',position:'top',captions:false,cue:0,viewed:[],keyMode:false,path:0,opened:false,index:0,trophy:false,runScore:null});
const raw=s.scenario?.access04;
let d=fresh();
if(raw?.version===1){
 for(const k of ['contrast','read','captions','keyMode','opened','trophy'])d[k]=raw[k]===true;
 d.done=d.done.map((_,i)=>raw.done?.[i]===true && s.sim[i]);
 d.trophy=d.done.every(Boolean)&&d.trophy;
 if([100,150,200].includes(raw.zoom))d.zoom=raw.zoom;
 if(raw.lang==='en')d.lang='en';
 if(raw.position==='bottom')d.position='bottom';
 for(const k of ['cue','index'])if([0,1,2].includes(raw[k]))d[k]=raw[k];
 if([0,1,2,3].includes(raw.path))d.path=raw.path;
 d.viewed=[0,1,2].filter(i=>Array.isArray(raw.viewed)&&raw.viewed.includes(i));
 if(Number.isInteger(raw.runScore)&&raw.runScore>=40&&raw.runScore<=100)d.runScore=raw.runScore;
}
const record=()=>{s.scenario={...s.scenario,access04:{...d,version:1}};save();};
const segment=i=>['00:00–00:05','00:05–00:10','00:10–00:15'][i];
const audio=(p,clip,label)=>{const e=n('audio','',p,{src:'media/access-'+clip+'.mp3',controls:'',preload:'metadata','aria-label':label});return e;};
const field=(p,label,key,options,value)=>{
 const l=n('label',label,p);const f=n('select','',l,{'data-access-field':key});
 for(const [id,text] of options)n('option',text,f,{value:id});f.value=value;return f;
};
const toggle=(p,label,key,checked)=>{
 const l=n('label','',p,{class:'access-toggle'});const f=n('input','',l,{type:'checkbox','data-access-field':key});
 f.checked=checked;l.append(' '+label);return f;
};
const windowBox=(p,title)=>{const box=n('div','',p,{class:'access-window'});n('strong',title,box,{class:'access-title'});return box;};
document.querySelectorAll('[data-sim-exercise]').forEach(x=>x.remove());
$('rental-next').hidden=true;
const sim=$('sim');
const panels=titles.map((_,i)=>{
 const p=n('section','',null,{class:'lw-panel access-work','data-sim-exercise':i,hidden:''});$('sim-byte-feedback').before(p);return p;
});
const byte=window.CyfroSuccessCard.create({role:'bayt'}),next=byte.querySelector('button');
$('sim-byte-feedback').append(byte);
$('sim-trophy').innerHTML=window.CyfroSimFinish.markup({grade9:true,title:'Лабораторія доступності готова',description:'Ти випробував три способи усунення цифрових бар’єрів.',skills:[['Читабельність','Збільшення й контраст'],['Оголошення','Субтитри та важливі звуки'],['Навігація','Клавіатура й фокус']]});
const runScore=n('p','',null,{class:'note'});$('sim-trophy').querySelector('nav').before(runScore);
const captions={en:['The workshop starts at three.','Go to room twelve.','[Bell rings]'],uk:['Майстерня починається о третій.','Пройдіть до кабінету дванадцять.','[Лунає дзвінок]']};
let current=d.index;
function draw(i,message=''){
 const p=panels[i];p.querySelector('audio')?.pause();p.replaceChildren();
 const notes=[
  'Учасник не розрізняє дрібний текст розкладу. Встанови 200%, увімкни контраст, а потім відкрий запис «Майстерня» в збільшеному розкладі. Перевір видимість номера кабінету.',
  'Англомовне оголошення має бути зрозумілим без звуку. Увімкни англійські субтитри внизу, щоб не закривати схему. Перевір усі три фрагменти, включно зі звуковою позначкою.',
  'Підготуй сторінку, де можна відкрити матеріали без миші. Увімкни видиму рамку. Пройди маршрут «Розклад → Матеріали → Надіслати», відкрий матеріали. Використай Tab і Enter або кнопки перевірки під макетом.'
 ];n('p',notes[i],p,{class:'note'});
 let work;
 if(i===0){
  work=windowBox(p,'Модель спеціальних можливостей · Розклад');
  const fields=n('div','',work,{class:'access-fields'});
  field(fields,'Збільшення','zoom',[[100,'100%'],[150,'150%'],[200,'200%']],String(d.zoom));
  toggle(fields,'Високий контраст','contrast',d.contrast);
  const sheet=n('div','',work,{class:'access-sheet','data-zoom':d.zoom,'data-contrast':d.contrast});
  n('h4','Розклад занять',sheet);
  n('p','09:30 · Медіатека · 08',sheet);
  btn(sheet,'15:00 · Майстерня','read');
  n('p','16:00 · Зустріч команди · 14',sheet);
  if(d.read)n('p','Запис відкрито: «Майстерня», кабінет 12.',sheet,{class:'access-status'});
 } else if(i===1){
  work=windowBox(p,'Навчальний програвач · Оголошення майстерні');
  const fields=n('div','',work,{class:'access-fields'});
  toggle(fields,'Показувати субтитри','captions',d.captions);
  field(fields,'Мова субтитрів','lang',[['uk','Українська (переклад)'],['en','Англійська (оригінал)']],d.lang);
  field(fields,'Положення','position',[['top','Угорі'],['bottom','Унизу']],d.position);
  const screen=n('div','',work,{class:'access-video','data-caption-position':d.position});
  n('b','МАЙСТЕРНЯ · КОРПУС А',screen);
  n('span','Вхід → сходи → кабінет 12',screen);
  const caption=n('p',d.captions?captions[d.lang][d.cue]:'Субтитри вимкнено',screen,{class:'access-caption',lang:d.lang});
  const media=audio(work,'sim','Англомовне навчальне оголошення');
  const updateCue=()=>{const part=Math.min(2,Math.floor(media.currentTime/5));if(d.captions&&!media.paused)caption.textContent=captions[d.lang][part];};
  media.addEventListener('timeupdate',updateCue);
  const row=n('div','',work,{class:'actions access-tools','aria-label':'Фрагменти оголошення'});
  for(let j=0;j<3;j++){
   const b=btn(row,segment(j),'cue:'+j);
   b.setAttribute('aria-pressed',String(d.cue===j));
  }
  const log=n('p','Перевірено фрагментів: '+d.viewed.length+' із 3.',work,{class:'access-status'});
  p.selectCue=j=>{
   d.cue=j;
   if(d.captions&&d.lang==='en'&&d.position==='bottom'&&!d.viewed.includes(j))d.viewed.push(j);
   caption.textContent=d.captions?captions[d.lang][j]:'Субтитри вимкнено';
   media.pause();
   try{media.currentTime=j*5;}catch{}
   log.textContent='Перевірено фрагментів: '+d.viewed.length+' із 3.';
   [...row.children].forEach((b,k)=>b.setAttribute('aria-pressed',String(k===j)));
   record();
  };
 } else {
  work=windowBox(p,'Макет навчальної сторінки · Перевірка фокуса');
  toggle(work,'Показувати рамку фокуса в макеті','keyMode',d.keyMode);
  const controls=n('div','',work,{class:'access-keyboard','data-visible-focus':d.keyMode});
  const buttons=['Розклад','Матеріали','Надіслати'].map((t,k)=>btn(controls,t,'target:'+k));
  const log=n('p','Порядок перевірено: '+d.path+' із 3. '+(d.opened?'Матеріали відкрито.':''),work,{class:'access-status'});
  const material=n('section','',work,{class:'access-preview'});
  n('strong','Матеріали майстерні',material);
  n('p','Візьми зошит. На початку заняття відкрий картку «Мій план» у навчальному класі.',material);
  material.hidden=!d.opened;
  const update=()=>{log.textContent='Порядок перевірено: '+d.path+' із 3. '+(d.opened?'Матеріали відкрито.':'');material.hidden=!d.opened;record();};
  buttons.forEach((b,k)=>b.addEventListener('focus',()=>{if(d.keyMode&&k===d.path){d.path++;update();}}));
  const demo=btn(work,'Почати перевірку фокуса','focus');demo.setAttribute('aria-describedby','access-focus-instruction');
  n('p','Початок переведе фокус на «Розклад». Далі використовуй Tab. Або натискай «Наступний у порядку», щоб пройти ті самі елементи.',work,{id:'access-focus-instruction'});
  btn(work,'Наступний у порядку','advance');
  p.focusTarget=k=>buttons[k]?.focus({preventScroll:true});
  p.updateLog=update;
 }
 if(d.done[i]) for(const control of work.querySelectorAll('button,select,input'))control.disabled=true;
 const tools=n('div','',p,{class:'actions access-tools'});
 if(!d.done[i])btn(tools,'Перевірити завдання','check',true);
 if(!d.done[i]&&s.sim.some(Boolean))btn(tools,'Почати нове проходження','replay');
 n('p',message,p,{role:'status',class:'access-message',tabindex:'-1'});
}
function render(focus=false){
 sim.dataset.exercise=current;
 panels.forEach((p,i)=>{p.hidden=d.trophy||i!==current;if(p.hidden)p.querySelector('audio')?.pause();});
 $('sim-trophy').hidden=!d.trophy;
 for(const id of ['sim-pager','sim-activities-count','sim-stage-footer','sim-exercise-title'])$(id).hidden=d.trophy;
 $('sim-exercise-title').textContent='Завдання '+(current+1)+' із 3 · '+titles[current];
 $('sim-activities-count').textContent='У цьому проходженні виконано '+d.done.filter(Boolean).length+' із 3 завдань.';
 $('sim-retry-count').textContent=s.simRunRetries;
 $('sim-hint-count').textContent=s.simRunHints;
 runScore.textContent=(d.runScore===null?'':'Це проходження: '+d.runScore+'%. ')+(s.simBest===null?'':'Найкращий результат: '+s.simBest+'%.');
 $('sim-byte-feedback').hidden=d.trophy||!d.done[current];
 if(!d.trophy&&d.done[current]){
  byte.querySelector('p').textContent=explain[current];
  const k=d.done.indexOf(false);next.textContent=k<0?'Далі: підсумок симулятора →':'Далі: '+titles[k]+' →';
  if(focus)next.focus({preventScroll:true});
 }
}
let paged=false;
const pager=A.pager($('sim-pager'),{count:3,index:current,previousLabel:'Попереднє завдання',nextLabel:'Наступне завдання',change(i){
 current=i;d.index=i;draw(i);render();record();dispatch('rental',0);
 if(paged){$('sim-exercise-title').tabIndex=-1;$('sim-exercise-title').focus({preventScroll:true});}paged=true;
}});
const replay=()=>{d=fresh();s.simRunRetries=0;s.simRunHints=0;pager.go(0);};
$('sim-replay').onclick=replay;
next.onclick=()=>{
 const k=d.done.indexOf(false);if(k>=0){pager.go(k);return;}
 d.trophy=true;render();record();$('sim-trophy-title').focus();
};
const fix=()=>[
 d.zoom!==200?'Масштаб має бути 200%.':!d.contrast?'Увімкни високий контраст.':!d.read?'Відкрий запис про майстерню в оновленому розкладі.':'',
 !d.captions?'Увімкни субтитри.':d.lang!=='en'?'Потрібні підписи мовою оригіналу.':d.position!=='bottom'?'Перемісти підписи під схему.':d.viewed.length<3?'Перевір кожен фрагмент, включно з дзвінком.':'',
 !d.keyMode?'Спочатку увімкни рамку фокуса.':d.path!==3?'Пройди всі три елементи у зазначеному порядку.':!d.opened?'Відкрий «Матеріали» під час перевірки.':''
];
function notice(p,msg){
 const e=p.querySelector('.access-message');e.textContent=msg;e.focus({preventScroll:true});
}
panels.forEach((p,i)=>{
 p.onchange=e=>{
  const k=e.target.dataset.accessField;if(!k||d.done[i])return;
  d[k]=e.target.type==='checkbox'?e.target.checked:k==='zoom'?Number(e.target.value):e.target.value;
  if(i===0)d.read=false;
  if(i===1)d.viewed=[];
  if(i===2){d.path=0;d.opened=false;}
  record();draw(i);p.querySelector('[data-access-field="'+k+'"]')?.focus({preventScroll:true});
 };
 p.onclick=e=>{
  const k=act(e);
  if(k==='replay'){replay();return;}
  if(!k||d.done[i])return;
  if(k==='read'){
   if(d.zoom===200&&d.contrast){d.read=true;draw(i);notice(p,'Запис відкрито. Тепер перевір завдання.');record();}
   else notice(p,'Налаштуй читабельність за заявкою, а тоді перевір запис.');
  }
  if(k.startsWith('cue:'))p.selectCue(Number(k.slice(4)));
  if(k==='focus'){
   if(!d.keyMode){notice(p,'Увімкни видиму рамку фокуса перед перевіркою.');return;}
   d.path=0;d.opened=false;p.focusTarget(0);
  }
  if(k==='advance'){
   if(!d.keyMode){notice(p,'Увімкни видиму рамку фокуса перед перевіркою.');return;}
   if(d.path<3)p.focusTarget(d.path);
   else notice(p,'Усі елементи пройдено. Якщо ще не відкрив матеріали, повернися до цієї кнопки.');
  }
  if(k==='target:1'&&d.keyMode&&d.path>=2){d.opened=true;p.updateLog();}
  if(k==='check'){
   const error=fix()[i];dispatch('rental',0);
   if(error){
    s.simRunRetries=Math.min(10000,s.simRunRetries+1);s.simErrors=Math.min(1000,s.simErrors+1);
    render();record();score();notice(p,error);dispatch('feedback',{stage:'sim',item:i,status:'error',message:error});return;
   }
   d.done[i]=true;s.sim[i]=true;
   if(d.done.every(Boolean)){
    d.runScore=Math.max(40,100-10*s.simRunRetries);
    s.simBest=Math.max(s.simBest??0,d.runScore);
   }
   draw(i);render(true);record();score();dispatch('feedback',{stage:'sim',item:i,status:'success',message:explain[i]});
  }
 };
});
document.addEventListener('grade9:sim-hint',()=>{s.simRunHints=Math.min(10000,s.simRunHints+1);render();record();});
document.addEventListener('grade9:stage',e=>{if(e.detail!=='sim')panels.forEach(p=>p.querySelector('audio')?.pause());});
window.CyfroAccessHelp=()=>{
 if(d.done[current])return ['Завдання зараховано.','Перейди далі кнопкою Байта.',next];
 const extra=['Після налаштування відкрий конкретний запис.','Перевір усі інтервали за кнопками часу під програвачем.','Після переходу до «Матеріалів» натисни Enter; далі перейди до третього елемента.'];
 const p=panels[current];
 const key=current===0?(d.zoom!==200?'zoom':!d.contrast?'contrast':'read'):current===1?(!d.captions?'captions':d.lang!=='en'?'lang':d.position!=='bottom'?'position':'cue:0'):!d.keyMode?'keyMode':'focus';
 return [fix()[current]||'Умови виконано.','Звір заявку. '+extra[current],p.querySelector('[data-access-field="'+key+'"],[data-access-action="'+key+'"]')||p.querySelector('[data-access-action="check"]')];
};
window.CyfroLesson04Practice({A,app,s,score,save,dispatch,n,btn,act,windowBox,audio,segment,field});
A.theory($('theory-reference'),{index:s.theoryPage,onPage(i){s.theoryPage=i;save();}});
boot();
})();
