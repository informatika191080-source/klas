'use strict';
(() => {
const $=id=>document.getElementById(id), host=$('main-content');
if(!host?.matches('[data-mission]')||document.documentElement.dataset.grade9Lesson!=='03')return;
const c=window.CyfroLesson03,A=window.CyfroAdventure,app=A.open(c),s=app.s;
const save=()=>{if(!app.save())$('storage-note').hidden=false;};
const dispatch=(name,detail)=>document.dispatchEvent(new CustomEvent('grade9:'+name,{detail}));
const {score,boot}=window.CyfroGrade9Run({A,c,app,save,dispatch});
const E=(tag,t,parent)=>{const el=document.createElement(tag);if(t)el.textContent=t;parent?.append(el);return el;};
const button=(label,key)=>'<button type="button" class="navbtn" data-install-action="'+key+'">'+label+'</button>';
host.dataset.mission='install';
document.title=c.title+' · ЦифроПоміч, 9 клас';
host.querySelector('.lw-hero h1').textContent=c.title;
host.querySelector('.lw-hero p').textContent='Пригода 3 · Досліди навчальний ПК: підготуй програму до роботи, перевір засоби Windows і відрізни ярлик від установленої програми.';
document.querySelectorAll('[data-theory-card]').forEach(x=>x.remove());
$('theory-reference').insertAdjacentHTML('beforeend',c.cards.map(([title,flow,rule,example],i)=>{
const words=flow.split(/\s[→↔↗]\s/);
const art='<svg class="systems-diagram" viewBox="0 0 420 180" role="img" aria-label="'+flow+'"><rect x="1" y="1" width="418" height="178" rx="16" fill="'+(i%2?'#e8fbf3':'#eaf5ff')+'" stroke="#afccec"/>'+
words.map((word,j)=>'<rect x="44" y="'+(17+j*55)+'" width="332" height="35" rx="8" fill="#fff" stroke="#527fa9"/><text x="210" y="'+(40+j*55)+'" text-anchor="middle">'+word+'</text>'+(j+1<words.length?'<path d="M210 '+(54+j*55)+'v13m-5-5 5 5 5-5" fill="none" stroke="#285d8f" stroke-width="2"/>':'')).join('')+'</svg>';
return '<template data-theory-card><h2>'+title+'</h2><figure>'+art+'</figure><div><p>'+rule+'</p><p class="note"><b>Приклад.</b> '+example+'</p></div></template>';
}).join(''));
const components=['Клієнт TFTP','Прості служби TCP/IP','Засіб створення документів XPS (Microsoft)'];
const titles=['Майстер інсталяції Recuva','Засоби Windows','Видалення ярлика й програми'];
const prompts=['Відкрий навчальну сторінку видавця. Установи Recuva у моделі, запусти й закрий вікно. Сканувати нічого не потрібно.',
'Застосуй завдання з інструкційної картки: у моделі ввімкни клієнт TFTP і прості служби TCP/IP, вимкни засіб XPS. Підтвердь зміни, а потім віднови початковий стан.',
'Прибери ярлик навчального редактора, перевір запис у списку програм, а тоді видали сам редактор штатною командою.'];
const sequences=[
 [['source','Сторінка видавця'],['get','Завантажити навчальний пакет'],['start','Відкрити інсталятор'],['install','Встановити Recuva'],['run','Запустити Recuva'],['close','Закрити вікно']],
 [['features','Відкрити засоби Windows'],['apply','ОК · застосувати зміни'],['restore','Відкрити засоби знову'],['restore-ok','ОК · відновити стан']],
 [['shortcut','Прибрати ярлик'],['apps','Відкрити список програм'],['uninstall','Видалити навчальний редактор'],['confirm','Підтвердити видалення']]
];
const explain=[
 'Recuva з’явилася в списку лише після інсталяції. Відкриття навчального вікна підтвердило запуск.',
 'Зміни набули чинності після «ОК». Повторним застосуванням ти відновив початкові стани всіх трьох компонентів.',
 'Без ярлика редактор залишався в списку. Лише штатне видалення прибрало програму в моделі.'
];
const state=s.scenario?.install03||{};
let steps=sequences.map((v,i)=>Number.isInteger(state.steps?.[i])?Math.max(0,Math.min(v.length,state.steps[i])):0);
let flags=[0,1,2].map((_,i)=>typeof state.flags?.[i]==='boolean'?state.flags[i]:i===2);
const done=()=>steps.map((v,i)=>v===sequences[i].length);
let current=0,trophy=state.trophy===true&&done().every(Boolean);
const record=()=>{s.scenario={install03:{steps,flags,index:current,trophy}};save();};
document.querySelectorAll('[data-sim-exercise]').forEach(x=>x.remove());
$('sim-byte-feedback').insertAdjacentHTML('beforebegin',titles.map((t,i)=>'<section class="lw-panel" data-sim-exercise="'+i+'" hidden><p>'+prompts[i]+'</p><div class="g9-lab"><div class="os-screen" data-install-screen aria-live="polite"></div><div class="actions" data-install-tools></div><p class="note" data-install-feedback role="status"></p></div></section>').join(''));
const panels=[...document.querySelectorAll('[data-sim-exercise]')];
$('rental-next').hidden=true;
$('sim-trophy').innerHTML=window.CyfroSimFinish.markup({grade9:true,title:'Симулятор завершено!',description:'Майстер, компоненти Windows і правильне видалення перевірено в навчальній моделі.',skills:[['Інсталяція','Запущено Recuva'],['Засоби Windows','Відновлено стан'],['Деінсталяція','Ярлик і програма розрізнені']]});
const byte=window.CyfroSuccessCard.create({role:'bayt'}),next=byte.querySelector('button');
$('sim-byte-feedback').append(byte);byte.querySelector('p').setAttribute('role','status');
function screen(root,title,rows){
 root.replaceChildren();E('h4',title,root);const list=E('dl','',root);
 rows.forEach(([label,value])=>{E('dt',label,list);E('dd',value,list);});
}
const suffix=(i)=>i===0?[
 ['Джерело',steps[0]?'Сторінка видавця · Recuva для Windows':'Ще не відкрито'],
 ['Пакет',steps[0]>=2?'Навчальний пакет отримано':'Ще не отримано'],
 ['Програма',steps[0]>=4?'Recuva є у списку програм':'Не встановлено'],
 ['Вікно',steps[0]===3?'Майстер інсталяції':steps[0]===5?'Recuva · навчальний майстер відновлення':steps[0]===6?'Закрито':'Не відкрито']
]:i===1?components.map((v,j)=>[v,((steps[1]===2||steps[1]===3)?j!==2:j===2)?'Увімкнено':'Вимкнено']):[
 ['Ярлик на робочому столі',steps[2]?'Немає':'Є'],
 ['Список програм',steps[2]>=4?'Редактор вилучено':steps[2]>=2?'Навчальний редактор є у списку':'Ще не відкрито'],
 ['Документи учня','Шкільна афіша збережена']
];
function paint(msg='',focus=false){
 $('sim').dataset.exercise=String(current);
 panels.forEach((p,i)=>p.hidden=trophy||i!==current);
 $('sim-trophy').hidden=!trophy;
 for(const id of ['sim-pager','sim-activities-count','sim-stage-footer','sim-exercise-title'])$(id).hidden=trophy;
 $('sim-exercise-title').textContent='Завдання '+(current+1)+' із 3 · '+titles[current];
 $('sim-activities-count').textContent='Виконано '+done().filter(Boolean).length+' із 3 завдань.';
 $('sim-retry-count').textContent=s.simRunRetries;$('sim-hint-count').textContent=s.simRunHints;
 const p=panels[current], pos=steps[current];
 const box=p.querySelector('[data-install-tools]');
 screen(p.querySelector('[data-install-screen]'),titles[current]+' · навчальна модель',suffix(current));
 if(!done()[current]){
  const check=current===1&&(pos===1||pos===3)?'<fieldset><legend>'+(pos===1?'Познач заплановані зміни':'Поверни початкові прапорці')+'</legend>'+components.map((v,i)=>'<label class="install-toggle"><input type="checkbox" data-install-feature="'+i+'" '+(flags[i]?'checked':'')+'> '+v+'</label>').join('')+'</fieldset>':'';
  const [key,label]=sequences[current][pos];
  box.innerHTML=check+button(label,key)+(current===0&&pos===0?button('Відкрити сторонню рекламу','ad'):'');
 }else box.replaceChildren();
 p.querySelector('[data-install-feedback]').textContent=msg;
 $('sim-byte-feedback').hidden=trophy||!done()[current];
 if(!trophy&&done()[current]){
  const n=done().indexOf(false);next.textContent=n<0?'Далі: підсумок симулятора →':'Далі: '+titles[n]+' →';
  byte.querySelector('p').textContent=explain[current];if(focus)next.focus();
 }else if(focus){box.querySelector('input,button')?.focus({preventScroll:true});}
}
let ready=false;
const pager=A.pager($('sim-pager'),{count:3,index:Number.isInteger(state.index)?state.index:0,previousLabel:'Попереднє завдання',nextLabel:'Наступне завдання',change(i){
 current=i;paint();record();dispatch('rental',0);
 if(ready){$('sim-exercise-title').tabIndex=-1;$('sim-exercise-title').focus({preventScroll:true});$('sim').scrollIntoView({block:'start'});}ready=true;
}});
next.onclick=()=>{const n=done().indexOf(false);if(n>=0){pager.go(n);return;}trophy=true;paint();record();$('sim-trophy-title').focus();};
$('sim-replay').onclick=()=>{steps=[0,0,0];flags=[false,false,true];trophy=false;s.simRunHints=0;s.simRunRetries=0;pager.go(0);paint();record();$('sim-exercise-title').focus();};
document.addEventListener('grade9:sim-hint',()=>{s.simRunHints=Math.min(10000,s.simRunHints+1);record();});
panels.forEach((p,i)=>{
 p.onchange=e=>{const f=e.target.dataset.installFeature;if(f!==undefined){flags[Number(f)]=e.target.checked;record();}};
 p.onclick=e=>{
 const key=e.target.closest('[data-install-action]')?.dataset.installAction;if(!key||current!==i||done()[i])return;
 const msg=key==='ad'?'Не використовуй сторонню рекламу. Відкрий сторінку видавця.':key==='apply'&&(!flags[0]||!flags[1]||flags[2])?'Потрібні два ввімкнені мережеві компоненти і вимкнений XPS.':key==='restore-ok'&&(flags[0]||flags[1]||!flags[2])?'Звір початковий стан: мережеві компоненти вимкнено, XPS увімкнено.':'';
 if(msg){if(!s.sim[i])app.simulator(i,false);s.simRunRetries=Math.min(10000,s.simRunRetries+1);p.querySelector('[data-install-feedback]').textContent=msg;dispatch('feedback',{stage:'sim',item:i,status:'error',message:msg});record();score();return;}
 if(sequences[i][steps[i]][0]!==key)return;
 steps[i]++;const finished=done()[i];if(finished&&!s.sim[i])app.simulator(i,true);
 paint('',true);record();score();dispatch('rental',0);
 if(finished)dispatch('feedback',{stage:'sim',item:i,status:'success',message:explain[i]});
 };
});
window.CyfroInstallHelp=()=>{
 if(done()[current])return ['Завдання виконано. Перейди далі.','Натисни жовту кнопку Байта.',next];
 const pos=steps[current], [key,label]=sequences[current][pos],p=panels[current];
 if(current===1&&(pos===1||pos===3))return [pos===1?'Зміни прапорці лише для трьох зазначених засобів.':'Поверни стан із початку завдання.',pos===1?'Увімкни перші два, вимкни XPS і натисни «ОК».':'Вимкни перші два, увімкни XPS і натисни «ОК».',p.querySelector('input')];
 return ['Подивися на стан у навчальному вікні, а потім виконай наступну дію.','Потрібна кнопка «'+label+'».',p.querySelector('[data-install-action="'+key+'"]')];
};
const work=[
 {title:'Реєстр програм і засобів Windows',intro:'Відкрий обидва вікна навчального ПК. Порахуй програми й додай їхні розміри. Потім запиши, які два засоби увімкнули та який вимкнули. У кінці звіту занотуй, що сталося після відновлення.',
 data:{programs:['Програми та засоби',[['Медіапрогравач «Хвиля»','24 МБ'],['Редактор «Нарис»','36 МБ'],['Архіватор «Пакунок»','12 МБ']]],features:['Журнал змін',[[components[0],'Вимкнено → увімкнено → вимкнено'],[components[1],'Вимкнено → увімкнено → вимкнено'],[components[2],'Увімкнено → вимкнено → увімкнено']]]},
 fields:[['count','Кількість програм'],['size','Сумарний розмір, МБ'],['enabled','Два увімкнені засоби (через кому)'],['disabled','Вимкнений засіб'],['restore','Що змінилося після відновлення?']],
 hint:'Порахуй три рядки. Для станів порівняй перше, друге й останнє значення в журналі.'},
 {title:'Звіт про встановлення прикладної програми',intro:'Відкрий журнал майстра. Запиши назву програми, джерело пакета, для чого вона потрібна і як видно, що встановлення вдалося. Додай короткий висновок про різницю між отриманим пакетом і робочою програмою.',
 data:{wizard:['Журнал майстра',[['Програма','Recuva'],['Джерело','Офіційна сторінка видавця'],['Призначення','Пошук і спроба відновлення випадково видалених файлів'],['Після встановлення','Є запис у списку програм; навчальне вікно відкривається']]]},
 fields:[['name','Назва програми'],['source','Звідки отримано пакет?'],['purpose','Призначення програми'],['proof','Ознака успішного встановлення'],['difference','Чим пакет відрізняється від установленої програми?']],
 hint:'У журналі є і назва джерела, і результат. Не плутай запис у списку програм із файлом у папці «Завантаження».'}
];
const norm=x=>String(x??'').normalize('NFKC').trim().toLowerCase().replace(/\s+/g,' ');
function criteria(i,d){
 const r=(ok,label,fix)=>({ok,label,fix});
 const n=k=>norm(d[k]);
 if(i===0)return [
  r(/^3(?: програм\p{L}*)?$/u.test(n('count')),'Кількість правильна.','Перелічи рядки у «Програми та засоби».'),
  r(/^72(?: ?(?:мб|mb))?$/.test(n('size')),'Розміри додано правильно.','Додай три розміри в МБ.'),
  r(/tftp/.test(n('enabled'))&&/tcp\s*\/\s*ip/.test(n('enabled'))&&!/xps/.test(n('enabled')),'Обидва ввімкнені засоби записано.','Знайди два рядки, у яких перша зміна — з вимкненого на увімкнений.'),
  r(/xps/.test(n('disabled'))&&!/tftp|tcp/.test(n('disabled')),'Вимкнений засіб на місці.','Знайди засіб, що після підтвердження був вимкнений.'),
  r(/початков|поверн|відновл/.test(n('restore'))&&n('restore').split(' ').length>=4,'Пояснено повернення до попереднього стану.','Порівняй стан компонентів до зміни й після відновлення.')
 ];
 return [
  r(/^recuva$/.test(n('name')),'Назва програми збігається.','Перенеси назву з першого рядка журналу.'),
  r(/офіційн|ccleaner|виробник|видав/.test(n('source'))&&!/сторон|реклам/.test(n('source')),'Указано джерело програми.','Поглянь на рядок «Джерело».'),
  r(/віднов/.test(n('purpose'))&&/файл|дані|даних/.test(n('purpose')),'Призначення описано.','Запиши, що програма допомагає відновлювати.'),
  r(/спис|запус|відкр/.test(n('proof'))&&n('proof').split(' ').length>=3,'Зазначено результат із журналу.','Запиши, що стало видно після встановлення або запуску.'),
  r(/встанов|інстал|установ/.test(n('difference'))&&/пакет|файл/.test(n('difference'))&&n('difference').split(' ').length>=6,'Є пояснення про пакет і встановлення.','Одним реченням порівняй призначення файла-пакета та готової до запуску програми.')
 ];
}
for(const el of [...$('practice').children])if(el.id!=='practice-pager'&&!el.matches('.eyebrow,.adventure-footer'))el.remove();
$('practice-pager').insertAdjacentHTML('beforebegin','<h2 tabindex="-1">Практика: оформи результати роботи</h2><p class="note"><b>Два практичні завдання.</b> Почни з будь-якого. Для підсумкової оцінки потрібні обидва. Усе виконується в браузері. Дані бери з навчальних вікон, а не зі свого пристрою.</p><p>Кожна робота дає половину бала за практику. Межа за спробами: 100%, 70%, 40%. Кнопка оцінюваної підказки віднімає 10 відсоткових пунктів. Пояснення своїми словами перевіряються орієнтовно.</p><div class="practice-choices" role="group" aria-label="Обери практичне завдання">'+work.map((_,i)=>'<button type="button" class="navbtn" data-practice-go="'+i+'" aria-controls="practical-task-'+(i+1)+'">Практичне завдання '+(i+1)+'</button>').join('')+'</div>'+work.map((w,i)=>
 '<article class="lw-panel city-practice-window" id="practical-task-'+(i+1)+'" data-practice-card="'+i+'" hidden><h3>'+w.title+'</h3><p>'+w.intro+'</p><details><summary>Критерії перевірки</summary><ul>'+w.fields.map(([,label])=>'<li>'+label+'</li>').join('')+'</ul></details><div class="g9-lab"><div class="actions">'+Object.entries(w.data).map(([k,[label]])=>'<button class="navbtn" type="button" aria-pressed="false" data-read="'+k+'">'+label+'</button>').join('')+'</div><div class="os-screen" data-read-screen aria-live="polite">Відкрий навчальне вікно.</div></div><div class="os-fields">'+w.fields.map(([k,label])=>'<label class="practice-field">'+label+'<textarea data-field="'+k+'" rows="2" maxlength="360"></textarea></label>').join('')+'</div><div class="practice-actions actions"><button type="button" class="navbtn" data-hint>Підказка (−10 в. п.)</button><button type="button" class="navbtn" data-download>Завантажити роботу</button><button type="button" class="btn" data-check>Перевірити матеріал</button></div><p class="note" data-hint-text role="status" hidden>'+w.hint+'</p><p class="practice-score" data-job-score></p><div class="note" data-job-feedback role="status" hidden></div></article>').join(''));
const jobs=[...document.querySelectorAll('[data-practice-card]')],choices=[...document.querySelectorAll('[data-practice-go]')];
const qs=(p,k)=>p.querySelector('[data-'+k+']');
function fill(p,j){
 const locked=j.attempts>=3||j.best===100;
 p.querySelectorAll('[data-field]').forEach(f=>{f.value=j.draft[f.dataset.field]??'';f.disabled=locked;});
 qs(p,'check').disabled=locked;qs(p,'hint').disabled=locked||j.hint;qs(p,'hint-text').hidden=!j.hint;
 qs(p,'job-score').textContent=(j.best===null?'Ще не перевірено':'Найкращий результат: '+j.best+'%')+' · Спроб: '+j.attempts+'/3';
 const f=qs(p,'job-feedback');f.replaceChildren();f.hidden=!j.feedback.length;
 if(j.feedback.length){const list=E('ul','',f);j.feedback.forEach(t=>E('li',t,list));}
}
jobs.forEach((p,i)=>{
 const j=s.jobs[i],w=work[i];fill(p,j);
 const readers=[...p.querySelectorAll('[data-read]')];
 readers.forEach(b=>b.onclick=()=>{readers.forEach(x=>x.setAttribute('aria-pressed',String(x===b)));screen(qs(p,'read-screen'),...w.data[b.dataset.read]);});
 p.addEventListener('input',e=>{const k=e.target.dataset.field;if(k){j.draft[k]=e.target.value.slice(0,360);save();}});
 qs(p,'hint').onclick=()=>{j.hint=true;save();fill(p,j);};
 qs(p,'download').onclick=()=>{
  const body=[w.title,...w.fields.map(([k,label])=>label+': '+(j.draft[k]||'—'))].join('\n\n');
  const u=URL.createObjectURL(new Blob([body],{type:'text/plain;charset=utf-8'}));const a=E('a','',document.body);
  a.href=u;a.download='cyfropomich-03-practice-'+(i+1)+'.txt';a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),1500);
 };
 qs(p,'check').onclick=()=>{
  if(!Object.values(j.draft).some(v=>norm(v))){qs(p,'job-feedback').hidden=false;qs(p,'job-feedback').textContent='Спочатку заповни поля. Спробу не витрачено.';return;}
  const result=criteria(i,j.draft),bad=result.find(x=>!x.ok);
  if(!app.job(i,result))return;
  fill(p,j);score();dispatch('feedback',{stage:'practice',item:i,status:bad?'error':'success',message:bad?.fix||'Матеріал пройшов перевірку.'});
 };
});
let practiceReady=false;
const pnav=A.pager($('practice-pager'),{count:jobs.length,index:s.practicePage,previousLabel:'Попередня практична робота',nextLabel:'Наступна практична робота',change(i){
 jobs.forEach((p,j)=>p.hidden=j!==i);choices.forEach((p,j)=>p.setAttribute('aria-pressed',String(j===i)));
 s.practicePage=i;save();dispatch('stage','practice');
 if(practiceReady){const h=jobs[i].querySelector('h3');h.tabIndex=-1;h.focus();}
 practiceReady=true;
}});
choices.forEach((b,i)=>b.onclick=()=>{if(b.getAttribute('aria-pressed')!=='true')pnav.go(i);});
A.theory($('theory-reference'),{index:s.theoryPage,onPage(i){s.theoryPage=i;save();}});
boot();
})();
