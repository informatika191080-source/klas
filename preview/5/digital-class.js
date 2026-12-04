/* Safety, objects and properties: a mission in the shared portal. */
(function(){
'use strict';
window.CyfroDigitalClass={mount(){
 const host=document.getElementById('digital-class'),key='cyfropomich5_lesson01_v1',lifetime=new AbortController();
 const restoreChoices=(values,offset,length,allowed)=>Array.from({length},(_,i)=>allowed.includes(values?.[offset+i])?values[offset+i]:'');
 let s={finished:false,started:false,stage:0,safe:['','',''],kind:['','','',''],material:'',color:'',followup:false,moved:false,observed:'',errors:0,hints:0},selected=null,issue=null,feedbackText='',hintDepth=0,failStreak=0,timer;
 try{const x=JSON.parse(localStorage.getItem(key)||'null');if(x&&typeof x==='object'){
  if(Number.isInteger(x.stage)&&x.stage>=0&&x.stage<=3)s.stage=x.stage;
  s.errors=Math.max(0,Number(x.errors)||0);s.hints=Math.max(0,Number(x.hints)||0);
  if(Array.isArray(x.picks)){s.safe=restoreChoices(x.picks,0,3,['yes','no']);s.kind=restoreChoices(x.picks,3,4,['Предмет','Явище']);s.material=x.picks[7]||'';s.color=x.picks[8]||'';}
  s.started=x.started===true;s.finished=x.finished===true||x.stage===3;
  if(x.portal!==2&&s.stage===3){s.followup=true;s.moved=true;s.observed='position';}
  if(x.portal===2){if(Array.isArray(x.safe)&&x.safe.length===3)s.safe=x.safe.map(v=>['yes','no'].includes(v)?v:'');if(Array.isArray(x.kind)&&x.kind.length===4)s.kind=x.kind.map(v=>['Предмет','Явище'].includes(v)?v:'');s.material=['Гума','Дерево','Папір'].includes(x.material)?x.material:'';s.color=['Помаранчевий','Зелений','Синій'].includes(x.color)?x.color:'';s.followup=x.followup===true;s.moved=x.moved===true;s.observed=x.observed==='position'?'position':x.observed==='color'?'color':x.observed==='material'?'material':'';}
 }}catch(e){}
 const types=['Явище','Предмет','Явище','Предмет'],objects=['Дощ','Комп’ютер','Рух велосипеда','Олівець'];
 const safety=[{title:'Пошкоджений кабель',story:'Біля робочого місця видно пошкоджений кабель.',choices:[['Не торкатися, повідомити вчителя','yes'],['Самостійно полагодити кабель','no']],why:'Пошкоджений кабель може бути небезпечним. Не торкайся його та повідом учителя.'},{title:'Напій на столі',story:'Біля клавіатури стоїть склянка з напоєм.',choices:[['Залишити напій біля клавіатури','no'],['Прибрати напій від комп’ютера','yes']],why:'Пролитий напій може пошкодити обладнання. Їжу й напої тримають подалі від комп’ютера.'},{title:'Незвична робота',story:'На екрані незвичне блимання; комп’ютер подає дивні сигнали.',choices:[['Повідомити вчителя','yes'],['Самостійно розібрати корпус','no']],why:'Незвичні сигнали — привід звернутися до вчителя. Самостійно розбирати обладнання не слід.'}];
 let storageOK=true;
 function save(){s.finished=s.finished===true||s.stage===3;try{localStorage.setItem(key,JSON.stringify({...s,portal:2,picks:[...s.safe,...s.kind,s.material,s.color]}));storageOK=true;}catch(e){storageOK=false;}}
 function note(text,bad=false){showGameNotice({title:bad?'Перевірмо рішення':'Команда ЦифроПомочі',text,kind:bad?'error':'info',duration:8000});}

 function objectArt(i){const shapes=[
 '<path d="M27 43Q16 27 35 21Q40 3 58 14Q78 5 84 27Q103 28 99 44Z" fill="#9cbbdd"/><path d="M32 51l-8 17m28-17-8 17m28-17-8 17m28-17-8 17" stroke="#2386df" stroke-width="5" stroke-linecap="round"/>',
 '<rect x="13" y="7" width="94" height="58" rx="5" fill="#253a53"/><rect x="18" y="12" width="84" height="48" fill="#0879bd"/><path d="M61 19V51M42 35H80" stroke="#a9e7ff" stroke-width="2"/><path d="M55 65H65V73H87V78H33V73H55Z" fill="#607d9c"/>',
 '<g fill="none" stroke-width="5"><circle cx="29" cy="57" r="19" stroke="#25476a"/><circle cx="94" cy="57" r="19" stroke="#25476a"/><path d="M29 57L48 22L62 57H29L79 28L94 57M43 22H55M79 28L75 15H87" stroke="#1187ce" stroke-linejoin="round"/><path d="M5 20H22M1 30H17" stroke="#80b4e7"/></g>',
 '<g transform="rotate(-35 60 40)"><rect x="18" y="30" width="80" height="20" rx="3" fill="#f6ba38"/><rect x="18" y="30" width="12" height="20" rx="3" fill="#ef849c"/><path d="M98 30L114 40L98 50Z" fill="#e7c49a"/><path d="M108 36L114 40L108 44Z" fill="#253a53"/><path d="M32 35H96" stroke="#ffea92" stroke-width="4"/></g>'
 ];return '<svg class="dc-object-art" viewBox="0 0 120 84" aria-hidden="true">'+shapes[i]+'</svg>';}
 function workspaceSVG(i){const good=s.safe[i]==='yes';return '<div class="dc-desk" role="img" aria-label="'+safe(safety[i].title)+(good?' — обрано безпечну дію':'')+'"><svg viewBox="0 0 300 180" class="class-station-art" aria-hidden="true"><defs><linearGradient id="dc-screen-'+i+'" x2="1" y2="1"><stop stop-color="#063c82"/><stop offset="1" stop-color="#109bd8"/></linearGradient></defs><rect x="9" y="132" width="282" height="18" rx="4" fill="#9c7452"/><path d="M22 150V174M278 150V174" stroke="#6d513e" stroke-width="9"/><rect x="68" y="12" width="166" height="103" rx="6" fill="#24354a"/><rect x="74" y="18" width="154" height="90" fill="url(#dc-screen-'+i+')"/><path d="M153 35V86M126 60H185" stroke="#c6edff" stroke-width="2"/><rect x="74" y="100" width="154" height="8" fill="#172e4a"/><path d="M78 102h5v4h-5z" fill="#fff"/><path d="M145 115h13v13h29v5h-71v-5h29z" fill="#5c7691"/><path d="M83 140L199 140L209 153H73Z" fill="#d2dce7" stroke="#788ea7"/><path d="M86 144H196M91 149H191" stroke="#73879b" stroke-width="2"/><ellipse cx="227" cy="145" rx="8" ry="12" fill="#a6b8c9"/>'+(i===0?'<path d="M64 90Q15 90 23 124L42 125M53 125H64" fill="none" stroke="#263b50" stroke-width="5"/><path d="M42 125l7-6m-6 6 7 5" stroke="#e08031" stroke-width="3"/>':i===1?'<path d="M251 95H276L271 132H256Z" fill="#a7e7ff" stroke="#468ab1" stroke-width="2"/><path d="M255 112H272L270 130H257Z" fill="#dfad62"/>':'<rect x="95" y="39" width="112" height="46" fill="#f6f8fb" stroke="#b8c5d5"/><path d="M107 50l8 17H99Z" fill="#e7b339"/><path d="M124 51H194M124 59H185M124 67H178" stroke="#8396ad" stroke-width="3"/>')+'</svg>'+(good?'<span class="dc-safe-status">✓ Безпечну дію обрано</span>':'<span class="dc-risk-status">Ситуація для аналізу</span>')+'</div>';}
 function ball(){return '<div class="class-ball-track dc-ball-track"><div class="class-ball dc-ball '+(s.moved?'moved':'')+'" style="--ball:'+({Помаранчевий:'#ef9f37',Зелений:'#66c876',Синій:'#4aa9e9'}[s.color]||'#bfcdd9')+'" role="img" aria-label="Цифрова модель м’яча: '+(s.moved?'праворуч':'ліворуч')+'"><svg viewBox="0 0 140 140" aria-hidden="true"><defs><radialGradient id="dc-ball-light" cx=".3" cy=".23" r=".78"><stop stop-color="#fff" stop-opacity=".7"/><stop offset=".45" stop-color="var(--ball)"/><stop offset="1" stop-color="#152e4d"/></radialGradient></defs><circle cx="70" cy="70" r="58" fill="url(#dc-ball-light)"/><path d="M70 12v116M12 70h116M29 27q69 43 0 87M111 27q-69 43 0 87" fill="none" stroke="#233953" stroke-width="3" opacity=".85"/></svg></div></div>';}
 function choice(label,attrs,active){return '<button type="button" class="lab-choice '+(active?'selected':'')+'" '+attrs+' aria-pressed="'+active+'">'+safe(label)+'</button>';}
 function draw(){
  const savedFocus=window.CyfroUX.capture(host),guideKey=s.stage===0?'safety':s.stage===1?'objects':s.followup?'movement':'properties',guide=s.stage<3?window.CyfroGuide.render(guideKey,host):'';
  const titles=['Підготуй безпечний клас','Розбери цифрові картки',s.followup?'Досліди рух м’яча':'Створи картку об’єкта'];
  let body='';
  if(s.stage===0)body='<p class="academy-task">Розглянь три робочі місця. У кожній ситуації обери дію. Потім натисни «Перевірити й продовжити». Якщо потрібно, виправ рішення за поясненням.</p><div class="class-stations">'+safety.map((x,i)=>'<article class="class-card" id="station-'+i+'">'+workspaceSVG(i)+'<h3>'+x.title+'</h3><p>'+x.story+'</p>'+x.choices.map(([t,v])=>choice(t,'data-safe="'+i+'" data-value="'+v+'"',s.safe[i]===v)).join('')+'</article>').join('')+'</div>';
  else if(s.stage===1){
   const tokens=kind=>objects.map((name,i)=>s.kind[i]===kind?'<button class="class-token '+(selected===i?'selected':'')+'" data-object-card="'+i+'" aria-pressed="'+(selected===i)+'">'+objectArt(i)+'<span>'+name+'</span>'+'</button>':'').join('');
   body='<p class="academy-task">Натисни картку, потім скриньку «Предмети» або «Явища». Картка переміститься. Для зміни рішення вибери її ще раз.</p><div class="class-cards-bank" aria-label="Картки для сортування">'+objects.map((name,i)=>!s.kind[i]?'<button class="class-token '+(selected===i?'selected':'')+'" data-object-card="'+i+'" aria-pressed="'+(selected===i)+'">'+objectArt(i)+'<span>'+name+'</span>'+'</button>':'').join('')+'</div><p class="tiny" id="sorting-selection" role="status">'+(selected===null?'Вибери картку.':'Вибрано: '+objects[selected]+'. Тепер вибери скриньку.')+'</p><div class="class-bins">'+[['Предмет','Предмети','Матеріальні об’єкти'],['Явище','Явища','Події, зміни та процеси']].map(([v,t,d])=>'<section class="class-bin"><button class="btn secondary block" data-bin="'+v+'">'+t+'</button><p class="tiny">'+d+'</p><div>'+tokens(v)+'</div></section>').join('')+'</div>';
  }else if(s.stage===2){
   body=s.followup?'<div class="phase-alert">Нове повідомлення від Максима: «А якщо м’яч перемістити — які властивості зміняться?»</div>'+ball()+'<button class="btn secondary" id="roll" '+(s.moved?'disabled':'')+'>Прокотити модель →</button><p class="academy-task">'+(s.moved?'М’яч тепер праворуч. Яку властивість змінила ця дія?':'Спочатку прокоти м’яч. Порівняй, де він був і де опинився.')+'</p>'+[['Положення','position'],['Колір','color'],['Матеріал','material']].map(([t,v])=>choice(t,'data-observed="'+v+'"',s.observed===v)).join(''):'<p class="academy-task">У каталозі є гумовий баскетбольний м’яч. Матеріал і колір — назви властивостей; «гума» та «синій» — приклади їхніх значень. Підготуй опис м’яча, колір моделі обери на свій смак.</p><div class="class-property-grid"><div class="class-card">'+ball()+'<p>Об’єкт: баскетбольний м’яч<br>Діаметр: 24 см<br>Матеріал у замовленні: гума</p><p class="tiny">На екрані показана цифрова модель предмета. Зміна моделі не змінює справжній м’яч.</p></div><div><h3>Матеріал</h3>'+['Гума','Дерево','Папір'].map(v=>choice(v,'data-material="'+v+'"',s.material===v)).join('')+'<h3>Колір моделі</h3>'+['Помаранчевий','Зелений','Синій'].map(v=>choice(v,'data-ball-color="'+v+'"',s.color===v)).join('')+'</div></div>';
   }else body=window.CyfroSimFinish.markup({
   title:'Клас готовий до роботи!',
   description:'Робочі місця перевірено, об’єкти розподілено, каталог заповнено. Ти навчився розрізняти об’єкт, властивість і значення властивості.',
   skills:[['Безпека','Обрано безпечні дії'],['Об’єкти','Розподілено предмети й явища'],['Властивості','Досліджено значення й наслідки дії']],
   retries:s.errors,hints:s.hints
  });
  host.innerHTML='<div class="dc-sim-title"><span>Цифрова лабораторія</span><small>Навчальна модель · Windows 10</small></div><p class="task-progress-label">'+(s.stage===3?'✓ Три частини виконано':(s.finished?'Повторення · ':'')+'Частина '+(s.stage+1)+' із 3')+'</p>'+window.CyfroGuide.route(['Робочі місця','Скриньки об’єктів','Каталог'],s.stage)+(s.stage<3?'<div class="class-task-heading"><h2>'+titles[s.stage]+'</h2></div>':'')+guide+body+window.CyfroGuide.feedback(feedbackText)+(s.stage<3?'<div class="foot"><button class="btn secondary small" data-class-back '+(s.stage===0?'disabled':'')+'>'+ (s.stage===2&&s.followup?'← До картки об’єкта':'← Попередня частина')+'</button><button class="btn" id="class-check" data-class-check>'+(s.stage===2?(s.followup?'Завершити звернення':'Перевірити опис'):'Перевірити й продовжити')+' →</button></div>':'')+(storageOK?'':'<p class="tiny" role="status">Браузер не дозволяє збереження. Залишай сторінку відкритою до завершення.</p>');
  window.CyfroUX.restore(savedFocus,host);
  if(window.CyfroMission)window.CyfroMission.title=s.stage===3?'Цифровий клас: завершено':titles[s.stage];
 }
 function missing(){if(s.stage===0)return s.safe.findIndex(v=>v!=='yes');if(s.stage===1)return s.kind.findIndex((v,i)=>v!==types[i]);if(s.stage===2)return s.followup?(!s.moved?0:s.observed!=='position'?1:-1):s.material!=='Гума'?0:!s.color?1:-1;return -1;}
 function next(){const n=missing();if(s.stage===3)return 'Симулятор завершено. Натисни «До тесту» або повернися до списку пригод.';
 if(s.stage===0)return n<0?'Три рішення вибрано. Натисни «Перевірити й продовжити».':'Розглянь робоче місце «'+safety[n].title+'». Обери дію під його зображенням; потім перевір усі рішення.';
 if(s.stage===1)return n<0?'Усі картки у відповідних скриньках. Натисни кнопку перевірки.':selected===null?'Вибери картку «'+objects[n]+'». Подумай, це річ чи подія, і натисни відповідну скриньку.':'Зараз вибрано «'+objects[selected]+'». Натисни скриньку, яка відповідає типу цього об’єкта.';
 if(s.followup)return !s.moved?'Натисни «Прокотити модель». Спостерігай, що змінилося; потім назви властивість.':s.observed!=='position'?'Порівняй модель до й після переміщення: чи змінилися колір і матеріал? Обери властивість, значення якої змінилося.':'Спостереження виконано. Натисни «Завершити звернення».';
 return s.material!=='Гума'?'Прочитай матеріал у замовленні біля м’яча. Обери відповідне значення властивості «Матеріал».':!s.color?'Обери один із трьох кольорів моделі. Тут немає єдиного обов’язкового кольору.':'Картка об’єкта готова. Натисни «Перевірити опис».';}
 function refresh(){s.started=true;feedbackText='';issue=null;save();draw();hintDepth=0;failStreak=0;document.dispatchEvent(new CustomEvent('cyfro-mission-stage'));}
 host.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
  if(b.hasAttribute('data-class-help')){document.dispatchEvent(new CustomEvent('cyfro-assist-open'));return;}
  if(b.hasAttribute('data-safe')){s.safe[Number(b.dataset.safe)]=b.dataset.value;refresh();return;}
  if(b.hasAttribute('data-object-card')){selected=Number(b.dataset.objectCard);feedbackText='';draw();return;}
  if(b.hasAttribute('data-bin')){if(selected===null){note('Спочатку вибери картку, яку хочеш перемістити.');return;}s.kind[selected]=b.dataset.bin;selected=null;refresh();return;}
  if(b.hasAttribute('data-material')){s.material=b.dataset.material;refresh();return;}
  if(b.hasAttribute('data-ball-color')){s.color=b.dataset.ballColor;refresh();return;}
  if(b.id==='roll'){s.moved=true;refresh();return;}
  if(b.hasAttribute('data-observed')){s.observed=b.dataset.observed;refresh();return;}
  if(b.hasAttribute('data-class-replay')){s={finished:s.finished,started:true,stage:0,safe:['','',''],kind:['','','',''],material:'',color:'',followup:false,moved:false,observed:'',errors:0,hints:0};refresh();window.CyfroUX.step(host);return;}
  if(b.hasAttribute('data-class-back')){if(s.stage===2&&s.followup){s.followup=false;s.moved=false;s.observed='';}else{s.stage=Math.max(0,s.stage-1);}refresh();window.CyfroUX.step(host);return;}
  if(b.hasAttribute('data-class-check')){
   const wrong=missing();if(wrong>=0){const incomplete=s.stage===0?!s.safe[wrong]:s.stage===1?!s.kind[wrong]:s.followup?!s.moved||!s.observed:!s.material||!s.color;if(!incomplete)s.errors++;failStreak++;issue=wrong;save();setTeamEmotion('think');feedbackText=window.CyfroGuide.classProblem(s);draw();document.dispatchEvent(new CustomEvent('cyfro-mission-stage'));host.querySelector('.learning-feedback').scrollIntoView({block:'nearest',behavior:'instant'});if(failStreak===2)document.dispatchEvent(new CustomEvent('cyfro-assist-offer'));return;}
   const special=s.stage===2&&!s.followup;
   const explanation=s.stage===0?'Ти обрав дії, які захищають людину й обладнання. Про несправності повідомляємо вчителя.':s.stage===1?'Комп’ютер та олівець — предмети. Дощ і рух велосипеда — явища.':special?'Матеріал і колір — властивості. Гума та обраний колір — їхні значення.':'Змінилося положення м’яча. Його матеріал і колір залишилися тими самими.';
   window.CyfroUX.pass({title:'Правильно!',text:explanation,nextLabel:s.stage===2&&!special?'Завершити місію →':'Далі →',onNext:()=>{if(special)s.followup=true;else s.stage++;refresh();setTeamEmotion(s.stage===3?'celebrate':'joy');window.CyfroUX.step(host);}});
  }
 },{signal:lifetime.signal});
 window.CyfroMission={title:'Цифровий клас',help(type){
  if(type==='next')return feedbackText||next();
  if(type==='risk')return s.stage===0?'Не ремонтуй обладнання самостійно. Про пошкодження або незвичні сигнали повідом учителя.':s.stage===1?'Назва картки має значення: велосипед — предмет, а рух велосипеда — явище.':'Не плутай властивість і її значення: «колір» — властивість, «синій» — її значення. Переміщення змінює положення.';
  if(type==='help')return 'Прочитай звернення, досліди сцену та виконай дії. Кнопка перевірки пояснить помилку й дозволить її виправити. «Покажи потрібний інструмент» підсвітить поточний крок.';
  if(type==='whatif')return 'Обери ситуацію й досліди можливий наслідок. Це пояснення не виконує завдання замість тебе.';
  hintDepth=Math.min(3,hintDepth+1);s.hints++;save();
  const hints=s.stage===0?['Зверни увагу на джерело ризику: кабель, напій або несправна робота.','Обирай дію, яка усуває ризик без самостійного ремонту обладнання.',next()]:s.stage===1?['Предмет — це річ або жива істота. Явище — подія, зміна або процес.','Порівняй «велосипед» і «рух велосипеда»: другий вислів називає процес.',next()]:['Назва властивості та її значення відповідають на різні питання. «Яка властивість?» — колір; «яке значення?» — зелений.','Під час досліду порівнюй положення, колір і матеріал окремо.',next()];
  return 'Підказка '+hintDepth+' із 3. '+hints[hintDepth-1];
 },branches(){return s.stage===0?[['Самостійно ремонтувати кабель','Це може призвести до травмування. Повідом учителя й не торкайся пошкодження.'],['Повідомити про несправність','Учитель зможе організувати перевірку обладнання та безпечне місце для роботи.']]:[['Перемістити м’яч','Зміниться його положення. Колір і матеріал залишаться тими самими.'],['Змінити колір моделі','Зміниться значення властивості «колір». Матеріал справжнього м’яча від цього не змінюється.']];},locate(){
  const n=missing();let target;
  if(s.stage===0)target=n<0?host.querySelector('[data-class-check]'):host.querySelector('#station-'+n);
  else if(s.stage===1)target=selected!==null?host.querySelector('[data-bin]'):n>=0?host.querySelector('[data-object-card="'+n+'"]'):host.querySelector('[data-class-check]');
  else if(s.stage===2)target=s.followup?(!s.moved?host.querySelector('#roll'):s.observed!=='position'?host.querySelector('[data-observed]'):host.querySelector('[data-class-check]')):s.material!=='Гума'?host.querySelector('[data-material]'):!s.color?host.querySelector('[data-ball-color]'):host.querySelector('[data-class-check]');
  else target=host.querySelector('[data-lw=tab3]');
  if(!target)return;target.scrollIntoView({block:'center',behavior:'instant'});target.classList.add('academy-highlight');if(target.tabIndex<0)target.setAttribute('tabindex','-1');target.focus?.({preventScroll:true});clearTimeout(timer);timer=setTimeout(()=>target.classList.remove('academy-highlight'),4500);
 }};
 window.CyfroLessonDispose=()=>{lifetime.abort();clearTimeout(timer);};
 window.CyfroGuide.bind(host);save();draw();
}};
})();

