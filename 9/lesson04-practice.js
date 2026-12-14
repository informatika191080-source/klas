'use strict';
window.CyfroLesson04Practice=({A,app,s,score,save,dispatch,n,btn,act,windowBox,audio,segment,field})=>{
const $=id=>document.getElementById(id), root=$('practice'), pagerHost=$('practice-pager');
for(const el of [...root.children])if(el!==pagerHost&&!el.matches('.eyebrow,.adventure-footer'))el.remove();
const wrap=n('div','',null,{class:'access-practice'});pagerHost.before(wrap);
n('h2','Практика: від звуку до доступного тексту',wrap,{tabindex:'-1'});
n('p','Тут дві практичні роботи. Почни з будь-якої. Для підсумкової оцінки здай обидві. Записи навчальні: мікрофон, акаунт і системні налаштування не потрібні.',wrap,{class:'note'});
const choose=n('div','',wrap,{class:'actions access-tools',role:'group','aria-label':'Обери практичне завдання'});
const titles=['Синхронізуй субтитри шкільного оголошення','Вичитай документ після диктування'];
const choices=[['','Не вибрано'],['meet','Зустрічаємося біля бібліотеки.'],['late','Презентація почнеться об одинадцятій.'],['bell','[Лунає дзвінок]'],['start','Презентація почнеться о десятій.'],['hall','Зустрічаємося біля спортзалу.']];
const proper=['start','bell','meet'];
const reference='У четвер, 24 вересня, зустрічаємося в кабінеті 12 о 14:00.';
const machine='У четвер 20-го вересня зустрічаємося в кабінеті 20 о 15:00.';
const make=i=>i===0?{slots:['','',''],clip:0,reviewed:false,submitted:false}:{text:'',hasDraft:false,reviewed:false,submitted:false};
const data=[0,1].map(i=>{
 const def=make(i),r=s.jobs[i].draft.access04;
 if(r?.version!==1)return def;
 def.reviewed=r.reviewed===true;def.submitted=r.submitted===true&&s.jobs[i].best!==null;
 if(i===0){
  if(Array.isArray(r.slots)&&r.slots.length===3)def.slots=r.slots.map(x=>choices.some(([id])=>id===x)?x:'');
  if([0,1,2].includes(r.clip))def.clip=r.clip;
 }else{def.hasDraft=r.hasDraft===true;def.text=typeof r.text==='string'?r.text.slice(0,420):'';}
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
 if(i===0)return [
  ['Збережено текст першої репліки в потрібний час.',d.slots[0]===proper[0],'Звір час початку презентації у першому фрагменті.'],
  ['Важливий звук позначено в потрібний час.',d.slots[1]===proper[1],'У другому фрагменті має бути позначка звуку.'],
  ['Місце зустрічі передано точно.',d.slots[2]===proper[2],'Звір місце зустрічі в останньому фрагменті.'],
  ['Чернетку перевірено у програвачі.',d.reviewed,'Натисни «Переглянути мої субтитри».']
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
 const frame=windowBox(out,i===0?'Редактор субтитрів · Оголошення':'Редактор тексту · Оголошення про зустріч');
 const player=audio(frame,i===0?'practice':'dict',i===0?'Запис зі звуком дзвінка':'Оригінал повідомлення українською');
 const model=n('details','',frame);
 n('summary',i===0?'Текстовий опис оригінального запису':'Текстова версія оригіналу',model);
 if(i===0){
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
  if(!d.hasDraft&&!d.submitted)btn(frame,'Завантажити чернетку розпізнавання','draft',true);
  else {
   const l=n('label','Документ після голосового введення',frame,{class:'access-essay'});
   const editor=n('textarea','',l,{'data-access-editor':'',rows:4,maxlength:420});editor.value=d.text;editor.readOnly=d.submitted;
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
 n('p','Роботу приймають після виконання всіх умов. Попередня перевірка не витрачає оцінювану спробу. Кожна робота становить половину бала за практику. У цьому уроці БІП не знижує бал за практику.',details);
}
panels.forEach((p,i)=>{
 p.onclick=e=>{
  const k=act(e),d=data[i];
  if(!k)return;
  if(k.startsWith('listen:')){p.listen(Number(k.slice(7)));return;}
  if(k==='reset'){
   data[i]=make(i);persist(i);paint(i);msg(i,'Роботу відкрито заново. Попередній бал збережено.',true);return;
  }
  if(k==='download'&&d.submitted){
   if(i===0){
    const time=['00:00:00.000','00:00:05.000','00:00:10.000','00:00:15.000'];
    download('oholoshennia-04.vtt','WEBVTT\n\n'+d.slots.map((id,j)=>time[j]+' --> '+time[j+1]+'\n'+label(id)).join('\n\n')+'\n','text/vtt;charset=utf-8');
   }else download('povidomlennia-04.txt',d.text.trim()+'\n','text/plain;charset=utf-8');
   return;
  }
  if(d.submitted)return;
  if(k==='draft'&&i===1){
   d.hasDraft=true;d.text=machine;persist(i);paint(i);p.querySelector('textarea').focus();return;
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
   const layout=i===1&&window.CyfroAnswer.compare(d.text,reference).layout;
   d.submitted=true;persist(i);paint(i);score();msg(i,'Роботу прийнято. Можна завантажити результат.',true);
   dispatch('feedback',{stage:'practice',item:i,status:'success'});
   if(layout)window.CyfroAnswer.notice(window.CyfroAnswer.accepted);
  }
 };
});
let current=s.practicePage,ready=false;
const pager=A.pager(pagerHost,{count:2,index:current,previousLabel:'Попередня практична робота',nextLabel:'Наступна практична робота',change(i){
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
 return [i===0?'Розділи запис на три фрагменти: репліка, важливий звук, репліка.':'Не здогадуйся, як виправити дату чи номер. Звір чернетку з оригіналом.',
  missing?.[2]||'Натисни «Здати роботу».',p.querySelector(i===0?'select':'textarea,[data-access-action="draft"]')];
};
};
