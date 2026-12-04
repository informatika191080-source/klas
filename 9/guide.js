'use strict';
(() => {
 const host=document.getElementById('guide-warmup');
 if(!host)return;
 const steps=[
  {icon:'📨',title:'Розберися зі зверненням',intro:'Перед першою дією прочитай умову й визнач, що саме не працює.',example:'Учень бачить документ, але не може його редагувати. Що варто перевірити насамперед?',options:['Розмір тексту на екрані','Чи має учень дозвіл на редагування'],good:1,why:'Права доступу визначають, чи можна лише переглядати документ, чи також змінювати його.'},
  {icon:'🛡️',title:'Дій безпечно',intro:'У симуляторі дані вигадані. Не вводь справжніх паролів, адрес чи інших особистих відомостей.',example:'У навчальній ситуації треба заповнити картку користувача. Які дані вводити?',options:['Вигадані дані з умови','Справжні особисті дані'],good:0,why:'Вигаданих даних достатньо, щоб перевірити роботу системи, не розкриваючи особистої інформації.'},
  {icon:'🏅',title:'Скористайся поясненням',intro:'Коли дія не спрацювала, прочитай, що сталося. Якщо не знаєш наступного кроку, запитай БІПа.',example:'Після першої спроби симулятор показав помилку. Що зробити?',options:['Закрити пригоду: іншої спроби немає','Прочитати пояснення й виправити дію'],good:1,why:'Пояснення допомагає зрозуміти, що змінити, і спробувати знову. Ця розминка не впливає на бал.'}
 ];
 const q=s=>host.querySelector(s), options=[...host.querySelectorAll('[data-guide-answer]')];
 const heading=q('#guide-example-title'), previous=q('[data-guide-prev]'), next=q('[data-guide-next]'),feedback=q('.guide-feedback');
 let active=0;
 function render(focus=false){
  const step=steps[active], symbol=document.createElement('span');
  symbol.className='pupil-symbol';symbol.setAttribute('aria-hidden','true');symbol.textContent=step.icon;
  heading.replaceChildren(symbol,document.createTextNode(' '+step.title));
  q('#guide-intro').textContent=step.intro;q('#guide-example').textContent=step.example;
  q('#guide-step').textContent='Крок '+(active+1)+' із '+steps.length;
  host.querySelectorAll('.guide-steps i').forEach((dot,i)=>dot.classList.toggle('active',i<=active));
  options.forEach((button,i)=>{
   button.textContent=step.options[i];button.setAttribute('aria-pressed','false');delete button.dataset.answerState;
  });
  feedback.hidden=true;
  previous.hidden=active===0;
  next.textContent=active===steps.length-1?'До пригод →':'Далі →';
  if(focus)heading.focus();
 }
 options.forEach((button,i)=>button.addEventListener('click',()=>{
  const step=steps[active], correct=i===step.good;
  options.forEach((item,j)=>{
   item.setAttribute('aria-pressed',String(i===j));
   if(i===j)item.dataset.answerState=correct?'correct':'retry';else delete item.dataset.answerState;
  });
  feedback.classList.toggle('is-retry',!correct);
  feedback.querySelector('strong').textContent=correct?'Чудово!':'Спробуй ще раз.';
  feedback.querySelector('div').textContent=correct?step.why:'Перечитай умову. Вибір можна змінити.';
  feedback.hidden=false;
 }));
 previous.addEventListener('click',()=>{if(active){active--;render(true);}});
 next.addEventListener('click',()=>{if(active===steps.length-1){window.location.assign('./');return;}active++;render(true);});
 render();
})();
