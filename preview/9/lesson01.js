'use strict';
(()=>{
const data={"sim":[["Розподіли складові","У центрі прокату працівник реєструє повернення велосипеда. Чим є сканер QR-кодів? ",["Обладнанням","Даними","Прикладною програмою"],0,"Сканер — фізичний пристрій. Код, який він зчитує, є даними.","Подумай, чи можна взяти цей об’єкт у руки."],["Знайди інформаційний процес","Програма впорядкувала повернуті велосипеди за часом. Який процес вона виконала?",["Збирання","Опрацювання","Передавання"],1,"Сортування змінює порядок наявних даних, тому це опрацювання.","Нові дані не надходять і нікому не надсилаються. Змінюється їхній порядок."],["Обери програму для дії","Працівнику треба зробити таблицю зі станом велосипедів. Який інструмент потрібен?",["Драйвер сканера","Середовище розробки програм","Табличний процесор"],2,"Табличний процесор — прикладна програма для роботи з таблицями.","Обирай за результатом: потрібно створити таблицю, а не налаштувати пристрій чи писати код."]],"quiz":[["Яке твердження про інформаційну систему правильне?",["Це лише програма","Це лише обладнання","У ній разом працюють люди, дані, програми й пристрої"],2,"Мета системи потребує взаємодії складових."],["Квиткова система надіслала пасажиру квиток. Що сталося?",["Передавання","Зберігання","Сортування"],0,"Система передала квиток отримувачу."],["Що допомагає створити й перевірити власну програму?",["Середовище програмування","Програма для показу слайдів","Калькулятор"],0,"Середовище програмування призначене для роботи з кодом."],["Що треба перевірити, перш ніж змінювати код програми?",["Чи програма безоплатна","Чи її ліцензія дозволяє зміни","Чи файл невеликий"],1,"Дозвіл залежить від ліцензії, а не від ціни або розміру файлу."]],"practice":[["Дані й робота з ними","У системі магазину після продажу автоматично зменшується залишок товару. Що тут є даними, а що опрацюванням?",["Дані — касир; опрацювання — сканер","Дані — кількість на складі; опрацювання — перерахунок залишку","Дані — товар на полиці; опрацювання — мережевий кабель"],1,"Запис про кількість — це дані. Зміна кількості після продажу — опрацювання."],["Складові системи","Обери пару, де правильно відрізнено пристрій від програми.",["Сканер штрихкодів — пристрій; касова програма — програма","Касова програма — пристрій; сканер — програма","База цін — пристрій; касир — програма"],0,"Сканер фізично зчитує код; касова програма працює з отриманими даними."],["Обмін даними","Покупець сканує товар на касі самообслуговування. Який напрямок відповідає тому, як покупець отримує підсумок?",["Покупець → система: підсумкова сума","Система → сканер: товар","Система → покупець: підсумкова сума"],2,"Сума — уже опрацьований результат, який система показує покупцю."],["Вибір програми й дозволів","Магазину треба змінювати код програми для обліку залишків. Яку з умов варто обрати?",["Можна безоплатно запускати; зміни коду заборонено","Можна спробувати 14 днів; про зміни нічого не сказано","Можна змінювати код за умовами вільної ліцензії"],2,"З усіх запропонованих умов лише остання прямо дозволяє потрібну дію."]]};
const key='cyfropomich-preview/9/information-systems-v1', $=id=>document.getElementById(id);
const state={sim:[false,false,false],quiz:null,practice:null,simSubmitted:false,drafts:[]};
try{const old=JSON.parse(localStorage.getItem(key)||'null');if(old&&typeof old==='object'){for(const [k,n] of [['sim',3],['quiz',4],['practice',4]]){if(Array.isArray(old[k])&&old[k].length===n&&old[k].every(v=>typeof v==='boolean')) state[k]=old[k];}state.simSubmitted=old.simSubmitted===true;if(Array.isArray(old.drafts))state.drafts=old.drafts.slice(0,3).map(v=>typeof v==='string'?v.slice(0,450):'');}}catch{}
const save=()=>{try{localStorage.setItem(key,JSON.stringify(state));}catch{$('storage-note').hidden=false;}};
const dispatch=(type,detail)=>document.dispatchEvent(new CustomEvent('grade9:'+type,{detail}));
function node(tag,txt,parent,cls){const el=document.createElement(tag);if(txt)el.textContent=txt;if(cls)el.className=cls;if(parent)parent.append(el);return el;}
const correct=a=>a?.filter(Boolean).length??0;
function score(){
 const s=correct(state.sim),q=correct(state.quiz),p=correct(state.practice),simDone=state.simSubmitted||s===3;
 const ready=simDone&&state.quiz!==null&&state.practice!==null;
 const mark=ready?Math.max(1,Math.round((s/3*.2+q/4*.3+p/4*.5)*12))+' із 12':'Ще не оцінено';
 $('grade9-live-score').textContent=mark;
 $('g9-part-sim').textContent='20% · '+(simDone?s+'/3':'—');
 $('g9-part-quiz').textContent='30% · '+(state.quiz?q+'/4':'—');
 $('g9-part-practice').textContent='50% · '+(state.practice?p+'/4':'—');
 $('g9-pending').hidden=ready;
 const d=$('progress-content');d.replaceChildren();
 node('strong',mark,d);
 node('p','Симулятор: '+(simDone?s+' із 3':'ще не зараховано')+'. Тест: '+(state.quiz?q+' із 4':'ще не зараховано')+'. Практика: '+(state.practice?p+' із 4':'ще не зараховано')+'.',d);
}
function question(host,name,title,choices,idx,sim=false){
 const box=node('fieldset',null,host,'systems-card'); if(sim){box.dataset.simIndex=idx;box.dataset.simDone=String(state.sim[idx]);}
 node('legend',title,box);
 choices.forEach((label,i)=>{const row=node('label',null,box,'test-option');const input=node('input',null,row);input.type='radio';input.name=name;input.value=i;input.id=name+'-'+i;node('span',label,row);});
 const feedback=node('p',null,box,'criterion-feedback');feedback.hidden=true;feedback.setAttribute('aria-live','polite');
 return {box,feedback,read:()=>box.querySelector('input:checked'),show(ok,text){feedback.hidden=false;feedback.dataset.pass=String(ok);feedback.textContent=text;}};
}
const exercises=$('exercises'),simAttempt=[false,false,false];
data.sim.forEach(([h,p,choices,answer,why,hint],i)=>{
 const x=question(exercises,'s'+i,h+' · '+p,choices,i,true), b=node('button','Перевірити крок',x.box,'btn');b.type='button';
 if(state.sim[i])x.show(true,'Цей крок уже зараховано.');
 b.addEventListener('click',()=>{
  const sel=x.read(); if(!sel){x.show(false,'Обери один варіант.');x.box.querySelector('input').focus();return;}
  const ok=Number(sel.value)===answer;simAttempt[i]=true;if(ok){state.sim[i]=true;x.box.dataset.simDone='true';}
  if(simAttempt.every(Boolean)||state.sim.every(Boolean))state.simSubmitted=true;
  const msg=ok?'Правильно! '+why:'Ще не так. '+hint;x.show(ok,msg);
  dispatch('feedback',{stage:'sim',item:i,status:ok?'success':'error',message:msg});save();score();
 });
});
function attach(form,stage,questions){
 const practice=stage==='practice';
 const rows=questions.map((q,i)=>practice?question(form,'p'+i,q[0]+' · '+q[1],q[2],i):question(form,'q'+i,q[0],q[1],i));
 const b=node('button',practice?'Перевірити й зарахувати':'Перевірити тест',form,'btn');b.type='submit';
 form.addEventListener('submit',ev=>{
  ev.preventDefault();const result=$(stage+'-result'), missing=rows.findIndex(x=>!x.read());
  result.hidden=false;
  if(missing>=0){const msg='Спочатку обери відповідь у завданні '+(missing+1)+'.';result.textContent=msg;rows[missing].box.querySelector('input').focus();dispatch('feedback',{stage,item:missing,status:'error',message:msg});return;}
  const outcomes=rows.map((x,i)=>{const q=questions[i],ok=Number(x.read().value)===q[practice?3:2];x.show(ok,(ok?'Правильно! ':'Ще не так. ')+q[practice?4:3]);return ok;});
  const previous=state[stage];if(previous===null||correct(outcomes)>=correct(previous))state[stage]=outcomes;
  const i=outcomes.indexOf(false);result.textContent='Ця спроба: '+correct(outcomes)+' із 4. Найкращий результат: '+correct(state[stage])+' із 4.';
  dispatch('feedback',{stage,item:i,status:i<0?'success':'error',message:i<0?'Усе правильно.':questions[i][practice?4:3]});save();score();
 });
}
attach($('test'),'quiz',data.quiz);attach($('practice-form'),'practice',data.practice);
document.querySelectorAll('[data-draft]').forEach(f=>{const i=Number(f.dataset.draft);f.value=state.drafts[i]||'';f.addEventListener('input',()=>{state.drafts[i]=f.value;save();});});
const routes=['theory','sim','quiz','practice','progress'];
function route(focus=false){
 const hash=location.hash.slice(1),id=routes.includes(hash)?hash:'theory';
 for(const r of routes)$(r).hidden=r!==id;
 document.querySelectorAll('button[data-route]').forEach(b=>{const current=b.dataset.route===id;b.classList.toggle('active',current);if(current)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current');});
 if(focus)$(id).querySelector('h2').focus();
 dispatch('stage',id);
}
document.querySelectorAll('button[data-route]').forEach(b=>b.addEventListener('click',()=>{if(location.hash==='#'+b.dataset.route)route(true);else location.hash=b.dataset.route;}));
window.addEventListener('hashchange',()=>route(true));score();route();
})();