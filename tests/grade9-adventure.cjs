'use strict';
// Run with Playwright available: BASE_URL=http://localhost:8000/klas/ node tests/grade9-adventure.cjs
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const base=(process.env.BASE_URL||'https://informatika191080-source.github.io/klas/').replace(/\/$/,'');
(async()=>{
const b=await chromium.launch({...process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']}:{},...process.env.PLAYWRIGHT_PROXY?{proxy:{server:process.env.PLAYWRIGHT_PROXY}}:{}});
try {
for(const width of [390,1440]){
const p=await b.newPage({viewport:{width,height:900},ignoreHTTPSErrors:true});
const pageErrors=[];p.on('pageerror',e=>pageErrors.push(e.message));
const click=sel=>p.locator(sel).click();
const visible=sel=>p.locator(sel).isVisible();
const txt=sel=>p.locator(sel).textContent();
const wait=async (sel,pattern)=>{await p.locator(sel).filter({hasText:pattern}).waitFor({state:'visible'});};
await p.goto(base+'/9/game.html#theory');
await wait('#theory-position','1 із 9');
const header=p.locator('#adventure-header'),toggle=p.locator('#g9MenuToggle');
const position=await header.evaluate(el=>getComputedStyle(el).position);
assert.notEqual(position,'sticky');
assert.notEqual(position,'fixed');
if(width<940){
 const logo=await p.locator('.grade-logo-link').boundingBox(),menu=await toggle.boundingBox();
 assert(Math.abs(logo.y-menu.y)<=16,'Кнопка меню має бути поряд із логотипом');
 await toggle.click();await p.locator('#city-main-menu').waitFor();
 await p.keyboard.press('Escape');assert(!(await visible('#city-main-menu')));
}
else {
 const items=await p.locator('#city-main-menu .navbtn').evaluateAll(nodes=>nodes.map(n=>Math.round(n.getBoundingClientRect().top)));
 assert.equal(items.length,5);assert(Math.max(...items)-Math.min(...items)<=2,'Усі пункти в одному ряду');
}
assert.equal(await p.locator('#theory-reference .lw-card > figure + article > #theory-pager').count(),1);
const footer=await p.locator('#theory > .lw-foot').boundingBox();
const advance=await p.locator('#theory-next').boundingBox();
assert(footer&&advance&&Math.abs(footer.x+footer.width-advance.x-advance.width)<=2,'Симулятор під теорією вирівняно праворуч');
const nav=p.locator('#city-main-menu');
if(width<940)await toggle.click();
assert.deepEqual(await nav.locator('.navbtn > span:last-child').allTextContents(),['Уроки','Мій поступ','Допомога','Як грати','Інші класи']);
const icons=await nav.locator('.nav-icon').evaluateAll(ns=>ns.map(n=>getComputedStyle(n).backgroundImage));
assert(icons.every(x=>x!=='none')&&new Set(icons).size===5);
if(width<940)await p.keyboard.press('Escape');
const transitions=await p.locator('.adventure-footer a[href^="#"], #theory-next').evaluateAll(nodes=>nodes.map(node=>({
 target:node.hash,icon:getComputedStyle(node,'::before').backgroundImage,
 reference:getComputedStyle(document.documentElement).getPropertyValue({
   '#theory':'--city-theory','#sim':'--city-simulator','#quiz':'--city-test','#practice':'--city-practice','#progress':'--city-result'
 }[node.hash]).trim()
})));
assert.equal(transitions.length,8);
for(const {target,icon,reference} of transitions){
 assert(reference.startsWith('url(')&&icon!=='none', 'No themed icon: '+target);
 const normalized=value=>new URL(value.slice(4,-1).replaceAll('"',''),base).href;
 assert.equal(normalized(icon),normalized(reference),'Wrong themed icon: '+target);
}
await p.evaluate(()=>window.scrollTo(0,400));
assert((await header.boundingBox()).y<0,'Шапка прокручується разом зі сторінкою');
assert.equal(await p.locator('#theory-reference .lw-card:visible').count(),1);
assert(await p.getByRole('button',{name:'Попередня картка'}).isDisabled());
await p.getByRole('button',{name:'Наступна картка'}).click();
await p.reload();await wait('#theory-position','2 із 9');
for(let i=2;i<9;i++){await p.getByRole('button',{name:'Наступна картка'}).click();await wait('#theory-position',(i+1)+' із 9');}
assert(await p.getByRole('button',{name:'Наступна картка'}).isDisabled());
await click('#theory-next');await wait('#sim-exercise-title','Пункт прокату');
assert((await p.locator('#sim-pager').boundingBox()).y>(await p.locator('[data-sim-exercise="0"]').boundingBox()).y);

if(width<940)await toggle.click();
await click('[data-header-help]:visible >> nth=0');
await click('#bip-dialog [data-bip-action="hint"]');
await click('#bip-dialog [data-bip-close]');
if(width<940)await p.keyboard.press('Escape');
await click('#rental-send');await wait('#rental-feedback','Спочатку зчитай');assert(!(await visible('#sim-byte-feedback')));
await p.locator('#rental-bike-select').selectOption('B-021');await click('#rental-scan');await wait('#rental-feedback','бірка іншого');
assert.equal(await txt('#rental-state'),'У прокаті');
await p.locator('#rental-bike-select').selectOption('B-017');await click('#rental-scan');
await p.locator('#rental-journal-select').selectOption('B-009');await click('#rental-save');await wait('#rental-feedback','Журнал не змінено');
await p.reload();assert.equal(await p.locator('#rental-journal-select').inputValue(),'B-009');
await p.locator('#rental-journal-select').selectOption('B-017');await click('#rental-save');await click('#rental-send');
await wait('#rental-receipt-text','R-017');await wait('#sim-activities-count','1 із 3');
await wait('#sim-byte-feedback','Правильно!');
assert.equal(await p.locator('#sim-byte-feedback .success-hero svg, #sim-byte-feedback .success-hero img').count(),1);
assert.equal(await p.locator('#sim-byte-next').evaluate(e=>getComputedStyle(e).backgroundColor),'rgb(255, 207, 72)');
await click('#sim-byte-next');await wait('#sim-exercise-title','Робочий стіл');
assert(!(await visible('#sim-byte-feedback')));
await click('[data-lab-file=doc]');await p.reload();
assert.equal(await p.locator('[data-lab-file=doc]').getAttribute('aria-pressed'),'true');await click('[data-lab-app=excel]');await wait('#lab-files-feedback','Документ не відкрився');
await click('[data-lab-app=word]');await wait('#lab-doc-window','Відкрито у Word');
await p.reload();await wait('#sim-exercise-title','Робочий стіл');await wait('#lab-doc-window','Відкрито у Word');
await click('[data-lab-file=zip]');await click('[data-lab-app=zip]');await wait('#sim-activities-count','2 із 3');
await wait('#sim-byte-text','7-Zip');await click('#sim-byte-next');await wait('#sim-exercise-title','Пульт ліцензій');
await click('[data-lab-package=single]');await click('[data-lab-pc="0"]');await click('[data-lab-pc="1"]');await wait('#lab-license-feedback','пакет А вже');
await click('[data-lab-package=school]');await p.reload();
await wait('#sim-exercise-title','Пульт ліцензій');assert.equal(await p.locator('[data-lab-package=school]').getAttribute('aria-pressed'),'true');
await click('[data-lab-pc="1"]');await wait('#sim-activities-count','3 із 3');
const bar=await p.locator('#sim-pager').evaluate(n=>[n,...n.children].map(e=>{const b=e.getBoundingClientRect();return {x:b.x,w:b.width}}));
assert(Math.abs(bar[0].x-bar[1].x)<2);
assert(Math.abs(bar[0].x+bar[0].w-bar[3].x-bar[3].w)<2);
assert(Math.abs(bar[0].x+bar[0].w/2-bar[4].x-bar[4].w/2)<2);
await wait('#g9-part-sim','50%');
await wait('#sim-byte-text','обидва комп’ютери');
await wait('#sim-byte-next','підсумок симулятора');
await click('#sim-byte-next');await wait('#sim-trophy-title','Симулятор завершено!');
assert.equal(await p.locator('#sim a[href="#quiz"]:visible').count(),1);
assert.equal(await txt('#sim-retry-count'),'5');
assert.equal(await txt('#sim-hint-count'),'1');
await click('#sim-trophy-quiz');await p.locator('#quiz h2').waitFor();assert(await visible('#quiz-begin'));
await click('#quiz-begin');
const correct=await p.evaluate(()=>window.CyfroLesson01.quiz.map(q=>q.answer));
for(const i of correct){await click('[data-quiz-answer="'+i+'"]');if(await visible('[data-quiz-next]'))await click('[data-quiz-next]');}
await click('[data-route=practice]');
await wait('#practice','Виконай три завдання');
const task=i=>p.getByRole('button',{name:'Практичне завдання '+(i+1),exact:true});
const active=()=>p.locator('[data-practice-card]:visible');
async function doWork(i){
 await task(i).click();assert.equal(await task(i).getAttribute('aria-pressed'),'true');
 const confirm=()=>active().getByRole('button',{name:'Перевірити документ',exact:true}).click();
 await confirm();await wait('[data-practice-card]:visible [role=status]','Спробу не витрачено');
 const inputs=active().locator('textarea');
 for(let j=0,n=await inputs.count();j<n;j++)await inputs.nth(j).fill('Тестовий запис '+(j+1));
 const selects=active().locator('select');
 for(let j=0,n=await selects.count();j<n;j++)await selects.nth(j).selectOption({index:j%4+1});
 await p.reload();
 assert.equal(await task(i).getAttribute('aria-pressed'),'true');
 assert.equal(await active().locator('textarea').first().inputValue(),'Тестовий запис 1');
 await confirm();await wait('[data-job-score]:visible','100%');
 const event=p.waitForEvent('download');await active().getByRole('button',{name:/Завантажити «вправа 1\./}).click();
 assert.equal((await event).suggestedFilename(),'вправа 1.'+(i+1)+'.docx');
}
await doWork(1);await doWork(0);await doWork(2);
await p.getByRole('button',{name:'Попередня практична робота'}).click();
await wait('[data-practice-card]:visible','Досліди встановлені програми');
assert(await p.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth));
await click('[data-route=progress]');
console.log(width,await txt('#result-heading'),await txt('#g9-pending'));assert(!(await txt('#result-heading')).includes('поточний'));
await p.goto(base+'/9/progress.html');await wait('#g9Completed','1 із 10');
await p.goto(base+'/9/game.html#sim');await wait('#sim-trophy-title','Симулятор завершено!');
await click('#sim-replay');await wait('#sim-activities-count','0 із 3');
await wait('#g9-part-sim','50%');
assert(!(await visible('#sim-trophy')));
await p.reload();await wait('#sim-activities-count','0 із 3');await wait('#g9-part-sim','50%');
// A better full attempt replaces the former result, a worse attempt does not.
async function finishRun(withError){
 if(withError){await p.locator('#rental-bike-select').selectOption('B-009');await click('#rental-scan');}
 await p.locator('#rental-bike-select').selectOption('B-017');await click('#rental-scan');
 await p.locator('#rental-journal-select').selectOption('B-017');await click('#rental-save');await click('#rental-send');await click('#sim-byte-next');
 await click('[data-lab-file=doc]');await click('[data-lab-app=word]');
 await click('[data-lab-file=zip]');await click('[data-lab-app=zip]');await click('#sim-byte-next');
 await click('[data-lab-package=school]');await click('[data-lab-pc="0"]');await click('[data-lab-pc="1"]');await click('#sim-byte-next');
}
await finishRun(false);await wait('#systems-run-score','Це проходження: 100%');await wait('#g9-part-sim','100%');
await click('#sim-replay');await finishRun(true);await wait('#systems-run-score','Це проходження: 90%');await wait('#systems-run-score','Найкращий результат: 100%');
await p.reload();await wait('#systems-run-score','Найкращий результат: 100%');
await click('[data-route=practice]');await wait('[data-job-score]:visible','100%');
await p.evaluate(()=>{
 const c=window.CyfroLesson01,v=JSON.parse(localStorage.getItem(c.key));
 v.practicePage=0;v.jobs[0].draft.org='Школа · збережені дані';
 localStorage.setItem(c.key,JSON.stringify(v));
 localStorage.setItem(c.oldKey,JSON.stringify({drafts:['Школа · стара чернетка']}));
});
await p.reload();await p.getByText('Моя попередня чернетка',{exact:true}).click();
await wait('#previous-work','Школа · стара чернетка');
assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem(window.CyfroLesson01.key)).jobs[0].draft.org),'Школа · збережені дані');
await wait('[data-job-score]:visible','100%');
assert.deepEqual(pageErrors,[]);
await p.close();
}
} finally {await b.close();}
})().catch(e=>{console.error(e);process.exit(1)});
