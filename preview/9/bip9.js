'use strict';
(() => {
 const root=document.getElementById('live-bip-root'),view=window.CyfroVisual;
 if(!root||!view)return;
 const get=id=>document.getElementById(id),mission=!!document.querySelector('[data-mission]');
 const stages=['theory','sim','quiz','practice','progress'];
 const names=['Теорія','Симулятор','Тест','Практика','Результат'];
 const theoryNames=['створення списку','пошук за індексом','виведення значень','заміна й додавання','сума та кількість','середнє'];
 const simNames=['виведи весь список','виведи перше число','додай нове спостереження'];
 const keys=['sum1','sum2','avg1','avg2'];
 const simSteps=[
  ['У першій вправі виведи весь список rain. Уведи один рядок і натисни «Запустити код».','Використай print і передай йому ім’я списку, без індексу.','На інших даних: якщо books = [3, 8], print(books) показує [3, 8]. Застосуй цей прийом до rain.'],
  ['У другій вправі виведи перший елемент rain. Не змінюй сам список.','Перший елемент має індекс 0. Між квадратними дужками ставимо індекс, не саме число зі списку.','На інших даних: якщо books = [3, 8], print(books[0]) виведе 3. Застосуй це до rain.'],
  ['У третій вправі додай 3 у кінець rain і виведи оновлений список.','Потрібні два рядки: спочатку виклич append для списку, а потім окремо виведи список через print.','На інших даних: books.append(9) додає 9 у кінець books. Наступним рядком можна вивести весь books.']
 ];
 const practiceSteps=[
  ['Почни з суми першої декади: результат запиши в sum1. Запусти код і подивись, чи з’явилося число навпроти sum1.','Сума — це додавання всіх чисел. Скористайся sum для першого списку month1.','На інших даних: total = sum(books). Ім’я ліворуч зберігає суму, у дужках стоїть потрібний список.'],
  ['Тепер обчисли sum2 для другої декади. Додай окремий рядок, не прибираючи першого.','Для другої суми потрібен список month2. Назви sum1 і sum2 мають відрізнятися.','Перевір вивід: навпроти sum1 і sum2 мають з’явитися окремі значення.'],
  ['Тепер обчисли avg1. Для цього поділи першу суму на кількість значень у першому списку.','Кількість дає len. Для avg1 потрібні саме sum1 і кількість елементів month1.','Для іншого списку: average = total / len(books). Ділимо суму на кількість, не навпаки.'],
  ['Обчисли avg2 для другої декади. Потім натисни «Перевірити й зарахувати».','Для avg2 бери sum2 і кількість значень у month2. Обчислення має спрацювати й після заміни чисел.','Після перевірки прочитай avg1 і avg2 у виводі: більший показник дає відповідь для висновку.']
 ];
 const fallback={
  theory:'Прочитай поточну картку й звір приклад. На картці 3 можна запустити готовий код, а потім змінити один індекс.',
  quiz:'Відповідай на всі чотири запитання. Якщо сумніваєшся, повернись до карток теорії про індекси, append, len і середнє.',
  progress:'Звір три складники бала. Якщо чогось бракує, повернись до відповідної вкладки. Підказки не змінюють результат.'
 };
 const stageNow=()=>stages.includes(location.hash.slice(1))?location.hash.slice(1):'theory';
 let open=false,stage=stageNow(),theory=0,sim=-1,reply='',origin,lit,wait;
 const feedback=new Map(),levels=new Map(),fails=new Map();
 const firstSim=()=>{const unfinished=document.querySelector('[data-sim-index][data-sim-done="false"]');return Number(unfinished?.dataset.simIndex??0);};
 const activeSim=()=>sim<0?firstSim():sim;
 function practiceIndex(){const id=feedback.get('practice')?.criterion;return Math.max(0,keys.indexOf(id));}
 const selected=()=>stage==='sim'?activeSim():stage==='practice'?practiceIndex():stage==='theory'?theory:0;
 const key=()=>stage+':'+selected();
 const cardNames=['Створюємо список','Читаємо індекс','Запускаємо приклад','Змінюємо список','Рахуємо суму й кількість','Знаходимо середнє'];
 function context(){
  if(!mission)return {title:'9 клас · Майстерня відкриттів',text:location.pathname.endsWith('progress.html')?'Відкрий картку пригоди, щоб повернутися до свого результату.':'Обери «Опади за дві декади», щоб перейти до теорії та першого запуску Python.'};
  if(stage==='theory')return {title:names[0]+' · '+cardNames[theory],text:theory===2?'Натисни «Запустити приклад», прочитай обидва рядки виводу. Потім зміни [0] на [1] і запусти ще раз.':'Прочитай приклад: '+theoryNames[theory]+'. Звір пояснення зліва направо, тоді відкрий наступну картку.'};
  if(stage==='sim')return {title:'Симулятор · '+simNames[activeSim()],text:simSteps[activeSim()][0]};
  if(stage==='practice'){
   const f=feedback.get('practice');
   if(f?.status==='success')return {title:'Практика · висновок',text:'Прочитай avg1 та avg2 у виводі. Якщо це був лише пробний запуск, натисни «Перевірити й зарахувати». Після зарахування обери, у якій декаді середні опади більші.'};
   return {title:'Практика · '+keys[practiceIndex()],text:practiceSteps[practiceIndex()][0]};
  }
  return {title:names[stages.indexOf(stage)],text:fallback[stage]};
 }
 const branches='<div class="live-bip-actions live-bip-extra"><button type="button" data-bip-action="error">Поясни помилку</button></div>';
 function show(isOpen,focus=false){
  open=isOpen;
  root.innerHTML=view.bipMarkup({context:context(),open,reply,branches:mission?branches:'',locate:true,mode:mission?'mission':'navigation'});
  root.querySelector('[data-bip-open]').setAttribute('aria-label','БІП: допомога');
  document.querySelector('[data-header-help]')?.setAttribute('aria-expanded',String(open));
  if(focus&&open)root.querySelector('[data-bip-close]')?.focus({preventScroll:true});
 }
 function speak(message){reply=message;root.querySelector('.live-bip-message').textContent=reply;}
 function hint(){
  if(stage==='sim'||stage==='practice'){
   const seq=stage==='sim'?simSteps[activeSim()]:practiceSteps[practiceIndex()];
   const level=Math.min((levels.get(key())||0)+1,seq.length-1);
   levels.set(key(),level);
   return 'Підказка '+level+' із '+(seq.length-1)+'. '+seq[level];
  }
  if(stage==='theory')return theory===2?'Подивися на обидва рядки print: у першому немає індексу, тому він виводить увесь список. У другому індекс обирає лише одне число.':fallback.theory;
  return mission?fallback[stage]:context().text;
 }
 function error(){
  const f=feedback.get(stage+':'+selected())||feedback.get(stage);
  if(!f||f.status==='success')return 'Немає нової помилки для пояснення. '+context().text;
  const m=f.message||'Результат поки не збігається з умовою.';
  if(/позиці|індекс/i.test(m))return m+' Нумерація починається з нуля: у списку з трьох чисел є позиції 0, 1 і 2. Перевір число у квадратних дужках.';
  if(/дужк|коми|відступ/i.test(m))return m+' Почни з указаного рядка: перевір, чи в кожної відкритої дужки є закрита та чи стоять коми між числами.';
  if(/імен|назв/i.test(m))return m+' Python розрізняє великі й малі літери. Звір написання з умовою, наприклад month1 і Month1 — різні імена.';
  if(f.criterion)return m+' Поточний критерій: '+f.criterion+'. '+practiceSteps[practiceIndex()][0];
  return m+' '+context().text;
 }
 function target(){
  if(!mission)return get('grade9-cta')||document.querySelector('main .button');
  if(stage==='sim')return get('sim-code-'+activeSim());
  if(stage==='practice')return get('practice-code');
  if(stage==='quiz'){
   const i=feedback.get('quiz')?.item;
   return document.querySelector('input[name=q'+(Number.isInteger(i)&&i>=0?i:0)+']');
  }
  if(stage==='theory')return theory===2?get('theory-run'):get('theory-next');
  return get('progress-content');
 }
 function close(restore=true){
  reply='';show(false);
  if(restore)(origin?.isConnected?origin:root.querySelector('[data-bip-open]'))?.focus({preventScroll:true});
 }
 root.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.hasAttribute('data-bip-open')){
   if(open)close();else{origin=b;reply='';show(true,true);}return;
  }
  if(b.hasAttribute('data-bip-close')){close();return;}
  const action=b.dataset.bipAction;
  if(action==='locate'){
   const t=target();close(false);
   if(t){if(!t.matches('a,button,input,textarea,[tabindex]'))t.tabIndex=-1;t.focus({preventScroll:true});t.scrollIntoView({block:'center'});t.classList.add('bip-highlight9');clearTimeout(lit);lit=setTimeout(()=>t.classList.remove('bip-highlight9'),4200);}return;
  }
  if(action==='hint')speak(hint());
  else if(action==='error'||action==='risk')speak(error());
  else if(action==='steps')speak('Послідовність: теорія й перший запуск → симулятор → тест → практика → результат. Зараз: '+context().text);
  else if(action==='consequences')speak(stage==='practice'?'Якщо вписати готові числа, вони збігатимуться тільки для одного набору. Формула працюватиме й після заміни даних.':stage==='sim'?'Якщо вийти за межі списку, Python зупинить код і вкаже рядок. Звір індекс і запусти ще раз.':context().text);
  else if(action==='context')speak(context().text);
 });
 document.querySelector('[data-header-help]')?.addEventListener('click',e=>{if(open)close();else{origin=e.currentTarget;reply='';show(true,true);}});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&open){e.stopImmediatePropagation();close();}},true);
 const offer=()=>get('bip-offer');
 function offerHelp(text){if(!offer()||open)return;get('bip-offer-text').textContent=text;offer().hidden=false;}
 function idle(){clearTimeout(wait);if(stage==='sim'||stage==='practice')wait=setTimeout(()=>offerHelp('Не знаєш, із чого почати? БІП покаже наступний крок і потрібне поле.'),50000);}
 get('bip-offer-open')?.addEventListener('click',e=>{origin=e.currentTarget;reply='';show(true,true);});
 document.addEventListener('grade9:stage',e=>{
  stage=e.detail;if(offer())offer().hidden=true;idle();
  if(open){reply='';show(true);} 
 });
 document.addEventListener('grade9:theory',e=>{theory=e.detail;if(open){reply='';show(true);}});
 document.addEventListener('focusin',e=>{const c=e.target.closest('[data-sim-index]');if(c)sim=Number(c.dataset.simIndex);});
 document.addEventListener('input',e=>{if(e.target.matches('textarea, input'))idle();});
 document.addEventListener('grade9:feedback',({detail:d})=>{
  if(d.stage==='sim')sim=d.item;
  feedback.set(d.stage,d);
  feedback.set(d.stage+':'+(d.stage==='sim'||d.stage==='theory'?d.item:0),d);
  if(d.status==='success'){fails.set(key(),0);if(offer())offer().hidden=true;clearTimeout(wait);return;}
  if(d.status==='error'){
   const count=(fails.get(key())||0)+1;fails.set(key(),count);
   if(count>=2&&d.stage===stage)offerHelp('БІП може пояснити, що не вийшло, і показати, де виправити.');
  }
 });
 window.CyfroBip9={isOpen:()=>open};show(false);if(mission)idle();
})();
