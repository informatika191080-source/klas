'use strict';
window.CyfroLesson04Practice=({A,app,s,score,save,dispatch,n,btn,act,windowBox,audio,segment,field})=>{
const $=id=>document.getElementById(id), root=$('practice'), pagerHost=$('practice-pager');
for(const el of [...root.children])if(el!==pagerHost&&!el.matches('.eyebrow,.adventure-footer'))el.remove();
const wrap=n('div','',null,{class:'access-practice'});pagerHost.before(wrap);
n('h2','Практика: від звуку до доступного тексту',wrap,{tabindex:'-1'});
n('p','Тут три практичні завдання: динамічні субтитри, голосове введення й екранна лупа. Почни з будь-якого. Дотримуйся інструкцій для свого пристрою; там, де доступний навчальний варіант, він позначений окремо.',wrap,{class:'note'});
const choose=n('div','',wrap,{class:'actions access-tools',role:'group','aria-label':'Обери практичне завдання'});
const titles=['Перевір динамічні субтитри','Продиктуй і вичитай текст','Прочитай заголовок з екранною лупою'];
const choices=[['','Не вибрано'],['meet','Зустрічаємося біля бібліотеки.'],['late','Презентація почнеться об одинадцятій.'],['bell','[Лунає дзвінок]'],['start','Презентація почнеться о десятій.'],['hall','Зустрічаємося біля спортзалу.']];
const proper=['start','bell','meet'];
const reference='У четвер, 24 вересня, зустрічаємося в кабінеті 12 о 14:00.';
const machine='У четвер 20-го вересня зустрічаємося в кабінеті 20 о 15:00.';
const make=i=>i===0?{slots:['','',''],clip:0,language:'',place:'',observed:'',reviewed:false,submitted:false}:i===1?{text:'',mode:'',observed:'',hasDraft:false,reviewed:false,submitted:false}:{zoom:100,heading:'',observed:'',submitted:false};
const data=[0,1,2].map(i=>{
 const def=make(i),r=s.jobs[i].draft.access04;
 if(r?.version!==1)return def;
 def.reviewed=r.reviewed===true;def.submitted=r.submitted===true&&s.jobs[i].best!==null;
 for(const k of ['mode','observed','heading','language','place'])if(typeof r[k]==='string')def[k]=r[k].slice(0,900);
 if(i===0){
  if(Array.isArray(r.slots)&&r.slots.length===3)def.slots=r.slots.map(x=>choices.some(([id])=>id===x)?x:'');
  if([0,1,2].includes(r.clip))def.clip=r.clip;
 }else if(i===1){def.hasDraft=r.hasDraft===true;def.text=typeof r.text==='string'?r.text.slice(0,1800):'';if(!def.mode)def.mode=def.hasDraft?'model':'';}
 else if([100,150,200].includes(r.zoom))def.zoom=r.zoom;
 return def;
});
const persist=i=>{s.jobs[i].draft.access04={version:1,...data[i]};save();};
const tabs=titles.map((_,i)=>{
 const b=btn(choose,'Практичне завдання '+(i+1),'tab:'+i);
 b.setAttribute('aria-controls','access-practice-'+i);return b;
});
const panels=titles.map((t,i)=>{
 const p=n('article','',wrap,{id:'access-practice-'+i,'data-practice-card':i,class:'lw-panel access-work',hidden:''});
 n('h3',t,p,{tabindex:'-1'});
 n('div','',p,{class:'access-practice-workspace'});
 n('p','',p,{role:'status',class:'access-message',tabindex:'-1'});
 return p;
});
const label=id=>choices.find(row=>row[0]===id)?.[1]||'';
const criteria=i=>{
 const d=data[i];
 if(i===2)return [
  ['Обрано збільшення 200%.',d.zoom===200,'Увімкни 200% у моделі екранної лупи.'],
  ['Прочитано заголовок.',window.CyfroAnswer.compare(d.heading,'Інформаційна доступність').ok,'Знайди й перепиши заголовок збільшеної сторінки.'],
  ['Подано пояснення.',d.observed.trim().length>=12,'Поясни, кому й у якій ситуації допоможе збільшення.']
 ];
 if(i===0)return [
  ['Мову й розташування субтитрів налаштовано.',d.language==='uk'&&d.place==='bottom','У навчальній моделі обери українську мову і розташування «Унизу».'],
  ['Збережено текст першої репліки в потрібний час.',d.slots[0]===proper[0],'Звір час початку презентації у першому фрагменті.'],
  ['Важливий звук позначено в потрібний час.',d.slots[1]===proper[1],'У другому фрагменті має бути позначка звуку.'],
  ['Місце зустрічі передано точно.',d.slots[2]===proper[2],'Звір місце зустрічі в останньому фрагменті.'],
  ['Чернетку перевірено у програвачі.',d.reviewed,'Натисни «Переглянути мої субтитри».']
 ];
 if(d.mode!=='model')return [
  ['Спосіб введення зазначено.',d.mode==='voice','Спершу відкрий редактор для голосового введення.'],
  ['Текст внесено.',d.text.trim().length>=30,'Продиктуй текст і внеси перевірений фрагмент до редактора.'],
  ['Занотовано результати вичитування.',d.observed.trim().length>=12,'Запиши приклад помилки, пропущеного розділового знака або результат звірки.'],
  ['Документ відкрито для перегляду.',d.reviewed,'Натисни «Переглянути готовий документ».']
 ];
 const comparison=window.CyfroAnswer.compare(d.text,reference);
 const x=comparison.ok?reference.toLocaleLowerCase('uk'):window.CyfroAnswer.human(d.text);
 return [
  ['День і дата відповідають оригіналу.',/^у четвер,\s*24 вересня,/.test(x),'Запиши «У четвер, 24 вересня, …» з комами.'],
  ['Правильно вказано кабінет.',/\b12\b/.test(x)&&/в кабінеті 12/.test(x),'Звір номер кабінету й напиши його цифрами.'],
  ['Правильно вказано час.',/о 14:00\.?$/.test(x),'Звір час. Запиши його цифрами, у форматі ГГ:ХХ.'],
  ['Готове повідомлення збережено у вигляді цілої фрази.',x===reference.toLocaleLowerCase('uk')&&d.reviewed,'Збережи зміст усього повідомлення, постав крапку й переглянь готовий документ.']
 ];
};
function msg(i,t,focus=false){
 const box=panels[i].querySelector('.access-message');box.textContent=t;if(focus)box.focus({preventScroll:true});
}
function download(name,body,type){
 const href=URL.createObjectURL(new Blob([body],{type}));
 const link=n('a','',document.body,{href,download:name});link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(href),1500);
}
function paint(i){
 const d=data[i],j=s.jobs[i],p=panels[i],out=p.querySelector('.access-practice-workspace');
 out.querySelector('audio')?.pause();out.replaceChildren();msg(i,'');
 n('p',i===0?
  'У редакторі три інтервали. Прослухай запис або відкрий його точний опис. Постав до кожного інтервалу відповідний текст, зокрема позначку дзвінка. Потім перевір свою доріжку й здай її.':
  'Прослухай оригінал або відкрий його текстову версію. Завантаж чернетку розпізнавання у редактор. Не вигадуй іншого повідомлення: віднови оригінальну фразу, дату, кабінет і час запиши цифрами, постав розділові знаки. Переглянь готовий документ і здай його.',out,{class:'note'});
 if(i===2){
  const frame=windowBox(out,'Екранна лупа · навчальна сторінка');
  n('p','На Windows можна відкрити вебсторінку, натиснути Win та + і в «Екранній лупі» встановити 200%. Тут зроби це у навчальному вікні, знайди заголовок і прочитай його.',frame,{class:'note'});
  const controls=n('div','',frame,{class:'actions access-tools'});
  [100,150,200].forEach(z=>{const b=btn(controls,z+'%','zoom:'+z);b.setAttribute('aria-pressed',String(z===d.zoom));b.disabled=d.submitted;});
  const view=n('div','',frame,{class:'access-sheet','data-zoom':d.zoom});
  const scaled={style:'font-size:'+(d.zoom/100)+'rem;line-height:1.3;overflow-wrap:anywhere'};
  n('h4','Інформаційна доступність',view,scaled);
  n('p','Збільшення дає змогу прочитати дрібний текст, не змінюючи сам документ.',view,scaled);
  const fields=[['heading','Який заголовок ти прочитав?'],['observed','Кому й у якій ситуації допоможе збільшення?']];
  fields.forEach(([key,label])=>{
   const l=n('label',label,frame,{class:'access-essay'});const x=n('textarea','',l,{rows:2,maxlength:900});
   x.value=d[key];x.disabled=d.submitted;x.oninput=()=>{d[key]=x.value;persist(i);};
  });
  const row=n('div','',out,{class:'actions access-tools'});
  if(d.submitted){btn(row,'Завантажити спостереження','download',true);btn(row,'Виконати ще раз','reset');}
  else btn(row,'Здати роботу','submit',true);
  n('p',j.best===null?'Роботу ще не зараховано.':'Найкращий результат за роботу: '+j.best+'%.',out,{class:'practice-score'});
  return;
 }
 const frame=windowBox(out,i===0?'Динамічні субтитри · навчальне вікно':'Редактор тексту · голосове введення');
 const player=audio(frame,i===0?'practice':'dict',i===0?'Запис зі звуком дзвінка':'Оригінал повідомлення українською');
 const model=n('details','',frame);
 n('summary',i===0?'Текстовий опис оригінального запису':'Текстова версія оригіналу',model);
 if(i===0){
  const real=n('details','',frame);n('summary','Як виконати завдання з відео у Windows',real);
  n('p','Відкрий відео The Beatles «Let It Be». У Windows 11 запусти «Динамічні субтитри» через «Пуск» → «Спеціальні можливості» (або Win + Ctrl + L). У налаштуваннях субтитрів вибери мову відео (англійську) та «Розташування → Унизу». Відтвори фрагмент, зістав субтитри з почутим, занотуй приклад неточності й закрий субтитри. Якщо мову треба завантажити, виконай це лише з дозволу вчителя.',real);
  n('a','Відкрити офіційне відео The Beatles «Let It Be»',real,{href:'https://www.thebeatles.com/let-it-be-3',target:'_blank',rel:'noopener noreferrer'});
  const observation=n('label','Спостереження за відео (якщо виконав завдання у Windows)',real,{class:'access-essay'});
  const result=n('textarea','',observation,{rows:2,maxlength:900});result.value=d.observed;result.readOnly=d.submitted;result.oninput=()=>{d.observed=result.value;persist(i);};
  n('p','Для навчального запису нижче обери його мову й розташування субтитрів. У моделі репліки не розпізнаються автоматично.',frame,{class:'note'});
  const settings=n('div','',frame,{class:'actions access-tools'});
  const ln=field(settings,'Мова субтитрів','caption-language',[['','Не вибрано'],['uk','Українська'],['en','Англійська']],d.language);
  const pn=field(settings,'Розташування','caption-position',[['','Не вибрано'],['top','Угорі'],['bottom','Унизу']],d.place);
  for(const [key,x] of [['language',ln],['place',pn]]){x.disabled=d.submitted;x.onchange=()=>{d[key]=x.value;persist(i);};}
  const cues=n('ol','',model);
  ['Презентація почнеться о десятій.','Лунає дзвінок, ніхто не говорить.','Зустрічаємося біля бібліотеки.'].forEach((t,k)=>n('li',segment(k)+' · '+t,cues));
  const table=n('div','',frame,{class:'access-cues'});
  for(let k=0;k<3;k++){
   const row=n('div','',table,{class:'access-cue-row'});
   const seek=btn(row,'Слухати '+segment(k),'listen:'+k);
   const f=field(row,'Субтитр для '+segment(k),'slot:'+k,choices,d.slots[k]);
   f.disabled=d.submitted;
   if(!d.submitted)f.addEventListener('change',()=>{d.slots[k]=f.value;d.reviewed=false;p.preview.hidden=true;persist(i);});
  }
  const preview=n('div','',frame,{class:'access-preview'});p.preview=preview;
  n('strong','Попередній перегляд субтитрів',preview);
  const live=n('p','',preview,{class:'access-caption','aria-live':'off'});
  function cue(){live.textContent=label(d.slots[Math.min(2,Math.floor(player.currentTime/5))])||'У цьому фрагменті немає субтитру.';}
  preview.hidden=!d.reviewed;
  player.addEventListener('timeupdate',cue);
  p.review=()=>{preview.hidden=false;cue();};
  if(d.reviewed)cue();
 } else {
  n('p',reference,model);
  const real=n('div','',frame);
  n('p','У Chrome відкрий Google Документи: Інструменти → Голосове введення. Вибери українську мову. Розмісти поруч документ і сторінку з віршем, продиктуй його, звір слова та розділові знаки. Збережи документ під назвою «вправа 1.3.1».',real);
  n('a','Ліна Костенко · «Красива осінь вишиває клени…»',real,{href:'https://osvita.ua/school/literature/k/701347',target:'_blank',rel:'noopener noreferrer'});
  n('p','Якщо Google Документи недоступні, можна скористатися голосовим введенням клавіатури пристрою в нашому редакторі. Сайт не вмикає мікрофон і не може перевірити, чи ти диктував. Без мікрофона можна окремо потренувати вичитування на навчальному записі.',real,{class:'note'});
  if(!d.hasDraft&&!d.submitted){
   const choose=n('div','',real,{class:'actions access-tools'});
   btn(choose,'Відкрити редактор для диктування','voice',true);
   btn(choose,'Тренування без мікрофона','draft');
  }
  else {
   const l=n('label','Документ після голосового введення',frame,{class:'access-essay'});
   const editor=n('textarea','',l,{'data-access-editor':'',rows:6,maxlength:1800});editor.value=d.text;editor.readOnly=d.submitted;
   if(d.mode==='voice'){
    const ll=n('label','Що ти перевірив після диктування?',frame,{class:'access-essay'});
    const observed=n('textarea','',ll,{rows:2,maxlength:900});observed.value=d.observed;observed.readOnly=d.submitted;
    observed.oninput=()=>{d.observed=observed.value;persist(i);};
   }
   const preview=n('section','',frame,{class:'access-preview'});preview.hidden=!d.reviewed;
   n('strong','Готовий документ',preview);const clean=n('p',d.text,preview);
   editor.oninput=()=>{d.text=editor.value;d.reviewed=false;preview.hidden=true;persist(i);};
   p.review=()=>{clean.textContent=d.text;preview.hidden=false;};
  }
 }
 p.listen=k=>{player.currentTime=k*5;player.play().catch(()=>msg(i,'Не вдалося відтворити аудіо. Скористайся текстовим описом запису.',true));};
 const actions=n('div','',out,{class:'actions access-tools'});
 if(!d.submitted){
  if(i===0||d.hasDraft)btn(actions,i===0?'Переглянути мої субтитри':'Переглянути готовий документ','review');
  btn(actions,'Здати роботу','submit',true);
 }
 if(d.submitted){
  btn(actions,i===0?'Завантажити субтитри (.vtt)':'Завантажити документ (.txt)','download',true);
  btn(actions,'Виконати ще раз','reset');
 }
 n('p',j.best===null?'Роботу ще не зараховано.':'Найкращий результат за роботу: '+j.best+'%.',out,{class:'practice-score'});
 const details=n('details','',out);
 n('summary','Як зараховується робота',details);
 n('p','Роботу приймають після виконання всіх умов. Попередня перевірка не витрачає оцінювану спробу. Кожне завдання становить третину бала за практику. У вправі з диктуванням система перевіряє заповнення документа й спостереження; вона не перевіряє факт використання мікрофона. У цьому уроці БІП не знижує бал за практику.',details);
}
panels.forEach((p,i)=>{
 p.onclick=e=>{
  const k=act(e),d=data[i];
  if(!k)return;
  if(k.startsWith('zoom:')&&i===2&&!d.submitted){d.zoom=Number(k.slice(5));persist(i);paint(i);p.querySelector('[aria-pressed=true]')?.focus();return;}
  if(k.startsWith('listen:')){p.listen(Number(k.slice(7)));return;}
  if(k==='reset'){
   data[i]=make(i);persist(i);paint(i);msg(i,'Роботу відкрито заново. Попередній бал збережено.',true);return;
  }
  if(k==='download'&&d.submitted){
   if(i===0){
    const time=['00:00:00.000','00:00:05.000','00:00:10.000','00:00:15.000'];
    download('oholoshennia-04.vtt','WEBVTT\n\n'+d.slots.map((id,j)=>time[j]+' --> '+time[j+1]+'\n'+label(id)).join('\n\n')+'\n','text/vtt;charset=utf-8');
   }else if(i===1)download(d.mode==='voice'?'вправа 1.3.1.txt':'Тренування вичитування.txt',d.text.trim()+'\n','text/plain;charset=utf-8');
   else download('Екранна лупа — спостереження.txt','Збільшення: '+d.zoom+'%\nЗаголовок: '+d.heading+'\nПояснення: '+d.observed+'\n','text/plain;charset=utf-8');
   return;
  }
  if(d.submitted)return;
  if((k==='draft'||k==='voice')&&i===1){
   d.hasDraft=true;d.mode=k==='voice'?'voice':'model';d.text=d.mode==='voice'?'':machine;persist(i);paint(i);p.querySelector('textarea').focus();return;
  }
  if(k==='review'){
   if(i===0&&d.slots.some(x=>!x)){msg(i,'Спочатку додай субтитр до кожного інтервалу.',true);return;}
   if(i===1&&!d.text.trim()){msg(i,'Документ порожній. Віднови повідомлення за оригіналом.',true);return;}
   d.reviewed=true;persist(i);p.review();msg(i,i===0?'Доріжка готова до перегляду. Перевір її з оригіналом.':'Документ відкрито для вичитування.',true);return;
  }
  if(k==='submit'){
   const check=criteria(i),missing=check.find(x=>!x[1]);
   if(missing){
    msg(i,missing[2]+' Спробу не витрачено.',true);
    dispatch('feedback',{stage:'practice',item:i,status:'error',message:missing[2]});return;
   }
   app.job(i,check.map(([label,ok,fix])=>({label,ok,fix})));
   const layout=i===1&&d.mode==='model'&&window.CyfroAnswer.compare(d.text,reference).layout;
   d.submitted=true;persist(i);paint(i);score();msg(i,'Роботу прийнято. Можна завантажити результат.',true);
   dispatch('feedback',{stage:'practice',item:i,status:'success'});
   if(layout)window.CyfroAnswer.notice(window.CyfroAnswer.accepted);
  }
 };
});
let current=s.practicePage,ready=false;
const pager=A.pager(pagerHost,{count:3,index:current,previousLabel:'Попередня практична робота',nextLabel:'Наступна практична робота',change(i){
 current=i;panels.forEach((p,j)=>{p.hidden=i!==j;if(i!==j)p.querySelector('audio')?.pause();});
 tabs.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
 s.practicePage=i;paint(i);save();dispatch('stage','practice');
 if(ready)panels[i].querySelector('h3').focus({preventScroll:true});ready=true;
}});
tabs.forEach((b,i)=>b.onclick=()=>{if(i!==current)pager.go(i);});
document.addEventListener('grade9:stage',e=>{if(e.detail!=='practice')panels.forEach(p=>p.querySelector('audio')?.pause());});
window.CyfroPractice04Help=()=>{
 const i=current,d=data[i],p=panels[i],missing=criteria(i).find(x=>!x[1]);
 if(d.submitted)return ['Роботу прийнято.','Завантаж результат або відкрий іншу роботу.',p.querySelector('[data-access-action="download"]')];
 if(i===2)return [missing?.[2]||'Натисни «Здати роботу».','Перевір, що бачиш заголовок і пояснив, кому допомагає збільшення.',p.querySelector('.access-sheet')];
 return [i===0?'Розділи запис на три фрагменти: репліка, важливий звук, репліка.':'Звір розпізнаний текст з оригіналом і перевір розділові знаки.',
  missing?.[2]||'Натисни «Здати роботу».',p.querySelector(i===0?'select':'textarea,[data-access-action="draft"]')];
};
};
