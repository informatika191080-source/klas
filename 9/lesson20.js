'use strict';
(() => {
if(document.documentElement.dataset.grade9Lesson!=='20')return;
const $=id=>document.getElementById(id),A=window.CyfroAdventure,c=window.CyfroLesson20,app=A.open(c),s=app.s;
const save=()=>{if(!app.save())$('storage-note').hidden=false;};
const dispatch=(name,detail)=>document.dispatchEvent(new CustomEvent('grade9:'+name,{detail}));
const {score,boot}=window.CyfroGrade9Run({A,c,app,save,dispatch});
function n(tag,value,parent,attrs={}){
 const e=document.createElement(tag);if(value!==null)e.textContent=value;
 for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);
 parent?.append(e);return e;
}
const btn=(p,t,fn,primary=false)=>{const b=n('button',t,p,{class:primary?'btn':'navbtn',type:'button'});b.onclick=fn;return b;};
const main=$('main-content');main.dataset.mission='sorting';
main.querySelector('.lw-hero h1').textContent=c.title;
main.querySelector('.lw-hero p').textContent='Пригода 20 · Упорядкуй дані, простеж кожен крок алгоритму й перевір дві програми Python.';
document.title=c.title+' · ЦифроПоміч, 9 клас';
document.querySelectorAll('[data-theory-card]').forEach(el=>el.remove());
const diagrams=[
 [[4,-2,4,1],[-2,1,4,4]],[[2,5,8],[8,8,2]],[[3,1,3],[3,3,1]],[[2.5,-1,2.5],[2.5,-1,2.5]],
 [[7,2],[2,7]],[[9,3,9,2],[9,9,3,2]],[[5,1,7,4],[5,7,4,1]],[[1,2,3,4],[1,2,3]]
];
const captions=[['До','Після'],['Строго більше','Не більше'],['Оригінал a','Новий b'],['Записи тексту','Числа'],['Початок','Після обміну'],['До вибору','Після вибору'],['До проходу','Після проходу'],['Пари: прохід 1','Пари: прохід 2']];
c.cards.forEach(([title,body,example,tip],i)=>{
 const t=n('template',null,$('theory-reference'),{'data-theory-card':''}),f=t.content;
 n('h2',title,f);const figure=n('figure',null,f);
 figure.innerHTML='<svg class="systems-diagram" viewBox="0 0 320 151" role="img" aria-label="'+captions[i].map((t,r)=>t+': '+diagrams[i][r].join(', ')).join('; ')+'"><rect x="1" y="1" width="318" height="149" rx="18" fill="#edf5ff" stroke="#aac8e2"/>'+diagrams[i].map((row,r)=>'<text x="19" y="'+(23+73*r)+'" fill="#17375a" font-size="14" font-weight="700">'+captions[i][r]+'</text>'+row.map((x,k)=>'<g transform="translate('+(19+k*70)+' '+(32+73*r)+')"><rect width="60" height="35" rx="8" fill="'+(r?'#d8f5e6':'#fff')+'" stroke="#87aecf"/><text x="30" y="23" text-anchor="middle" fill="#152f52" font-size="16" font-weight="700">'+x+'</text></g>').join('')).join('')+'</svg>';
 const article=n('div',null,f);n('p',body,article);n('pre',example,article,{class:'sorting-example'});n('p',tip,article,{class:'note'});
});
const titles=['Збережи вихідні показники','Перестав максимум методом вибору','Упорядкуй сусідів методом обміну'];
const explains=['Функція sorted() створила новий список, а початковий порядок залишився для звірки.','На кожному проході ти шукав максимум лише серед ще не впорядкованих елементів.','Ти порівнював сусідів зліва направо й не чіпав уже впорядкований правий край.'];
const initial=[[12,4,12,-2,8],[4,9,2,9,6,1],[5,1,7,4,4]];
const fresh=()=>({index:0,done:[false,false,false],finish:false,run:null,step:[0,0,0],rows:initial.map(x=>x.slice()),pass:0,j:0,method:'',direction:''});
let d=fresh();
const old=s.scenario?.sorting;
if(old&&old.version===1&&Array.isArray(old.rows)&&old.rows.length===3&&old.rows.every((a,i)=>Array.isArray(a)&&a.length===initial[i].length&&a.slice().sort((a,b)=>a-b).join()===initial[i].slice().sort((a,b)=>a-b).join())&&old.done?.length===3&&old.step?.length===3&&[0,1,2].includes(old.index)&&Number.isInteger(old.pass)&&old.pass>=0&&old.pass<=4&&Number.isInteger(old.j)&&old.j>=0&&old.j<=3){d={...d,...old};}
const persist=()=>{s.scenario={...s.scenario,sorting:{...d,version:1}};save();};
document.querySelectorAll('[data-sim-exercise]').forEach(el=>el.remove());
$('rental-next').hidden=true;
const panel=n('section',null,null,{class:'lw-panel sorting-panel','data-sim-exercise':'0'});$('sim-byte-feedback').before(panel);
const byte=window.CyfroSuccessCard.create({role:'bayt'}),next=byte.querySelector('button');$('sim-byte-feedback').append(byte);
$('sim-trophy').innerHTML=window.CyfroSimFinish.markup({grade9:true,title:'Лабораторію сортування пройдено',description:'Ти зберіг оригінал і відтворив два алгоритми впорядкування.',skills:[['Копія','sorted()'],['Вибір','Максимум у решті списку'],['Обмін','Порівняння сусідів']]});
const runScore=n('p',null,null,{class:'note'});$('sim-trophy').querySelector('nav').before(runScore);
const fail=(msg)=>{
 s.simRunRetries=Math.min(10000,s.simRunRetries+1);s.simErrors=Math.min(1000,s.simErrors+1);
 dispatch('feedback',{stage:'sim',item:d.index,status:'error',message:msg});render(msg,true);
};
const done=()=>{
 const i=d.index;d.done[i]=true;s.sim[i]=true;
 if(d.done.every(Boolean)){d.run=Math.max(40,100-10*s.simRunRetries);s.simBest=Math.max(s.simBest??0,d.run);}
 render('',true);score();dispatch('feedback',{stage:'sim',item:i,status:'success',message:explains[i]});
};
const swap=(a,i,j)=>{[a[i],a[j]]=[a[j],a[i]];};
const tag=(p,label)=>n('div',label,p,{class:'sorting-strip-label'});
function row(p,values,{fixed=()=>false,pair=()=>false,select=null}={}){
 const box=n('div',null,p,{class:'sorting-strip'});
 values.forEach((v,i)=>{
  const wrap=n('div',null,box,{class:'sorting-cell','data-fixed':String(fixed(i)),'data-pair':String(pair(i))});
  n('small','['+i+']',wrap);
  if(select&&!fixed(i)){
   const b=btn(wrap,String(v),()=>select(i));b.setAttribute('aria-label','Обрати '+v+', індекс '+i);
  }else n('strong',String(v),wrap);
  if(fixed(i))n('small','Готово',wrap);
 });
}
const field=(p,label,value,choices,change)=>{
 const l=n('label',label,p),a=n('select',null,l);
 for(const [k,t] of choices)n('option',t,a,{value:k});
 a.value=value;a.onchange=()=>{change(a.value);persist();};return a;
};
const msgs=[
 'Потрібен рейтинг від більшого до меншого. Збережи вихідний список у тому самому порядку, щоб звірити джерело.',
 'Натискай найбільше число серед не закріплених карток. Воно поміняється місцями з першою вільною карткою. Однакові максимуми допустимі.',
 'Для незростання порівнюй виділених сусідів. Якщо ліве число менше, обміняй їх; інакше залиши. Порівняй усі пари активної частини.'
];
function render(msg='',focus=false){
 const i=d.index,finished=d.done[i],a=d.rows[i];
 $('sim').dataset.exercise=i;panel.dataset.simExercise=i;
 panel.hidden=d.finish;$('sim-trophy').hidden=!d.finish;
 for(const id of ['sim-pager','sim-activities-count','sim-stage-footer','sim-exercise-title'])$(id).hidden=d.finish;
 $('sim-exercise-title').textContent='Завдання '+(i+1)+' із 3 · '+titles[i];
 $('sim-activities-count').textContent='У цьому проходженні виконано '+d.done.filter(Boolean).length+' із 3.';
 $('sim-retry-count').textContent=s.simRunRetries;$('sim-hint-count').textContent=s.simRunHints;
 runScore.textContent=(d.run===null?'':'Це проходження: '+d.run+'%. ')+(s.simBest===null?'':'Найкращий результат: '+s.simBest+'%.');
 $('sim-byte-feedback').hidden=d.finish||!finished;
 panel.replaceChildren();n('p',msgs[i],panel);
 if(i===0){
  tag(panel,'Вихідний список');row(panel,initial[0]);
  if(finished){tag(panel,'Новий список для рейтингу');row(panel,a);}
  else{
   const fields=n('div',null,panel,{class:'sorting-options'});
   field(fields,'Команда',d.method,[['','Обери команду'],['sort','a.sort(...)'],['sorted','b = sorted(a, ...)']],v=>d.method=v);
   field(fields,'Напрямок',d.direction,[['','Обери напрямок'],['up','reverse=False'],['down','reverse=True']],v=>d.direction=v);
   btn(panel,'Виконати команду',()=>{
    if(!d.method||!d.direction){render('Обери команду й напрямок.',true);return;}
    if(d.method!=='sorted'){fail('Метод sort() змінює оригінал. Для нового рейтингу потрібна окрема копія.');return;}
    if(d.direction!=='down'){fail('Першим має бути найбільший показник. Зміни напрямок.');return;}
    a.sort((x,y)=>y-x);done();
   },true);
  }
 } else if(i===1){
  const first=d.step[i];
  tag(panel,finished?'Упорядкований список':'Перший вільний індекс: '+first);
  row(panel,a,{fixed:k=>finished||k<first,select:k=>{
   if(a[k]!==Math.max(...a.slice(first))){fail('У не закріпленій частині є більше число. Зістав значення, а не індекси.');return;}
   swap(a,first,k);d.step[i]++;
   if(d.step[i]===a.length-1)done();else render('Максимум закріплено. Обери максимум серед решти.',true);
  }});
 } else {
  tag(panel,finished?'Упорядкований список':'Прохід '+(d.pass+1)+' · порівняй індекси '+d.j+' і '+(d.j+1));
  row(panel,a,{fixed:k=>finished||k>=a.length-d.pass,pair:k=>!finished&&(k===d.j||k===d.j+1)});
  if(!finished){
   const controls=n('div',null,panel,{class:'actions sorting-tools'});
   for(const move of [true,false])btn(controls,move?'Обміняти сусідів':'Залишити як є',()=>{
    if(move!==(a[d.j]<a[d.j+1])){fail(a[d.j]===a[d.j+1]?'Ці значення рівні. Обмін не потрібен.':'Після порівняння більше число має бути ліворуч.');return;}
    if(move)swap(a,d.j,d.j+1);
    if(++d.j>=a.length-1-d.pass){d.pass++;d.j=0;}
    if(d.pass===a.length-1)done();else render(move?'Обмін виконано. Порівняй наступну пару.':'Порядок пари збережено. Порівняй наступну.',true);
   },move);
  }
 }
 const status=n('p',msg,panel,{class:'note sorting-status',role:'status',tabindex:'-1'});status.hidden=!msg;
 if(!finished&&s.sim.some(Boolean))btn(panel,'Почати нове проходження',replay);
 if(finished){
  byte.querySelector('p').textContent=explains[i];const k=d.done.indexOf(false);
  next.textContent=k<0?'Далі: підсумок симулятора →':'Далі: '+titles[k]+' →';if(focus&&!d.finish)next.focus({preventScroll:true});
 }else if(msg&&focus)status.focus({preventScroll:true});
 persist();
}
const pager=A.pager($('sim-pager'),{count:3,index:d.index,previousLabel:'Попереднє завдання',nextLabel:'Наступне завдання',change(i){d.index=i;render();dispatch('rental',0);}});
function replay(){d=fresh();s.simRunRetries=0;s.simRunHints=0;pager.go(0);score();}
$('sim-replay').onclick=replay;
next.onclick=()=>{const k=d.done.indexOf(false);if(k>=0){pager.go(k);$('sim-exercise-title').tabIndex=-1;$('sim-exercise-title').focus({preventScroll:true});}else{d.finish=true;render();$('sim-trophy-title').focus();}};
document.addEventListener('grade9:sim-hint',()=>{s.simRunHints=Math.min(10000,s.simRunHints+1);$('sim-hint-count').textContent=s.simRunHints;persist();});
window.CyfroSortingSimHelp=()=>d.done[d.index]?['Завдання зараховано.','Використай жовту кнопку Байта.',next]:[
 msgs[d.index],['Команда має створити новий список; True повертає зворотний порядок.','Ігноруй картки, позначені «Готово».','За незростанням обмінюй лише тоді, коли ліве значення менше.'][d.index],panel.querySelector('select,button')];
window.CyfroSortingPractice({A,app,s,score,save,dispatch,n,btn});
A.theory($('theory-reference'),{index:s.theoryPage,onPage(i){s.theoryPage=i;save();}});
boot();
})();
