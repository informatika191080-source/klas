'use strict';
(()=>{
const data={"quiz":[["Яке твердження про інформаційну систему правильне?",["Це лише програма","Це лише обладнання","У ній разом працюють люди, дані, програми й пристрої"],2,"Мета системи потребує взаємодії складових."],["Квиткова система надіслала пасажиру квиток. Що сталося?",["Передавання","Зберігання","Сортування"],0,"Система передала квиток отримувачу."],["Що допомагає створити й перевірити власну програму?",["Середовище програмування","Програма для показу слайдів","Калькулятор"],0,"Середовище програмування призначене для роботи з кодом."],["Що треба перевірити, перш ніж змінювати код програми?",["Чи програма безоплатна","Чи її ліцензія дозволяє зміни","Чи файл невеликий"],1,"Дозвіл залежить від ліцензії, а не від ціни або розміру файлу."]],"practice":[["Дані й робота з ними","У системі магазину після продажу автоматично зменшується залишок товару. Що тут є даними, а що опрацюванням?",["Дані — касир; опрацювання — сканер","Дані — кількість на складі; опрацювання — перерахунок залишку","Дані — товар на полиці; опрацювання — мережевий кабель"],1,"Запис про кількість — це дані. Зміна кількості після продажу — опрацювання."],["Складові системи","Обери пару, де правильно відрізнено пристрій від програми.",["Сканер штрихкодів — пристрій; касова програма — програма","Касова програма — пристрій; сканер — програма","База цін — пристрій; касир — програма"],0,"Сканер фізично зчитує код; касова програма працює з отриманими даними."],["Обмін даними","Покупець сканує товар на касі самообслуговування. Який напрямок відповідає тому, як покупець отримує підсумок?",["Покупець → система: підсумкова сума","Система → сканер: товар","Система → покупець: підсумкова сума"],2,"Сума — уже опрацьований результат, який система показує покупцю."],["Вибір програми й дозволів","Магазину треба змінювати код програми для обліку залишків. Яку з умов варто обрати?",["Можна безоплатно запускати; зміни коду заборонено","Можна спробувати 14 днів; про зміни нічого не сказано","Можна змінювати код за умовами вільної ліцензії"],2,"З усіх запропонованих умов лише остання прямо дозволяє потрібну дію."]]};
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
function question(host,name,title,choices){
 const box=node('fieldset',null,host,'systems-card');
 node('legend',title,box);
 choices.forEach((label,i)=>{const row=node('label',null,box,'test-option');const input=node('input',null,row);input.type='radio';input.name=name;input.value=i;input.id=name+'-'+i;node('span',label,row);});
 const feedback=node('p',null,box,'criterion-feedback');feedback.hidden=true;feedback.setAttribute('aria-live','polite');
 return {box,feedback,read:()=>box.querySelector('input:checked'),show(ok,text){feedback.hidden=false;feedback.dataset.pass=String(ok);feedback.textContent=text;}};
}
const controls=['rental-scan','rental-save','rental-send'];
const good=[
 'Бірку зчитано: B-017. Сканер передав код програмі. Журнал поки не змінився.',
 'Повернення записано: велосипед доступний, час 14:12. Кількість вільних велосипедів зросла з 1 до 2.',
 'Готово! Відвідувач отримав квитанцію. Ти зібрав дані, оновив журнал і передав підтвердження.'
];
const pending=['Спочатку зчитай бірку: без номера система не знає, який запис оновити.','Спочатку запиши повернення в журнал: квитанція підтверджує лише зареєстровану дію.'];
let step=0;
try{const raw=JSON.parse(localStorage.getItem(key)||'null');if(Number.isInteger(raw?.rentalStep)&&raw.rentalStep>=0&&raw.rentalStep<=3)step=raw.rentalStep;}catch{}
function rentalRender(){
 state.rentalStep=step;const done=step===3;
 $('rental-scan-output').textContent=step>=1?'B-017 · код отримано':'Ще не зчитано';
 $('rental-state').textContent=step>=2?'Доступний':'У прокаті';
 $('rental-time').textContent=step>=2?'14:12':'—';
 $('rental-available').textContent=step>=2?'2':'1';
 $('rental-record').dataset.returned=String(step>=2);
 $('rental-receipt').dataset.issued=String(done);
 $('rental-receipt-text').textContent=done?'№ R-017 · B-017 · повернено о 14:12. Дякуємо!':'Квитанцію ще не видано.';
 $('rental-next').hidden=!done;$('rental-reset').hidden=step===0;
 controls.forEach((id,i)=>{const c=document.querySelector('[data-rental-card="'+i+'"]');c.dataset.state=i<step?'done':i===step?'active':'pending';if(i===step)c.setAttribute('aria-current','step');else c.removeAttribute('aria-current');$(id).dataset.rentalCurrent=String(i===step);});
 $('rental-feedback').textContent=step?good[step-1]:'Почни зі стійки: зчитай бірку велосипеда.';
 $('rental-feedback').dataset.kind=step?'success':'info';
 dispatch('rental',step);
}
controls.forEach((id,i)=>$(id).addEventListener('click',()=>{
 if(i!==step){
  const msg=i<step?'Цю дію вже виконано; повторний натиск не створює зайвого запису.':pending[step===0?0:1];
  $('rental-feedback').textContent=msg;$('rental-feedback').dataset.kind='error';
  if(step<3)dispatch('feedback',{stage:'sim',item:step,status:'error',message:msg});return;
 }
 state.sim[i]=true;step++;
 if(step===3)state.simSubmitted=true;
 rentalRender();save();score();
 dispatch('feedback',{stage:'sim',item:i,status:'success',message:good[i]});
}));
$('rental-reset').addEventListener('click',()=>{step=0;rentalRender();save();$('rental-scan').focus();});
rentalRender();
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