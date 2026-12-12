/* One local progress model for every registered lesson, page and downloadable report. */
(function(){
'use strict';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const obj=x=>x&&typeof x==='object'&&!Array.isArray(x)?x:{};
const num=x=>Math.max(0,Math.min(1000000,Math.trunc(Number(x)||0)));
const clamp=(x,max)=>Math.min(max,num(x));
const steps={
 'slide-studio':['Об’єкти слайда','Оформлення слайда','Фотовиставка улюбленців'],
 'learning-resources':['Ресурс під задачу','Підготовка й логічна розминка','Два досліди в моделі','Стаття, нотатки та джерела','Вода на Землі','Практична робота DOCX'],
 'communication-hub':['Засоби спілкування','Доброзичливе повідомлення','Ознаки інтернет-загроз','Аудиторія, згода й цифровий слід','Підтримка під час цькування','Дошка й коментар','Навчальна відеозустріч','Повідомлення вчителю'],
 'digital-class':['Безпечні дії','Предмети та явища','Властивості м’яча','Зміна положення'],
 'information-systems':['Запит до каси','Запис про бронювання','Електронний квиток'],
 'data-processes':['Запис даних','Джерело, канал і приймач','Нове оголошення','Збереження й оновлення табло','Носії повідомлень','Власна презентація'],
 objects:['Заливка та розмір','Текст і положення','Команди об’єкта'],
 messages:['Органи чуття','Зміст умовного знака','Поєднання способів','Два навчальні слайди'],
 'web-search':['Браузер, пошук та веб','Відома адреса й каталог','Уточнений запит','Перевірка результатів','Джерело зображення','Маршрут дослідника'],
 'media-detective':['Факт, думка та твердження','Автор, дата й докази','Незалежні джерела','Дата, реклама й енциклопедія','Походження зображення','Дослідницький лист'],
 'download-rescue':['Добути матеріали','Упорядкувати файли та перенести текст','Створити експонат']
};
const cityLabels=[['Права доступу до документа','Створити й відредагувати власну копію','Передати готову роботу'],['Перевірити мережу та дозволи','Надрукувати на спільному принтері','Відновити доступ і повторити друк'],['Помітити тривожні ознаки','Обрати безпечну пораду','Скласти план допомоги'],['Перевірити походження фото','Дослідити авторство та дозвіл','Скласти підпис за умовами автора'],['Уточнити мету пошуку','Виконати точний запит','Відхилити небезпечну вимогу сайту'],['Визначити, де залишилася сторінка','Знайти попередню вкладку','Повернути сторінку в тій самій вкладці'],['Знайти причину недоступності','Відновити доступ до папки','Передати зміни з належним дозволом'],['Помітити ознаки підозрілого листа','Скласти безпечний план','Діяти після відкриття вкладення']];
const names={new:'Ще не розпочато',active:'У процесі',done:'Завершено'};
function lessonEntry(def,raw,achievement){const s=obj(raw),stage=clamp(s.stage,3),labels=steps[def.id]||['Перша частина','Друга частина','Третя частина'];
 const historical=achievement?.stage===3&&achievement?.finished===true;
 const completed=s.finished===true||stage===3||historical;
 let current=stage;
 if(def.id==='digital-class'&&s.portal===2)current=stage<2?stage:stage===2?2+Number(s.followup===true):4;
 else if(def.id==='digital-class')current=stage===3?4:stage;
 if(def.id==='messages')current=stage===0?0:stage===1?1+Number(s.phase==='combined'):stage===2?3:4;
 if(def.id==='communication-hub'&&Array.isArray(s.done))current=clamp(s.done.length,labels.length);
 else if(['web-search','media-detective','data-processes','communication-hub','learning-resources'].includes(def.id))current=Math.max(stage*2,clamp(Array.isArray(s.done)?s.done.length:0,labels.length));
 current=Math.min(labels.length,current);
 const began=s.started===true||stage>0||current>0||num(s.errors)>0||num(s.hints)>0||(Array.isArray(s.answers)&&s.answers.some(Boolean))||(Array.isArray(s.safe)&&s.safe.some(Boolean))||(Array.isArray(s.picks)&&s.picks.some(Boolean))||num(s.actions)>0||(def.id==='objects'&&(s.color&&s.color!=='blue'||s.title&&s.title!=='Майстерня'));
 const done=completed?labels.length:current;
 const artifact=completed&&stage<3&&historical?'Попередній результат і готову роботу збережено':completed?({'information-systems':'Навчальний квиток доставлено','slide-studio':'Презентацію про домашніх улюбленців підготовлено','learning-resources':s.exportRequested?'Надіслано запит на завантаження DOCX':'Щоденник дослідника з джерелами підготовлено','communication-hub':s.exportRequested?'Надіслано запит на завантаження практичної роботи':'Допис, коментар і навчальний журнал зустрічі підготовлено','data-processes':s.exportRequested?'Надіслано запит на завантаження презентації':'Презентація про носії повідомлень готова','objects':'Афішу відновлено',messages:'Два слайди підготовлено','media-detective':'Лист підготовлено до обговорення з учителем','download-rescue':s.exportRequested?'Надіслано запит на завантаження експоната':'Експонат готовий; можна завантажити'})[def.id]||'Практичні доручення виконано':'';
 return {id:def.id,title:def.title,group:'lessons',route:def.id,labels,done,total:labels.length,parts:completed?3:stage,completed,started:completed||began,status:completed?'done':began?'active':'new',errors:num(s.errors),hints:num(s.hints),hintUnit:'звернень до підказок',replaying:completed&&stage<3,current,artifact};
}
function cityEntry(title,i,p){const graph=obj(i===0?p.m1:i===1?p.m2:i===2?p.m3:i===5?p.m6:obj(p.mNew)[i]),results=obj(p.results),recorded=[0,1,2].filter(j=>typeof results[(i+1)+'-'+j]==='boolean').length,inferred=i===5?(['tab','bridge','second','back','done'].includes(graph.stage)?(graph.firstDone===true?2:1):0):0,done=Math.max(recorded,inferred);
 const completed=done===3,hints=['a','b'].reduce((n,phase)=>n+clamp(obj(obj(p.coach)[i+'-'+phase]).hints,3),0),errors=num(graph.mistakes),started=done>0||(graph.stage&&graph.stage!=='intro')||hints>0||errors>0;
 return {id:'city/'+(i+1),route:'city/'+(i+1),cityIndex:i,title,group:'city',labels:cityLabels[i]||['Знайти причину','Виконати основну дію','Врахувати нові обставини'],done,total:3,parts:done,completed,started:completed||!!started,status:completed?'done':started?'active':'new',errors,hints,hintUnit:'рівнів підказок БІПа',replaying:false,current:done,artifact:completed?'Заявку закрито':''};
}
function model({catalog=[],lessons={},primary={},cityTitles=[],achievements={}}){const p=obj(primary),entries=[...catalog.map(d=>lessonEntry(d,obj(lessons)[d.id],obj(achievements)[d.id])),...cityTitles.map((t,i)=>cityEntry(t,i,p))],total=entries.length,finished=entries.filter(x=>x.completed).length,active=entries.filter(x=>x.status==='active').length,doneSteps=entries.reduce((n,x)=>n+x.done,0),totalSteps=entries.reduce((n,x)=>n+x.total,0);
 return {entries,total,finished,active,unstarted:total-finished-active,doneSteps,totalSteps,percent:totalSteps?Math.round(doneSteps/totalSteps*100):0,errors:entries.reduce((n,x)=>n+x.errors,0),lessonHints:entries.filter(x=>x.group==='lessons').reduce((n,x)=>n+x.hints,0),cityHintLevels:entries.filter(x=>x.group==='city').reduce((n,x)=>n+x.hints,0),cityDoneSteps:entries.filter(x=>x.group==='city').reduce((n,x)=>n+x.done,0),cityTotalSteps:entries.filter(x=>x.group==='city').reduce((n,x)=>n+x.total,0),cityFinished:entries.filter(x=>x.group==='city'&&x.completed).length,cityTotal:cityTitles.length,player:typeof p.player==='string'?p.player.slice(0,48):'',finaleDone:obj(p.finale).done===true,finaleErrors:num(obj(p.finale).mistakes)};
}
function snapshot(){const m=model({catalog:window.CyfroAcademy.catalog(),lessons:window.CyfroAcademy.exportProgress(),primary:state,cityTitles:levelsNames,achievements:window.CyfroReplay?.exportProgress()||{}});m.entries=window.CyfroAcademy.orderEntries(m.entries).map(x=>({...x,topic:window.CyfroAcademy.topicFor(x.route)?.title||''}));return m;}
// These topic links are a teacher-facing evidence map, not official group marks.
const outcomeGroups=[
 {name:'Працює з інформацією, даними, моделями',routes:['digital-class','messages','data-processes','information-systems','web-search','media-detective','learning-resources','city/5','city/6']},
 {name:'Створює інформаційні продукти',routes:['objects','messages','data-processes','download-rescue','communication-hub','slide-studio','city/1','city/4']},
 {name:'Працює в цифровому середовищі',routes:['digital-class','objects','web-search','download-rescue','learning-resources','slide-studio','city/1','city/2','city/6','city/7']},
 {name:'Безпечно та відповідально працює з інформаційними технологіями',routes:['digital-class','web-search','media-detective','download-rescue','communication-hub','learning-resources','city/3','city/4','city/5','city/8']}
];
function outcomes(m=snapshot()){
 return outcomeGroups.map((group,i)=>{const evidence=group.routes.map(route=>{const entry=m.entries.find(x=>x.route===route);if(!entry)return null;let game=null;try{game=window.CyfroWorkbook?.grade(route)||null;}catch{}return {route,title:entry.title,completed:entry.completed,started:entry.started,game};}).filter(Boolean);return {number:i+1,name:group.name,evidence,completed:evidence.filter(x=>x.completed).length};});
}
const assessmentGuidance={semester:'З інформатики визначають одну оцінку за кожен семестр. Річну оцінку визначають з урахуванням результатів обох семестрів за критеріями, правилами й процедурами оцінювання, установленими закладом освіти.',groups:'Оцінки за групами результатів можуть додатково зазначатися у Свідоцтві досягнень, якщо це передбачено правилами оцінювання закладу освіти.',url:'https://mon.gov.ua/npa/pro-vnesennia-zmin-do-rekomendatsii-shchodo-otsiniuvannia-rezultativ-navchannia-uchniv-5-9-klasiv-zakladiv-zahalnoi-serednoi-osvity',title:'Рекомендації МОН: наказ № 1427 від 14.08.2026 у редакції наказу № 2072 від 02.12.2026'};
function outcomesLines(m){return ['','НУШ · СВІДЧЕННЯ ЗА ГРУПАМИ РЕЗУЛЬТАТІВ · І СЕМЕСТР',...outcomes(m).flatMap(g=>['Група '+g.number+'. '+g.name+' — '+g.completed+'/'+g.evidence.length+' пов’язаних пригод завершено',...g.evidence.map(x=>'  '+x.title+': '+(x.completed?'завершено':x.started?'у процесі':'не розпочато')+(x.game?.final?'; результат гри '+x.game.mark+'/12':''))]),'Це свідчення з цього пристрою, а не семестрові чи річні оцінки.',assessmentGuidance.semester,assessmentGuidance.groups,assessmentGuidance.title+': '+assessmentGuidance.url+''];}
let queued=false;
const groupCopy=[
 ['🔎','Досліджую дані','Знаходжу, порівнюю та пояснюю інформацію.'],
 ['🎨','Створюю цифрові роботи','Роблю слайди, повідомлення та інші роботи.'],
 ['💻','Працюю з цифровими інструментами','Користуюся програмами, файлами та браузером.'],
 ['🛡','Дію безпечно','Захищаю особисті дані та перевіряю джерела.']
];
const symbol=(icon)=>'<span class="pupil-symbol" aria-hidden="true">'+(window.CyfroVisual?.sectionIcon(icon)||'')+'</span>';
function meters(text,done,total){
 const percent=total?Math.round(100*done/total):0;
 return '<div class="pupil-track" role="progressbar" aria-label="'+esc(text)+'" aria-valuenow="'+percent+'" aria-valuemin="0" aria-valuemax="100"><span style="width:'+percent+'%"></span></div>';
}
function pupilGrades(lessons){
 const saved=window.CyfroWorkbook?.snapshot()||{};
 return lessons.map(x=>{
  const report=(x.started||saved[x.id])?window.CyfroWorkbook?.gradeDetails?.(x.id):null;
  const g=report?.g??((x.started||saved[x.id])?window.CyfroWorkbook?.grade(x.id):null);
  const started=x.started||saved[x.id]?.opened===true||(report&&Object.values(report.parts).some(p=>p.started));
  return {lesson:x,started,grade:g&&(g.p!==null||g.s!==null||g.t!==null)?g:null,report};
 });
}
function pupilMark(x,g,report){
 const visual=window.CyfroVisual;
 const city=x.group==='city',key=esc(x.id),target=city?'data-ticket="'+x.cityIndex+'"':'data-lesson="'+key+'"';
 const mark=g?(g.final?'Підсумок: ':'Поки що: ')+g.mark+' із 12':'Ще без оцінки';
 return `<li class="pupil-mark-card"><div><button type="button" class="navbtn" ${target}>${symbol('📘')}${esc(x.title)}</button><span class="pupil-mark ${g?.final?'is-final':''}">${mark}</span></div>${report&&visual?.scoreBreakdown?`<details id="pupil-score-${key.replace('/','-')}"><summary>Складники оцінки <span class="pupil-sr-only">${esc(x.title)}</span></summary>${visual.scoreBreakdown(report)}</details>`:''}</li>`;
}
function studentHero(page,action){
 const [id,kicker,title,intro]=page==='guide'
  ?['guide-title','Поради від БІПа','Як грати','Обери пригоду. Спочатку дізнайся нове, потім випробуй це в завданнях.']
  :['pupil-title','Твоя навчальна пригода','Мій поступ','Подивись, що вже вдалося і куди рушати далі.'];
 return `<header class="lw-hero city-topic-hero student-page-hero no-print" data-student-hero="${page}" aria-labelledby="${id}">
  <div><small>${kicker}</small><h1 id="${id}">${title}</h1><p>${intro}</p>${action}</div>
  <span class="student-page-hero-art" aria-hidden="true"></span>
 </header>`;
}
function view(){
 const m=snapshot(),lessons=m.entries.filter(x=>x.group==='lessons'),marks=pupilGrades(lessons),finished=marks.filter(x=>x.grade?.final).length,run=lessons.filter(x=>x.completed).length;
 const cityMarks=pupilGrades(m.entries.filter(x=>x.group==='city')).filter(x=>x.grade||x.started);
 const available=marks.filter(x=>x.grade||x.started),next=available.find(x=>!x.grade?.final)?.lesson;
 const action=`<button type="button" class="navbtn" ${next?'data-lesson="'+esc(next.id)+'"':'data-go="academy"'}>${next?'Продовжити пригоду':'До пригод'}</button>`;
 return studentHero('report',action)+`<section class="panel pupil-panel pupil-summary no-print" aria-label="Загальний поступ">
   <div class="pupil-stats">
    <div>${symbol('⭐')}<strong>${finished} із ${lessons.length}</strong><span>пригод завершено</span>${meters('Завершені пригоди',finished,lessons.length)}</div>
    <div>${symbol('🎮')}<strong>${run} із ${lessons.length}</strong><span>симуляторів пройдено</span>${meters('Пройдені симулятори',run,lessons.length)}</div>
    <div>${symbol('🏙')}<strong>${m.cityFinished} із ${m.cityTotal}</strong><span>міських місій виконано</span>${meters('Виконані міські місії',m.cityFinished,m.cityTotal)}</div>
   </div>
  </section>
  <section class="panel pupil-panel no-print" aria-labelledby="pupil-grades"><h2 id="pupil-grades">${symbol('★')} Оцінки за пригоди</h2>
   <p>Симулятор дає до 20% результату, тест — до 30%, а дві практичні роботи — до 50%. Розгорни складники пригоди, щоб побачити, що вже зараховано й що лишилося зробити.</p>
   ${available.length?`<ul class="pupil-marks">${available.map(({lesson:x,grade:g,report})=>pupilMark(x,g,report)).join('')}</ul>`:'<p class="pupil-empty">Тут з’являться оцінки, коли почнеш виконувати завдання.</p>'}
   ${cityMarks.length?`<details id="pupil-city-grades"><summary>Оцінки за міські місії</summary><p>Диплом і 12-бальний результат місії рахуються окремо.</p><ul class="pupil-marks">${cityMarks.map(({lesson:x,grade:g,report})=>pupilMark(x,g,report)).join('')}</ul></details>`:''}
   <p class="pupil-note">Це навчальний бал у «ЦифроПомочі», а не оцінка в журналі. Оцінку в журналі виставляє вчитель.</p>
  </section>
  <section class="panel pupil-panel no-print" aria-labelledby="pupil-skills"><h2 id="pupil-skills">${symbol('✦')} Мої вміння за НУШ</h2>
   <p>Чотири групи результатів простими словами. Лічильники показують тренування, а не оцінки.</p>
   <div class="pupil-skills">${outcomes(m).map((g,i)=>{
     const related=g.evidence.filter(x=>!x.route.startsWith('city/')),done=related.filter(x=>x.completed).length,[icon,title,description]=groupCopy[i];
     return `<article class="pupil-skill" style="--skill:${i}"><h3>${symbol(icon)} ${title}</h3><p>${description}</p><p class="pupil-count">${done} із ${related.length} симуляторів</p>${meters(title,done,related.length)}</article>`;
   }).join('')}</div>
  </section>
  <section class="panel pupil-panel no-print" aria-labelledby="pupil-achievements"><h2 id="pupil-achievements">${symbol('🏅')} Мої досягнення</h2>
    <div class="pupil-achievements">
      <article><h3>${symbol('⭐')} Перша пригода</h3><p>${finished?'Здобуто! Є перша пригода з підсумковим балом.':'Заверши симулятор, практику й тест у будь-якій пригоді.'}</p></article>
      <article><h3>${symbol('🏙')} Диплом цифрового міста</h3><p>${m.cityFinished===m.cityTotal&&m.cityTotal?'Диплом відкрито!':'Виконай усі міські місії, щоб отримати диплом.'} <strong>${m.cityFinished} із ${m.cityTotal}</strong></p><div class="pupil-actions"><button type="button" class="navbtn" data-go="home">${symbol('🗺')} До міста</button>${m.cityFinished===m.cityTotal&&m.cityTotal?`<button type="button" class="navbtn" data-go="finale">${symbol('🔑')} ${m.finaleDone?'Переглянути фінал':'Фінальний виклик'}</button>`:''}</div></article>
    </div>
  </section>
  <details class="panel pupil-panel pupil-teacher no-print" id="report-teacher"><summary>${symbol('📄')} Звіт для вчителя</summary><p>Докладний текстовий звіт із цього браузера.</p><button type="button" class="navbtn" data-progress-export="txt">${symbol('⇩')} Завантажити звіт TXT</button></details>`;
}
function text(m=snapshot()){return ['ЦИФРОПОМІЧ · МІЙ ПОСТУП','Інформатика · 5 клас · усі місії на цьому пристрої','Учень/учениця: '+(m.player||'Ім’я не зазначене'),'Завершено місій: '+m.finished+'/'+m.total,'У процесі: '+m.active,'Не розпочато: '+m.unstarted,'Зараховано етапів: '+m.doneSteps+'/'+m.totalSteps+' ('+m.percent+'%)','Повторні перевірки / спроби у місіях: '+m.errors,'Підказки у практичних темах (звернення): '+m.lessonHints,'БІП у цифровому місті (показані рівні): '+m.cityHintLevels,'',...m.entries.flatMap(x=>[x.title+' — '+names[x.status]+'; '+x.done+'/'+x.total+' етапів','Повторні спроби: '+x.errors+'; '+x.hintUnit+': '+x.hints,...x.labels.map((v,i)=>(i<x.done?'[✓] ':'[ ] ')+v),x.artifact||'',x.replaying?'Попереднє завершення збережено; зараз повторення.':'','']),...outcomesLines(m),'ОКРЕМЕ ДОСЯГНЕННЯ — ДИПЛОМ ЦИФРОВОГО МІСТА','Завершено заявок: '+m.cityFinished+'/'+m.cityTotal,'Секретний виклик: '+(m.finaleDone?'виконано':'не виконано')+'; повторні спроби: '+m.finaleErrors,'','Дані локальні. Показники не є оцінкою правильності з першої спроби. Зміст творчих робіт і дії зі справжніми файлами обговорюються з учителем.'].join('\n');}
function csvCell(value){let s=String(value??'');if(/^[\s\u0000-\u001f]*[=+@-]/u.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"';}
function csv(m=snapshot()){const rows=[['ЦифроПоміч · Мій поступ · усі місії'],['Ім’я або псевдонім',m.player],['Місій завершено',m.finished,'Усього',m.total],['Етапів зараховано',m.doneSteps,'Усього',m.totalSteps,'Відсоток',m.percent],[],['Місія','Група','Стан','Зараховані етапи','Усього етапів','Повторні перевірки / спроби','Підказки','Одиниця обліку підказок','Результат','Повторення'],...m.entries.map(x=>[x.title,x.group==='city'?'Цифрове місто':'Практичні теми',names[x.status],x.done,x.total,x.errors,x.hints,x.hintUnit,x.artifact,x.replaying?'так':'ні']),[],['НУШ · свідчення за групами результатів · І семестр'],['Група','Назва групи','Завершено пов’язаних пригод','Усього пов’язаних пригод','Примітка'],...outcomes(m).map(g=>[g.number,g.name,g.completed,g.evidence.length,'Це не семестрова і не річна оцінка']),[],['Диплом цифрового міста',m.cityFinished+'/'+m.cityTotal],['Секретний виклик',m.finaleDone?'виконано':'не виконано','Повторні спроби',m.finaleErrors]];return '\ufeff'+rows.map(row=>row.map(csvCell).join(';')).join('\r\n');}
function download(format){const grades=window.CyfroWorkbook?.scoreRows()||[];const extra=grades.length?[['Пригода','Практика (%)','Симулятор (%)','Тест (%)','Разом (%)','Оцінка (1–12)','Стан оцінки'],...grades]:[];const data=format==='csv'?csv()+'\r\n'+extra.map(row=>row.map(csvCell).join(';')).join('\r\n'):'\ufeff'+text()+'\n'+extra.map(row=>row.join(' · ')).join('\n'),url=URL.createObjectURL(new Blob([data],{type:format==='csv'?'text/csv;charset=utf-8':'text/plain;charset=utf-8'})),a=document.createElement('a');a.href=url;a.download='CyfroPomich_Progress.'+(format==='csv'?'csv':'txt');document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);}
function primaryEmpty(){return {results:{},coach:{},reflections:{},player:'',finishedAt:null,finale:{stage:0,mistakes:0,done:false,feedback:''},m1:{stage:'intro',view:'shared',copyMade:false,edited:false,submitted:false,mistakes:0,notes:''},m2:{stage:'intro',hostOn:true,selectedPrinter:'',sent:false,triedOffline:false,mistakes:0},m3:{stage:'intro',flags:[],safeActions:[],mistakes:0},m6:{stage:'intro',tab:'new',visited:false,firstDone:false,mistakes:0},mNew:{}};}
function syncPrimary(raw){let p;try{p=raw===null?primaryEmpty():JSON.parse(raw);}catch(e){return false;}if(!p||typeof p!=='object'||Array.isArray(p)||!p.results||typeof p.results!=='object'||Array.isArray(p.results))return false;const empty=primaryEmpty();for(const k of Object.keys(empty)){if(k==='player')state[k]=typeof p[k]==='string'?p[k].slice(0,48):'';else if(k==='finishedAt')state[k]=typeof p[k]==='string'?p[k]:null;else state[k]=obj(p[k])===p[k]?p[k]:empty[k];}return true;}
function refresh(){if(typeof state==='undefined'||state.screen!=='report'||queued)return;queued=true;requestAnimationFrame(()=>{queued=false;if(state.screen!=='report')return;const opened=[...document.querySelectorAll('main.report details[id][open]')].map(x=>x.id);render();for(const id of opened){const el=document.getElementById(id);if(el)el.open=true;}});}
function readAndRefresh(){if(typeof state==='undefined'||state.screen!=='report')return;try{syncPrimary(localStorage.getItem(STORAGE));}catch(e){}refresh();}
let bound=false;
function bind(){if(bound||typeof document==='undefined')return;bound=true;
 document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||typeof state==='undefined'||state.screen!=='report')return;if(b.dataset.progressExport==='txt')download('txt');});
 window.addEventListener('storage',e=>{if(typeof state==='undefined')return;const catalog=window.CyfroAcademy?.catalog()||[];if(e.key!==null&&e.key!==STORAGE&&!catalog.some(x=>x.storageKey===e.key))return;if((e.key===STORAGE||e.key===null)&&!['game','finale'].includes(state.screen))syncPrimary(e.key===null?null:e.newValue);refresh();});
 window.addEventListener('focus',readAndRefresh);document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')readAndRefresh();});
}
window.CyfroProgress={model,lessonEntry,cityEntry,snapshot,outcomes,studentHero,view,text,csv,download,refresh,syncPrimary,bind};
})();
