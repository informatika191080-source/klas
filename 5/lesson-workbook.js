/* Lesson sections share the existing mission's route, simulator and save keys. */
(function(){
'use strict';
const units=window.CyfroUnits;
const cityUnits=['networks','networks','communication-hub','download-rescue','web-search','web-search','networks','communication-hub'];
const routes=[...Object.keys(units).filter(x=>x!=='networks'),...cityUnits.map((_,i)=>'city/'+(i+1))];
const tabs=['Теорія','Симулятор','Завдання','Тест','Результат'];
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
const unitFor=id=>units[cityUnits[Number(id.split('/')[1])-1]||id];
const prefix='cyfropomich5_workbook_v1/';
const ram=new Map();
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const bound=(n,max)=>Number.isInteger(n)&&n>=0&&n<=max?n:0;
const fresh=()=>({layout:2,tab:0,card:0,seen:[],jobs:[0,1].map(()=>({choices:[-1,-1],attempts:0,best:null,hint:false,file:'',note:''})),answers:[],begun:false,sim:null});
function clean(id,value){
 const s=fresh(),x=value||{},u=unitFor(id);const oldTab=bound(x.tab,5);s.tab=x.layout===2?bound(x.tab,4):oldTab===1?0:Math.max(0,oldTab-1);s.card=bound(x.card,u.cards.length-1);s.seen=Array.isArray(x.seen)&&x.seen.includes(0)?[0]:[];
 s.begun=x.begun===true;s.answers=(Array.isArray(x.answers)?x.answers:[]).slice(0,12).filter(n=>Number.isInteger(n)&&n>=0&&n<3);
 s.sim=Number.isInteger(x.sim)&&x.sim>=0&&x.sim<=100?x.sim:null;
 s.jobs.forEach((j,i)=>{const a=x.jobs?.[i]||{};j.choices=j.choices.map((_,k)=>[0,1,2].includes(a.choices?.[k])?a.choices[k]:-1);j.attempts=bound(a.attempts,3);j.best=j.attempts&&Number.isInteger(a.best)?Math.min(100,Math.max(0,a.best)):null;j.note=typeof a.note==='string'?a.note.slice(0,1200):'';j.hint=a.hint===true;j.file=typeof a.file==='string'?a.file.slice(0,140):'';});return s;
}
function get(id){if(!ram.has(id)){let v;try{v=JSON.parse(localStorage.getItem(prefix+id));}catch{}ram.set(id,clean(id,v));}return ram.get(id);}
function save(id){try{localStorage.setItem(prefix+id,JSON.stringify(get(id)));}catch{}}
function snapshot(){return Object.fromEntries(routes.filter(id=>{try{return ram.has(id)||localStorage.getItem(prefix+id)!==null;}catch{return ram.has(id);}}).map(id=>[id,get(id)]));}
function reset(){ram.clear();for(const id of routes)try{localStorage.removeItem(prefix+id);}catch{}}
function restore(data){reset();for(const id of routes)if(data?.[id]){ram.set(id,clean(id,data[id]));save(id);}}
function simStatus(id){
 const progress=window.CyfroProgress;
 if(progress){
  const city=id.startsWith('city/'),index=city?Number(id.slice(5))-1:0;
  let entry;if(city)entry=progress.cityEntry('',index,state);
  else{const def=window.CyfroAcademy.catalog().find(x=>x.id===id);let raw;try{raw=JSON.parse(localStorage.getItem(def.storageKey));}catch{}entry=progress.lessonEntry(def,raw,window.CyfroReplay?.completed(id)?{stage:3,finished:true}:null);}
  return {part:entry.done/entry.total,done:entry.completed,errors:entry.errors};
 }
 if(id.startsWith('city/')){const i=Number(id.slice(5))-1;const result=[0,1,2].map(j=>state.results[(i+1)+'-'+j]);const done=result.filter(x=>typeof x==='boolean').length;return {part:done/3,errors:result.filter(x=>x===false).length,done:done===3};}
 const st=window.CyfroAcademy.lessonStatus(id);return {part:st.finished?1:st.stage/3,done:st.finished,errors:st.errors};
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
function grade(id,s=get(id)){
 const u=unitFor(id),sim=simStatus(id);
 const sp=s.sim??(sim.part?Math.round(sim.part*Math.max(40,100-10*sim.errors)):null);
 const pp=s.jobs.some(x=>x.best!==null)?s.jobs.reduce((a,j)=>a+(j.best??0),0)/2:null;
 const correct=s.answers.reduce((a,v,i)=>a+Number(v===question(u,i).answer),0);
 const tp=s.answers.length?100*correct/12:null,raw=(pp??0)*.5+(sp??0)*.2+(tp??0)*.3;
 return {p:pp,s:sp,t:tp,correct,pct:Math.round(raw),mark:Math.max(1,Math.round(raw*12/100)),final:s.jobs.every(j=>j.best!==null)&&sim.done&&s.answers.length===12};
}
function remaining(id,s=get(id)){
 const pending=[];
 const jobs=s.jobs.filter(j=>j.best===null).length;
 if(jobs)pending.push(jobs===2?'дві практичні роботи':'одну практичну роботу');
 if(!simStatus(id).done)pending.push('симулятор');
 if(s.answers.length<12)pending.push('тест ('+s.answers.length+' із 12 відповідей)');
 return pending;
}
function scoreRows(){return Object.keys(snapshot()).map(id=>{const g=grade(id);return [id.startsWith('city/')?'Міська заявка '+id.slice(5):units[id].title,g.p??'—',g.s??'—',g.t===null?'—':Math.round(g.t),g.pct,g.mark,g.final?'Підсумкова':'Поточна'];});}
function bar(id){const g=grade(id),pending=remaining(id),fmt=x=>x===null?'—':Math.round(x)+'%';return '<div class="lw-score" aria-live="polite"><strong>'+(g.final?'Підсумкова':'Поточна')+' оцінка за пригоду: '+g.mark+' ('+g.pct+'%)</strong><span>Практика 50%: '+fmt(g.p)+'</span><span>Симулятор 20%: '+fmt(g.s)+'</span><span>Тест 30%: '+fmt(g.t)+'</span><small>'+(pending.length?'Для підсумкової оцінки залишилося виконати: '+esc(pending.join(', '))+'. ':'Усі складники завершено. ')+(g.t!==null?'Тест: '+g.correct+' правильних відповідей із 12. ':'')+'Практика — дві роботи; симулятор — виконані етапи з урахуванням помилок (−10%, мінімум 40% за завершений симулятор).</small></div>';}
function btn(action,label,cls='navbtn',attrs=''){return '<button type="button" class="'+cls+'" data-lw="'+action+'" '+attrs+'>'+label+'</button>';}
function header(id){
 const u=unitFor(id),s=get(id),done=[s.seen.includes(0),simStatus(id).done,s.jobs.every(j=>j.best!==null),s.answers.length===12,grade(id).final];
 if(id==='learning-resources'){
 const completed=done.slice(0,4).filter(Boolean).length;
 const cards=[{i:0,label:'Теорія',icon:'📖',detail:'Дізнайся нове',tone:'blue'},{i:1,label:'Симулятор',icon:'🎮',detail:'20% оцінки',tone:'violet'},{i:3,label:'Тест',icon:'📋',detail:'30% оцінки',tone:'teal'},{i:2,label:'Практична робота',icon:'💻',detail:'50% оцінки',tone:'orange'}];
 const robot='<svg class="city-bip" viewBox="0 0 180 190" role="img" aria-label="Біп"><defs><linearGradient id="bip-shell" x2="1" y2="1"><stop stop-color="#fff"/><stop offset=".55" stop-color="#dceaff"/><stop offset="1" stop-color="#739ce1"/></linearGradient><linearGradient id="bip-glass" x2="0" y2="1"><stop stop-color="#163e83"/><stop offset="1" stop-color="#061b42"/></linearGradient></defs><ellipse cx="90" cy="180" rx="68" ry="8" fill="#244c9926"/><path d="M89 33V13" stroke="#61b7e9" stroke-width="7" stroke-linecap="round"/><circle cx="89" cy="10" r="9" fill="#ffc547" stroke="#fff" stroke-width="2"/><rect x="15" y="55" width="28" height="45" rx="14" fill="#168dcc"/><rect x="137" y="55" width="28" height="45" rx="14" fill="#168dcc"/><rect x="28" y="29" width="124" height="91" rx="37" fill="url(#bip-shell)" stroke="#fff" stroke-width="3"/><rect x="40" y="42" width="100" height="65" rx="26" fill="url(#bip-glass)"/><path d="M56 73q10-19 21 0m26 0q10-19 21 0M78 87q12 13 24 0" fill="none" stroke="#39f4e7" stroke-width="5" stroke-linecap="round"/><path d="M57 127q-29 2-27 27m92-27q30-6 35-30" fill="none" stroke="#3175ca" stroke-width="13" stroke-linecap="round"/><rect x="56" y="119" width="68" height="49" rx="20" fill="url(#bip-shell)"/><rect x="72" y="129" width="36" height="24" rx="8" fill="#0e3475"/><path d="M79 135v10h8v-10m6 10v-10h8v10" fill="none" stroke="#42f7eb" stroke-width="3"/><rect x="50" y="158" width="34" height="19" rx="10" fill="#2866ba"/><rect x="96" y="158" width="34" height="19" rx="10" fill="#2866ba"/></svg>';
 return '<section class="lw-header city-dashboard" data-design-preview="digital-city"><div class="city-crumb">⌂　5 клас　›　Мережі та інтернет</div><div class="lw-hero"><div class="city-hero-copy"><small>Цифрова пригода</small><h1>'+esc(u.title)+'</h1><p>'+esc(u.goal)+'</p></div><div class="city-hero-art" aria-hidden="true"><span>🌐</span><span>💻</span><span>📚</span></div></div><div class="city-intro">'+robot+'<div class="city-speech"><strong>ЦифроПоміч</strong><p>Привіт! Разом відкриємо світ корисних освітніх ресурсів в інтернеті.</p></div><div class="city-progress"><strong>Твій поступ у місії</strong><div class="city-progress-line"><progress max="4" value="'+completed+'"></progress><b>'+completed*25+'%</b></div><small>'+completed+' із 4 навчальних блоків завершено</small></div></div><nav class="lw-tabs city-cards" aria-label="Розділи пригоди">'+cards.map(c=>'<button type="button" class="navbtn city-card '+c.tone+'" data-lw="tab'+c.i+'" '+(s.tab===c.i?'aria-current="page"':'')+'><span class="city-card-icon" aria-hidden="true">'+c.icon+'</span><strong>'+c.label+'</strong><span>'+c.detail+'</span><small class="city-status">'+(done[c.i]?'✓ Виконано':'Потрібно виконати')+'</small><span class="city-card-action">'+(done[c.i]?'Переглянути':'Відкрити')+'</span></button>').join('')+'</nav><div data-lw-score>'+bar(id)+'</div><div class="city-result-link">'+btn('tab4','Результат і досягнення','navbtn',s.tab===4?'aria-current="page"':'')+'</div></section>';
 }
 return '<section class="lw-header"'+(id==='learning-resources'?' data-design-preview="digital-city"':'')+'><div class="lw-hero"><button class="navbtn" data-go="'+(id.startsWith('city/')?'home':'academy')+'">← До пригод</button><small>5 клас · '+done.filter(Boolean).length+' із 5 розділів</small><h1>'+esc(u.title)+'</h1><p>'+esc(u.goal)+'</p></div><div data-lw-score>'+bar(id)+'</div><nav class="lw-tabs" aria-label="Розділи пригоди">'+tabs.map((t,i)=>btn('tab'+i,(done[i]?'✓ ':'')+(i+1)+'. '+t,'navbtn',s.tab===i?'aria-current="page"':'')).join('')+'</nav></section>';
}
const icons={
 'digital-class':['🔌','🚲','🌧️','📏','🔵','↔️'],objects:['🧩','🎛️','🖱️','📂','🧰','⌨️'],messages:['✉️','👁️','🔊','👆','📺','💡'],
 'data-processes':['📊','📤','📡','📥','💾','⚙️'],networks:['🖧','🏫','🌍','🏷️','🖥️','🔐'],'web-search':['📄','🕸️','🌐','🔗','🔎','🖼️'],
 'media-detective':['📰','📅','💭','⏱️','📜','⚖️'],'download-rescue':['✂️','📋','🖼️','📥','🚫','©️'],'communication-hub':['✉️','💬','🎥','📌','🤝','🛡️'],
 'learning-resources':['📚','📖','🔤','🏛️','🧪','🏆'],'slide-studio':['📣','🧰','🖼️','🏁','▦','🎨','🗂️','👓','📝','▶️']
};
function diagram(id,title,example){const key=Object.keys(units).find(k=>units[k]===unitFor(id)),index=units[key].cards.findIndex(c=>c[0]===title);return '<div class="lw-illustration" role="img" aria-label="Схема: '+esc(title)+'; приклад: '+esc(example)+'"><span class="lw-illustration-icon" aria-hidden="true">'+icons[key][index]+'</span><strong>'+esc(title)+'</strong><span class="lw-illustration-arrow" aria-hidden="true">↓</span><span class="lw-illustration-example">'+esc(example)+'</span></div>';}
function theory(id){const s=get(id),u=unitFor(id),[title,body,example]=u.cards[s.card];return '<section class="lw-card"><figure>'+diagram(id,title,example)+'</figure><article><small>Картка '+(s.card+1)+' із '+u.cards.length+'</small><h2>'+esc(title)+'</h2><p>'+esc(body)+'</p>'+pager('card',s.card,u.cards.length)+'</article></section>';}
function pager(type,index,num){return '<div class="lw-pager">'+btn(type+'-', '←','navbtn','aria-label="Попередня картка" '+(!index?'disabled':''))+'<span>'+Array.from({length:num},(_,i)=>'<i class="'+(i===index?'current':'')+'"></i>').join('')+'</span>'+btn(type+'+','→','btn','aria-label="Наступна картка" '+(index===num-1?'disabled':''))+'</div>';}
function practice(id){const s=get(id),u=unitFor(id);return '<p>Виконуй обидві роботи на сайті. Кожна дає половину результату за практику. Спроби мають вагу 100%, 70% і 40%; підказка зменшує результат наступної перевірки на 10 відсоткових пунктів.</p><div class="lw-grid">'+u.tasks.map(([name,desc,fields],i)=>{
 const job=s.jobs[i],locked=job.attempts>=3||job.best===100;
 return '<article class="lw-panel"><small>Робота '+(i+1)+' із 2</small><h2>'+esc(name)+'</h2><p>'+esc(desc)+'</p>'+(id==='slide-studio'?btn('tab1','Відкрити редактор слайдів'):'')+'<details><summary>Критерії перевірки</summary><p>'+esc(fields.map(f=>f[0]).join('; '))+'. Кожне правильне рішення дає половину результату за цю роботу.</p></details>'+fields.map(([label,options],k)=>{const order=(i+k)%2?[2,0,1]:[1,2,0];return '<label>'+esc(label)+'<select data-job="'+i+'" data-field="'+k+'" '+(locked?'disabled':'')+'><option value="-1">Обери відповідь</option>'+order.map(n=>'<option value="'+n+'" '+(job.choices[k]===n?'selected':'')+'>'+esc(options[n])+'</option>').join('')+'</select></label>';}).join('')+'<label>Мій висновок<textarea data-lw-note="'+i+'" maxlength="1200" rows="3" placeholder="Як перевірив свій результат?">'+esc(job.note)+'</textarea></label><p>'+(job.best===null?'Ще не перевірено':'Найкращий результат: '+job.best+'%')+' · Спроб: '+job.attempts+'/3</p>'+btn('hint'+i,'Підказка (−10%)','navbtn',locked?'disabled':'')+(job.hint?'<p>'+esc(u.steps[i?3:1])+'</p>':'')+btn('submit'+i,'Перевірити роботу','btn',locked?'disabled':'')+'<p role="status" data-job-note="'+i+'"></p></article>';}).join('')+'</div>';}
function quiz(id){const s=get(id),u=unitFor(id),n=s.answers.length;
 if(!s.begun)return '<section class="lw-panel lw-center"><h2>Тест · 12 запитань</h2><p>Тест дає 30% оцінки за пригоду. Кожна правильна відповідь дає один бал із 12. Зараховується перша відповідь на кожне питання.</p>'+btn('begin','Почати тест →','btn')+'</section>';
 if(n===12)return '<section class="lw-panel"><h2>Тест завершено · '+grade(id).correct+' із 12</h2><details><summary>Розібрати відповіді</summary>'+s.answers.map((v,i)=>{const q=question(u,i);return '<p><b>'+(v===q.answer?'✓':'✗')+' '+esc(q.prompt)+'</b><br>Твоя відповідь: '+esc(q.choices[v])+'. Правильна відповідь: '+esc(q.choices[q.answer])+'.</p>';}).join('')+'</details></section>';
 const q=question(u,n);return '<section class="lw-panel"><small>Запитання '+(n+1)+' із 12</small><h2>'+esc(q.prompt)+'</h2><div class="lw-answers">'+q.choices.map((v,i)=>btn('answer'+n+'-'+i,esc(v))).join('')+'</div></section>';
}
function outcome(id){const g=grade(id),s=get(id),u=unitFor(id),level=g.mark<=3?'початковий':g.mark<=6?'середній':g.mark<=9?'достатній':'високий';const labels=['Працює з інформацією, даними, моделями','Створює інформаційні продукти','Працює в цифровому середовищі','Безпечно та відповідально працює з інформаційними технологіями'];return '<section class="lw-panel"><h2>Результат пригоди: '+(g.final?g.mark+' із 12 балів':'поточний '+g.mark+' із 12 балів')+'</h2><p>Рівень: <b>'+level+'</b>. '+(g.final?'Усі три складники виконано.':'Для підсумкової оцінки залишилося виконати: '+esc(remaining(id,s).join(', '))+'.')+'</p><p>Практика: '+(g.p===null?'не виконано':Math.round(g.p)+'%')+' × 50%; симулятор: '+(g.s===null?'не виконано':Math.round(g.s)+'%')+' × 20%; тест: '+(g.t===null?'не виконано':Math.round(g.t)+'%')+' × 30%. Разом: '+g.pct+'%.</p><h3>Що вже вдалося</h3><ul><li>Практика: '+s.jobs.filter(j=>j.best!==null).length+' із 2 робіт перевірено.</li><li>Симулятор: '+(simStatus(id).done?'усі етапи виконано':'ще є невиконані етапи')+'.</li><li>Тест: '+s.answers.length+' із 12 відповідей, '+g.correct+' правильних.</li></ul><h3>Орієнтири 12-бальної шкали НУШ</h3><ul><li><b>1–3, початковий:</b> розпізнає окремі поняття та виконує прості дії зі зразком і допомогою.</li><li><b>4–6, середній:</b> відтворює основні дії, виконує типові завдання за інструкцією, пояснює вибір із підтримкою.</li><li><b>7–9, достатній:</b> застосовує знання самостійно, добирає спосіб дії й перевіряє результат.</li><li><b>10–12, високий:</b> обґрунтовує рішення, переносить знання в нову ситуацію та вдосконалює результат.</li></ul><details><summary>Групи результатів інформатичної галузі</summary><ul>'+labels.map(x=>'<li>'+x+'</li>').join('')+'</ul><p>Учитель співвідносить конкретну роботу з відповідними групами результатів.</p></details><small>Відсотки 50/20/30 та автоматичний перерахунок у бали — правила цієї пригоди. Офіційне оцінювання вчитель здійснює за критеріями МОН, <a href="https://mon.gov.ua/npa/pro-zatverdzhennia-rekomendatsii-shchodo-otsiniuvannia-rezultativ-navchannia" target="_blank" rel="noopener noreferrer">наказ від 02.08.2024 № 1093</a>, додаток 2, з урахуванням навчальної діяльності.</small></section>';}
function footer(id){const i=get(id).tab;return '<nav class="lw-foot" aria-label="Перехід між розділами">'+(i?btn('tab'+(i-1),'← '+tabs[i-1]):'<span></span>')+(i<4?btn('tab'+(i+1),tabs[i+1]+' →','btn'):'<button class="btn" data-go="academy">До пригод →</button>')+'</nav>';}
function view(id){const s=get(id);return '<main class="panel stage lw-page">'+header(id)+[theory,null,practice,quiz,outcome][s.tab](id)+footer(id)+'</main>';}
function mark(id){const s=get(id),u=unitFor(id),t=s.tab;if((t===0&&s.card===u.cards.length-1)&&!s.seen.includes(t)){s.seen.push(t);save(id);}}
window.addEventListener?.('storage',e=>{if(e.key===null)ram.clear();else if(e.key.startsWith(prefix))ram.delete(e.key.slice(prefix.length));if(typeof state!=='undefined'&&state.screen==='report')window.CyfroProgress?.refresh();});
function bind(id){
 const main=document.querySelector('main.stage');if(!main)return;
 const s=get(id),u=unitFor(id);
 if(s.tab===1){main.insertAdjacentHTML('afterbegin',header(id));main.insertAdjacentHTML('beforeend',footer(id));main.querySelectorAll('.lw-header [data-go],.lw-foot [data-go]').forEach(b=>b.onclick=()=>go(b.dataset.go));}
 else window.CyfroMission={title:u.title,help:()=>[u.cards[s.card][1],'','Відкрий критерії роботи та заповни обидва поля.','Обери відповідь на поточне запитання.','Переглянь результати та критерії оцінювання.'][s.tab],branches:()=>[],locate:()=>main.querySelector('h2')?.scrollIntoView({block:'center'})};
 function redraw(){save(id);render();const h=document.querySelector('.lw-card h2,.lw-panel h2,.lw-header h1');if(h){h.tabIndex=-1;h.focus({preventScroll:true});}}
 let lastScore;
 function sync(){if(!main.isConnected)return;const sim=simStatus(id);if(sim.done&&s.sim===null){s.sim=Math.round(Math.max(40,100-10*sim.errors));save(id);}const box=main.querySelector('[data-lw-score]');if(box){const html=bar(id);if(lastScore!==html){lastScore=html;box.innerHTML=html;}}if(id==='learning-resources'){const flags=[s.seen.includes(0),sim.done,s.jobs.every(j=>j.best!==null),s.answers.length===12],n=flags.filter(Boolean).length;const progress=main.querySelector('.city-progress progress'),value=main.querySelector('.city-progress-line b'),caption=main.querySelector('.city-progress small');if(progress&&progress.value!==n)progress.value=n;if(value&&value.textContent!==n*25+'%')value.textContent=n*25+'%';const label=n+' із 4 навчальних блоків завершено';if(caption&&caption.textContent!==label)caption.textContent=label;main.querySelectorAll('.city-card').forEach(card=>{const i=Number(card.dataset.lw.slice(3)),status=card.querySelector('.city-status'),action=card.querySelector('.city-card-action'),statusText=flags[i]?'✓ Виконано':'Потрібно виконати',actionText=flags[i]?'Переглянути':'Відкрити';if(status&&status.textContent!==statusText)status.textContent=statusText;if(action&&action.textContent!==actionText)action.textContent=actionText;});}}
 sync();
 if(s.tab===1){const observer=new MutationObserver(sync);observer.observe(main,{childList:true,subtree:true});const dispose=window.CyfroLessonDispose;window.CyfroLessonDispose=()=>{observer.disconnect();dispose?.();};}
 main.addEventListener('input',e=>{if(e.target.matches('[data-lw-note]')){s.jobs[+e.target.dataset.lwNote].note=e.target.value;save(id);}});
 main.addEventListener('change',e=>{if(e.target.matches('select[data-job]')){s.jobs[+e.target.dataset.job].choices[+e.target.dataset.field]=+e.target.value;save(id);}});
 main.addEventListener('click',async e=>{
  const b=e.target.closest('[data-lw]');if(!b||!main.contains(b))return;const a=b.dataset.lw;
  if(a.startsWith('tab')){s.tab=+a.slice(3);mark(id);redraw();return;}
  if(a.startsWith('card')){const v=a.slice(4);s.card=Math.max(0,Math.min(u.cards.length-1,v==='+'?s.card+1:v==='-'?s.card-1:Number(v)));mark(id);redraw();return;}
  if(a==='begin'){s.begun=true;redraw();return;}
  if(a.startsWith('answer')){const [n,v]=a.slice(6).split('-').map(Number);if(s.answers.length===n){s.answers.push(v);redraw();}return;}
  if(a.startsWith('hint')){const j=+a.slice(4);s.jobs[j].hint=true;save(id);b.disabled=true;b.insertAdjacentHTML('afterend','<p>'+esc(u.steps[j?3:1])+'</p>');return;}
  if(!a.startsWith('submit'))return;
  const i=+a.slice(6),job=s.jobs[i],note=main.querySelector('[data-job-note="'+i+'"]');if(job.attempts>=3||job.best===100)return;
  if(id==='slide-studio'&&simStatus(id).part<(i?1:2/3)){note.textContent='Спочатку виконай відповідну частину роботи в редакторі слайдів на вкладці «Симулятор». Спробу не витрачено.';return;}
  if(job.choices.includes(-1)){note.textContent='Заповни обидва поля. Спробу збережено.';return;}
  let hits=job.choices.filter(n=>n===0).length,total=2,feedback='';
  const result=Math.max(0,Math.round(100*hits/total*[1,.7,.4][job.attempts])-(job.hint?10:0));job.attempts++;job.best=Math.max(job.best??0,result);redraw();const out=document.querySelector('[data-job-note="'+i+'"]');if(out)out.textContent=(hits===total?'Правильно! ':'Перевір: '+u.tasks[i][2].filter((_,k)=>job.choices[k]!==0).map(f=>f[0]).join(', ')+' ')+hits+' із '+total+' критеріїв. '+feedback;
 });
}
function report(){const entries=Object.keys(snapshot());if(!entries.length)return '';return '<details class="panel lw-report-summary"><summary>Оцінки за пригоди · 12-бальна шкала</summary><p class="tiny">Розгорни картку пригоди, щоб побачити складники оцінки та що залишилося виконати.</p><div class="lw-report-grid">'+entries.map(id=>'<details class="lw-report-item"><summary>'+esc(id.startsWith('city/')?'Міська заявка '+id.slice(5):units[id].title)+'<span>'+(grade(id).final?'Підсумкова':'Поточна')+' · '+grade(id).mark+'/12</span></summary>'+bar(id)+'</details>').join('')+'</div></details>';}
window.CyfroWorkbook={get,view,bind,reading:id=>routes.includes(id)&&get(id).tab!==1,restore,snapshot,reset,grade,report,question,scoreRows};
})();
