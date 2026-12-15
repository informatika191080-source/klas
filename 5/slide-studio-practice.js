(function(){
'use strict';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fold=s=>String(s??'').normalize('NFC').toLocaleLowerCase('uk').replace(/\s+/gu,' ').trim();
const palettes={
 original:{label:'Початкові кольори',bg:'#EEF5FF',fg:'#142857',accent:'#174986'},
 forest:{label:'Лісова',bg:'#EBF5E1',fg:'#193919',accent:'#235332'},
 sunrise:{label:'Сонячна',bg:'#FFF4CF',fg:'#4C320D',accent:'#7A4016'},
 water:{label:'Озерна',bg:'#E0F5F9',fg:'#123D54',accent:'#135575'}
};
const files=['вправа 3.1.pptx','завдання 3.1.1.pptx'];
const exports=['Домашня робота вправа 3.1.pptx','Домашня робота вправа 3.1.1.pptx'];
const headings=['Методи вивчення природи','Вивчення природи','Лупа','Термометр','Лінійка','Мірний циліндр'];
const petHeadings=['Домашні улюбленці','Хом’як','Морська свинка','Черепаха','Кошеня','Собака'];
const bodies=['','Методи вивчення природи: спостереження, експеримент, вимірювання.\nОбладнання для вивчення природи: лабораторне обладнання, збільшувальні та вимірювальні прилади.','Прилад для розглядання дрібних деталей.\nЛупа штативна та лупа шкільна.','Прилад для вимірювання температури.\nЛабораторний, медичний, побутовий.','Прилад для вимірювання відстаней.','Обладнання для вимірювання об’єму рідин.'];
const animals=[
 ['', '', ''],
 ['Хом’як','#D98B57','<circle cx="50" cy="59" r="29"/><circle cx="29" cy="35" r="13"/><circle cx="71" cy="35" r="13"/><ellipse cx="50" cy="70" rx="19" ry="13" fill="#FFE4C5"/>'],
 ['Морська свинка','#AD7156','<ellipse cx="50" cy="64" rx="34" ry="25"/><ellipse cx="35" cy="53" rx="20" ry="19"/><circle cx="29" cy="40" r="10"/><ellipse cx="35" cy="63" rx="11" ry="15" fill="#F5DBC4"/>'],
 ['Черепаха','#649B57','<ellipse cx="48" cy="60" rx="31" ry="24"/><ellipse cx="79" cy="53" rx="15" ry="13"/><path d="M25 69l-9 13 14 3m41-15 6 13-11 4" stroke="#39744D" stroke-width="9"/><path d="M36 43l-9 14 11 15h17l12-15-11-14Z" fill="#B9CA72" stroke="#39744D" stroke-width="3"/>'],
 ['Кошеня','#B27E98','<path d="M23 48 22 19l23 18h14l21-18v30a32 32 0 1 1-57-1Z"/><path d="M15 63l21 5m-14 9 14-4m48-10-21 5m14 9-14-4" stroke="#46303F" stroke-width="2"/>'],
 ['Собака','#B8845D','<ellipse cx="50" cy="59" rx="27" ry="29"/><path d="M32 33C8 26 3 78 19 80q11 0 15-35m34-12c24-7 29 45 13 47q-11 0-15-35" fill="#754A33"/><ellipse cx="50" cy="69" rx="14" ry="11" fill="#F8D5B3"/>']
];
const tools=[
 '', '',
 '<circle cx="43" cy="43" r="24" fill="#BDE5F3" stroke="#305A81" stroke-width="6"/><path d="M62 61l23 23" stroke="#305A81" stroke-width="11" stroke-linecap="round"/>',
 '<path d="M44 66V22a6 6 0 1 1 12 0v44a13 13 0 1 1-12 0Z" fill="#E8F0FF" stroke="#305A81" stroke-width="4"/><path d="M50 77V36" stroke="#CC5362" stroke-width="6" stroke-linecap="round"/><path d="M59 26h11m-11 12h8m-8 12h11" stroke="#305A81" stroke-width="3"/>',
 '<rect x="17" y="36" width="66" height="28" rx="3" fill="#F9CA80" stroke="#704523" stroke-width="3"/><path d="M23 36v11m8-11v7m8-7v11m8-11v7m8-7v11m8-11v7m8-7v11m8-11v7" stroke="#704523" stroke-width="3"/>',
 '<path d="M34 14h31v65H34Zm-10 65h51v8H24Z" fill="#D8EEFA" stroke="#305A81" stroke-width="4"/><path d="M40 50h19v23H40Z" fill="#7BC2DB"/><path d="M54 27h11m-11 12h11m-11 12h11m-11 12h11" stroke="#305A81" stroke-width="3"/>'
];
const inPos=n=>Number.isInteger(n)&&n>=0&&n<6?n:0;
const tabKeys=['file','home','insert','design','show'];
const fresh=()=>({opened:false,slide:0,tab:'file',theme:false,palette:'original',titles:['','','','','',''],identity:['','',''],pics:[0,0,0,0,0,0],layout:[0,0,0,0,0,0],reviewed:[],viewed:[],exported:false,notice:''});
const limit=(x,max=70)=>typeof x==='string'?x.slice(0,max):'';
function clean(value){
 return {work:value?.work===1?1:0,tasks:[0,1].map(i=>{
  const n=fresh(),o=value?.tasks?.[i]||{};
  n.opened=o.opened===true;n.slide=inPos(o.slide);n.tab=tabKeys.includes(o.tab)?o.tab:'file';n.theme=o.theme===true;
  n.palette=n.theme&&Object.hasOwn(palettes,o.palette)?o.palette:'original';
  n.titles=n.titles.map((_,j)=>limit(o.titles?.[j]));n.identity=n.identity.map((_,j)=>limit(o.identity?.[j],35));
  n.pics=n.pics.map((_,j)=>inPos(o.pics?.[j]));n.layout=n.layout.map((_,j)=>[0,1,2].includes(o.layout?.[j])?o.layout[j]:0);
  for(const k of ['reviewed','viewed'])n[k]=[...new Set((Array.isArray(o[k])?o[k]:[]).filter(x=>Number.isInteger(x)&&x>=0&&x<6))];
  n.exported=o.exported===true;n.notice=limit(o.notice,360);return n;
 })};
}
const data=s=>s.studioPractice??(s.studioPractice=clean(null));
const started=s=>Boolean(s.studioPractice?.tasks.some(t=>t.opened));
function art(work,n){
 const animal=animals[n],pet=work===1;
 if(!n||(!pet&&!tools[n]))return '';
 const fill=pet?animal[1]:'none';
 let features='';
 if(pet){
  const x=n===2?30:n===3?81:41,y=n===2?53:n===3?48:56;
  features='<circle cx="'+x+'" cy="'+y+'" r="3" fill="#25252F"/>'+([1,4,5].includes(n)?'<circle cx="60" cy="'+y+'" r="3" fill="#25252F"/><ellipse cx="50" cy="66" rx="3" ry="2" fill="#25252F"/>':'');
 }
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" role="img" aria-label="'+esc(pet?animal[0]:headings[n])+'"><rect width="100" height="100" rx="10" fill="#F7FCFF"/><g fill="'+fill+'">'+(pet?animal[2]:tools[n])+features+'</g></svg>';
}
function title(work,t,n){return work?petHeadings[n]:n===0?headings[0]:t.titles[n];}
function subtitle(work,t,n){return n===0?(work?'Ті, хто живуть поруч з нами':t.identity.filter(Boolean).join(' · ')):'';}
function presentation(work,t,n,edit=false){
 const p=palettes[t.palette],pic=work?t.pics[n]:n,has=Boolean(art(work,pic)),ident=subtitle(work,t,n),name=title(work,t,n);
 const titleInput='<label class="sp-field">Заголовок слайда<input data-sp-title maxlength="70" value="'+esc(name)+'" placeholder="Введи заголовок"></label>';
 return '<div class="sp-canvas sp-layout-'+t.layout[n]+'" style="--sp-bg:'+p.bg+';--sp-fg:'+p.fg+';--sp-accent:'+p.accent+'"'+(has?' data-sp-picture':'')+'><div class="sp-text">'+(!work&&n>0&&edit?titleInput:'<h4>'+esc(name||'')+'</h4>')+(edit&&!work&&!n?'<div class="sp-byline"><p>Підзаголовок титульного слайда. Для тренування можна взяти вигадані дані.</p>'+['Прізвище','Ім’я','Клас'].map((label,i)=>'<label class="sp-field">'+label+'<input data-sp-identity="'+i+'" value="'+esc(t.identity[i])+'" maxlength="35" autocomplete="off"></label>').join('')+'</div>':ident?'<p>'+esc(ident)+'</p>':'')+(!work&&bodies[n]?'<p class="sp-body">'+esc(bodies[n])+'</p>':'')+'</div>'+(has?'<figure>'+art(work,pic)+'</figure>':'')+'</div>';
}
const btn=(act,txt,attrs='',klass='btn secondary')=>'<button type="button" class="'+klass+'" data-sp="'+act+'" '+attrs+'>'+esc(txt)+'</button>';
const pressed=b=>'aria-pressed="'+b+'"';
const name=(work,n,t)=>title(work,t,n)||'Без заголовка';
function ribbon(work,t){
 const n=t.slide;
 if(t.tab==='file')return btn('open','Відкрити: '+files[work],t.opened?'disabled':'','btn')+(t.opened?btn('export','Зберегти як PPTX'): '');
 if(t.tab==='design')return !work?'<div class="sp-ribbon-group"><strong>Теми</strong>'+btn('theme','Природа',pressed(t.theme))+'</div><div class="sp-ribbon-group"><strong>Варіанти · Кольори</strong>'+Object.entries(palettes).filter(([id])=>id!=='original').map(([id,p])=>btn('palette-'+id,p.label,pressed(t.palette===id)+(t.theme?'':' disabled'))).join('')+'</div>':'<p>У цій роботі збережи оформлення зразка й додай ілюстрації.</p>';
 if(t.tab==='insert')return work&&n>0?'<div class="sp-ribbon-group"><strong>Зображення з папки завдання</strong>'+animals.slice(1).map(([label],i)=>btn('pic-'+(i+1),label,pressed(t.pics[n]===i+1))).join('')+(t.pics[n]?btn('pic-0','Видалити зображення'):'')+'</div>':'<p>'+ (work?'Ілюстрації потрібні на слайдах 2–6.':'У цій презентації прилади вже зображені на слайдах.')+'</p>';
 if(t.tab==='show')return btn('show','З початку','','btn');
 return '<div class="sp-ribbon-group"><strong>Розташування зображення</strong>'+['Праворуч','Ліворуч','Менше праворуч'].map((label,i)=>btn('layout-'+i,label,pressed(t.layout[n]===i)+(art(work,work?t.pics[n]:n)?'':' disabled'))).join('')+'</div>';
}
const briefs=[
 ['Відкрий «вправа 3.1.pptx» через вкладку «Файл». Переглянь усі слайди: про що вони і для чого підготовано цю презентацію?','На вкладці «Конструктор» у групі «Теми» вибери «Природа». У групі «Варіанти · Кольори» вибери гаму.','На титульному слайді заповни підзаголовок: прізвище, ім’я та клас. Введи заголовок «Вивчення природи» на слайді 2. На слайдах 3–6 введи назви приладів, які описано. За потреби зміни розташування або розмір зображення через вкладку «Основне».','Відкрий «Показ слайдів → З початку» і переглянь усі слайди. Через «Файл → Зберегти як PPTX» завантаж роботу.'],
 ['Відкрий «завдання 3.1.1.pptx» через вкладку «Файл».','На слайдах 2–6 прочитай заголовки. На кожному з них відкрий вкладку «Вставлення» й вибери зображення тварини з папки завдання. За потреби зміни розташування або розмір зображення.','Переглянь презентацію через «Показ слайдів → З початку». Через «Файл → Зберегти як PPTX» завантаж роботу.']
];
function render(s){
 const d=data(s),w=d.work,t=d.tasks[w],j=s.jobs[w],previous=s.previousCardPractice?.[w]?.best;
 return '<section class="lw-panel sp" data-slide-practice><h2>Практика у редакторі презентацій</h2><p>Є дві роботи. Можна почати з будь-якої. Обидві виконуються тут, установлювати PowerPoint не потрібно.</p><div class="actions">'+[0,1].map(n=>btn('work-'+n,'Практичне завдання '+(n+1),pressed(n===w))).join('')+'</div><div class="sp-columns"><section class="sp-instructions"><h3>'+(w?'Домашні улюбленці':'Вивчення природи')+'</h3><ol>'+briefs[w].map(line=>'<li>'+esc(line)+'</li>').join('')+'</ol><p>Після завантаження файл можна самостійно надіслати в Classroom.</p></section><section class="sp-window" aria-label="Навчальний редактор презентацій"><div class="sp-titlebar">Редактор презентацій · '+esc(files[w])+'</div><div class="sp-tabs" aria-label="Стрічка редактора">'+['Файл','Основне','Вставлення','Конструктор','Показ слайдів'].map((label,n)=>btn('tab-'+tabKeys[n],label,pressed(t.tab===tabKeys[n])+(t.opened||n===0?'':' disabled'))).join('')+'</div><div class="sp-ribbon">'+ribbon(w,t)+'</div>'+
 (t.opened?'<div class="sp-edit"><div class="sp-thumbs" aria-label="Слайди">'+headings.map((_,n)=>btn('slide-'+n,(n+1)+'. '+name(w,n,t),pressed(n===t.slide))).join('')+'</div><div class="sp-board">'+presentation(w,t,t.slide,true)+'</div></div><div class="sp-status">Слайд '+(t.slide+1)+' із 6</div>':'<div class="sp-board"><p>Відкрий запропонований файл, щоб побачити слайди.</p></div>')+'</section></div>'+
 '<p role="status" aria-live="polite" class="sp-notice">'+esc(t.notice)+'</p><p>'+(j.best===null?'Ще не перевірено.':'Найкращий результат: '+j.best+'%.')+' Спроб: '+j.attempts+'/3.</p>'+(previous==null?'':'<p class="tiny">Зарахований результат за попередню вправу: '+previous+'%.</p>')+'<div class="actions">'+btn('check','Перевірити роботу','','btn')+btn('reset','Почати роботу заново')+btn('work-'+(1-w),w?'← Практичне завдання 1':'Практичне завдання 2 →')+'</div></section>';
}
function clearProof(t){t.viewed=[];t.exported=false;t.notice='';}
function show(work,t,onFinish){
 const focus=document.activeElement,d=document.createElement('dialog');d.className='sp-show';d.setAttribute('aria-label','Показ слайдів');document.body.append(d);let i=0;
 function draw(){
  if(!t.viewed.includes(i))t.viewed.push(i);
  d.innerHTML='<div class="sp-show-slide" aria-label="Слайд '+(i+1)+' із 6">'+presentation(work,t,i)+'</div><div class="sp-show-controls"><button class="btn secondary" type="button" data-dir="prev" '+(i===0?'disabled':'')+'>← Назад</button><span aria-live="polite">'+(i+1)+' із 6</span><button class="btn" type="button" data-dir="next">'+(i===5?'Завершити показ':'Далі →')+'</button><button type="button" class="btn secondary" data-dir="exit">Вийти з показу</button></div>';
  d.querySelector('[data-dir="next"]').focus({preventScroll:true});
 }
 const move=dir=>{if(dir==='exit'||(dir==='next'&&i===5)){d.close();return;}i=Math.max(0,i+(dir==='next'?1:-1));draw();};
 d.addEventListener('click',e=>{const dir=e.target.closest('[data-dir]')?.dataset.dir;if(dir)move(dir);else if(e.target.closest('.sp-show-slide'))move('next');});
 d.addEventListener('keydown',e=>{if(['ArrowRight','ArrowLeft'].includes(e.key)||(e.key===' '&&!e.target.closest('button'))){e.preventDefault();move(e.key==='ArrowLeft'?'prev':'next');}});
 d.addEventListener('close',()=>{d.remove();onFinish();if(focus?.isConnected)focus.focus();},{once:true});
 d.showModal();draw();
}
async function bitmap(svg){
 const src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
 const im=new Image();im.src=src;await im.decode();const c=document.createElement('canvas');c.width=c.height=400;c.getContext('2d').drawImage(im,0,0,400,400);
 return c.toDataURL('image/png');
}
async function download(work,t){
 const slides=await Promise.all(headings.map(async(_,n)=>{
  const pic=work?t.pics[n]:n,svg=art(work,pic),layout=t.layout[n],image=svg?{dataURL:await bitmap(svg),x:layout===1?.07:.57,y:.28,w:layout===2?.22:.34,h:layout===2?.39:.60,alt:work?animals[pic][0]:headings[n]}:null;
  return {title:title(work,t,n),body:work?'':bodies[n],subtitle:subtitle(work,t,n),layout,images:image?[image]:[]};
 }));
 window.CP5Pptx.download({slides,palette:palettes[t.palette],filename:exports[work]});
}
function help(s){
 const d=data(s),t=d.tasks[d.work];if(!t.opened)return 'Натисни «Файл» і відкрий презентацію. Вибирай слайд у списку мініатюр.';
 if(d.work)return 'Поглянь на назву слайда. На вкладці «Вставлення» вибери відповідне зображення. На титульному слайді можна залишити початкове оформлення.';
 return 'У «Конструкторі» вибери тему та кольори. Назви приладів шукай за описом на кожному слайді, а поля заголовків редагуй безпосередньо на слайдах.';
}
function bind(main,s,{save,redraw}){
 const el=main.querySelector('[data-slide-practice]');if(!el)return;
 const d=data(s);
 el.addEventListener('input',e=>{
  const t=d.tasks[d.work];
  if(e.target.matches('[data-sp-title]'))t.titles[t.slide]=limit(e.target.value);
  else if(e.target.matches('[data-sp-identity]'))t.identity[Number(e.target.dataset.spIdentity)]=limit(e.target.value,35);
  else return;
  clearProof(t);const thumb=el.querySelector('[data-sp="slide-'+t.slide+'"]');if(thumb)thumb.textContent=(t.slide+1)+'. '+name(d.work,t.slide,t);
  save();
 });
 el.addEventListener('click',async e=>{
  const a=e.target.closest('button[data-sp]')?.dataset.sp;if(!a)return;
  const w=d.work,t=d.tasks[w],j=s.jobs[w];
  const done=(focus=a)=>{save();redraw();document.querySelector('[data-slide-practice] button[data-sp="'+focus+'"]:not(:disabled)')?.focus({preventScroll:true});};
  if(a.startsWith('work-')){d.work=Number(a.at(-1));done();return;}
  if(a==='reset'){d.tasks[w]=fresh();d.tasks[w].notice='Редактор відкриє початкову презентацію. Найкращу оцінку та спроби збережено.';done('open');return;}
  if(a.startsWith('tab-')){t.tab=a.slice(4);done();return;}
  if(a==='open'){t.opened=true;t.tab='home';t.reviewed=[0];done('slide-0');return;}
  if(a.startsWith('slide-')){t.slide=Number(a.at(-1));if(!t.reviewed.includes(t.slide))t.reviewed.push(t.slide);done();return;}
  if(a==='theme'){t.theme=true;clearProof(t);done();return;}
  if(a.startsWith('palette-')){t.palette=a.slice(8);clearProof(t);done();return;}
  if(a.startsWith('pic-')){t.pics[t.slide]=Number(a.at(-1));clearProof(t);done();return;}
  if(a.startsWith('layout-')){t.layout[t.slide]=Number(a.at(-1));clearProof(t);done();return;}
  if(a==='show'){show(w,t,()=>{t.notice=t.viewed.length===6?'Переглянуто всі шість слайдів. Збережи презентацію через вкладку «Файл».':'Переглянуто '+t.viewed.length+' із 6 слайдів.';done('show');});return;}
  if(a==='export'){
   const button=e.target.closest('button');button.disabled=true;
   try{await download(w,t);t.exported=true;t.notice='Завантажено «'+exports[w]+'».';}catch{t.notice='Не вдалося зберегти презентацію. Спробуй ще раз.';}done();return;
  }
  if(a==='check'){
   const notice=!t.opened?'Відкрий файл у редакторі.':!w&&t.reviewed.length<6?'Переглянь усі шість слайдів у редакторі.':!w&&(!t.theme||t.palette==='original')?'У «Конструкторі» застосуй тему «Природа» й вибери кольорову гаму.':!w&&t.identity.some(x=>!x.trim())?'Заповни підзаголовок на титульному слайді.':!w&&t.titles.slice(1).some(x=>!x.trim())?'Заповни заголовки на слайдах 2–6.':w&&t.pics.slice(1).some(x=>!x)?'Додай зображення на кожен зі слайдів 2–6.':t.viewed.length!==6?'Переглянь усі слайди в режимі показу.':!t.exported?'Збережи презентацію через «Файл → Зберегти як PPTX».':'';
   if(notice){t.notice=notice+' Спробу не витрачено.';done();return;}
   const wrong=headings.slice(1).flatMap((h,n)=>(w?t.pics[n+1]===n+1:fold(t.titles[n+1])===fold(h))?[]:[n+2]);
   if(j.attempts>=3||j.best===100){t.notice='Цю роботу вже оцінено. Найкращий результат: '+j.best+'%.';done();return;}
   {const val=Math.round((5-wrong.length)*20*[1,.7,.4][j.attempts]);j.attempts++;j.best=Math.max(j.best??0,val);}
   t.notice=wrong.length?'Перевір '+(w?'ілюстрації':'заголовки')+' на слайдах: '+wrong.join(', ')+'.':'Усі слайди оформлено правильно. Презентація готова.';
   done();
  }
 });
}
window.CyfroSlidePractice={clean,started,render,bind,help};
}());
