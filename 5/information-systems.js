/* Adventure 05: work a fictional station desk, not a real ticket service. */
(function(){
'use strict';
const ID='information-systems',KEY='cyfropomich5_lesson05_v1';
const parts=['Знайти рейс','Забронювати місце','Передати квиток'];
const meta={[ID]:{title:'Інформаційні системи. Інформаційні технології · Квиткове бюро',description:'Прийми заявку, знайди потрібний рейс і видай навчальний квиток.',world:'workshop',face:6,person:'Марти',story:'Марта: «У нашій навчальній касі треба видати квиток. Знайди рейс Дніпро → Київ на суботу, о 09:20. Пасажир просить вільне місце біля вікна й електронний квиток, не паперовий».',parts}};
const routes={to:'Дніпро → Київ',from:'Київ → Дніпро'},days={sat:'Субота',sun:'Неділя'};
const trains={morning:'09:20',evening:'16:40'};
const seats=[['2','2 · біля вікна · зайняте'],['3','3 · біля проходу · вільне'],['4','4 · біля вікна · вільне']];
const explanations=[
 'Каса передала запит, а програма опрацювала його й знайшла потрібний рейс у розкладі.',
 'Після бронювання в реєстрі стало на одне вільне місце менше. Наступна каса не зможе продати місце № 4 вдруге.',
 'Квиток надійшов у навчальний кабінет. Це приклад передавання повідомлення після опрацювання й збереження даних.'
];
const defaults=()=>({version:1,stage:0,started:false,finished:false,errors:0,hints:0,route:'',day:'',queried:false,train:'',seat:'',reserved:false,channel:'',sent:false,pending:false});
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const allowed=(k,vals)=>['',...vals].includes(k);
function validate(v){
 if(!v||v.version!==1||!Number.isInteger(v.stage)||v.stage<0||v.stage>3)throw Error('systems-progress');
 const out=defaults();
 for(const k of ['started','finished','queried','reserved','sent','pending']){if(typeof v[k]!=='boolean')throw Error('systems-flag');out[k]=v[k];}
 for(const k of ['errors','hints']){if(!Number.isInteger(v[k])||v[k]<0||v[k]>1000000)throw Error('systems-count');out[k]=v[k];}
 for(const [k,opts] of [['route',Object.keys(routes)],['day',Object.keys(days)],['train',Object.keys(trains)],['seat',seats.map(x=>x[0])],['channel',['account','print']]]){
  if(!allowed(v[k],opts))throw Error('systems-field');out[k]=v[k];
 }
 out.stage=v.stage;
 const found=out.queried&&out.route==='to'&&out.day==='sat'&&out.train==='morning';
 if(out.queried&&(!out.route||!out.day)||out.reserved&&(!found||out.seat!=='4')||out.sent&&(!out.reserved||out.channel!=='account')||
  (out.stage>=1&&!found)||(out.stage>=2&&!out.reserved)||(out.stage===3&&!out.sent)||out.finished!==(out.stage===3)||
  (out.pending&&(out.stage===3||![found,out.reserved,out.sent][out.stage])))throw Error('systems-milestone');
 return out;
}
const button=(key,label,primary=false)=>'<button type="button" class="'+(primary?'btn':'navbtn')+'" id="is5-btn-'+key.replace(':','-')+'" data-is5="'+key+'">'+label+'</button>';
const select=(key,val,lbl,choices)=>'<label for="is5-'+key+'">'+lbl+'<select id="is5-'+key+'" data-is5-field="'+key+'"><option value="">Обери</option>'+choices.map(([k,v])=>'<option value="'+k+'"'+(val===k?' selected':'')+'>'+v+'</option>').join('')+'</select></label>';
function workspace(s){
 if(s.stage===0)return '<h3>Вікно касира · пошук рейсу</h3><p>Спершу надішли запит. Каса покаже рейси лише для обраного напрямку й дня.</p><div class="is5-fields">'+select('route',s.route,'Напрямок',Object.entries(routes))+select('day',s.day,'День поїздки',Object.entries(days))+'</div>'+
  '<div class="actions">'+button('search','Знайти рейси',true)+'</div>'+
  (s.queried?'<div class="is5-proof"><b>Розклад: '+routes[s.route]+' · '+days[s.day].toLowerCase()+'</b><ul>'+Object.entries(trains).map(([k,t])=>'<li>'+button('train:'+k,'Рейс о '+t,k===s.train)+'</li>').join('')+'</ul></div>':'<p class="is5-muted">Ще немає результатів пошуку.</p>');
 if(s.stage===1)return '<h3>Реєстр місць · рейс о 09:20</h3><p>Знайди <b>вільне місце біля вікна</b> і підтвердь бронювання.</p><div class="is5-proof"><b>Вільних місць: '+(s.reserved?'1':'2')+'</b><div class="is5-seats">'+seats.map(([k,t])=>button('seat:'+k,s.reserved&&k==='4'?'4 · біля вікна · заброньовано':t,s.seat===k)).join('')+'</div></div><div class="actions">'+button('reserve','Забронювати місце',true)+'</div>';
 return '<h3>Видача квитка · бронювання готове</h3><div class="is5-ticket"><span>Навчальний квиток</span><strong>Дніпро → Київ</strong><small>Субота · 09:20 · місце 4</small></div><p>Пасажир просить електронний квиток. Обери, куди його передати.</p>'+select('channel',s.channel,'Куди передати',[['account','Навчальний кабінет пасажира'],['print','Принтер каси']])+'<div class="actions">'+button('send','Видати квиток',true)+'</div>'+(s.sent?'<p class="is5-proof">Навчальний кабінет: квиток отримано.</p>':'');
}
function mount(){
 const host=document.getElementById(ID);if(!host)return;
 let s=defaults(),note='',disposed=false;
 try{const raw=localStorage.getItem(KEY);if(raw)s=validate(JSON.parse(raw));}catch{}
 const life=new AbortController();
 const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(s));}catch{}};
 const evt=()=>document.dispatchEvent(new CustomEvent('cyfro-mission-stage'));
 const hint=()=>[
  'Звір напрямок і день із заявкою. Натисни «Знайти рейси», потім обери час.',
  'Не всі місця біля вікна вільні. Порівняй статуси в реєстрі.',
  'Електронний квиток має надійти до кабінету пасажира, а не на принтер.'
 ][s.stage]||'Перейди до тесту або пройди симулятор ще раз.';
 function draw(){
  const focus=window.CyfroUX.capture(host);
  if(s.finished){
   host.innerHTML=window.CyfroSimFinish.markup({title:'Квиток видано!',description:'Заявку опрацьовано, бронювання збережено, електронний квиток доставлено.',skills:[['Запит','Рейс знайдено'],['Реєстр','Місце 4 заброньовано'],['Кабінет пасажира','Квиток отримано']],retries:s.errors,hints:s.hints}).replace('data-class-replay','data-repeat-lesson="'+ID+'"');
  }else host.innerHTML='<nav class="route" aria-label="Частини симулятора">'+parts.map((x,i)=>'<span'+(s.stage===i?' class="active" aria-current="step"':s.stage>i?' class="done"':'')+'>'+(s.stage>i?'✓ ':i+1+'. ')+x+'</span>').join('')+'</nav><section class="lw-panel is5-window" aria-label="Навчальна каса">'+workspace(s)+(note?'<p class="note is5-status" role="status">'+esc(note)+'</p>':'<p class="is5-status" role="status"></p>')+'</section>';
  window.CyfroUX.restore(focus,host);
 }
 function commit(){s.started=true;save();draw();evt();}
 function problem(msg,assess=true){if(assess)s.errors=Math.min(1000000,s.errors+1);note=msg;commit();window.CyfroAnswer.notice(msg);}
 function pass(){
  if(disposed||!s.pending)return;
  window.CyfroUX.pass({title:'Правильно!',text:explanations[s.stage],nextLabel:s.stage===2?'Переглянути підсумок →':'Далі →',onNext(){
   if(disposed||!s.pending)return;
   s.pending=false;s.stage++;s.finished=s.stage===3;note='';
   if(s.finished)window.CyfroWorkbook.recordSim(ID,Math.max(40,100-10*s.errors));
   commit();
  }});
 }
 function success(){s.pending=true;note='';commit();pass();}
 host.addEventListener('change',e=>{
  if(s.pending||s.finished)return;
  const key=e.target.dataset.is5Field;
  if(s.stage===0&&['route','day'].includes(key)){s[key]=e.target.value;s.queried=false;s.train='';}
  else if(s.stage===2&&key==='channel')s.channel=e.target.value;
  else return;
  note='';commit();
 },{signal:life.signal});
 host.addEventListener('click',e=>{
  const key=e.target.closest('[data-is5]')?.dataset.is5;
  if(!key||s.pending||s.finished)return;
  if(s.stage===0&&key==='search'){
   if(!s.route||!s.day)return problem('Обери напрямок і день, перш ніж шукати.',false);
   s.queried=true;
   note=s.route!=='to'||s.day!=='sat'?'Розклад отримано, але напрямок або день не збігаються із заявкою. Перевір запит.':'Розклад отримано. Звір час відправлення.';
   if(s.route!=='to'||s.day!=='sat')s.errors=Math.min(1000000,s.errors+1);
   return commit();
  }
  if(s.stage===0&&key.startsWith('train:')&&s.queried){
   s.train=key.slice(6);
   if(s.route!=='to'||s.day!=='sat')return problem('Цей рейс не відповідає напрямку чи дню із заявки.',false);
   if(s.train!=='morning')return problem('Це вечірній рейс, а пасажир просить ранковий. Звір час.');
   return success();
  }
  if(s.stage===1&&key.startsWith('seat:')){s.seat=key.slice(5);note='Обрано місце '+s.seat+'. Ще не заброньовано.';return commit();}
  if(s.stage===1&&key==='reserve'){
   if(!s.seat)return problem('Спершу обери місце у реєстрі.',false);
   if(s.seat!=='4')return problem(s.seat==='2'?'Місце № 2 уже зайняте. Реєстр не змінився.':'Місце № 3 вільне, але воно біля проходу. Бронювання не створено.');
   s.reserved=true;return success();
  }
  if(s.stage===2&&key==='send'){
   if(!s.channel)return problem('Вибери, куди має надійти квиток.',false);
   if(s.channel!=='account')return problem('Принтер готує паперовий квиток. Пасажир просив електронний, тож передавання не відбулося.');
   s.sent=true;return success();
  }
 },{signal:life.signal});
 window.CyfroMission={title:meta[ID].title,help(type){
  if(type==='hint'){if(!s.finished){s.hints=Math.min(1000000,s.hints+1);save();}}
  return type==='risk'?'У навчальній касі не потрібно вводити імена, номери телефонів або платіжні дані.':hint();
 },branches:()=>[],locate(){
  const target=host.querySelector('select,button')||host;target.scrollIntoView({block:'center'});target.focus();
 }};
 window.CyfroLessonDispose=()=>{disposed=true;life.abort();};
 draw();if(s.pending)requestAnimationFrame(pass);
}
window.CyfroInformationSystems={ID,KEY,meta,defaults,validate,mount};
})();
