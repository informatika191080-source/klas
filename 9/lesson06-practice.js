'use strict';
window.CyfroReviewPractice06=({A,app,s,score,save,dispatch,n,btn})=>{
const $=id=>document.getElementById(id),host=$('practice'),footer=host.querySelector('.adventure-footer'),pagerHost=$('practice-pager');
const tasks=[
 ['Дослідник програмного забезпечення','Відкрий навчальний список установлених програм. Додай п’ять різних записів до таблиці. Зістав кожен із видом, призначенням і ціною з картки; познач, чи користуєшся. Висновок має розрізняти системні й прикладні програми.'],
 ['Чи запуститься програма?','Зістав чотири характеристики ПК із системними вимогами. Додай результати до звіту, зроби висновок і познач додаткові умови, які треба звірити перед встановленням.'],
 ['Що сталося з принтером?','Після оновлення Windows підключений і ввімкнений принтер не друкує. Пройди діагностику, віднови зв’язок із пристроєм і перевір пробну сторінку. Поясни, для чого потрібен драйвер.'],
 ['Обери правильну ліцензію','Прочитай умови чотирьох навчальних пакетів і зістав їх із моделями поширення. У звіті поясни, чому безплатне користування не дає автоматичного дозволу на копіювання.'],
 ['Безпечне встановлення','Оглянь пропозицію невідомого сайту. Відмовся від запуску, додай до звіту щонайменше три різні ризики й запропонуй легальне джерело. Нічого на пристрої не завантажується.'],
 ['Зроби комп’ютер доступнішим','У навчальному вікні збільш дрібний текст, полегши введення й зроби мовлення з відео читабельним. Перевір зміни у вікні, не чіпаючи системних налаштувань.']
];
const types=[['system','Системне ПЗ'],['app','Прикладне ПЗ'],['utility','Службова утиліта']];
const purposes=[['os','Керування ресурсами комп’ютера'],['web','Робота з вебсторінками'],['text','Редагування документів'],['art','Редагування растрових малюнків'],['zip','Архівування файлів'],['av','Відтворення відео й аудіо']];
const prices=[['paid','Платна ліцензія'],['free','Безплатне користування'],['included','У складі Windows']];
const apps=[
 ['win','Windows 11','Керує файлами, пам’яттю і пристроями. Ліцензію придбано.','system','os','paid'],
 ['chrome','Google Chrome','Відкриває вебсторінки. Безплатний для користувача.','app','web','free'],
 ['word','Microsoft Word','Створює документи. У цьому прикладі використовується платна ліцензія.','app','text','paid'],
 ['paint','Paint','Редагує растрові зображення. У цьому ПК доступний у складі Windows.','app','art','included'],
 ['zip','7-Zip','Розпаковує архіви. Безплатний. У цій роботі класифікуємо як службову утиліту.','utility','zip','free'],
 ['vlc','VLC','Відтворює аудіо та відео. Безплатний.','app','av','free']
];
const parameters=[['Операційна система','Windows 11','Windows 10 або 11'],['Оперативна пам’ять','8 ГБ','Щонайменше 4 ГБ'],['Вільне місце','20 ГБ','Щонайменше 12 ГБ'],['Архітектура','x64','x64']];
const printer=[
 ['devices','Відкрити список принтерів','ОС бачить «Atlas P110», але біля пристрою є попередження.'],
 ['queue','Перевірити стан і чергу','Принтер онлайн. У черзі є документ зі статусом «Помилка».'],
 ['driver','Відкрити властивості драйвера','Модель правильна. Драйвер несумісний після оновлення ОС.'],
 ['official','Перевірити пакет для Atlas P110','Навчальний пакет від виробника відповідає моделі та ОС.'],
 ['apply','Застосувати оновлення в симуляції','Драйвер відновлено. Для застосування змін потрібне перезавантаження.'],
 ['reboot','Перезапустити навчальний ПК','Принтер готовий. Тепер перевір друк.'],
 ['print','Надрукувати пробну сторінку','Пробну сторінку надруковано.']
];
const offers=[
 ['notes','Офлайн-нотатки','Для користування не треба платити; строк не обмежений.','free'],
 ['studio','Студія монтажу','Повні можливості рівно 30 днів, потім пробний доступ припиняється.','trial'],
 ['draw','Пакет креслень','Повне користування доступне тільки після купівлі ліцензії.','paid'],
 ['archive','Майстер архівів','Можна випробувати без кінцевої дати, але частину функцій відкриває тільки купівля.','share']
];
const license=[['paid','Комерційна'],['free','Freeware'],['share','Shareware'],['trial','Trial']];
const risks=[
 ['malware','Шкідливе ПЗ може потрапити на пристрій'],['data','Можливі витік даних або викрадення паролів'],
 ['files','Файли можуть бути пошкоджені або втрачені'],['license','Копія може порушувати умови ліцензії'],
 ['updates','Можуть бути недоступні надійні оновлення'],['none','Після вимкнення захисту джерело стає надійним']
];
const sources=[['official','Офіційний сайт розробника'],['store','Надійний магазин застосунків'],['alternative','Легальна безплатна альтернатива з офіційного джерела'],['unknown','Цей самий невідомий сайт']];
const mk=(p,tag,t,attrs={})=>n(tag,t,p,attrs);
const control=(p,t,f,cls=false)=>btn(p,t,f,cls);
const label=(opts,v)=>opts.find(x=>x[0]===v)?.[1]||'не зазначено';
const criterion=(ok,label,fix)=>({ok:!!ok,label,fix});
const list=(p,items)=>{const ul=mk(p,'ul',null);items.forEach(t=>mk(ul,'li',t));return ul;};
let active=s.practicePage||0;
const intro=mk(null,'p','Одне заняття — повторення й симулятор; друге — практичні кейси; третє — підсумкова самоперевірка. Усі шість вправ можна відкривати в будь-якому порядку.',{class:'note'});
host.querySelector('h2').textContent='Практика: шість робочих кейсів';
for(const x of [...host.children])if(x.tagName!=='H2'&&!x.classList.contains('eyebrow')&&x!==footer&&x!==pagerHost)x.remove();
pagerHost.before(intro);
const choices=mk(null,'div',null,{class:'practice-choices review06-actions',role:'group','aria-label':'Обери практичне завдання'});
pagerHost.before(choices);
const tabs=tasks.map((_,i)=>control(choices,'Завдання '+(i+1),()=>pager.go(i)));
const panels=tasks.map(([title,prompt],i)=>{
 const j=s.jobs[i],d=j.draft;
 const article=mk(null,'article',null,{class:'lw-panel city-practice-window review06-work','data-practice-card':i,id:'review06-task-'+i});pagerHost.before(article);
 const brief=mk(article,'section',null,{class:'guided-task-brief'});
 mk(brief,'small','Практика · '+(i+1)+' із 6');
 mk(brief,'h3',title);mk(brief,'p',prompt);
 const zone=mk(article,'div',null,{class:'review06-zone'});
 const status=mk(article,'p','',{class:'note review06-feedback',role:'status',tabindex:'-1'});
 const results=mk(article,'ul',null,{class:'review06-results'});
 const actions=mk(article,'div',null,{class:'actions review06-actions'});
 const criteria=[];
 let output=()=>[],ready=()=>true,details='';
 const set=(k,v)=>{d[k]=v;save();exportBtn.disabled=wordBtn.disabled=true;};
 const tell=(message)=>{status.textContent=message;status.focus({preventScroll:true});};
 const choose=(p,id,name,options)=>{
  const row=mk(p,'label',name,{class:'practice-field'}),select=mk(row,'select',null,{'data-review-field':id});
  [['','Обери'],...options].forEach(([value,text])=>mk(select,'option',text,{value}));
  select.value=d[id]??'';select.onchange=()=>set(id,select.value);return select;
 };
 const free=(p,id,name)=>{
  const row=mk(p,'label',name,{class:'practice-field'}),box=mk(row,'textarea',null,{rows:'2',maxlength:'500','data-review-field':id});
  box.value=typeof d[id]==='string'?d[id]:'';box.oninput=()=>set(id,box.value);return box;
 };
 const checkBy=(k,val,caption,tip)=>()=>criterion(d[k]===val,caption,tip);
 const full=t=>typeof t==='string'&&(t.match(/\p{L}{2,}/gu)||[]).length>=4;
 const heading=x=>mk(zone,'h4',x);
 if(i===0){
  let picked=Array.isArray(d.apps)?d.apps.filter(id=>apps.some(x=>x[0]===id)).slice(0,5):[];
  picked=[...new Set(picked)];
  heading('Інстальовані програми · навчальний ПК');
  const catalog=mk(zone,'div',null,{class:'review06-grid'});
  const table=mk(zone,'div',null,{class:'review06-grid',role:'group','aria-label':'Записи інвентаризації'});
  const usage=[['yes','Користуюся'],['no','Не користуюся']];
  function refresh(){table.replaceChildren();catalog.replaceChildren();
   apps.forEach(([key,name,info])=>{
    const card=mk(catalog,'section',null,{class:'practice-exchange'});
    mk(card,'strong',name);mk(card,'p',info);
    const b=control(card,picked.includes(key)?'Прибрати з реєстру':'Додати до реєстру',()=>{
     if(!picked.includes(key)&&picked.length===5){tell('У реєстрі вже п’ять програм. Спочатку приберіть один запис.');return;}
     picked=picked.includes(key)?picked.filter(x=>x!==key):[...picked,key];set('apps',picked);refresh();catalog.querySelector('[data-review-app="'+key+'"]').focus({preventScroll:true});
    });b.dataset.reviewApp=key;b.setAttribute('aria-label',b.textContent+': '+name);
   });
   picked.forEach(key=>{
    const a=apps.find(x=>x[0]===key),col=mk(table,'section',null,{class:'practice-exchange'});
    mk(col,'h4',a[1]);choose(col,key+'-type','Вид ПЗ',types);choose(col,key+'-use','Призначення',purposes);choose(col,key+'-price','Умови користування',prices);choose(col,key+'-mine','Чи користуєшся?',usage);
   });
  }
  refresh();
  const synth=free(zone,'synth','Висновок: чим відрізняється системне ПЗ від прикладного?');
  criteria.push(()=>criterion(picked.length===5,'У реєстрі п’ять різних програм.','Додай рівно п’ять різних програм.'));
  criteria.push(()=>criterion(picked.length===5&&picked.every(key=>d[key+'-type']===apps.find(x=>x[0]===key)[3]),'Види програм визначено.','Звір, що керує системою, що є утилітою, а що допомагає виконати роботу.'));
  criteria.push(()=>criterion(picked.length===5&&picked.every(key=>d[key+'-use']===apps.find(x=>x[0]===key)[4]),'Призначення звірено.','Прочитай описи програм у каталозі.'));
  criteria.push(()=>criterion(picked.length===5&&picked.every(key=>d[key+'-price']===apps.find(x=>x[0]===key)[5]&&d[key+'-mine']),'Умови користування й власні позначки внесено.','Звір платність із картками, познач власне користування.'));
  criteria.push(()=>criterion(full(synth.value),'Є висновок для перевірки вчителем.','Коротко поясни різницю між системним і прикладним ПЗ.'));
  ready=()=>picked.length===5&&picked.every(k=>d[k+'-type']&&d[k+'-use']&&d[k+'-price']&&d[k+'-mine'])&&full(synth.value);
  output=()=>['Назва | Вид ПЗ | Призначення | Ціна | Чи користуєшся?',...picked.map(k=>[apps.find(a=>a[0]===k)[1],label(types,d[k+'-type']),label(purposes,d[k+'-use']),label(prices,d[k+'-price']),label(usage,d[k+'-mine'])].join(' | ')),synth.value];
  details='Для кожного запису відкрий картку програми, а потім перенеси докази до реєстру.';
 }else if(i===1){
  heading('Картка ПК і вимоги програми');
  const grid=mk(zone,'div',null,{class:'review06-grid'});
  const checks=[['ok','Відповідає'],['bad','Не відповідає']];
  const conclusions=[['yes','Наведені вимоги виконано'],['no','Принаймні одна вимога не виконується']];
  parameters.forEach(([name,pc,need],k)=>{
   const card=mk(grid,'section',null,{class:'practice-exchange'});
   mk(card,'h4',name);mk(card,'p','ПК: '+pc+'. Програма: '+need+'.');
   choose(card,'req'+k,'Додати до звіту: '+name,checks);
   criteria.push(checkBy('req'+k,'ok',name+': звірено.','Окремо порівняй «'+pc+'» з вимогою «'+need+'».'));
  });
  choose(zone,'conclusion','Висновок щодо цього ПК',conclusions);
  const extra=free(zone,'extra','Що ще перевірити (якщо це зазначено в описі або потрібно перед установленням)?');
  criteria.push(checkBy('conclusion','yes','Висновок відповідає всім чотирьом вимогам.','У цій картці жодна з чотирьох вимог не порушена.'));
  criteria.push(()=>criterion(full(extra.value),'Додаткові перевірки зазначено для вчителя.','Згадай додаткові технічні вимоги та надійність джерела.'));
  ready=()=>parameters.every((_,k)=>d['req'+k])&&d.conclusion&&full(extra.value);
  output=()=>[...parameters.map(([k,v,w],i)=>k+': '+v+' / '+w+' · '+label(checks,d['req'+i])),label(conclusions,d.conclusion),extra.value];
  details='Порівнюй ОС, RAM, місце й архітектуру окремо. Після цього зроби висновок.';
 }else if(i===2){
  heading('Панель принтера Atlas P110 · симуляція');
  const actions=mk(zone,'div',null,{class:'actions review06-actions'}),log=mk(zone,'div',null,{class:'notice review06-log','aria-live':'polite'});
  let at=Number.isInteger(d.printer)&&d.printer>=0&&d.printer<=printer.length?d.printer:0;
  function logView(){
   log.replaceChildren();mk(log,'strong',at?'Журнал діагностики':'Черга друку: очікує перевірки');
   list(log,printer.slice(0,at).map(x=>x[2]));
  }
  printer.forEach(([key,title,result],k)=>{
   const b=control(actions,title,()=>{
    if(k>at){tell('Спочатку виконай попередній етап діагностики.');return;}
    if(k===at){at++;set('printer',at);logView();}
    tell(result);
   });b.dataset.reviewPrinter=key;
  });logView();
  const note=free(zone,'driver','Що робить драйвер?');
  criteria.push(()=>criterion(at>=3,'Пристрій, чергу та драйвер перевірено.','Почни зі списку принтерів, стану й властивостей драйвера.'));
  criteria.push(()=>criterion(at>=5,'Оновлення з надійного джерела застосовано в симуляції.','Перевір модель і джерело перед застосуванням.'));
  criteria.push(()=>criterion(at===7,'Пробний друк після перезапуску виконано.','Перезапусти навчальний ПК та перевір пробну сторінку.'));
  criteria.push(()=>criterion(full(note.value),'Пояснення збережено для перевірки вчителем.','Поясни роль драйвера своїми словами.'));
  ready=()=>at===7&&full(note.value);output=()=>[...printer.slice(0,at).map(x=>x[2]),note.value];
  details='Почни зі списку принтерів і стану черги. Не встановлюй драйвер без перевірки моделі.';
 }else if(i===3){
  heading('Чотири картки умов користування');
  const grid=mk(zone,'div',null,{class:'review06-grid'});
  for(const [k,name,info,expected] of offers){
   const p=mk(grid,'section',null,{class:'practice-exchange'});
   mk(p,'h4',name);mk(p,'p',info);choose(p,'lic-'+k,'Додати позначку для «'+name+'»',license);
   criteria.push(checkBy('lic-'+k,expected,name+': умови зіставлено.','Перечитай картку «'+name+'» і знайди ключове обмеження.'));
  }
  const why=free(zone,'license-why','Чому дозвіл користуватися не завжди означає дозвіл копіювати?');
  criteria.push(()=>criterion(full(why.value),'Є пояснення для вчителя.','Поясни, що саме визначають умови ліцензії.'));
  ready=()=>offers.every(([k])=>d['lic-'+k])&&full(why.value);
  output=()=>[...offers.map(([k,n])=>n+': '+label(license,d['lic-'+k])),why.value];
  details='У першій картці перевір оплату, далі відрізни строк проби від обмеження функцій.';
 }else if(i===4){
  heading('Пропозиція на невідомому сайті');
  const offer=mk(zone,'section',null,{class:'practice-exchange'});
  mk(offer,'strong','«Безплатна» копія платного редактора');
  mk(offer,'p','Видавець невідомий. Сайт просить вимкнути захист.');
  const reject=control(offer,'Відхилити пропозицію',()=>{set('reject',true);reject.disabled=true;tell('Пропозицію відхилено. Тепер додай до звіту ризики та джерело.');},true);
  reject.dataset.reviewReject='';reject.disabled=d.reject===true;
  heading('Підтвердь ризики у звіті');
  const listbox=mk(zone,'div',null,{class:'review06-risk'});
  risks.forEach(([k,txt])=>{
   const l=mk(listbox,'label',null),a=mk(l,'input',null,{type:'checkbox','data-review-risk':k});a.checked=d['risk-'+k]===true;
   l.append(document.createTextNode(txt));a.onchange=()=>set('risk-'+k,a.checked);
  });
  choose(zone,'source','Безпечний спосіб отримати програму',sources);
  const count=()=>risks.filter(([k])=>k!=='none'&&d['risk-'+k]===true).length;
  criteria.push(()=>criterion(d.reject,'Небезпечну пропозицію відхилено.','Не запускай файл із неперевіреного джерела.'));
  criteria.push(()=>criterion(count()>=3&&d['risk-none']!==true,'Ці три або більше позначених ризиків відповідають ситуації.','Вибери не менше трьох реальних ризиків; вимкнення захисту не робить сайт надійним.'));
  criteria.push(()=>criterion(['official','store','alternative'].includes(d.source),'Запропоновано легальне джерело.','Замість невідомого сайту обери офіційне джерело або легальну альтернативу.'));
  ready=()=>d.reject&&risks.some(([k])=>d['risk-'+k])&&d.source;
  output=()=>['Рішення: відхилити пропозицію',...risks.filter(([k])=>d['risk-'+k]).map(x=>x[1]),'Джерело: '+label(sources,d.source)];
  details='Якщо просять вимкнути захист, не запускай пакет. Запиши наслідки й обери надійне джерело.';
 }else{
  heading('Навчальні налаштування доступності');
  const tools=mk(zone,'div',null,{class:'actions review06-actions'});
  const preview=mk(zone,'section',null,{class:'practice-exchange review06-preview','aria-live':'polite'});
  const switches=[['text','Збільшити текст'],['input','Увімкнути екранну клавіатуру'],['caption','Увімкнути субтитри']];
  const nodes=[];
  function draw(){
   preview.replaceChildren();preview.dataset.larger=String(!!d.text);
   mk(preview,'p','Інструкція: збережи звіт і перевір читабельність.');
   mk(preview,'p',d.input?'Екранна клавіатура: А Б В Г · [пропуск]':'Введення: фізична клавіатура.');
   mk(preview,'p',d.caption?'Субтитри: «Починаємо перевірку звіту».':'Відео: репліка ще не відображається текстом.');
   nodes.forEach(([k,b])=>{b.setAttribute('aria-pressed',String(!!d[k]));b.classList.toggle('active',!!d[k]);});
  }
  switches.forEach(([k,t])=>{
   const b=control(tools,t,()=>{set(k,!d[k]);draw();});b.dataset.reviewAccess=k;nodes.push([k,b]);
  });draw();
  const notes=free(zone,'access-note','Поясни, для кого і чому допомагає кожна з трьох змін.');
  criteria.push(...switches.map(([k,t])=>()=>criterion(d[k],t+': застосовано.','Увімкни «'+t+'» і звір зміну в попередньому перегляді.')));
  criteria.push(()=>criterion(full(notes.value),'Пояснення збережено для вчителя.','Поясни зміни для читання, введення й сприйняття звуку.'));
  ready=()=>switches.some(([k])=>d[k])&&full(notes.value);
  output=()=>[...switches.map(([k,t])=>t+': '+(d[k]?'увімкнено':'не увімкнено')),notes.value];
  details='Зістав кожну потребу з окремою зміною й перевір, що видно у вікні.';
 }
 function summarize(){
  results.replaceChildren();mk(results,'li','Залікові перевірки: '+j.attempts+' із 3. Найкращий результат: '+A.value(j.best)+'.');
  j.feedback.forEach(t=>mk(results,'li',t));
 }
 const exportBtn=control(actions,'Зберегти звіт (.txt)',()=>{
  const text=['Урок №6 · Програмне забезпечення',title,'',...output()].join('\r\n');
  const u=URL.createObjectURL(new Blob(['\ufeff',text],{type:'text/plain;charset=utf-8'})),a=mk(document.body,'a',null,{href:u,download:'практика-06-'+(i+1)+'.txt'});
  a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),1000);
 });exportBtn.disabled=true;
 const wordBtn=control(actions,'Зберегти звіт (.docx)',()=>{
  const F=window.CyfroTextFormats07,data=output();
  const paragraph=(text,bold=false,size=12)=>({type:'p',text:String(text??''),bold,align:'left',size});
  const blocks=[paragraph('Урок №6 · Програмне забезпечення',true,16),paragraph(title,true)];
  if(i===0){
   const rows=data.slice(0,-1).map(value=>value.split(' | '));
   if(rows.length)blocks.push({type:'table',rows});
   blocks.push(paragraph(data.at(-1)));
  }else blocks.push(...data.map(value=>paragraph(value)));
  if(F)F.download(F.writers.docx(blocks),'практика-06-'+(i+1)+'.docx');
 });wordBtn.disabled=true;
 // Initial controls may draw before export is installed; changes are made only by pupil events.
 const submit=control(actions,'Перевірити звіт',()=>{
  if(!ready()){tell('Звіт ще не готовий: заповни обов’язкові поля та виконай дії. Спробу не витрачено.');return;}
  const c=criteria.map(f=>f());
  if(j.best!==100&&j.attempts<3){app.job(i,c);score();}
  summarize();exportBtn.disabled=wordBtn.disabled=false;
  const issue=c.find(x=>!x.ok),message=issue?issue.fix:'Усі перевірювані дії зараховано. Збережи звіт.';
  tell(message);dispatch('feedback',{stage:'practice',item:i,status:issue?'error':'success',message});
 },true);
 summarize();
 return {article,help:()=>[prompt,details,zone.querySelector('select,button,textarea,input')||submit]};
});
const pager=A.pager(pagerHost,{count:6,index:active,previousLabel:'Попереднє практичне завдання',nextLabel:'Наступне практичне завдання',change(i){
 active=i;s.practicePage=i;
 panels.forEach(({article},k)=>article.hidden=k!==i);
 tabs.forEach((b,k)=>{b.classList.toggle('active',i===k);b.setAttribute('aria-pressed',String(i===k));b.setAttribute('aria-controls',panels[k].article.id);});
 save();dispatch('rental',0);
}});
window.CyfroReviewPracticeHelp06=()=>panels[active].help();
};
