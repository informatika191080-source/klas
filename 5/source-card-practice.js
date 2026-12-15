/* Browser practice based on the classroom activity cards, lessons 1–4. */
(()=>{
'use strict';
const ids=['digital-class','objects','messages','data-processes'],esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const button=(action,label,primary=false)=>'<button type="button" class="'+(primary?'btn':'navbtn')+'" data-cp="'+action+'">'+esc(label)+'</button>';
const field=(data,key,label,area=false)=>'<label>'+esc(label)+(area?'<textarea data-cp-field="'+key+'" rows="3" maxlength="1000">'+esc(data[key])+'</textarea>':'<input data-cp-field="'+key+'" maxlength="160" value="'+esc(data[key])+'">')+'</label>';
const laptops=[['Apple MacBook Pro 16″ Space Gray 2019 (MWJ2)','16″','72 480 грн','2 кг','95','48 690–92 148 грн'],['ASUS TUF Dash F15 FX516PM (FX516PM-HN130T)','15,6″','36 861 грн','2 кг','15','34 499–41 846 грн']];
const senses=['Телевізійний прогноз погоди','Жести регулювальниці','Таблички в парку','Написи на дверях','Дегустація морозива','Розповідь про програму'];
const pictures={
 'Телевізор':'<rect x="16" y="15" width="64" height="45" rx="4"/><path d="M35 69h26m-13-9v9M30 35h32"/>',
 'Світлофор':'<rect x="31" y="8" width="34" height="62" rx="8"/><circle cx="48" cy="23" r="5"/><circle cx="48" cy="39" r="5"/><circle cx="48" cy="55" r="5"/>',
 'Покажчик':'<path d="M45 19H14l-8 12 8 12h31m0-12h32l10 11-10 11H45m0-45v62"/>',
 'Двері з табличкою':'<path d="M22 71V7h52v64"/><rect x="32" y="15" width="32" height="15"/><circle cx="62" cy="46" r="2"/>',
 'Морозиво':'<path d="M31 45h34L48 74z"/><path d="M30 45c-18-17 23-44 35-9 1 3 2 6 0 9"/>',
 'Розмова':'<path d="M11 12h54v36H35l-12 12V48H11zm44 44h10l11 11V56h10V35H73"/>',
 'Кам’яна табличка':'<rect x="18" y="11" width="60" height="58" rx="9"/><path d="M29 26h25m-25 12h37m-37 13h32"/>',
 'Рукопис':'<path d="M25 11h45v50H26a9 9 0 0 1 0-18h44M25 11v32m10-20h23m-23 10h23"/>',
 'Друкована газета':'<rect x="12" y="11" width="72" height="58"/><path d="M22 25h52M22 37h20m-20 10h20m-20 10h20m10-20h22m-22 10h22m-22 10h22"/>',
 'Карта пам’яті':'<path d="M23 8h38l14 16v48H23zm10 6v17m9-17v17m9-17v17"/>',
 'Птах':'<path d="M8 30c13-7 26-4 40 11 13-15 27-18 40-11M17 47c13-7 23-3 31 12 8-15 18-19 31-12"/>',
 'Бджола':'<ellipse cx="47" cy="45" rx="26" ry="15"/><path d="M35 33v25m13-28v29M34 31C7 3 54 4 47 30m10 1c24-26 50 2 15 7"/>',
 'Рослина':'<path d="M48 70V30m0 18C38 24 23 30 19 12c21-1 33 9 29 36zm0-5C51 23 67 29 80 14c3 19-11 32-32 29zM23 71h50"/>'
};
const svg=name=>pictures[name]?'<svg viewBox="0 0 96 80" role="img" aria-label="'+esc(name)+'" xmlns="http://www.w3.org/2000/svg"><g fill="none" stroke="#1a6297" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round">'+pictures[name]+'</g></svg>':'';
const sheetNames={'digital-class':['Папка й контекстні меню','Стрічка текстового редактора'],objects:['Документ про ноутбуки','Порівняння пропозицій'],messages:['Сприйняття повідомлень людиною','Перегляд презентації'], 'data-processes':['Носії повідомлень','Як тварини й рослини сприймають і передають повідомлення']};
const routes={
 'digital-class':[
 'Відкрий свою папку. Порахуй її об’єкти. Потім порівняй дії в контекстних меню файлу й папки. Виконай команду «Відкрити» для файлу і з’ясуй, у якій програмі він відкрився та для чого вона потрібна.',
 'Запусти програму для роботи з текстами. Відкрий по черзі вкладки стрічки, переглянь назви груп і скористайся підказками команд. Запиши назви вкладок і закрий усі вікна.'
 ],
 objects:[
 'Прочитай описи двох ноутбуків. Створи в текстовому редакторі документ і запиши для кожної моделі назву, діагональ екрана, ціну та масу.',
 'У тому самому документі запиши, скільки пропозицій має кожна модель, наскільки різняться ціни на одну модель у різних продавців і чи варто порівнювати їх перед купівлею. Збережи документ «завдання 1.1.6».'
 ],
 messages:[
 'Вибери ситуацію. Створи 1–2 слайди на тему «Сприйняття повідомлень людиною». Покажи або опиши повідомлення, додай ілюстрацію та підпиши, якими органами чуття людина сприймає його.',
 'Переглянь слайди: чи відповідає зображення ситуації, а підпис пояснює, що саме і якими органами чуття сприймає людина? Збережи презентацію «Завдання 1.2.2».'
 ],
 'data-processes':[
 'Об’єднайтеся в групи по 3–4. Домовтеся, хто шукає відомості, хто їх узагальнює і хто презентує. На першому слайді напишіть назву «Носії повідомлень» і склад групи. На наступних слайдах покажіть зображення носіїв повідомлень та підпишіть їхній історичний період. Збережіть «завдання 1.2.3» і представте класу.',
 'Створи презентацію про те, як тварини та рослини сприймають і передають повідомлення. Проілюструй приклади, поясни, хто й що передає та як отримувач реагує. Збережи «завдання 1.2.4».'
 ]
};
function clean(data){
 const out={};for(const [k,v] of Object.entries(data||{}).slice(0,120)){
  if(!/^[a-z][a-z0-9]{0,30}$/.test(k))continue;
  if(typeof v==='string')out[k]=v.slice(0,1000);
  else if(typeof v==='boolean'||(Number.isInteger(v)&&v>=0&&v<100))out[k]=v;
 }
 out.job=out.job===1?1:0;
 if(Number.isInteger(out.n0))out.n0=Math.max(1,Math.min(6,out.n0));else delete out.n0;
 if(Number.isInteger(out.n1))out.n1=Math.max(1,Math.min(6,out.n1));else delete out.n1;
 for(const k of ['ribbon','menu','file','index0','index1']){
  if(!Number.isInteger(out[k])||out[k]<0||out[k]>(k==='ribbon'?2:k.startsWith('index')?5:3))delete out[k];
 }
 return out;
}
const has=id=>Object.hasOwn(routes,id);
const help=(id,d,i=d.job||0)=>routes[id][i]||routes[id][0];
function explorer(d,i){
 const objects=['Малюнки','Роботи','Зразок.txt','Оголошення.png'];
 const cmds=['Основне','Вставлення','Подання'],groups=['Буфер обміну, Шрифт, Абзац','Сторінки, Ілюстрації, Посилання','Подання, Масштаб, Вікно'];
 const labels=['Копіювати','Зображення','Масштаб'],tips=['Копіює виділений текст до буфера обміну.','Додає зображення до документа.','Змінює розмір відображення сторінки на екрані.'];
 const active=d.ribbon||0;
 const openWindows=(d.folder?1:0)+(d.file?1:0)+(d.word?1:0);
 if(i===1)return '<section class="cp-app"><header>Текстовий редактор · Новий документ</header>'+(!d.word?button('word','Запустити текстовий редактор'):'<nav aria-label="Вкладки стрічки">'+cmds.map((x,n)=>button('ribbon'+n,x,d.ribbon===n)).join('')+'</nav><p><strong>Групи вкладки:</strong> '+groups[active]+'</p>'+button('tip'+active,labels[active])+(d['tip'+active]?'<p role="status">'+tips[active]+'</p>':'')+'<div class="cp-page" contenteditable="true" role="textbox" aria-label="Аркуш текстового редактора" data-cp-field="wordpage">'+esc(d.wordpage)+'</div>')+'</section>'+field(d,'tabnames','Назви переглянутих вкладок')+button('close-all','Закрити всі вікна')+(d.closed?'<p role="status">Усі вікна закрито.</p>':openWindows?'<p>Відкритих вікон: '+openWindows+'</p>':'');
 return '<section class="cp-app"><header>Провідник · Комп’ютер</header>'+button('folder','Відкрити «Моя папка»',d.folder)+(d.folder?'<div class="cp-items">'+objects.map((x,n)=>'<div class="cp-object">'+button('menu'+n,x,d.menu===n)+(d.menu===n?'<div class="cp-menu"><strong>Контекстне меню</strong>'+button('open'+n,'Відкрити')+'<span>'+(n<2?'Закріпити на панелі швидкого доступу':'Відкрити за допомогою')+'</span><span>Копіювати</span><span>Властивості</span></div>':'')+'</div>').join('')+'</div>':'')+'</section>'+(d.sub?'<p>У вкладеній папці немає об’єктів.</p>':'')+(d.file?'<section class="cp-app"><header>'+esc(d.file===2?'Блокнот · Зразок.txt':'Фотографії · Оголошення.png')+'</header>'+(d.file===2?'<p>Розклад гуртка: середа, 15:30.</p>':'<p>Шкільна виставка · п’ятниця</p>')+'</section>':'')+field(d,'count','Кількість об’єктів у «Моїй папці»')+field(d,'compare','Вкажи одну дію, якою відрізнялися контекстні меню',true)+field(d,'opened','У якій програмі відкрився файл?')+field(d,'purpose','Для чого потрібна ця програма?',true);
}
function comparison(d,i){
 const labels=['Модель','Діагональ екрана','Ціна','Маса','Кількість пропозицій','Діапазон цін'];
 const table='<table class="cp-specs"><caption>Навчальні описи ноутбуків</caption><thead><tr><th scope="col">Характеристика</th><th scope="col">Apple</th><th scope="col">ASUS</th></tr></thead><tbody>'+labels.map((x,n)=>'<tr><th scope="row">'+esc(x)+'</th>'+laptops.map(row=>'<td>'+esc(row[n])+'</td>').join('')+'</tr>').join('')+'</tbody></table>';
 return table+'<section class="cp-app"><header>Текстовий редактор · завдання 1.1.6</header><div class="cp-page">'+field(d,'laptop0','Apple: модель, екран, ціна та маса',true)+field(d,'laptop1','ASUS: модель, екран, ціна та маса',true)+(i===1?field(d,'offers','Кількість пропозицій для кожної моделі',true)+field(d,'delta','Різниця між найменшою та найбільшою ціною кожної моделі',true)+field(d,'conclusion','Чи варто порівнювати пропозиції? Поясни чому.',true):'')+'</div></section>'+button('download','Зберегти документ (.docx)');
}
const norm=x=>String(x??'').toLowerCase().replace(/[^а-яіїєґa-z0-9]+/g,'');
const displayName=(id,i)=>id==='messages'?'Завдання 1.2.2':i?'завдання 1.2.4':'завдання 1.2.3';
const countSlides=(id,d,i)=>Math.max(id==='messages'?1:2,Math.min(id==='messages'?2:6,d['n'+i]||(id==='messages'?1:2)));
const eachSlide=(id,d,i)=>Array.from({length:countSlides(id,d,i)},(_,j)=>({title:d['t'+i+j]||'',body:d['b'+i+j]||'',figure:d['a'+i+j]||''}));
function presentation(id,d,job){
 const i=id==='messages'?0:job,slides=eachSlide(id,d,i),k=Math.min(slides.length-1,d['index'+i]||0),current=slides[k],max=id==='messages'?2:6,preview=d.preview===true;
 const pool=id==='messages'?Object.keys(pictures).slice(0,6):i?Object.keys(pictures).slice(-3):Object.keys(pictures).slice(6,10);
 return (id==='messages'?'<label>Ситуація <select data-cp-field="situation"><option value="">Обери ситуацію</option>'+senses.map(x=>'<option '+(x===d.situation?'selected':'')+'>'+esc(x)+'</option>').join('')+'</select></label>':'')+
 '<section class="cp-app cp-presentation"><header>Редактор презентацій · '+esc(displayName(id,i))+'</header><nav aria-label="Стрічка презентації">'+(!preview&&slides.length<max?button('new','Новий слайд'):'')+(!preview&&slides.length>(id==='messages'?1:2)?button('remove','Видалити поточний слайд'):'')+button('present',preview?'Завершити показ':'Показ слайдів',preview)+button('download','Зберегти презентацію (.pptx)')+'</nav><div class="cp-slide-work"><nav aria-label="Слайди">'+slides.map((s,n)=>button('slide'+n,'Слайд '+(n+1)+(s.title?' · '+s.title.slice(0,28):''),k===n)).join('')+'</nav><div class="cp-slide">'+(preview?'<h3>'+esc(current.title||'Без заголовка')+'</h3>'+svg(current.figure)+'<p>'+esc(current.body)+'</p>':field(d,'t'+i+k,'Заголовок слайда')+field(d,'b'+i+k,id==='data-processes'&&!i&&!k?'Склад групи та ролі':'Текст слайда',true)+'<label>Вставити зображення <select data-cp-field="a'+i+k+'"><option value="">Без зображення</option>'+pool.map(x=>'<option '+(x===current.figure?'selected':'')+'>'+esc(x)+'</option>').join('')+'</select></label>'+svg(current.figure))+'</div></div></section>';
}
function downloadBytes(bytes,name,type){const url=URL.createObjectURL(new Blob([bytes],{type})),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);}
function hasNum(x,n){return String(x??'').replace(/(?<=\d)[\u00a0\u202f ]+(?=\d)/g,'').match(/[0-9]+/g)?.includes(String(n));}
function signature(data){
 // Compare the current product with the last show/export without storing a duplicate.
 let hash=2166136261;for(const ch of JSON.stringify(data))hash=Math.imul(hash^ch.codePointAt(0),16777619);
 return (hash>>>0).toString(36);
}
const docKeys=['laptop0','laptop1','offers','delta','conclusion'];
const docSig=d=>signature(docKeys.map(k=>d[k]||''));
const slideSig=(id,d,i)=>signature(eachSlide(id,d,i));
function ready(id,d,i){
 const names=id==='digital-class'?(i?['tabnames']:['count','compare','opened','purpose']):id==='objects'?(i?docKeys:docKeys.slice(0,2)):[];
 if(names.length)return names.every(k=>d[k]?.trim());
 const slides=eachSlide(id,d,id==='messages'?0:i);
 return slides.some(x=>x.title.trim()&&x.body.trim());
}
function assess(id,d,i){
 if(id==='digital-class'){
  if(i===0){const program=d.file===2?'блокнот':'фото';
   return [['папку відкрито',d.folderSeen],['правильна кількість об’єктів',norm(d.count)==='4'],['відкрито обидва контекстні меню',d.fileMenu&&d.folderMenu],['записано відмінну команду',/закріпи|допомог/.test(norm(d.compare))],['файл відкрито та визначено програму',d.file&&norm(d.opened).includes(program)],['указано призначення програми',d.file===2?/текст|нотат/.test(norm(d.purpose)):/зображ|фотограф|малюн/.test(norm(d.purpose))]];
  }
  return [['переглянуто три вкладки',d.r0&&d.r1&&d.r2],['відкрито підказку команди',d.tip0||d.tip1||d.tip2],['записано назви вкладок',['основне','вставлення','подання'].every(x=>norm(d.tabnames).includes(x))],['усі вікна закрито',d.closed]];
 }
 if(id==='objects'){
  if(i)return [['указано кількість пропозицій',hasNum(d.offers,95)&&hasNum(d.offers,15)],['обчислено різницю цін',hasNum(d.delta,43458)&&hasNum(d.delta,7347)],['пояснено висновок (оцінює зміст учитель)',d.conclusion?.trim().length>=15],['документ збережено',d.docsave===docSig(d)]];
  return [['модель і характеристики Apple',norm(d.laptop0).includes('mwj2')&&hasNum(d.laptop0,16)&&hasNum(d.laptop0,72480)&&hasNum(d.laptop0,2)],['модель і характеристики ASUS',norm(d.laptop1).includes('fx516pm')&&/15[.,]6/.test(d.laptop1||'')&&hasNum(d.laptop1,36861)&&hasNum(d.laptop1,2)]];
 }
 const slides=eachSlide(id,d,id==='messages'?0:i),full=slides.every(x=>x.title.trim()&&x.body.trim());
 if(id==='messages')return i?[['показ переглянуто',d.shown0===slideSig(id,d,0)],['презентацію збережено',d.save0===slideSig(id,d,0)]]:[['ситуацію вибрано',d.situation],['слайди мають назви та пояснення',full],['є ілюстрація',slides.some(s=>s.figure)],['названо органи чуття',/оч|вух|язик|ніс|шкір|зір|слух|смак|дотик|нюх/i.test(slides.map(s=>s.body).join(' '))]];
 return [['слайди мають назви й пояснення',full],['ілюстрації відповідають структурі',i?slides.some(s=>pictures[s.figure]&&s.figure==='Рослина')&&slides.some(s=>['Бджола','Птах'].includes(s.figure)):slides.slice(1).every(s=>s.figure)],['титульний слайд і склад групи або приклади сигналів',i?slides.some(s=>/сигнал|звук|рух|запах|вибрац|вібрац|речовин/i.test(s.body)):norm(slides[0].title).includes('носіїповідомлень')&&slides[0].body.trim().length>=8],['презентацію збережено',d['save'+i]===slideSig(id,d,i)]];
}
function render(id,s){
 const d=s.sourceCard,i=d.job||0,j=s.jobs[i],previous=s.previousCardPractice?.[i]?.best;
 return '<div class="cp-source" data-cp-workspace><p>Тут два практичні завдання. '+(id==='objects'?'Обидва виконай в одному документі.':id==='messages'?'Виконай і перевір одну презентацію.':'Для повного результату виконай обидва.')+'</p><nav aria-label="Практичні роботи">'+sheetNames[id].map((x,n)=>'<button type="button" class="navbtn" data-cp="job'+n+'" aria-pressed="'+(n===i)+'" title="'+esc(x)+'">Практичне завдання '+(n+1)+'</button>').join('')+'</nav><article class="lw-panel"><h2>'+esc(sheetNames[id][i])+'</h2><p>'+esc(help(id,d,i))+'</p>'+(id==='digital-class'?explorer(d,i):id==='objects'?comparison(d,i):presentation(id,d,i))+'<div class="cp-actions">'+button('check','Перевірити роботу',true)+'<span>'+(j.best===null?'Ще не перевірено':'Найкращий результат: '+j.best+'%')+' · Спроб: '+j.attempts+'/3</span></div>'+(previous==null?'':'<p class="tiny">Зарахований результат за попередню вправу: '+previous+'%.</p>')+'<p role="status" data-cp-feedback>'+esc(d.feedback)+'</p><nav class="cp-task-nav" aria-label="Перехід між практичними завданнями">'+(i?button('job0','← Попереднє завдання'):'<span></span>')+'<span>'+(i+1)+' із 2</span>'+(i?'<span></span>':button('job1','Наступне завдання →'))+'</nav></article></div>';
}
function bind(main,id,s,{save,redraw}){
 const box=main.querySelector('[data-cp-workspace]');if(!box)return;
 const d=s.sourceCard;
 const update=e=>{const key=e.target.dataset.cpField;if(!key)return;const v=e.target.matches('[contenteditable]')?e.target.textContent:e.target.value;d[key]=v.slice(0,1000);d.feedback='';save();if(e.type==='change'&&e.target.tagName==='SELECT')redraw();};
 box.addEventListener('input',update);box.addEventListener('change',update);
 box.addEventListener('contextmenu',e=>{const item=e.target.closest('[data-cp^=menu]');if(item){e.preventDefault();item.click();}});
 box.addEventListener('click',async e=>{
  const b=e.target.closest('[data-cp]');if(!b)return;
  const a=b.dataset.cp,i=d.job||0,p=id==='messages'?0:i,idx=Math.min(countSlides(id,d,p)-1,d['index'+p]||0);
  d.feedback='';
  if(/^job[01]$/.test(a)){d.job=+a.slice(-1);d.preview=false;}
  else if(a==='folder'){d.folder=d.folderSeen=true;delete d.menu;}
  else if(/^menu[0-3]$/.test(a)){d.menu=+a.slice(-1);d[d.menu<2?'folderMenu':'fileMenu']=true;}
  else if(/^open[0-3]$/.test(a)){const n=+a.slice(-1);if(n<2)d.sub=true;else d.file=n;delete d.menu;}
  else if(a==='word'){d.word=true;d.r0=true;d.closed=false;}
  else if(/^ribbon[0-2]$/.test(a)){d.ribbon=+a.slice(-1);d['r'+d.ribbon]=true;}
  else if(/^tip[0-2]$/.test(a))d[a]=true;
  else if(a==='close-all'){d.folder=d.word=d.sub=false;delete d.file;d.closed=true;}
  else if(a==='new'){d['n'+p]=countSlides(id,d,p)+1;d['index'+p]=d['n'+p]-1;}
  else if(a==='remove'){
   const old=countSlides(id,d,p);for(const prefix of ['t','b','a']){for(let k=idx;k<old-1;k++)d[prefix+p+k]=d[prefix+p+(k+1)]||'';delete d[prefix+p+(old-1)];}
   d['n'+p]=old-1;d['index'+p]=Math.min(idx,old-2);
  }
  else if(/^slide[0-5]$/.test(a))d['index'+p]=+a.slice(-1);
  else if(a==='present'){d.preview=!d.preview;if(d.preview){d['index'+p]=0;if(eachSlide(id,d,p).some(x=>x.title&&x.body))d['shown'+p]=slideSig(id,d,p);}}
  else if(a==='download'){
   try{
    if(id==='objects'){
     const parts=[{kind:'title',text:'Порівняння ноутбуків'}];for(const [key,label] of Object.entries({laptop0:'Apple',laptop1:'ASUS',offers:'Кількість пропозицій',delta:'Різниця цін',conclusion:'Висновок'})){if(d[key]?.trim())parts.push({kind:'heading',text:label},...d[key].split('\n').map(text=>({text})));}
     if(parts.length===1)throw Error('Спочатку заповни документ.');
     downloadBytes(window.CyfroDocx.documentBytes(parts),'завдання 1.1.6.docx','application/vnd.openxmlformats-officedocument.wordprocessingml.document');d.docsave=docSig(d);
    }else{
     const slides=eachSlide(id,d,p);if(!slides.some(x=>x.title&&x.body))throw Error('Спочатку додай заголовок і текст до слайда.');
     const image=async name=>{const img=new Image();img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg(name));await img.decode();const canvas=document.createElement('canvas');canvas.width=288;canvas.height=240;canvas.getContext('2d').drawImage(img,0,0,288,240);return canvas.toDataURL('image/png');};
     await window.CP5Pptx.download({slides:await Promise.all(slides.map(async x=>({...x,images:x.figure?[{dataURL:await image(x.figure),x:.64,y:.2,w:.3,h:.46,alt:x.figure}]:[]}))),palette:{bg:'FFFFFF',fg:'132D50',accent:'1A6297'},filename:displayName(id,p)+'.pptx'});d['save'+p]=slideSig(id,d,p);
    }
    d.feedback='Файл підготовлено до завантаження.';
   }catch(err){d.feedback=err.message?.startsWith('Спочатку')?err.message:'Не вдалося зберегти файл. Спробуй ще раз.';}
  }else if(a==='check'){
   const j=s.jobs[i],checks=assess(id,d,i),passes=checks.filter(([,ok])=>ok).length;
   const missing=checks.filter(([,ok])=>!ok).map(([x])=>x).join('; ');
   if(!ready(id,d,i)||!passes){d.feedback='Спочатку виконай дії з інструкції та заповни поля, потрібні для перевірки. Спробу не витрачено.';}
   else if(j.best===100||j.attempts>=3){d.feedback='Цю роботу вже оцінено. Найкращий результат: '+j.best+'%.';}
   else {j.best=Math.max(j.best??0,Math.round(100*passes/checks.length*[1,.7,.4][j.attempts]));j.attempts++;
    d.feedback=missing?'Перевір: '+missing+'.':'Усі критерії виконано.';
    if(missing)window.CyfroAnswer?.notice(d.feedback);
   }
  }
  save();redraw();
  main.ownerDocument.querySelector('.cp-source [data-cp="'+a+'"]')?.focus({preventScroll:true});
 });
}
window.CyfroSourceCardPractice={has,clean,render,bind,help};
})();
