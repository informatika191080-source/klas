/* Six lesson sections share the existing mission's route, simulator and save keys. */
(function(){
'use strict';
const units=window.CyfroUnits;
const cityUnits=['networks','networks','communication-hub','download-rescue','web-search','web-search','networks','communication-hub'];
const routes=[...Object.keys(units).filter(x=>x!=='networks'),...cityUnits.map((_,i)=>'city/'+(i+1))];
const tabs=['Теорія','Покроково','Симулятор','Промпти для ШІ','Завдання','Тест'];
const unitFor=id=>units[cityUnits[Number(id.split('/')[1])-1]||id];
const prefix='cyfropomich5_workbook_v1/';
const ram=new Map();
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const bound=(n,max)=>Number.isInteger(n)&&n>=0&&n<=max?n:0;
const fresh=()=>({tab:0,card:0,step:0,seen:[],jobs:[0,1].map(()=>({choices:[-1,-1],attempts:0,best:null,hint:false,file:'',note:''})),answers:[],begun:false,sim:null});
function clean(id,value){
 const s=fresh(),x=value||{},u=unitFor(id);s.tab=bound(x.tab,5);s.card=bound(x.card,u.cards.length-1);s.step=bound(x.step,u.steps.length-1);s.seen=[...new Set((Array.isArray(x.seen)?x.seen:[]).filter(n=>Number.isInteger(n)&&n>=0&&n<6))];
 s.begun=x.begun===true;s.answers=(Array.isArray(x.answers)?x.answers:[]).slice(0,12).filter(n=>Number.isInteger(n)&&n>=0&&n<3);
 s.sim=Number.isInteger(x.sim)&&x.sim>=0&&x.sim<=100?x.sim:null;
 s.jobs.forEach((j,i)=>{const a=x.jobs?.[i]||{};j.choices=j.choices.map((_,k)=>[0,1,2].includes(a.choices?.[k])?a.choices[k]:-1);j.attempts=bound(a.attempts,3);j.best=j.attempts&&Number.isInteger(a.best)?Math.min(100,Math.max(0,a.best)):null;j.note=typeof a.note==='string'?a.note.slice(0,1200):'';j.hint=a.hint===true;j.file=typeof a.file==='string'?a.file.slice(0,140):'';});return s;
}
function get(id){if(!ram.has(id)){let v;try{v=JSON.parse(localStorage.getItem(prefix+id));}catch{}ram.set(id,clean(id,v));}return ram.get(id);}
function save(id){try{localStorage.setItem(prefix+id,JSON.stringify(get(id)));}catch{}}
function snapshot(){return Object.fromEntries(routes.filter(id=>{try{return ram.has(id)||localStorage.getItem(prefix+id)!==null;}catch{return ram.has(id);}}).map(id=>[id,get(id)]));}
function reset(){ram.clear();for(const id of routes)try{localStorage.removeItem(prefix+id);}catch{}}
function restore(data){reset();for(const id of routes)if(data?.[id]){ram.set(id,clean(id,data[id]));save(id);}}
function simStatus(id){
 const progress=window.CyfroProgress;
 if(progress){
  const city=id.startsWith('city/'),index=city?Number(id.slice(5))-1:0;
  let entry;if(city)entry=progress.cityEntry('',index,state);
  else{const def=window.CyfroAcademy.catalog().find(x=>x.id===id);let raw;try{raw=JSON.parse(localStorage.getItem(def.storageKey));}catch{}entry=progress.lessonEntry(def,raw,window.CyfroReplay?.completed(id)?{stage:3,finished:true}:null);}
  return {part:entry.done/entry.total,done:entry.completed,errors:entry.errors};
 }
 if(id.startsWith('city/')){const i=Number(id.slice(5))-1;const result=[0,1,2].map(j=>state.results[(i+1)+'-'+j]);const done=result.filter(x=>typeof x==='boolean').length;return {part:done/3,errors:result.filter(x=>x===false).length,done:done===3};}
 const st=window.CyfroAcademy.lessonStatus(id);return {part:st.finished?1:st.stage/3,done:st.finished,errors:st.errors};
}
function question(u,i){
 const cards=u.cards,n=cards.length,k=i<n?i:(i-n+Math.floor(n/2))%n,reverse=i>=n;
 const others=[(k+1)%n,(k+3)%n];const options=[k,...others];const rot=(i*2+1)%3;const order=options.slice(rot).concat(options.slice(0,rot));
 return {prompt:reverse?'Який приклад ілюструє поняття «'+cards[k][0]+'»?':cards[k][3],choices:order.map(j=>cards[j][reverse?2:0]),answer:order.indexOf(k),explain:cards[k][1]};
}
function grade(id,s=get(id)){
 const u=unitFor(id),sim=simStatus(id);
 const sp=s.sim??(sim.part?Math.round(sim.part*Math.max(40,100-10*sim.errors)):null);
 const pp=s.jobs.some(x=>x.best!==null)?s.jobs.reduce((a,j)=>a+(j.best??0),0)/2:null;
 const correct=s.answers.reduce((a,v,i)=>a+Number(v===question(u,i).answer),0);
 const tp=s.answers.length?100*correct/12:null,raw=(pp??0)*.5+(sp??0)*.2+(tp??0)*.3;
 return {p:pp,s:sp,t:tp,correct,pct:Math.round(raw),mark:Math.max(1,Math.round(raw*12/100)),final:s.jobs.every(j=>j.best!==null)&&sim.done&&s.answers.length===12};
}
function scoreRows(){return Object.keys(snapshot()).map(id=>{const g=grade(id);return [id.startsWith('city/')?'Міська заявка '+id.slice(5):units[id].title,g.p??'—',g.s??'—',g.t===null?'—':Math.round(g.t),g.pct,g.mark,g.final?'Підсумкова':'Поточна'];});}
function bar(id){const g=grade(id),fmt=x=>x===null?'—':Math.round(x)+'%';return '<div class="lw-score" aria-live="polite"><strong>'+(g.final?'Підсумкова':'Поточна')+' оцінка: '+g.mark+' ('+g.pct+'%)</strong><span>Практика 50%: '+fmt(g.p)+'</span><span>Симулятор 20%: '+fmt(g.s)+'</span><span>Тест 30%: '+fmt(g.t)+'</span><small>Практика — дві роботи. Симулятор — виконані етапи з урахуванням помилок (−10%, мінімум 40% за завершений симулятор). Тест — правильні відповіді з 12.</small></div>';}
function btn(action,label,cls='navbtn',attrs=''){return '<button type="button" class="'+cls+'" data-lw="'+action+'" '+attrs+'>'+label+'</button>';}
function header(id){
 const u=unitFor(id),s=get(id),done=[s.seen.includes(0),s.seen.includes(1),simStatus(id).done,s.seen.includes(3),s.jobs.every(j=>j.best!==null),s.answers.length===12];
 return '<section class="lw-header"><div class="lw-hero"><button class="navbtn" data-go="'+(id.startsWith('city/')?'home':'academy')+'">← До пригод</button><small>5 клас · '+done.filter(Boolean).length+' із 6 розділів</small><h1>'+esc(u.title)+'</h1><p>'+esc(u.goal)+'</p></div><div data-lw-score>'+bar(id)+'</div><nav class="lw-tabs" aria-label="Розділи пригоди">'+tabs.map((t,i)=>btn('tab'+i,(done[i]?'✓ ':'')+(i+1)+'. '+t,'navbtn',s.tab===i?'aria-current="page"':'')).join('')+'</nav></section>';
}
const pictures=window.CyfroLessonFigures||{};
const demoImages={'digital-class':['01-3','01-11'],objects:['02-1','02-5'],messages:['03-2','03-5'],'data-processes':['04-2','04-8'],networks:['010-5','010-10'],'web-search':['012-6','012-15'],'media-detective':['012-17','012-6'],'download-rescue':['013-1','013-6'],'communication-hub':['014-9','014-5'],'learning-resources':['015-4','015-11'],'slide-studio':['017-5','017-9','017-11','017-21']};
function theory(id){const s=get(id),u=unitFor(id),[title,body,example]=u.cards[s.card],key=Object.keys(units).find(k=>units[k]===u),pic=pictures[key]?.[s.card];return '<section class="lw-card"><figure>'+ (pic?'<img src="./materials/lesson-figures/'+pic+'.jpg" alt="'+esc(title)+'">':'<span class="lw-example-icon" aria-hidden="true">'+(['◈','▤','◉','▦'][s.card%4])+'</span>')+'<figcaption>'+esc(example)+'</figcaption></figure><article><small>Картка '+(s.card+1)+' із '+u.cards.length+'</small><h2>'+esc(title)+'</h2><p>'+esc(body)+'</p>'+pager('card',s.card,u.cards.length)+'</article></section>';}
function pager(type,index,num){return '<div class="lw-pager">'+btn(type+'-', '←','navbtn','aria-label="Попередня картка" '+(!index?'disabled':''))+'<span>'+Array.from({length:num},(_,i)=>'<i class="'+(i===index?'current':'')+'"></i>').join('')+'</span>'+btn(type+'+','→','btn','aria-label="Наступна картка" '+(index===num-1?'disabled':''))+'</div>';}
function steps(id){const u=unitFor(id),s=get(id),unitId=Object.keys(units).find(k=>units[k]===u),result=window.CyfroStepResults[unitId][s.step];return '<section class="lw-panel"><div class="lw-chips">'+u.steps.map((_,i)=>btn('step'+i,''+(i+1),'navbtn',i===s.step?'aria-current="step"':'')).join('')+'</div><small>Крок '+(s.step+1)+' із '+u.steps.length+'</small><h2>'+esc(u.steps[s.step])+'</h2><p><b>Очікуваний результат.</b> '+esc(result)+'</p><img class="lw-demo-image" alt="Ілюстрація до теми: '+esc(u.title)+'" src="./materials/lesson-figures/'+demoImages[unitId][Math.min(demoImages[unitId].length-1,Math.floor(s.step*demoImages[unitId].length/u.steps.length))]+'.jpg">'+(id==='slide-studio'?'<a class="navbtn" href="./materials/nature-workshop.pptx" download>Заготовка «Методи вивчення природи» · PPTX</a>':'')+pager('step',s.step,u.steps.length)+'</section>';}
function prompts(id){const u=unitFor(id);return [
 'Поясни п’ятикласнику поняття «'+u.cards[0][0]+'». Наведи приклад і постав мені запитання для самоперевірки.',
 'Порівняй «'+u.cards[2][0]+'» і «'+u.cards[3][0]+'» на двох прикладах. Запропонуй мені визначити, яке поняття підходить до кожного.',
 'Я виконую завдання «'+u.tasks[0][0]+'». Ось моя умова: '+u.tasks[0][1]+' Дай один натяк і запитай, як я перевірю результат.'
 ];}
function ai(id){return '<div class="lw-grid">'+prompts(id).map((p,i)=>'<article class="lw-panel"><h2>'+['Пояснення поняття','Порівняння прикладів','Підказка до роботи'][i]+'</h2><p>'+esc(p)+'</p>'+btn('copy'+i,'Копіювати')+'</article>').join('')+'</div><aside class="lw-panel"><b>Як перевірити відповідь ШІ</b><p>Зістав пояснення з картками теми. Випробуй запропоновану дію в симуляторі або редакторі. Для запиту достатньо умови вправи. Особисті дані залишай поза повідомленням.</p></aside>';}
const needsFile=id=>id==='slide-studio';
function practice(id){const s=get(id),u=unitFor(id);return '<p>Кожна робота дає половину бала за практику. Спроби мають вагу 100%, 70% і 40%. Підказка зменшує результат наступної перевірки на 10 відсоткових пунктів. Зараховується найкращий результат.</p><div class="lw-grid">'+u.tasks.map(([name,desc,fields],i)=>{
 const job=s.jobs[i],locked=job.attempts>=3||job.best===100;
 return '<article class="lw-panel"><small>Робота '+(i+1)+' із 2</small><h2>'+esc(name)+'</h2><p>'+esc(desc)+'</p>'+(needsFile(id)?(i===0?'<a href="./materials/nature-workshop.pptx" download>Завантажити заготовку PPTX</a>':btn('tab2','До фотовиставки')):'')+'<details><summary>Що перевіряється</summary><p>'+esc(fields.map(f=>f[0]).join(' та '))+(needsFile(id)?'. Також перевіряються слайди прикріпленого PPTX. Файл обробляється на пристрої.':'. Кожна правильно заповнена частина дає половину результату за цю роботу.')+'</p></details>'+fields.map(([label,options],k)=>{const order=(i+k)%2?[2,0,1]:[1,2,0];return '<label>'+esc(label)+'<select data-job="'+i+'" data-field="'+k+'" '+(locked?'disabled':'')+'><option value="-1">Обери відповідь</option>'+order.map(n=>'<option value="'+n+'" '+(job.choices[k]===n?'selected':'')+'>'+esc(options[n])+'</option>').join('')+'</select></label>';}).join('')+(needsFile(id)?'<label>Твоя робота у форматі PPTX<input type="file" data-evidence="'+i+'" accept=".pptx" '+(locked?'disabled':'')+'></label>':'')+'<label>Мій висновок або опис виконаної роботи<textarea data-lw-note="'+i+'" maxlength="1200" rows="3" placeholder="Що ти зробив і як перевірив результат?">'+esc(job.note)+'</textarea></label>'+btn('export'+i,'Зберегти картку роботи')+'<p>'+ (job.best===null?'Ще не перевірено':'Найкращий результат: '+job.best+'%')+' · Спроб: '+job.attempts+'/3</p>'+btn('hint'+i,'Підказка (−10%)','navbtn',locked?'disabled':'')+(job.hint?'<p>'+esc(u.steps[i?3:1])+'</p>':'')+btn('submit'+i,'Перевірити роботу','btn',locked?'disabled':'')+'<p role="status" data-job-note="'+i+'"></p></article>';}).join('')+'</div>';}
function quiz(id){const s=get(id),u=unitFor(id),n=s.answers.length;
 if(!s.begun)return '<section class="lw-panel lw-center"><h2>Тест · 12 запитань</h2><p>Тест дає 30% оцінки за пригоду. Кожна правильна відповідь дає один бал із 12. Зараховується перша відповідь на кожне питання.</p>'+btn('begin','Почати тест →','btn')+'</section>';
 if(n===12)return '<section class="lw-panel"><h2>Тест завершено · '+grade(id).correct+' із 12</h2><details><summary>Розібрати відповіді</summary>'+s.answers.map((v,i)=>{const q=question(u,i);return '<p><b>'+(v===q.answer?'✓':'✗')+' '+esc(q.prompt)+'</b><br>Твоя відповідь: '+esc(q.choices[v])+'. Правильна відповідь: '+esc(q.choices[q.answer])+'.</p>';}).join('')+'</details></section>';
 const q=question(u,n);return '<section class="lw-panel"><small>Запитання '+(n+1)+' із 12</small><h2>'+esc(q.prompt)+'</h2><div class="lw-answers">'+q.choices.map((v,i)=>btn('answer'+n+'-'+i,esc(v))).join('')+'</div></section>';
}
function footer(id){const i=get(id).tab;return '<nav class="lw-foot" aria-label="Перехід між розділами">'+(i?btn('tab'+(i-1),'← '+tabs[i-1]):'<span></span>')+(i<5?btn('tab'+(i+1),tabs[i+1]+' →','btn'):'<button class="btn" data-go="academy">До пригод →</button>')+'</nav>';}
function view(id){const s=get(id);return '<main class="panel stage lw-page">'+header(id)+[theory,steps,null,ai,practice,quiz][s.tab](id)+footer(id)+'</main>';}
function mark(id){const s=get(id),u=unitFor(id),t=s.tab;if((t===0&&s.card===u.cards.length-1||t===1&&s.step===u.steps.length-1||t===3)&&!s.seen.includes(t)){s.seen.push(t);save(id);}}
window.addEventListener?.('storage',e=>{if(e.key===null)ram.clear();else if(e.key.startsWith(prefix))ram.delete(e.key.slice(prefix.length));if(typeof state!=='undefined'&&state.screen==='report')window.CyfroProgress?.refresh();});
function bind(id){
 const main=document.querySelector('main.stage');if(!main)return;
 const s=get(id),u=unitFor(id);
 if(s.tab===2){main.insertAdjacentHTML('afterbegin',header(id));main.insertAdjacentHTML('beforeend',footer(id));main.querySelectorAll('.lw-header [data-go],.lw-foot [data-go]').forEach(b=>b.onclick=()=>go(b.dataset.go));}
 else window.CyfroMission={title:u.title,help:()=>[u.cards[s.card][1],u.steps[s.step],'','Обери картку й скопіюй запит.','Відкрий критерії роботи та заповни обидва поля.','Обери відповідь на поточне запитання.'][s.tab],branches:()=>[],locate:()=>main.querySelector('h2')?.scrollIntoView({block:'center'})};
 function redraw(){save(id);render();const h=document.querySelector('.lw-card h2,.lw-panel h2,.lw-header h1');if(h){h.tabIndex=-1;h.focus({preventScroll:true});}}
 let lastScore;
 function sync(){if(!main.isConnected)return;const sim=simStatus(id);if(sim.done&&s.sim===null){s.sim=Math.round(Math.max(40,100-10*sim.errors));save(id);}const box=main.querySelector('[data-lw-score]');if(box){const html=bar(id);if(lastScore!==html){lastScore=html;box.innerHTML=html;}}}
 sync();
 if(s.tab===2){const observer=new MutationObserver(sync);observer.observe(main,{childList:true,subtree:true});const dispose=window.CyfroLessonDispose;window.CyfroLessonDispose=()=>{observer.disconnect();dispose?.();};}
 main.addEventListener('input',e=>{if(e.target.matches('[data-lw-note]')){s.jobs[+e.target.dataset.lwNote].note=e.target.value;save(id);}});
 main.addEventListener('change',e=>{if(e.target.matches('select[data-job]')){s.jobs[+e.target.dataset.job].choices[+e.target.dataset.field]=+e.target.value;save(id);}});
 main.addEventListener('click',async e=>{
  const b=e.target.closest('[data-lw]');if(!b||!main.contains(b))return;const a=b.dataset.lw;
  if(a.startsWith('tab')){s.tab=+a.slice(3);mark(id);redraw();return;}
  if(a.startsWith('card')||a.startsWith('step')){const k=a.slice(0,4),v=a.slice(4);s[k]=Math.max(0,Math.min((k==='card'?u.cards:u.steps).length-1,v==='+'?s[k]+1:v==='-'?s[k]-1:Number(v)));mark(id);redraw();return;}
  if(a.startsWith('copy')){try{await navigator.clipboard.writeText(prompts(id)[+a.slice(4)]);b.textContent='Скопійовано';}catch{b.textContent='Виділи й скопіюй текст вище';}return;}
  if(a==='begin'){s.begun=true;redraw();return;}
  if(a.startsWith('answer')){const [n,v]=a.slice(6).split('-').map(Number);if(s.answers.length===n){s.answers.push(v);redraw();}return;}
  if(a.startsWith('hint')){const j=+a.slice(4);s.jobs[j].hint=true;save(id);b.disabled=true;b.insertAdjacentHTML('afterend','<p>'+esc(u.steps[j?3:1])+'</p>');return;}
  if(a.startsWith('export')){const i=+a.slice(6),j=s.jobs[i],[name,desc,fields]=u.tasks[i];const content=[u.title,name,desc,...fields.map(([label,options],k)=>label+': '+(options[j.choices[k]]||'—')),j.note,j.file,'Результат перевірки: '+(j.best===null?'—':j.best+'%')].filter(Boolean).join('\n\n');const url=URL.createObjectURL(new Blob(['\ufeff'+content],{type:'text/plain;charset=utf-8'}));const link=document.createElement('a');link.href=url;link.download=name+'.txt';link.click();setTimeout(()=>URL.revokeObjectURL(url),2000);return;}
  if(!a.startsWith('submit'))return;
  const i=+a.slice(6),job=s.jobs[i],note=main.querySelector('[data-job-note="'+i+'"]');if(job.attempts>=3||job.best===100)return;
  if(job.choices.includes(-1)){note.textContent='Заповни обидва поля. Спробу збережено.';return;}
  let hits=job.choices.filter(n=>n===0).length,total=2,feedback='';
  if(needsFile(id)){const file=main.querySelector('[data-evidence="'+i+'"]').files[0];if(!file){note.textContent='Обери власний файл PPTX перед перевіркою. Спробу збережено.';return;}
   b.disabled=true;try{const checks=await window.CyfroPresentationCheck(file,i);hits+=checks.filter(x=>x.ok).length;total+=checks.length;feedback=checks.map(x=>(x.ok?'✓ ':'✗ ')+x.label).join(' · ');job.file=file.name;}catch{note.textContent='Не вдалося прочитати PPTX. Відкрий файл у редакторі та збережи у форматі PPTX. Спробу збережено.';b.disabled=false;return;}}
  const result=Math.max(0,Math.round(100*hits/total*[1,.7,.4][job.attempts])-(job.hint?10:0));job.attempts++;job.best=Math.max(job.best??0,result);redraw();const out=document.querySelector('[data-job-note="'+i+'"]');if(out)out.textContent=(hits===total?'Правильно! ':'Перевір: '+u.tasks[i][2].filter((_,k)=>job.choices[k]!==0).map(f=>f[0]).join(', ')+' ')+hits+' із '+total+' критеріїв. '+feedback;
 });
}
function report(){const entries=Object.keys(snapshot());if(!entries.length)return '';return '<details class="panel"><summary>Оцінки за пригоди · 12-бальна шкала</summary>'+entries.map(id=>'<p><b>'+esc(id.startsWith('city/')?'Міська заявка '+id.slice(5):units[id].title)+'</b></p>'+bar(id)).join('')+'</details>';}
window.CyfroWorkbook={get,view,bind,reading:id=>routes.includes(id)&&get(id).tab!==2,restore,snapshot,reset,grade,report,question,scoreRows};
})();
