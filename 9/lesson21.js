'use strict';
(()=>{
if(document.documentElement.dataset.grade9Lesson!=='21')return;
const $=id=>document.getElementById(id),A=window.CyfroAdventure,c=window.CyfroLesson21,app=A.open(c),s=app.s;
const save=()=>{if(!app.save())$('storage-note').hidden=false;};
const dispatch=(name,detail)=>document.dispatchEvent(new CustomEvent('grade9:'+name,{detail}));
const {score,boot}=window.CyfroGrade9Run({A,c,app,save,dispatch});
function n(tag,value,parent,attrs={}){
 const e=document.createElement(tag);if(value!==null)e.textContent=value;
 for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);
 parent?.append(e);return e;
}
const btn=(p,t,fn,primary=false)=>{const b=n('button',t,p,{class:primary?'btn':'navbtn',type:'button'});b.onclick=fn;return b;};
const main=$('main-content');main.dataset.mission='search';
main.querySelector('.lw-hero h1').textContent=c.title;
main.querySelector('.lw-hero p').textContent='Урок №21 · Пошук і вставлення в списку, потім програми Python.';
document.title=c.title+' · ЦифроПоміч, 9 клас';
document.querySelectorAll('[data-theory-card],[data-sim-exercise]').forEach(el=>el.remove());
const diagrams=[
 ['Шукаємо всі 4',[4,7,4,9],[0,2],'Є збіг: так. Усього: 2.'],
 ['Шукаємо першу 4',[4,7,4,9],[0],'index(4) повертає 0.'],
 ['Відбираємо числа > 7',[5,9,12,6,10],[1,2,4],'Індекси: 1, 2, 4.'],
 ['Збираємо індекси трійок',[3,8,3,5],[0,2],'b = [0, 2]'],
 ['Зупиняємося на першому > 8',[7,9,12],[1],'9 знайдено. 12 не перевіряємо.'],
 ['Вставляємо 5 перед 6',[2,4,4,5,6],[3],'Порядок збережено.'],
 ['Найчастіше значення',[1,2,2,9],[1,2],'Число 2 зустрічається двічі.'],
 ['Нові групи після сортування',[2,2,5,5,9],[0,2,4],'Різних значень: 3.'],
 ['Обсяг і книжка — одна пара',['90·А','40·Б','70·В'],[0,1],'Пари 0 і 1 міняються разом.'],
 ['Повний прохід без обмінів',[8,10,12,14],[0,1,2,3],'0 обмінів: список упорядковано.'],
 ['Мінімум уже на своїй позиції',[2,5,9,6],[1],'Індекс мінімуму = початок решти.']
];
c.cards.forEach(([title,body,example,tip],i)=>{
 const t=n('template',null,$('theory-reference'),{'data-theory-card':''}),f=t.content;
 n('h2',title,f);
 const fig=n('figure',null,f),[label,nums,hit,ending]=diagrams[i];
 fig.innerHTML='<svg class="systems-diagram" viewBox="0 0 320 142" role="img" aria-label="'+label+': '+nums.join(', ')+'. '+ending+'"><rect x="1" y="1" width="318" height="140" rx="18" fill="#edf5ff" stroke="#aac8e2"/><text x="14" y="25" fill="#17375a" font-size="13" font-weight="700">'+label.replace('>','&gt;')+'</text>'+nums.map((x,k)=>'<g transform="translate('+(15+k*58)+' 43)"><rect width="49" height="42" rx="8" fill="'+(hit.includes(k)?'#d8f5e6':'#fff')+'" stroke="#87aecf"/><text x="24" y="27" text-anchor="middle" fill="#152f52" font-size="16" font-weight="700">'+x+'</text><text x="24" y="59" text-anchor="middle" fill="#17375a" font-size="12">['+k+']</text></g>').join('')+'<text x="14" y="125" fill="#17375a" font-size="13">'+ending+'</text></svg>';
 const article=n('div',null,f);n('p',body,article);n('pre',example,article,{class:'sorting-example'});n('p',tip,article,{class:'note'});
});
const titles=['Усі збіги в журналі','Перший показник понад межу','Встав число без порушення порядку'];
const prompts=['У журналі [4, 7, 4, 9, 4] познач усі картки зі значенням 4. Перевір реєстр індексів.',
 'Виконуй цикл від індексу 0. На кожному кроці виріши, чи число строго більше за 8. Після першого збігу припини пошук.',
 'Знайди перше значення, строго більше за нове. Встав нове число на це місце або додай у кінець. Перевір обидві ситуації.'];
const explains=['Знайшли індекси 0, 2 і 4: усі три входження.',
 '8 дорівнює межі, тому не підходить. Перший збіг — 9, а 12 уже не читаємо.',
 'Четвірка стає після рівних значень, а 12 додається в кінець: більшого елемента немає.'];
const fresh=()=>({index:0,marks:[],scan:0,insert:0,done:[false,false,false],finish:false,run:null});
let d=fresh();const prev=s.scenario?.search21;
if(prev&&[0,1,2].includes(prev.index)&&Array.isArray(prev.marks)&&prev.marks.every(x=>Number.isInteger(x)&&x>=0&&x<5)&&[0,1,2].includes(prev.scan)&&[0,1,2].includes(prev.insert)&&Array.isArray(prev.done)&&prev.done.length===3&&prev.done.every(x=>typeof x==='boolean'))d={...d,...prev};
const panel=n('section',null,null,{class:'lw-panel sorting-panel','data-sim-exercise':'0'});
$('sim-byte-feedback').before(panel);$('rental-next').hidden=true;
const byte=window.CyfroSuccessCard.create({role:'bayt'}),next=byte.querySelector('button');$('sim-byte-feedback').append(byte);
$('sim-trophy').innerHTML=window.CyfroSimFinish.markup({grade9:true,title:'Лабораторію пошуку пройдено',description:'Ти зібрав усі збіги, зупинився на першому потрібному й зберіг порядок після вставлення.',skills:[['Збіги','Усі індекси'],['Перший збіг','Зупинка циклу'],['Вставлення','Порядок збережено']]});
const runScore=n('p',null,null,{class:'note'});$('sim-trophy').querySelector('nav').before(runScore);
const persist=()=>{s.scenario={...s.scenario,search21:d};save();};
function result(ok,msg){
 const i=d.index;
 if(ok){d.done[i]=true;s.sim[i]=true;if(d.done.every(Boolean)){d.run=Math.max(40,100-10*s.simRunRetries);s.simBest=Math.max(s.simBest??0,d.run);}}
 else{s.simErrors=Math.min(1000,s.simErrors+1);s.simRunRetries=Math.min(10000,s.simRunRetries+1);}
 render(msg,true);score();dispatch('feedback',{stage:'sim',item:i,status:ok?'success':'error',message:msg});
}
function row(p,values,mark,click){
 const box=n('div',null,p,{class:'sorting-strip'});
 values.forEach((v,i)=>{
  const wrap=n('div',null,box,{class:'sorting-cell','data-fixed':String(mark(i))});
  n('small','['+i+']',wrap);
  if(click){const b=btn(wrap,String(v),()=>click(i));b.setAttribute('aria-label','Число '+v+', індекс '+i);b.setAttribute('aria-pressed',String(mark(i)));b.dataset.searchTile=i;}
  else n('strong',String(v),wrap);
 });
}
function render(message='',focus=false){
 const i=d.index,finished=d.done[i],fin=d.finish;
 $('sim').dataset.exercise=i;panel.dataset.simExercise=i;
 panel.hidden=fin;$('sim-trophy').hidden=!fin;
 for(const id of ['sim-pager','sim-activities-count','sim-stage-footer','sim-exercise-title'])$(id).hidden=fin;
 $('sim-exercise-title').textContent='Завдання '+(i+1)+' із 3 · '+titles[i];
 $('sim-activities-count').textContent='У цьому проходженні виконано '+d.done.filter(Boolean).length+' із 3.';
 $('sim-retry-count').textContent=s.simRunRetries;$('sim-hint-count').textContent=s.simRunHints;
 runScore.textContent=(d.run===null?'':'Це проходження: '+d.run+'%. ')+(s.simBest===null?'':'Найкращий результат: '+s.simBest+'%.');
 $('sim-byte-feedback').hidden=fin||!finished;
 panel.replaceChildren();n('p',prompts[i],panel);
 if(i===0){
  row(panel,[4,7,4,9,4],k=>d.marks.includes(k),finished?null:k=>{
   d.marks=d.marks.includes(k)?d.marks.filter(x=>x!==k):[...d.marks,k].sort((a,b)=>a-b);
   render();panel.querySelector('[data-search-tile="'+k+'"]').focus({preventScroll:true});
  });
  n('p','Вибрані індекси: '+(d.marks.length?d.marks.join(', '):'ще немає'),panel,{role:'status'});
  if(!finished)btn(panel,'Перевірити індекси',()=>{
   if(!d.marks.length){render('Познач хоча б одну картку.',true);return;}
   const ok=d.marks.join(',')==='0,2,4';
   result(ok,ok?explains[i]:'Звір кожне число 4 з його індексом. У виборі можуть бути зайві або пропущені картки.');
  },true);
 }else if(i===1){
  const a=[7,8,9,12];row(panel,a,k=>k===d.scan,null);
  n('p',finished?'Збіг: 9 на індексі 2. Індекс 3 не перевірено.':'Поточний індекс '+d.scan+': '+a[d.scan]+' > 8?',panel);
  if(!finished){
   const actions=n('div',null,panel,{class:'actions sorting-tools'});
   btn(actions,'Перейти до наступного індексу',()=>{
    if(a[d.scan]>8){result(false,'Поточне число вже відповідає умові. Не пропускай перший збіг.');return;}
    d.scan++;render('Переходимо до індексу '+d.scan+'.',true);
   });
   btn(actions,'Записати збіг і зупинитися',()=>{
    const ok=a[d.scan]>8;result(ok,ok?explains[i]:'Число має бути строго більше за 8: рівність не підходить.');
   },true);
  }
 }else{
  const list=[2,4,4,6,8,10],x=d.insert===0?4:12;
  row(panel,finished?[2,4,4,4,6,8,10,12]:d.insert?[2,4,4,4,6,8,10]:list,()=>false,null);
  if(!finished){
   n('p','Нове число: '+x,panel);
   const actions=n('div',null,panel,{class:'actions sorting-tools'});
   (d.insert?[2,4,4,4,6,8,10]:list).forEach((v,k)=>{
    const b=btn(actions,'Перед ['+k+'] = '+v,()=>{
     if(d.insert===0&&k===3){d.insert=1;render('4 вставлено. Тепер визнач місце для 12.',true);}
     else result(false,'Перевір перший індекс, де наявне число строго більше від нового.');
    }); b.dataset.searchSlot=k;
   });
   btn(actions,'Додати в кінець',()=>{
    if(d.insert===1){d.insert=2;result(true,explains[i]);}
    else result(false,'Після четвірок є більше число. Встав перед ним.');
   });
  }
 }
 const status=n('p',message,panel,{class:'note sorting-status',role:'status',tabindex:'-1'});status.hidden=!message;
 if(finished){
  byte.querySelector('p').textContent=explains[i];const k=d.done.indexOf(false);
  next.textContent=k<0?'Далі: підсумок симулятора →':'Далі: '+titles[k]+' →';
  if(focus&&!fin)next.focus({preventScroll:true});
 }else if(message&&focus)status.focus({preventScroll:true});
 persist();
}
const pager=A.pager($('sim-pager'),{count:3,index:d.index,previousLabel:'Попереднє завдання',nextLabel:'Наступне завдання',change(i){d.index=i;render();dispatch('rental',0);}});
$('sim-replay').onclick=()=>{d=fresh();s.simRunRetries=0;s.simRunHints=0;pager.go(0);score();};
next.onclick=()=>{const k=d.done.indexOf(false);if(k>=0){pager.go(k);$('sim-exercise-title').tabIndex=-1;$('sim-exercise-title').focus({preventScroll:true});}else{d.finish=true;render();$('sim-trophy-title').focus();}};
document.addEventListener('grade9:sim-hint',()=>{s.simRunHints=Math.min(10000,s.simRunHints+1);$('sim-hint-count').textContent=s.simRunHints;persist();});
window.CyfroSearchSimHelp=()=>d.done[d.index]?['Завдання зараховано.','Використай жовту кнопку Байта.',next]:[
 prompts[d.index],['Значення 4 повторюється. Познач картки, а не кількість.','Перейди далі, якщо число менше або дорівнює 8.','Не вставляй перед рівним значенням; шукай більше.'][d.index],panel.querySelector('button')];
window.CyfroSortingPractice({A,app,s,score,save,dispatch,n,btn,variant:window.CyfroSearchPractice(s)});
A.theory($('theory-reference'),{index:s.theoryPage,onPage(i){s.theoryPage=i;save();}});
boot();
})();
