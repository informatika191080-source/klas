'use strict';
(() => {
 const root=document.getElementById('live-bip-root'),view=window.CyfroVisual;
 if(!root||!view)return;
 const get=id=>document.getElementById(id),mission=!!document.querySelector('[data-mission]');
 const stages=['theory','sim','quiz','practice','progress'];
 const names=['Теорія','Симулятор','Тест','Практика','Результат'];
 const lesson=document.documentElement.dataset.grade9Lesson;
 const modern=['02','03','04','06','07','08','10','20','21'].includes(lesson);
 const baseHints={
  theory:['Порівняй складові на прикладі бібліотеки: чи це людина, фізичний пристрій, програма або запис?','У прикладі зі штрихкодом знайди, де дані отримали, записали, опрацювали й передали.'],
  sim:["Зчитай бірку велосипеда на стійці. Код з’явиться в рядку «Результат сканування».","Шукай кнопку «Зчитати бірку» під малюнком велосипеда. Журнал ще не має змінитися."],
  quiz:['Відкрий тест і відповідай по одному запитанню. У залік іде перша відповідь.','Після завершення відкрий «Розібрати відповіді» й прочитай пояснення.'],
  practice:['У першій роботі обери установу. Потім запиши, які дані вона зберігає, хто ними користується та навіщо.','Щоб скласти схему, введи хто й які дані передає в обох напрямках. У другій роботі відкрий список програм і джерела ліцензій.'],
  progress:['Перевір три розділи, які дають бал. Якщо якогось ще немає, повернись до нього.', 'Чернетка власної схеми не змінює автоматичний бал.']
 };
 const hints=lesson==='10'?window.CyfroWord10.hints:lesson==='08'?window.CyfroWord08.hints:lesson==='07'?window.CyfroText07.hints:lesson==='06'?window.CyfroReview06.hints:lesson==='21'?window.CyfroLesson21.hints:lesson==='20'?window.CyfroLesson20.hints:lesson==='04'?window.CyfroLesson04.hints:modern?(lesson==='03'?window.CyfroLesson03:window.CyfroLesson02).hints:baseHints;
 const simHelp=()=>lesson==='10'?window.CyfroWordSimHelp10?.():lesson==='08'?window.CyfroWordSimHelp08?.():lesson==='07'?window.CyfroTextSimHelp07():lesson==='06'?window.CyfroReviewSimHelp06():lesson==='21'?window.CyfroSearchSimHelp():lesson==='20'?window.CyfroSortingSimHelp():lesson==='04'?window.CyfroAccessHelp():modern?(lesson==='03'?window.CyfroInstallHelp():window.CyfroOSHelp()):(window.CyfroSim01Help?.()||rentalHints[activeSim()]);
 const hasPracticeHelp=()=>Boolean(lesson==='10'?window.CyfroWordPracticeHelp10:lesson==='08'?window.CyfroWordPracticeHelp08:lesson==='07'?window.CyfroTextPracticeHelp07:lesson==='06'?window.CyfroReviewPracticeHelp06:lesson==='21'?window.CyfroSearchPracticeHelp:lesson==='20'?window.CyfroSortingPracticeHelp:lesson==='04'?window.CyfroPractice04Help:lesson==='03'?window.CyfroPractice03Help:lesson==='02'?window.CyfroPractice02Help:window.CyfroPractice01Help);
 const practiceHelp=()=>lesson==='10'?window.CyfroWordPracticeHelp10?.():lesson==='08'?window.CyfroWordPracticeHelp08?.():lesson==='07'?window.CyfroTextPracticeHelp07?.():lesson==='06'?window.CyfroReviewPracticeHelp06?.():lesson==='21'?window.CyfroSearchPracticeHelp?.():lesson==='20'?window.CyfroSortingPracticeHelp?.():lesson==='04'?window.CyfroPractice04Help?.():lesson==='03'?window.CyfroPractice03Help?.():lesson==='02'?window.CyfroPractice02Help?.():window.CyfroPractice01Help?.();
 const stageNow=()=>stages.includes(location.hash.slice(1))?location.hash.slice(1):'theory';
 let open=false,stage=stageNow(),reply='',origin,lit,wait,answer=null;
 const feedback=new Map(),levels=new Map();
 const rentalHints=[["Зчитай бірку велосипеда на стійці. Код з’явиться в рядку «Результат сканування».","Шукай кнопку «Зчитати бірку» під малюнком велосипеда. Журнал ще не має змінитися."],["Тепер онови журнал: там досі записано, що B-017 у прокаті.","Натисни «Записати повернення». Звір стан B-017, час і кількість вільних велосипедів."],["Запис збережено. Видай квитанцію, щоб відвідувач отримав підтвердження.","Натисни «Видати квитанцію» і звір, що в ній правильна бірка й час."],["Повернення завершено. Перейди до наступного завдання симулятора або повтори це.","Кнопка «Пройти ще раз» скине пульт, але не зітре твій найкращий бал."]];
 rentalHints.push(
  ['Обери файл на робочому столі й запусти відповідну програму.','Текстовий документ відкриває Word. Перевір, яка програма працює з архівами ZIP.'],
  ['Відкрий умови пакета й перевір, на скільки ПК він дозволяє встановити редактор.','Пакет А має дозвіл на один ПК. Пакет Б дозволяє встановлення на обидва.']
 );
 const activeSim=()=>{const e=Number(get('sim')?.dataset.exercise||0);if(modern)return e;if(e>0)return e+3;const el=document.querySelector('[data-rental-card][aria-current="step"]');return el?Number(el.dataset.rentalCard):3;};
 const selected=()=>stage==='sim'?activeSim():stage==='practice'&&hasPracticeHelp()?Number(document.querySelector('[data-practice-card]:not([hidden])')?.dataset.practiceCard||0):0;
 const key=()=>stage+':'+selected();
 function context(){
  if(!mission)return {title:'9 клас · ЦифроПоміч',text:'На сторінці «Уроки» обери урок. У кожному є теорія, симулятор, тест, практика й результат.'};
  if(stage==='sim'&&get('sim-trophy')&&!get('sim-trophy').hidden)return {title:'Симулятор завершено',text:'Усі завдання виконано. Можеш перейти до тесту або пройти симулятор ще раз.'};
  return {title:names[stages.indexOf(stage)],text:stage==='sim'?simHelp()[0]:stage==='practice'?(practiceHelp()?.[0]||hints[stage][0]):hints[stage][0]};
 }
 const branches='<div class="live-bip-actions live-bip-extra"><button type="button" data-bip-action="error">Поясни помилку</button></div>';
 function show(isOpen,focus=false){
  open=isOpen;
  root.innerHTML=view.bipMarkup({context:context(),open,reply,branches:mission?branches:'',locate:true,mode:mission?'mission':'navigation'});
  root.querySelector('[data-bip-open]').setAttribute('aria-label','БІП: допомога');
  document.querySelectorAll('[data-header-help]').forEach(b=>b.setAttribute('aria-expanded',String(open)));
  if(focus&&open)root.querySelector('[data-bip-close]')?.focus({preventScroll:true});
 }
 function speak(message){reply=message;root.querySelector('.live-bip-message').textContent=reply;}
 function hint(){
  if(!mission||(stage==='sim'&&get('sim-trophy')&&!get('sim-trophy').hidden))return context().text;
  const i=Math.min((levels.get(key())||0)+1,2);levels.set(key(),i);
  const tip=stage==='sim'?simHelp()[i-1]:stage==='practice'?(practiceHelp()?.[i-1]||hints[stage][i-1]):hints[stage][i-1];
  if(stage==='sim')document.dispatchEvent(new Event('grade9:sim-hint'));
  if(stage==='practice'&&['07','08','10'].includes(lesson))document.dispatchEvent(new Event('grade9:practice-hint'));
  return 'Підказка '+i+' із 2. '+(tip||context().text);
 }
 function error(){const f=(stage==='practice'&&(modern||hasPracticeHelp())?feedback.get('practice:'+get('practice')?.querySelector('[data-practice-card]:not([hidden])')?.dataset.practiceCard):feedback.get(stage));return f?.status==='error'?f.message:'Немає нової помилки для пояснення. '+context().text;}
 function target(){
  if(answer?.target?.isConnected)return answer.target;
  if(!mission)return get('grade9-cta')||document.querySelector('main a');
  if(stage==='sim'){
   if(get('sim-trophy')&&!get('sim-trophy').hidden)return get('sim-trophy-quiz');
   if(simHelp()?.[2])return simHelp()[2];
   const panel=document.querySelector('[data-sim-exercise]:not([hidden])');
   return panel?.querySelector('[data-rental-current="true"], [data-lab-file], [data-lab-package]')||get('sim-pager')?.querySelector('button.btn:not(:disabled)')||get('rental-next');
  }
  if(stage==='quiz')return get('quiz-begin')||document.querySelector('#quiz [data-quiz-next],#quiz [data-quiz-answer]:not(:disabled),#quiz summary');
  if(stage==='practice'){
   if(practiceHelp()?.[2])return practiceHelp()[2];
   const active=document.querySelector('[data-practice-card]:not([hidden])');
   const i=Number(active?.dataset.practiceCard||0);
   const fields=[...document.querySelectorAll('[data-practice-card="'+i+'"] [data-field]:not(:disabled)')];
   return fields.find(x=>!String(x.value).trim())||fields[0]||document.querySelector('[data-practice-card="'+i+'"] summary');
  }
  if(stage==='theory')return document.querySelector('#theory h2');
  return get('adventure-result');
 }
 function close(restore=true){
  reply='';show(false);
  if(restore)(origin?.isConnected?origin:root.querySelector('[data-bip-open]'))?.focus({preventScroll:true});
 }
 root.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.hasAttribute('data-bip-open')){
   if(open)close();else{origin=b;reply=answer?.message||latestError();show(true,true);}return;
  }
  if(b.hasAttribute('data-bip-close')){close();return;}
  const action=b.dataset.bipAction;
  if(action==='locate'){
   const t=target();close(false);
   if(t){if(!t.matches('a,button,input,textarea,[tabindex]'))t.tabIndex=-1;t.focus({preventScroll:true});t.scrollIntoView({block:'center'});t.classList.add('bip-highlight9');clearTimeout(lit);lit=setTimeout(()=>t.classList.remove('bip-highlight9'),4200);}return;
  }
  if(action==='hint')speak(hint());
  else if(action==='error'||action==='risk')speak(answer?.message||error());
  else if(action==='steps')speak('Послідовність: теорія → симулятор → тест → практика → результат. Зараз: '+context().text);
  else if(action==='consequences')speak(hint());
  else if(action==='context')speak(context().text);
 });
 document.querySelectorAll('[data-header-help]').forEach(b=>b.addEventListener('click',e=>{if(open)close();else{origin=e.currentTarget;reply=answer?.message||latestError();show(true,true);}}));
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&open){e.stopImmediatePropagation();close();}},true);
 const offer=()=>get('bip-offer');
 function offerHelp(text){if(!offer()||open)return;get('bip-offer-text').textContent=text;offer().hidden=false;}
 function idle(){clearTimeout(wait);if(stage==='sim'||stage==='practice')wait=setTimeout(()=>offerHelp('Не знаєш, із чого почати? БІП покаже наступний крок.'),50000);}
 get('bip-offer-open')?.addEventListener('click',e=>{origin=e.currentTarget;reply=answer?.message||latestError();show(true,true);});
 document.addEventListener('cyfro:answer-feedback',({detail:d})=>{
  if(d.clear){answer=null;if(offer())offer().hidden=true;return;}
  if(!d.message||!mission)return;
  answer=d;
  if(d.auto){origin=d.target?.isConnected?d.target:document.activeElement;reply=d.message;if(offer())offer().hidden=true;show(true,true);}
  else if(open){speak(d.message);}
  else offerHelp('БІП може пояснити результат перевірки.');
 });
 function latestError(){const f=feedback.get(stage+':'+selected())||feedback.get(stage);return f?.status==='error'?f.message:'';}
 document.addEventListener('grade9:stage',e=>{
  stage=e.detail;answer=null;if(offer())offer().hidden=true;idle();
  if(open){reply='';show(true);} 
 });
 document.addEventListener('grade9:rental',()=>{feedback.delete('sim');if(open){reply='';show(true);} });
 document.addEventListener('input',e=>{if(e.target.matches('textarea, input'))idle();});
 document.addEventListener('grade9:feedback',({detail:d})=>{
  feedback.set(d.stage,d);
  feedback.set(d.stage+':'+(d.stage==='sim'||d.stage==='theory'||((modern||hasPracticeHelp())&&d.stage==='practice')?d.item:0),d);
  if(d.status==='success'){answer=null;if(offer())offer().hidden=true;clearTimeout(wait);return;}
  if(d.status==='error'){
   if(d.stage===stage){answer={message:d.message};if(open)speak(d.message);else offerHelp('БІП може пояснити, що не вийшло, і показати, де виправити.');}
  }
 });
 window.CyfroBip9={isOpen:()=>open};show(false);if(mission)idle();
})();
