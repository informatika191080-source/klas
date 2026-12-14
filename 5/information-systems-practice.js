/* Grade 5 · task 1.3.5: research four programs and create an editable presentation. */
(function(){
'use strict';
const labels=['Перші автори','Рік першого випуску','Інформаційна технологія','Використання сьогодні'];
const cases=[
 {name:'VisiCalc',wiki:'https://uk.wikipedia.org/wiki/VisiCalc',year:'1979',author:[/бр[іи]кл|bricklin/u,/франкстон|frankston/u],method:/таблиц|обчисл|розрах/u,
  source:'Ден Бріклін · історія VisiCalc',url:'https://www.danbricklin.com/visicalc.htm',
  reading:'Ден Бріклін і Боб Франкстон створили одну з перших поширених електронних таблиць. VisiCalc вийшла 1979 року. У таблицях обчислення можна виконувати за формулами й повторювати після зміни даних.'},
 {name:'PowerPoint',wiki:'https://uk.wikipedia.org/wiki/Microsoft_PowerPoint',year:'1987',author:[/гаскінс|ґаскінс|gaskins/u,/остін|остин|austin/u],method:/слайд|презентац|мультимед/u,
  source:'Роберт Ґаскінс · історія PowerPoint',url:'https://www.robertgaskins.com/',
  reading:'Ідею PowerPoint запропонував Роберт Ґаскінс, а Денніс Остін і Том Радкін працювали над розробкою. У 1987 році перша версія вийшла для Macintosh. Програма дає змогу створювати й показувати слайди.'},
 {name:'Inkscape',wiki:'https://uk.wikipedia.org/wiki/Inkscape',year:'2003',author:[/гаррінгтон|харрінгтон|harrington/u,/герст|херст|х[ь’']?юрст|hurst/u,/гулд|ґулд|голд|gould/u,/mentalguy|менталгай|менталґай/u],method:/вектор|svg|графік/u,
  source:'Історія проєкту Inkscape',url:'https://wiki.inkscape.org/wiki/InkscapeHistory',
  reading:'У 2003 році проєкт започаткували Брайс Гаррінгтон, MenTaLguY, Нейтан Герст і Тед Гулд. Елементи векторного малюнка зберігаються як фігури й лінії, тому їх можна змінювати окремо. Редактор використовують для іконок, схем і логотипів.'},
 {name:'Mortal Kombat',wiki:'https://uk.wikipedia.org/wiki/Mortal_Kombat',year:'1992',author:[/бун|boon/u,/тоб[іи]ас|tobias/u],method:/ігр|ігров|відеогр|гра|інтерактив|анімац/u,
  source:'Національний музей гри · історична довідка',url:'https://www.museumofplay.org/games/mortal-kombat/',
  reading:'Першу гру створили Ед Бун і Джон Тобіас у команді Midway. Вона з’явилася 1992 року. Цей приклад показує, як програма в реальному часі реагує на дії гравців і змінює зображення та звук. Сьогодні цю технологію використовують у відеоіграх, зокрема в навчальних.'}
];
const title='З історії інформаційних технологій', weights=[1,.7,.4], tabs=['Файл','Основне','Показ слайдів'];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const plain=s=>String(s??'').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g,'').trim();
const text=(s,len)=>typeof s==='string'?s.slice(0,len):'';
const int=(x,n)=>Number.isInteger(x)&&x>=0&&x<n?x:0;
const fresh=()=>({added:false,read:false,fields:['','','','']});
const legacy=[
 {authors:'Ден Бріклін і Боб Франкстон',year:'1979 рік',technology:'Опрацювання чисел в електронних таблицях',today:'Сучасна таблиця підраховує загальну вартість покупок',other:'У музеї поруч стоїть принтер'},
 {authors:'Роберт Ґаскінс, Денніс Остін і Том Радкін',year:'1987 рік',technology:'Подання інформації через мультимедійні презентації',today:'Презентація показує й пояснює проєкт класу',other:'Екран у залі стоїть біля дверей'}
];
function clean(raw){
 const slides=cases.map((_,i)=>{
  const r=raw?.slides?.[i];if(r)return {added:r.added===true,read:r.read===true,fields:labels.map((_,k)=>text(r.fields?.[k],k===1?24:180))};
  const old=raw?.tasks?.[i];
  if(old?.read||old?.tried||old?.slots?.some(Boolean))return {added:true,read:old.read===true,fields:labels.map((_,k)=>legacy[i]?.[old.slots?.[k]]||'')};
  return fresh();
 });
 return {slides,active:int(raw?.active??raw?.work,4),tab:tabs.includes(raw?.tab)?raw.tab:'Основне',presenting:raw?.presenting===true&&slides.some(x=>x.added),readOpen:raw?.readOpen!==false,roles:['','',''].map((_,i)=>text(raw?.roles?.[i],32)),notice:text(raw?.notice,250)};
}
const data=s=>s.systemsPractice||(s.systemsPractice=clean());
const started=s=>data(s).slides.some(t=>t.added||t.read||t.fields.some(Boolean));
const norm=x=>plain(x).toLocaleLowerCase('uk-UA').replace(/\s+/g,' ');
const aliases=(r,pattern)=>pattern.some(p=>p.test(r));
function criteria(c,d){
 const [a,y,m,u]=d.fields.map(norm);
 const words=u.match(/\p{L}+/gu)||[];
 return [c.author.every(r=>r.test(a)),new RegExp('(^|[^0-9])'+c.year+'([^0-9]|$)').test(y),c.method.test(m),words.length>=4&&new Set(words).size>=4&&aliases(u,[c.method,/створ|роб|підрах|підгот|малю|розрах|змін|показ|опрац|навч|грав|гейм/u])];
}
const button=(id,label,extra='',cls='navbtn')=>'<button type="button" class="'+cls+'" data-isp="'+id+'" '+extra+'>'+esc(label)+'</button>';
const active=b=>'aria-pressed="'+Boolean(b)+'"';
const status=(c,d)=>d.added&&d.read&&criteria(c,d).every(Boolean);
const show=(i,d)=>'<article class="isp-slide" aria-label="Показ слайда"><header><span>'+title+'</span><h3>'+esc(cases[i].name)+'</h3></header><dl>'+labels.map((l,k)=>'<div><dt>'+l+'</dt><dd>'+esc(d.fields[k]||'Не заповнено')+'</dd></div>').join('')+'</dl><footer>Джерело: '+esc(cases[i].source)+'</footer></article>';
function render(s){
 const d=data(s),i=d.active,c=cases[i],t=d.slides[i],done=d.slides.filter((x,k)=>status(cases[k],x)).length;
 const nav=cases.map((q,k)=>button('slide-'+k,(k+1)+'. '+q.name+(d.slides[k].added?'':' · без слайда'),active(k===i)+' aria-label="'+esc(q.name)+ '"')).join('');
 const story='<h2>З історії інформаційних технологій</h2><p>Дослідіть чотири програми й створіть презентацію. На окремому слайді для кожної програми запишіть її перших авторів, рік випуску, інформаційну технологію та приклад сучасного використання. Збережіть презентацію як «завдання 1.3.5.pptx».</p>';
 if(d.presenting&&t.added)return '<section class="lw-panel isp" data-isp-workspace><h2>Показ слайдів</h2>'+show(i,t)+'<div class="actions">'+button('previous','Попередній слайд')+button('next','Наступний слайд')+button('end-show','Завершити показ')+'</div></section>';
 const deck='<section class="isp-chrome" aria-label="Редактор презентації"><header class="isp-appbar"><span aria-hidden="true">▣</span> завдання 1.3.5.pptx</header><div class="actions isp-tabs" aria-label="Вкладки редактора">'+tabs.map((v,k)=>button('tab-'+k,v,active(v===d.tab))).join('')+'</div><div class="actions isp-ribbon">'+(d.tab==='Файл'?button('deck','Зберегти як PPTX',(done===4?'':'aria-disabled="true"')):d.tab==='Показ слайдів'?button('start-show','З початку')+button('show-current','Із поточного слайда'):button('add','Додати слайд',t.added?'disabled':'')+'<small>Слайди</small>')+'</div><div class="isp-panes"><nav class="isp-thumbs" aria-label="Слайди презентації">'+nav+'</nav><div class="isp-canvas">'+(t.added?'<article class="isp-slide"><header><span>'+title+'</span><h3>'+esc(c.name)+'</h3></header><dl>'+labels.map((label,k)=>'<div><dt><label for="isp-research-'+k+'">'+label+'</label></dt><dd><textarea id="isp-research-'+k+'" data-isp-field="'+k+'" maxlength="'+(k===1?24:180)+'" rows="'+(k===1?1:2)+'">'+esc(t.fields[k])+'</textarea></dd></div>').join('')+'</dl></article>':'<div class="isp-empty"><p>Створи слайд про '+esc(c.name)+'.</p><p>Вибери <strong>Основне → Додати слайд</strong>.</p></div>')+'</div></div><footer class="isp-app-status">Слайдів у презентації: <span data-isp-added>'+d.slides.filter(q=>q.added).length+'</span> із 4</footer></section>';
 const roles='<details class="isp-detail"><summary>Розподіл роботи в групі</summary><p>Домовтеся, хто шукає матеріали, хто їх узагальнює і хто оформлює презентацію. Можна записати псевдоніми.</p><div class="isp-roles">'+['Шукає джерела','Перевіряє відомості','Оформлює презентацію'].map((v,j)=>'<label>'+v+'<input data-isp-role="'+j+'" maxlength="32" value="'+esc(d.roles[j])+'"></label>').join('')+'</div></details>';
 return '<section class="lw-panel isp" data-isp-workspace>'+story+roles+'<div class="isp-columns"><aside class="isp-detail isp-research"><h3>Досліди '+esc(c.name)+'</h3><ol><li>Відкрий джерело та знайди чотири потрібні відомості.</li><li>Додай слайд і запиши їх своїми словами.</li><li>Повтори для інших програм. Після перевірки відкрий «Файл» → «Зберегти як PPTX».</li></ol>'+button('read',t.read?'Показати або сховати довідку':'Відкрити довідку')+' <a href="'+esc(c.wiki)+'" target="_blank" rel="noopener noreferrer">Вікіпедія</a> · <a href="'+esc(c.url)+'" target="_blank" rel="noopener noreferrer">'+esc(c.source)+'</a>'+(t.read&&d.readOpen?'<p>'+esc(c.reading)+'</p>':'')+'</aside>'+deck+'</div>'+
 '<div class="isp-result"><p>Готових слайдів: <strong data-isp-done>'+done+'</strong> із 4.</p><p data-isp-status role="status">'+esc(d.notice)+'</p><div class="actions">'+button('check','Перевірити презентацію','','btn')+button('reset','Очистити цей слайд')+'</div><p class="tiny">Можна перевіряти слайди без втрати спроби, поки робота неповна. Раніше зараховані бали зберігаються.</p></div></section>';
}
function exportDeck(d){
 if(!window.CP5Pptx||!d.slides.every((x,i)=>status(cases[i],x)))return false;
 window.CP5Pptx.download({filename:'завдання 1.3.5.pptx',palette:{bg:'FFF8F1',fg:'202B42',accent:'9B3219'},
  slides:cases.map((c,i)=>({title:c.name,subtitle:title,body:[...labels.map((v,k)=>v+': '+plain(d.slides[i].fields[k])),'Джерело: '+c.url]}))});
 return true;
}

function bind(main,s,{save,redraw}){
 const root=main.querySelector('[data-isp-workspace]');if(!root)return;
 const d=data(s),say=t=>{d.notice=t;const e=root.querySelector('[data-isp-status]');if(e)e.textContent=t;save();};
 root.addEventListener('input',e=>{
  const m=e.target.dataset;
  if(m.ispRole!==undefined){d.roles[+m.ispRole]=text(e.target.value,32);save();}
  if(m.ispField!==undefined){const k=+m.ispField;d.slides[d.active].fields[k]=text(e.target.value,k===1?24:180);const o=root.querySelector('[data-isp-done]');if(o)o.textContent=d.slides.filter((v,i)=>status(cases[i],v)).length;const b=root.querySelector('[data-isp=deck]');if(b)b.setAttribute('aria-disabled',String(!d.slides.every((v,i)=>status(cases[i],v))));say('');}
 });
 root.addEventListener('click',e=>{
  const button=e.target.closest('[data-isp]');if(!button||!root.contains(button))return;
  const cmd=button.dataset.isp,i=d.active,t=d.slides[i];
  const update=(focus=cmd)=>{save();redraw();document.querySelector('[data-isp="'+focus+'"]')?.focus({preventScroll:true});};
  if(/^slide-[0-3]$/.test(cmd)){d.active=+cmd.slice(-1);d.notice='';update();return;}
  if(/^tab-[0-2]$/.test(cmd)){d.tab=tabs[+cmd.slice(-1)];update();return;}
  if(cmd==='read'){d.readOpen=t.read?!d.readOpen:true;t.read=true;update();return;}
  if(cmd==='add'){t.added=true;update('slide-'+i);document.getElementById('isp-research-0')?.focus({preventScroll:true});return;}
  if(cmd==='reset'){if(!t.added||!confirm('Очистити введений текст цього слайда? Бал не скинеться.'))return;t.fields=['','','',''];d.notice='Поля слайда очищено.';update();return;}
  if(cmd==='start-show'||cmd==='show-current'){
   const first=d.slides.findIndex(x=>x.added);if(first<0){say('Спочатку додай хоча б один слайд.');return;}
   if(cmd==='start-show'||!t.added)d.active=first;d.presenting=true;update('next');return;
  }
  if(cmd==='end-show'){d.presenting=false;update('tab-2');return;}
  if(cmd==='next'||cmd==='previous'){
   const available=d.slides.map((v,j)=>v.added?j:-1).filter(j=>j>=0),k=available.indexOf(i);
   if(k+1===available.length&&cmd==='next'){d.presenting=false;update('tab-2');return;}
   d.active=available[Math.max(0,k+(cmd==='next'?1:-1))]??i;update();return;
  }
  if(cmd==='deck'){if(!exportDeck(d))say('Заповни й перевір усі чотири слайди, щоб зберегти готову презентацію.');return;}
  if(cmd!=='check')return;
  const missing=d.slides.findIndex(t=>!t.added||!t.read||t.fields.some(x=>!plain(x)));
  if(missing>=0){d.active=missing;d.notice='Спочатку досліди '+cases[missing].name+' й заповни чотири поля цього слайда. Спробу не витрачено.';d.tab='Основне';update('slide-'+missing);return;}
  const results=d.slides.map((t,i)=>criteria(cases[i],t));
  for(let j=0;j<2;j++){
   const job=s.jobs[j],hits=results[j*2].concat(results[j*2+1]).filter(Boolean).length;
   if(job.best!==100&&job.attempts<weights.length){const score=Math.max(0,Math.round(100*hits/8*weights[job.attempts])-(job.hintPending?10:0));job.attempts++;job.hintPending=false;job.best=Math.max(job.best??0,score);}
  }
  const bad=results.findIndex(v=>v.some(x=>!x));
  if(bad>=0){d.active=bad;d.tab='Основне';d.notice=cases[bad].name+': перевір поля «'+labels.filter((_,j)=>!results[bad][j]).join('», «')+'» за джерелом.';update('slide-'+bad);return;}
  d.notice='Усі чотири слайди перевірено. Покажи презентацію або збережи її через «Файл».';update('tab-0');
 });
}
function help(s){const d=data(s),i=d.active,t=d.slides[i];if(!t.read)return 'Почни з джерела про '+cases[i].name+': знайди імена авторів та рік першого випуску.';if(!t.added)return 'На вкладці «Основне» натисни «Додати слайд».';
 const bad=criteria(cases[i],t).findIndex(x=>!x);return bad<0?'Відкрий наступну програму. Коли готові всі чотири слайди, перевір і збережи презентацію.':'Звір із джерелом поле «'+labels[bad]+'» і запиши відомості своїми словами.';}
window.CyfroSystemsPractice={clean,render,bind,started,help};
})();
