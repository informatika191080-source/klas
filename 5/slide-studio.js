(function () {
'use strict';
const id = 'slide-studio', key = 'cyfropomich5_slides_v1';
const parts = ['Знайди об’єкти', 'Оформи слайд', 'Створи фотовиставку'];
const pets = ['Хом’як', 'Морська свинка', 'Черепаха', 'Кошеня', 'Собака'];
const meta = {[id]: {world:'workshop', face:0, person:'Олі', parts,
 title:'Студія слайдів', description:'Відредагуй слайд про природу та збери власну фотовиставку.',
 story:'Оля пише: «На шкільній виставці ми покажемо дві презентації. На слайді про дослідження природи зник заголовок, а фотографії домашніх улюбленців лежать окремо. Допоможеш підготувати показ для п’ятикласників?»'}};
const defaults = () => ({stage:0,started:false,finished:false,errors:0,hints:0,found:0,theme:false,heading:'',author:'',photos:0,preview:0});
const escape = value => value.replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
const titleOK = value => value.trim().toLocaleLowerCase('uk') === 'вивчення природи';
function validate(s) {
 const integer = (n,max) => Number.isInteger(n) && n >= 0 && n <= max;
 if (!s || !integer(s.stage,3) || !integer(s.found,2) || !integer(s.photos,5) || !integer(s.preview,6) ||
 typeof s.author !== 'string' || s.author.length > 32 || typeof s.heading !== 'string' || s.heading.length > 64 ||
 typeof s.theme !== 'boolean' || s.finished !== (s.stage === 3) || (s.stage >= 1 && s.found !== 2) ||
 (s.stage >= 2 && (!s.theme || !titleOK(s.heading))) || (s.preview && s.photos !== 5) ||
 (s.finished && (s.preview !== 6 || !s.author.trim()))) throw Error('slide-studio-progress');
}
async function download(author) {
 const response = await fetch('./materials/pets/template.pptx');
 if (!response.ok) throw Error('template');
 const bytes = new Uint8Array(await response.arrayBuffer()), view = new DataView(bytes.buffer);
 const files = {}, decoder = new TextDecoder();
 // The bundled template uses uncompressed local ZIP entries with known sizes.
 let offset = 0;
 while (view.getUint32(offset,true) === 0x04034b50) {
  const size = view.getUint32(offset+18,true), nameSize = view.getUint16(offset+26,true);
  const name = decoder.decode(bytes.subarray(offset+30,offset+30+nameSize));
  const start = offset+30+nameSize+view.getUint16(offset+28,true);
  files[name] = bytes.subarray(start,start+size);
  offset = start+size;
 }
 const title = 'ppt/slides/slide1.xml';
 files[title] = decoder.decode(files[title]).replace('AUTHOR_PLACEHOLDER', () => escape(author));
 const url = URL.createObjectURL(new Blob([window.CyfroZip.zip(files)], {type:'application/vnd.openxmlformats-officedocument.presentationml.presentation'}));
 const link = document.createElement('a'); link.href=url; link.download='Домашні улюбленці.pptx';link.click();setTimeout(()=>URL.revokeObjectURL(url),30000);
}
function mount() {
 const host = document.getElementById(id);
 let s = defaults(), note = '', saved = true;
 try {const raw = JSON.parse(localStorage.getItem(key)); if(raw){validate(raw);s=raw;}} catch {}
 const save = () => {try {localStorage.setItem(key,JSON.stringify(s));saved=true;} catch {saved=false;}};
 const button = (action,label,cls='navbtn') => '<button type="button" class="'+cls+'" data-slide-action="'+action+'">'+label+'</button>';
 const photo = (index) => '<img src="./materials/pets/'+index+'.jpg" alt="'+pets[index]+'">';
 function tip() {
  if(s.stage===0) return ['На зразку слайда натисни його заголовок.','Тепер натисни фотографію на цьому самому слайді.','Натисни «Перевірити».'][s.found];
  if(s.stage===1) return !s.theme?'Натисни «Тема «Природа»».':!titleOK(s.heading)?'У полі заголовка введи «Вивчення природи».':'Натисни «Перевірити».';
  if(s.stage===2) return !s.author.trim()?'На титульному слайді введи ім’я або псевдонім.':s.photos<5?'Натисни фото для слайда «'+pets[s.photos]+'».':!s.preview?'Натисни «Почати показ».':s.preview<6?'Натисни «Наступний слайд».':'Натисни «Завершити показ».';
  return 'Завантаж презентацію та відкрий її в PowerPoint.';
 }
 function album() {
  if(s.preview) return '<div class="ss-paper nature"><small>Показ · '+s.preview+' / 6</small><h3>'+(s.preview===1?'Домашні улюбленці':pets[s.preview-2])+'</h3>'+(s.preview===1?'<p>Ті, хто живуть поруч із нами</p><p>'+escape(s.author)+'</p>':photo(s.preview-2))+'</div>'+button(s.preview<6?'next':'check',s.preview<6?'Наступний слайд':'Завершити показ','btn');
  return '<label>Автор або авторка презентації <input maxlength="32" data-field="author" value="'+escape(s.author)+'" placeholder="Ім’я або псевдонім"></label>'+(s.photos<5?'<div class="ss-paper nature"><small>Слайд '+(s.photos+2)+' із 6</small><h3>'+pets[s.photos]+'</h3><p>Вибери фотографію для цього слайда.</p></div><div class="ss-gallery">'+[3,1,4,0,2].map(i=>button('pet'+i,photo(i))).join('')+'</div>':'<p>Усі п’ять фотографій на своїх місцях.</p>'+button('show','Почати показ','btn'));
 }
 function draw() {
  const steps='<nav class="route" aria-label="Частини пригоди">'+parts.map((x,i)=>'<span class="'+(i<s.stage?'done':i===s.stage?'active':'')+'">'+(i<s.stage?'✓ ':i+1+'. ')+x+'</span>').join('')+'</nav>';
  let body='';
  if(s.stage===0) body='<p>Презентація складається зі слайдів. На одному слайді можна розмістити кілька об’єктів. Наприклад, заголовок — текстовий об’єкт, а фотографія — графічний.</p><div class="ss-paper nature"><small>Слайд 1 · Фотовиставка</small>'+button('title','Домашні улюбленці','ss-title')+button('picture',photo(3),'ss-photo')+'</div>'+(s.found===2?button('check','Перевірити','btn'):'');
  if(s.stage===1) body='<p>Оля готує слайд про методи дослідження. Застосуй тему «Природа», потім додай заголовок «Вивчення природи».</p>'+button('theme',s.theme?'✓ Тему «Природа» застосовано':'Тема «Природа»')+'<div class="ss-paper '+(s.theme?'nature':'')+'"><small>Слайд 2 · Методи вивчення природи</small><label>Заголовок слайда<input data-field="heading" maxlength="64" value="'+escape(s.heading)+'" placeholder="Введи заголовок"></label><p>Спостереження · Експеримент · Вимірювання</p></div>'+button('check','Перевірити','btn');
  if(s.stage===2) body=album();
  if(s.finished) body='<p>Твоя презентація містить титульний слайд і п’ять слайдів із фотографіями. Відкрий файл у PowerPoint, щоб продовжити редагування.</p><div class="actions">'+button('download','Завантажити презентацію (.pptx)','btn')+' <button class="navbtn" data-academy-link="topics">До пригод</button></div>';
  host.innerHTML=steps+'<section class="ss-task"><h2 tabindex="-1">'+(parts[s.stage]||'Фотовиставка готова!')+'</h2><p class="ss-tip" role="status">'+tip()+'</p>'+body+'<p class="ss-feedback" role="status"></p></section>';
  host.querySelector('.ss-feedback').textContent=note+(saved?'':' Автозбереження недоступне.');
 }
 function wrong(message){s.errors++;note=message;save();host.querySelector('.ss-feedback').textContent=note;}
 function change(message=''){note=message;save();draw();document.dispatchEvent(new CustomEvent('cyfro-mission-stage'));}
 host.oninput=e=>{const field=e.target.dataset.field;if(!['author','heading'].includes(field))return;s[field]=e.target.value;save();host.querySelector('.ss-tip').textContent=tip();host.querySelector('.ss-feedback').textContent='';};
 host.onclick=async e=>{
  const b=e.target.closest('[data-slide-action]');if(!b)return;
  const a=b.dataset.slideAction;
  if(a==='download'){try{await download(s.author);}catch{wrong('Не вдалося завантажити файл. Перевір з’єднання та натисни кнопку ще раз.');}return;}
  if(a==='title'||a==='picture'){if(s.found===2)return;if(a!==(s.found===0?'title':'picture'))return wrong(tip());s.found++;change('Правильно!');return;}
  if(a==='theme'){s.theme=true;change();return;}
  if(a.startsWith('pet')){if(!s.author.trim())return wrong(tip());if(Number(a.slice(3))!==s.photos)return wrong('На слайді написано «'+pets[s.photos]+'». Знайди фото цієї тварини.');s.photos++;change('Правильно! Фото додано.');return;}
  if(a==='show'||a==='next'){if(!s.author.trim())return wrong(tip());s.preview++;change();return;}
  if(a==='check'){
   if(s.stage===1&&(!s.theme||!titleOK(s.heading)))return wrong(tip());
   window.CyfroUX.pass({title:'Правильно!',text:['Ти впізнав обидва об’єкти слайда.','Слайд має тему оформлення й заголовок.','Усі шість слайдів готові до виставки.'][s.stage],nextLabel:s.stage===2?'До результату':'Далі',onNext(){s.stage++;s.finished=s.stage===3;change();window.CyfroUX.step(host);}});
  }
 };
 window.CyfroMission={title:meta[id].title,help(){s.hints++;save();return tip();},branches(){return [['Макет слайда','Макет визначає, де будуть заголовок, текст і зображення.'],['Тема оформлення','Тема задає узгоджені кольори та шрифти презентації.']];},locate(){host.querySelector('.ss-tip')?.scrollIntoView({block:'center'});}};
 window.CyfroLessonDispose=()=>{host.onclick=null;host.oninput=null;};
 s.started=true;save();draw();
}
window.CyfroSlides={meta,defaults,validate,mount};
})();
