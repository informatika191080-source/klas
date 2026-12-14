(function(){
'use strict';
const wiki='https://uk.wikipedia.org/wiki/Переробка_відходів', nasa='https://spaceplace.nasa.gov/water/en/', zvid='https://zvidusil.in.ua/', google='https://www.google.com.ua/';
const mythology='https://uk.wikipedia.org/wiki/Дажбог', imageSource='https://commons.wikimedia.org/wiki/Category:Dazhbog';
const artwork='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 210"><rect width="360" height="210" fill="#18396a"/><circle cx="187" cy="80" r="38" fill="#ffce73"/><path d="M0 165L84 97l68 64 44-33 83 30 81-58v110H0Z" fill="#31847d"/><path d="M44 147q22-15 47 0q25-15 48 0m128-9q15-12 29 0q16-12 30 0" fill="none" stroke="#fff4d8" stroke-width="5" stroke-linecap="round"/></svg>';
const nasaVideo='https://spaceplace.nasa.gov/review/water/how-much-water-is-on-earth_1920x1080.mp4';
const image='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(artwork);
const passage='Птахи можуть пристосовуватися до зміни пір року. Деякі види залишають місця гніздування восени й повертаються навесні. У дорозі вони зупиняються для відпочинку та пошуку їжі.';
const specs={
'web-search':[
 ['Пошук міфів про Дажбога','Уведи в адресний рядок google.com.ua. Задай запит про міфи, відкрий текстовий результат. Перейди до «Зображення», знайди Дажбога, відкрий ескіз і натисни «Перейти», щоб побачити сторінку джерела.'],
 ['Пошук за зображенням','Відкрий нову вкладку в навчальному браузері. Перейди до пошуку зображень, натисни піктограму камери та вибери демонстраційний файл із навчальної папки. Переглянь результати, порахуй їх і запиши висновок.']
 ],
'download-rescue':[
 ['Зберегти зображення','Відкрий zvidusil.in.ua у навчальному браузері та натисни заголовок першого допису. Відкрий контекстне меню зображення, обери «Зберегти зображення як…» та відкрий папку, щоб перевірити, чи файл збережено.'],
 ['Створити текстовий документ','Відкрий перший допис, виділи рівно перші три речення й скопіюй їх через Ctrl+C або кнопку «Копіювати». Устав до документа. Скопіюй адресу з адресного рядка й устав її в окремий абзац. Збережи документ «вправа 2.3.5.docx».']
 ],
'communication-hub':[
 ['Спільна дошка Padlet','Створи допис із назвою та переліком сервісів, якими користуєшся для спілкування. Опублікуй його на навчальній дошці та перемісти в іншу колонку.'],
 ['Відеозустріч Zoom','Приєднайся до навчальної конференції, відкрий чат, напиши й надішли власне ввічливе повідомлення. Це модель: дані не залишають портал.']
 ],
'learning-resources':[
 ['Вікіпедія: утилізація відходів','Відкрий Вікіпедію українською, знайди матеріал за запитом «утилізація» та скористайся посиланнями у змісті статті. У текстовому редакторі дай відповіді на запитання під статтею й збережи «Практична робота №2.docx».'],
 ['NASA: скільки води на Землі?','Відкрий нову вкладку, введи spaceplace.nasa.gov і знайди матеріал «Скільки води на Землі?». Обери Earth → Media. Запусти відео, постав на паузу, увімкни українські субтитри, віднови відтворення та спробуй повноекранний режим. Запиши висновок.']
 ]};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const text=(v,n=1600)=>typeof v==='string'?v.slice(0,n):'';
const keys=['address','query','report','answer','title','post','message','clip','notice','playerNote'];
const flags=['home','results','myth','imageTab','imageResults','thumb','imageSource','newTab','camera','picked','reverse','firstPost','photoMenu','imageSaved','folder','copiedText','copiedAddress','pasteText','pasteAddress','exported','padCreated','padPublished','padMoved','joined','chat','sent','wikiRead','nasaPage','video','nasaRead','nextTab','wikiSignificance','wikiMaterials','earth','media','played','paused','settings','subtitles','translate','uk','resumed','fullscreen','fullscreenExit'];
const cleanJob=o=>{
 o=o&&typeof o==='object'?o:{};
 const out={};keys.forEach(k=>out[k]=text(o[k]));flags.forEach(k=>out[k]=o[k]===true);return out;
};
function clean(o){return {index:o?.index===1?1:0,jobs:[0,1].map(i=>cleanJob(o?.jobs?.[i]))};}
function started(s){return (s.internetPractice?.jobs||[]).some(job=>keys.some(k=>k!=='notice'&&job[k])||flags.some(k=>job[k]));}
const b=(action,label,extra='')=>'<button type="button" class="navbtn" data-icp="'+action+'" '+extra+'>'+label+'</button>';
const input=(key,label,value,placeholder='')=>'<label>'+label+'<input type="text" maxlength="300" data-icpf="'+key+'" value="'+esc(value)+'" placeholder="'+esc(placeholder)+'"></label>';
const area=(key,label,value)=>'<label>'+label+'<textarea rows="4" maxlength="1600" data-icpf="'+key+'">'+esc(value)+'</textarea></label>';
const href=(url,label)=>'<a class="navbtn" href="'+url+'" target="_blank" rel="noopener noreferrer">'+label+' ↗</a>';
const controls=(...items)=>'<div class="icp-controls">'+items.join('')+'</div>';
const windowUI=(title,body)=>'<section class="icp-window"><div class="city-work-title"><i aria-hidden="true"></i><span>'+title+'</span></div><div class="icp-content">'+body+'</div></section>';
const figure=(caption='')=>'<figure class="icp-figure"><img src="'+image+'" alt="Навчальна ілюстрація: сонце над горами й силуети птахів">'+(caption?'<figcaption>'+caption+'</figcaption>':'')+'</figure>';
function address(j,label){return '<form data-icp-form="visit" class="icp-form">'+input('address',label||'Адресний рядок',j.address)+b('visit','Перейти')+'</form>';}
function doc(j,title,button){
 return windowUI('Текстовий редактор · '+title,
 '<div class="icp-sheet">'+area('report','Документ',j.report)+'</div>'+controls(b('export',button)));
}
function search(j,i){
 if(i===1){
  return windowUI('Навчальний браузер',
   controls(b('new-tab','+ Нова вкладка',j.newTab?'aria-pressed="true"':''))+(j.newTab?address(j):'')+
   (j.home?controls(b('camera','<svg width="18" height="15" viewBox="0 0 24 18" aria-hidden="true"><path d="M2 4h5l2-3h6l2 3h5v13H2z" fill="none" stroke="currentColor" stroke-width="2"/><circle cx="12" cy="10" r="3" fill="none" stroke="currentColor" stroke-width="2"/></svg> Шукати за зображенням')):'')+
   (j.camera?'<h3>Вибери файл із папки «Розділ 2 → Пункт 2.2»</h3>'+controls(b('pick-file','Демонстраційне зображення · зразок',j.picked?'aria-pressed="true"':''))+(j.picked?figure('Демонстраційне зображення цієї моделі, не оригінальний файл вправи 2.2.3')+controls(b('reverse','Завантажити вибраний файл у модель пошуку')):''):'')+
   (j.reverse?'<h3>Збіги в навчальній моделі</h3><ol><li>Шкільна галерея · та сама ілюстрація</li><li>Електронна виставка · передрук ілюстрації</li><li>Навчальний альбом · споріднене зображення</li></ol>'+input('answer','Скільки результатів показано?',j.answer)+area('report','Що вдалося встановити? Що ще варто перевірити?',j.report):''));
 }
 return windowUI('Навчальний браузер',address(j)+(j.home?'<form data-icp-form="search" class="icp-form">'+input('query',j.imageTab?'Пошук зображень':'Пошук Google',j.query)+b('search','Знайти')+'</form>'+
  controls(b('text-tab','Усі результати',!j.imageTab?'aria-pressed="true"':''),b('image-tab','Зображення',j.imageTab?'aria-pressed="true"':''))+
  (j.results&&!j.imageTab?'<h3>Текстові результати</h3>'+controls(b('myth','Дажбог · українська енциклопедична стаття')):'')+
  (j.myth&&!j.imageTab?'<article class="icp-source"><h3>Дажбог у давньослов’янській міфології</h3><p>Дажбог — персонаж слов’янських вірувань. У міфологічних розповідях його пов’язують із сонцем; міф не є свідченням історичної події.</p>'+href(mythology,'Прочитати статтю у Вікіпедії')+'</article>':'')+
  (j.imageResults&&j.imageTab?'<h3>Результати пошуку зображень</h3>'+controls(b('thumb','Відкрити ескіз: Дажбог і сонце')):'')+
  (j.thumb&&j.imageTab?figure('Ілюстрація для роботи у моделі')+controls(b('image-source','Перейти')):'')+
  (j.imageSource&&j.imageTab?'<p><b>Відкрито сторінку матеріалу.</b> Звір назву, автора й дозвіл на використання на сторінці обраного зображення.</p>'+href(imageSource,'Відкрити збірку зображень у Вікісховищі'):''):''));
}
function download(j,i){
 const left=windowUI('Навчальний браузер',address(j)+
 (j.home?'<article class="icp-source"><h3>«Звідусіль» · навчальні дописи</h3>'+controls(b('first-post','Куди відлітають птахи?'))+(j.firstPost?'<p>Навчальний допис про птахів.</p>'+figure()+
 (i===0?controls(b('menu','Контекстне меню зображення'))+(j.photoMenu?controls(b('save-image','Зберегти зображення як…')):'')+(j.imageSaved?controls(b('folder','Відкрити папку «Завантаження»')):'')+(j.folder?'<p>У папці є файл <a class="navbtn" href="'+image+'" download="птахи.svg">птахи.svg</a>.</p>':''):
 '<label>Текст допису <textarea data-icp-source="text" readonly rows="6">'+esc(passage+' Перельоти різних видів тривають від кількох днів до кількох тижнів. За птахами можна спостерігати з відстані, не турбуючи їх.')+'</textarea></label>'+controls(b('copy-text','Копіювати виділений текст'),b('copy-url','Копіювати адресу'),b('paste','Вставити до документа'))+
 '<p>Буфер обміну: '+(j.clip==='text'?'виділений текст':j.clip==='address'?'адреса сторінки':'порожній')+'.</p>'):'')+'</article>':''));
 return i===0?left:'<div class="icp-split">'+left+doc(j,'вправа 2.3.5.docx','Зберегти вправу 2.3.5.docx')+'</div>';
}
function communicate(j,i){
 if(i===0){
  return windowUI('Padlet · навчальна дошка',
   controls(b('create','+ Додати допис'))+
   (j.padCreated&&!j.padPublished?input('title','Назва допису',j.title)+area('post','Якими сервісами користуєшся для спілкування?',j.post)+controls(b('publish','Опублікувати')):'')+
   '<div class="icp-split"><section class="icp-lane" data-icp-lane="one"><h3>Чернетки й нові дописи</h3>'+
    (j.padPublished&&!j.padMoved?'<article draggable="true" data-icp-post><strong>'+esc(j.title)+'</strong><p>'+esc(j.post)+'</p>'+b('move','Перемістити в «Для обговорення»')+'</article>':'')+'</section>'+
   '<section class="icp-lane" data-icp-lane="two"><h3>Для обговорення</h3>'+
    (j.padPublished&&j.padMoved?'<article><strong>'+esc(j.title)+'</strong><p>'+esc(j.post)+'</p></article>':'')+'</section></div>');
 }
 return windowUI('Zoom · навчальна конференція',
  (!j.joined?'<h3>Відеозустріч гуртка</h3><p>Не потрібно вмикати камеру або мікрофон.</p>'+controls(b('join','Приєднатися')):'<div class="icp-call">Відеозустріч гуртка · підключено</div>'+controls(b('chat','Чат',j.chat?'aria-pressed="true"':'')))+
  (j.chat?area('message','Повідомлення учасникам',j.message)+controls(b('send','Надіслати в навчальний чат'))+(j.sent?'<p><b>Ти:</b> '+esc(j.message)+'</p>':''):''));
}
function sources(j,i){
 if(i===1){
  return windowUI('Навчальний браузер',controls(b('new-tab','+ Нова вкладка',j.newTab?'aria-pressed="true"':''))+(j.newTab?address(j):'')+
   (j.home?'<h3>NASA Space Place</h3>'+controls(b('earth','Earth',j.earth?'aria-pressed="true"':'')):'')+(j.earth?controls(b('media','Media',j.media?'aria-pressed="true"':'')):'')+(j.media?controls(b('nasa','How Much Water Is on Earth?') ):'')+
   (j.nasaPage?'<article class="icp-source"><h3>Скільки води на Землі?</h3>'+
   '<div data-icp-player><video preload="none" playsinline controls aria-label="Відео NASA: Скільки води на Землі?" src="'+nasaVideo+'"><track kind="captions" src="./materials/nasa-water-uk.vtt" srclang="uk" label="Українські навчальні субтитри"></video>'+
   controls(b('player-play','Відтворити'),b('player-pause','Пауза'),b('player-settings','Налаштування'),b('fullscreen','На весь екран'))+
   '<div data-icp-settings hidden>'+controls(b('player-subtitles','Субтитри'),b('player-translate','Автопереклад','hidden'),b('player-uk','Українська','hidden'))+'</div>'+
   '<p data-icp-player-note role="status">'+esc(j.playerNote)+'</p></div>'+
   '<p>Українська доріжка в моделі підготовлена за матеріалом NASA. У зовнішньому програвачі назви команд і доступність автоперекладу можуть відрізнятися.</p>'+
   href(nasa,'Відкрити офіційну сторінку NASA')+controls(b('nasa-read','Прочитати українське пояснення, якщо відео недоступне'))+
   (j.nasaRead?'<p>Вода вкриває приблизно 71% поверхні Землі. Більшість води є солоною, тож цей відсоток не означає, що її можна пити.</p>':'')+
   area('report','Що ти дізнався про воду на Землі?',j.report)+'</article>':''));
 }
 return '<div class="icp-split">'+windowUI('Навчальний браузер',address(j)+
 (j.home?'<form class="icp-form" data-icp-form="search">'+input('query','Пошук у Вікіпедії',j.query)+b('search','Знайти')+'</form>':'')+
 (j.results?controls(b('wiki','Переробка відходів')):'')+
 (j.wikiRead?'<article class="icp-source"><h3>Переробка відходів</h3>'+controls(b('wiki-significance','Значення переробки'),b('wiki-materials','Види вторинної сировини'))+(j.wikiSignificance?'<p>Переробка відходів дає змогу повторно використати матеріали й зменшує потребу в новій сировині.</p>':'')+(j.wikiMaterials?'<p>До матеріалів для окремого збору належать папір, скло, пластик і метал.</p>':'')+''+href(wiki,'Відкрити статтю у Вікіпедії')+'<ol><li>Яку назву має стаття?</li><li>Чому переробляти відходи корисно?</li><li>Які матеріали збирають окремо?</li></ol></article>':''))+
 doc(j,'Практична робота №2.docx','Зберегти Практичну роботу №2.docx')+'</div>';
}
const layouts={'web-search':search,'download-rescue':download,'communication-hub':communicate,'learning-resources':sources};
function issue(id,i,j,forExport=false){
 if(id==='web-search')return i===0?(!j.myth?'Відкрий текстовий результат про Дажбога.':!j.imageSource?'Перейди в «Зображення», відкрий ескіз, а потім сторінку джерела.':''):
  !j.reverse?'Відкрий нову вкладку, вибери файл вправи та запусти пошук за зображенням.':j.answer.trim()!=='3'?'Порахуй рядки в результатах навчальної моделі.':j.report.trim().length<15?'Запиши короткий висновок про те, що показав пошук.':'';
 if(id==='download-rescue')return i===0?(!j.folder?'Збережи зображення з контекстного меню й відкрий папку «Завантаження».':''):
  !j.pasteText||!j.report.split('\n').some(line=>line.trim()===passage)?'Виділи рівно перші три речення й встав їх у документ.':
  !j.pasteAddress||!j.report.split('\n').some(line=>line.trim()===zvid)?'Скопіюй адресу з адресного рядка й устав її в окремий абзац.':!forExport&&!j.exported?'Збережи документ кнопкою «Зберегти вправу 2.3.5.docx».':'';
 if(id==='communication-hub')return i===0?(!j.padPublished?'Створи й опублікуй допис про сервіси спілкування.':!j.padMoved?'Перемісти допис в іншу колонку.':''):!j.joined?'Приєднайся до навчальної конференції.':!j.sent?'Відкрий чат і надішли власне повідомлення.':'';
 return i===0?(!j.wikiRead?'Відкрий статтю про переробку відходів.':(!j.wikiSignificance||!j.wikiMaterials)?'Відкрий обидва розділи зі змісту статті.':j.report.split('\n').filter(x=>x.trim().length>=8).length<3?'Запиши відповіді на три запитання окремими абзацами.':!forExport&&!j.exported?'Збережи документ «Практична робота №2.docx».':''):
  !j.nasaRead&&!(j.played&&j.paused&&j.uk&&j.resumed&&j.fullscreen&&j.fullscreenExit)?'Виконай дії з програвачем: відтворення, пауза, українські субтитри, повторне відтворення та вхід і вихід із повноекранного режиму. Якщо відео недоступне, відкрий українське пояснення.':j.report.trim().length<12?'Запиши висновок про воду на Землі.':'';
}
function render(id,s){
 const model=s.internetPractice,i=model.index,j=model.jobs[i],job=s.jobs[i],data=specs[id][i];
 return '<article class="lw-panel icp" data-icp-root><h2>Практика</h2><p>Тут дві практичні роботи. Почни з будь-якої: кожна дає половину результату за практику.</p>'+
 controls(...specs[id].map((_,n)=>b('job'+n,'Практичне завдання '+(n+1),'aria-pressed="'+(i===n)+'"')))+
 '<section class="icp-brief"><h3>'+data[0]+'</h3><p>'+data[1]+'</p></section>'+
 layouts[id](j,i)+
 '<p data-icp-feedback role="status">'+esc(j.notice)+'</p>'+
 '<p>'+(job.best===null?'Ще не перевірено':'Найкращий результат: '+job.best+'%')+'</p>'+
 controls(b('check','Перевірити роботу'),'')+
 '<nav aria-label="Перегортання практичних робіт" class="icp-nav">'+b('job0','← Назад',i===0?'disabled':'')+'<span>'+(i+1)+' із 2</span>'+b('job1','Далі →',i===1?'disabled':'')+'</nav></article>';
}
function saveFile(bytes,name){
 const url=URL.createObjectURL(new Blob([bytes],{type:'application/vnd.openxmlformats-officedocument.wordprocessingml.document'}));
 const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function bind(main,id,s,{save,redraw}){
 const host=main.querySelector('[data-icp-root]');if(!host)return;
 const i=s.internetPractice.index,j=s.internetPractice.jobs[i];
 const norm=s=>String(s).trim().toLowerCase().replace(/^https?:\/\//,'').replace(/^www\./,'').replace(/\/+$/,'');
 const tell=(message,notice=false)=>{
  j.notice=message;save();host.querySelector('[data-icp-feedback]').textContent=message;
  if(notice)window.CyfroAnswer?.notice(message);
 };
 const changed=(focus='')=>{j.notice='';save();redraw();if(focus)document.querySelector(focus)?.focus({preventScroll:true});};
 function act(a){
  if(/^job[01]$/.test(a)){s.internetPractice.index=Number(a.slice(-1));changed('[data-icp="'+a+'"]');return;}
  if(a==='visit'){
   const expected=id==='web-search'?'google.com.ua':id==='download-rescue'?'zvidusil.in.ua':i===0?'uk.wikipedia.org':'spaceplace.nasa.gov';
   const addr=norm(j.address);
   if(addr!==expected&&!(id==='web-search'&&addr==='google.com')){tell('Для цієї вправи введи адресу '+expected+'.',true);return;}
   j.home=true;
  }
  if(a==='search'){
   if(id==='web-search'){
    if(!/дажбог/i.test(j.query)||(!j.imageTab&&!/міф|легенд|слов[’'ʼ]?ян/i.test(j.query))){tell(j.imageTab?'У запиті має бути ім’я Дажбог.':'Додай до запиту «Дажбог» уточнення: міф, легенда або слов’янська міфологія.',true);return;}
    if(j.imageTab)j.imageResults=true;else j.results=true;
   }else{if(!/відход|утиліза|перероб/i.test(j.query)){tell('Введи слова «переробка відходів» або подібний запит.',true);return;}j.results=true;}
  }
  if(a==='text-tab')j.imageTab=false;
  if(a==='image-tab')j.imageTab=true;
  if(a==='myth')j.myth=true;
  if(a==='thumb')j.thumb=true;
  if(a==='image-source')j.imageSource=true;
  if(a==='new-tab')j.newTab=true;
  if(a==='camera')j.camera=true;
  if(a==='pick-file')j.picked=true;
  if(a==='reverse')j.reverse=true;
  if(a==='first-post')j.firstPost=true;
  if(a==='menu')j.photoMenu=true;
  if(a==='save-image')j.imageSaved=true;
  if(a==='folder')j.folder=true;
  if(a==='copy-text'){
   const source=host.querySelector('[data-icp-source="text"]');
   const part=source.value.slice(source.selectionStart,source.selectionEnd);
   if(!part.trim()){tell('Спочатку виділи потрібний текст у джерелі.',true);return;}
   j.clip='text';j.copiedText=true;j.answer=part;changed('[data-icpf="report"]');return;
  }
  if(a==='copy-url'){
   const source=host.querySelector('[data-icpf="address"]');source.focus();source.select();
   j.clip='address';j.copiedAddress=true;changed('[data-icpf="report"]');return;
  }
  if(a==='paste'){
   if(!j.clip){tell('Буфер обміну порожній. Спочатку щось скопіюй.',true);return;}
   const val=j.clip==='text'?j.answer:zvid;
   j.report=(j.report.trim()?j.report.trim()+'\n':'')+val;
   if(j.clip==='text')j.pasteText=true;else j.pasteAddress=true;
   j.exported=false;
  }
  if(a==='create')j.padCreated=true;
  if(a==='publish'){
   if(!j.title.trim()||j.post.trim().length<6){tell('Запиши назву та перелік сервісів, а потім опублікуй допис.',true);return;}
   j.padPublished=true;
  }
  if(a==='move')j.padMoved=true;
  if(a==='join')j.joined=true;
  if(a==='chat')j.chat=true;
  if(a==='send'){
   if(j.message.trim().length<6){tell('Напиши власне коротке повідомлення для учасників.',true);return;}
   j.sent=true;
  }
  if(a==='wiki')j.wikiRead=true;
  if(a==='wiki-significance')j.wikiSignificance=true;
  if(a==='wiki-materials')j.wikiMaterials=true;
  if(a==='earth')j.earth=true;
  if(a==='media')j.media=true;
  if(a==='nasa')j.nasaPage=true;
  if(a==='nasa-read')j.nasaRead=true;
  if(a.startsWith('player-')||a==='fullscreen'){
   const box=host.querySelector('[data-icp-player]'),video=box?.querySelector('video'),note=box?.querySelector('[data-icp-player-note]');
   if(!video)return;
   const feedback=msg=>{j.playerNote=msg;note.textContent=msg;save();};
   if(a==='player-play'){video.play().then(()=>{j.played=true;if(j.paused&&j.uk)j.resumed=true;feedback('Відео відтворюється.');}).catch(()=>feedback('Відео не завантажилося. Скористайся українським поясненням під програвачем.'));}
   if(a==='player-pause'){video.pause();if(j.played)j.paused=true;feedback('Відео на паузі.');}
   if(a==='player-settings'){const settings=box.querySelector('[data-icp-settings]');settings.hidden=!settings.hidden;}
   if(a==='player-subtitles')box.querySelector('[data-icp="player-translate"]').hidden=false;
   if(a==='player-translate')box.querySelector('[data-icp="player-uk"]').hidden=false;
   if(a==='player-uk'&&video.textTracks.length){video.textTracks[0].mode='showing';j.uk=true;feedback('Українські субтитри ввімкнено.');}
   if(a==='fullscreen'){
    if(document.fullscreenElement===box){Promise.resolve(document.exitFullscreen()).then(()=>{j.fullscreenExit=true;feedback('Вихід із повноекранного режиму.');}).catch(()=>{});}
    else if(box.requestFullscreen){box.requestFullscreen().then(()=>{j.fullscreen=true;feedback('Повноекранний режим. Натисни кнопку ще раз або Escape, щоб вийти.');}).catch(()=>feedback('Повноекранний режим недоступний у цьому браузері.'));}
    else feedback('Повноекранний режим недоступний у цьому браузері.');
   }
   return;
  }
  if(a==='export'){
   const problem=issue(id,i,j,true);if(problem){tell(problem,true);return;}
   const filename=id==='download-rescue'?'вправа 2.3.5.docx':'Практична робота №2.docx';
   const bytes=window.CyfroDocx?.documentBytes([{kind:'title',text:filename.slice(0,-5)},...j.report.split('\n').map(line=>({text:line}))]);
   if(!bytes){tell('Збереження документа тимчасово недоступне. Онови сторінку й повтори.');return;}
   saveFile(bytes,filename);j.exported=true;tell('Документ збережено. Тепер перевір роботу.');return;
  }
  if(a==='check'){
   const problem=issue(id,i,j);if(problem){tell(problem,true);return;}
   s.jobs[i].attempts=Math.max(1,s.jobs[i].attempts);s.jobs[i].best=100;j.notice='Роботу виконано. Результат збережено.';save();redraw();return;
  }
  changed(a==='create'?'[data-icpf="title"]':a==='chat'?'[data-icpf="message"]':a==='paste'?'[data-icpf="report"]':'[data-icp="'+a+'"]');
 }
 host.addEventListener('input',e=>{const k=e.target.dataset.icpf;if(!keys.includes(k))return;j[k]=text(e.target.value);if(k==='report')j.exported=false;if(k==='message')j.sent=false;save();});
 host.addEventListener('click',e=>{
  const action=e.target.closest('[data-icp]')?.dataset.icp;
  if(action){act(action);return;}
  if(e.target.closest('a[href="'+nasa+'"]')){j.video=true;save();}
 });
 host.addEventListener('submit',e=>{e.preventDefault();act(e.target.dataset.icpForm);});
 host.querySelector('[data-icp-player]')?.addEventListener('fullscreenchange',e=>{if(j.fullscreen&&!document.fullscreenElement){j.fullscreenExit=true;save();}});
 host.addEventListener('contextmenu',e=>{if(id==='download-rescue'&&i===0&&e.target.matches('.icp-figure img')){e.preventDefault();act('menu');}});
 host.addEventListener('keydown',e=>{
  if(!(e.ctrlKey||e.metaKey)||id!=='download-rescue'||i!==1)return;
  const k=e.key.toLowerCase();
  if(k==='c'&&e.target.matches('[data-icp-source="text"]')){e.preventDefault();act('copy-text');}
  if(k==='c'&&e.target.matches('[data-icpf="address"]')&&j.home){e.preventDefault();act('copy-url');}
  if(k==='v'&&e.target.matches('[data-icpf="report"]')&&j.clip){e.preventDefault();act('paste');}
 });
 host.addEventListener('dragstart',e=>{if(e.target.matches('[data-icp-post]'))e.dataTransfer.setData('text/plain','class-lesson-post');});
 host.addEventListener('dragover',e=>{if(j.padPublished&&!j.padMoved&&e.target.closest('[data-icp-lane="two"]'))e.preventDefault();});
 host.addEventListener('drop',e=>{if(j.padPublished&&!j.padMoved&&e.target.closest('[data-icp-lane="two"]')&&e.dataTransfer.getData('text/plain')==='class-lesson-post'){e.preventDefault();act('move');}});
}
window.CyfroInternetPractice=Object.freeze({has:id=>Object.hasOwn(specs,id),clean,started,render,bind,help:(id,s)=>specs[id][s.internetPractice.index][1]});
})();
