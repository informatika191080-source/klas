'use strict';
const assert=require('node:assert/strict'),{chromium}=require('playwright');
const base=process.env.BASE_URL||'https://informatika191080-source.github.io/klas';
const source=["a = list(map(float, input(\"Уведіть 6 чисел через пропуск > \").split()))\n\nn = len(a)\nfirst = 0\n\nfor i in range(n - 1):\n    m = max(a[first:])\n    ind = a.index(m, first)\n    a[ind], a[first] = a[first], a[ind]\n    first += 1\n\nprint(\"Відсортований список:\", a)","a = list(map(float, input(\"Уведіть 10 чисел через пропуск > \").split()))\n\nn = len(a)\n\nfor i in range(n - 1):\n    for j in range(n - 1 - i):\n        if a[j] < a[j + 1]:\n            x = a[j]\n            a[j] = a[j + 1]\n            a[j + 1] = x\n\nprint(\"Відсортований список:\", a)"];
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox'],...(process.env.PLAYWRIGHT_PROXY?{proxy:{server:process.env.PLAYWRIGHT_PROXY}}:{})});
 try {for(const width of (process.env.WIDTHS||'320,390,1440').split(',').map(Number)){
  const p=await browser.newPage({viewport:{width,height:850},isMobile:width<600,hasTouch:width<600,acceptDownloads:true,ignoreHTTPSErrors:true});
  p.setDefaultTimeout(18000);const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
  const el=s=>p.locator(s),click=s=>el(s).click(),check=(s,t)=>el(s).filter({hasText:t}).waitFor({state:'visible'});
  const button=t=>p.getByRole('button',{name:t,exact:true});
  const fit=async()=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'page overflow at '+width);
  await p.goto(base+'/9/');
  const card=el('[data-adventure-card=sorting]');await card.waitFor();
  assert.match(await card.innerText(),/Пригода 20 · Алгоритми та програми/);
  assert(await card.locator('img').evaluate(img=>img.decode().then(()=>img.naturalWidth>0)));
  const unrelated=await p.evaluate(()=>{const k=window.CyfroLesson01.key;localStorage.setItem(k,'{"schema":2,"opened":true}');return k;});
  await card.locator('.adventure-card-button').click();
  for(let i=1;i<=8;i++){await check('#theory-position',i+' із 8');await fit();if(i<8)await button('Наступна картка').click();}
  await p.reload();await check('#theory-position','8 із 8');
  await click('#theory-next');
  const sim=el('#sim');
  await button('Виконати команду').click();await check('.sorting-status:visible','Обери команду');
  await sim.getByLabel('Команда').selectOption('sorted');
  await sim.getByLabel('Напрямок').selectOption('down');
  await button('Виконати команду').click();
  const next=el('#sim-byte-feedback button');
  await next.click();
  for(const [value,index] of [[9,1],[9,3],[6,4],[4,3],[2,4]])await button('Обрати '+value+', індекс '+index).click();
  await next.click();
  const row=[5,1,7,4,4];
  for(let i=0;i<row.length-1;i++)for(let j=0;j<row.length-1-i;j++){
   const swapped=row[j]<row[j+1];await button(swapped?'Обміняти сусідів':'Залишити як є').click();
   if(swapped)[row[j],row[j+1]]=[row[j+1],row[j]];
  }
  await next.click();await check('#sim-trophy','100%');await fit();
  assert.equal(await p.getByRole('link',{name:/до тесту/i}).count(),1);
  await click('#sim-trophy-quiz');
  await click('#quiz-begin');
  for(const a of await p.evaluate(()=>window.CyfroLesson20.quiz.map(q=>q.answer))){await click('[data-quiz-answer="'+a+'"]');await click('[data-quiz-next]');}
  await click('[data-route=practice]');
  for(const i of [1,0]){
   await button('Практичне завдання '+(i+1)).click();
   const code=el('[data-sort-code="'+i+'"]');
   assert.equal(await code.inputValue(),'');
   const pane=el('#sorting-task-'+i);
   const steps=source[i].split('\n').filter(line=>line.trim());
   const lineCheck=pane.getByRole('button',{name:'Перевірити рядок'});
   const gradeCheck=pane.getByRole('button',{name:'Перевірити й зарахувати'});
   await check('#sorting-task-'+i+' .sorting-step-count','Крок 1 із 9');
   await fit();assert(await gradeCheck.isDisabled());
   const points=pane.locator('.sorting-step-points li');
   assert.equal(await points.count(),6);
   const highlighted=await points.locator('strong code').allTextContents();
   for(const value of ['a','=','list','map','float','input','split()'])assert(highlighted.includes(value),value+' should be emphasized');
   assert.match(await points.nth(1).innerText(),/вбудованого типу даних list \(список\)/);
   assert.match(await points.nth(1).innerText(),/відкривальну круглу дужку \( виклику вбудованого типу list\(\)/);
   assert.match(await points.nth(1).innerText(),/починається аргумент/);
   assert.match(await points.nth(2).innerText(),/типу ітератора/);
   assert.match(await points.nth(3).innerText(),/функції input.*лапками/);

   if(i===1){
    await p.locator(':is([data-bip-open],[data-header-help]):visible').first().click();
    await click('#bip-dialog [data-bip-action=hint]');await check('#bip-dialog','лапк');
    await click('#bip-dialog [data-bip-close]');
    await lineCheck.click();await check('#sorting-task-1 .sorting-line-status','Спочатку напиши рядок');
    await code.fill(steps[0].slice(0,-1));await lineCheck.click();
    await check('#sorting-task-1 .sorting-line-status','круглі дужки');
   }
   for(const [idx,line] of steps.entries()){
    const current=(await code.inputValue()).split('\n');
    const prefix=steps.slice(0,idx).join('\n');
    if(idx>0)assert.equal(current.at(-1),' '.repeat(line.match(/^ */)[0].length),'correct indent for the next row');
    if(i===1&&idx===4){
     await code.fill(prefix+'\n'+line.trim());await lineCheck.click();
     await check('#sorting-task-1 .sorting-line-status','потрібно 8 пробілів');
     await code.fill(prefix+'\n'+line.replace(/:$/,''));await lineCheck.click();
     await check('#sorting-task-1 .sorting-line-status','двокрапку');
    }
    await code.fill((prefix?prefix+'\n':'')+line);
    if(idx===0)await code.press('Control+Enter');else await lineCheck.click();
    if(idx<steps.length-1){
     await check('#sorting-task-'+i+' .sorting-step-count','Крок '+(idx+2)+' із 9');
     assert((await points.count())>=2);
     assert((await points.locator('strong').count())>=2);
    }
    else await check('#sorting-task-'+i+' .sorting-step-count','Перевірено 9 із 9');
    if(idx===2){
     const draft=await code.inputValue();await p.reload();
     await check('#sorting-task-'+i+' .sorting-step-count','Крок 4 із 9');assert.equal(await code.inputValue(),draft);
    }
   }
   await pane.locator('pre[aria-label="Вивід програми"]').filter({hasText:'Відсортований список:'}).waitFor();
   assert.equal(await gradeCheck.isDisabled(),false);
   await pane.getByRole('button',{name:'Перевірити й зарахувати'}).click();
   await check('#sorting-task-'+i+' .sorting-status','Результат зараховано.');
   await check('#sorting-task-'+i,'Найкращий результат: 100%');
   const [dl]=await Promise.all([p.waitForEvent('download'),pane.getByRole('button',{name:'Завантажити .py'}).click()]);
   assert.equal(dl.suggestedFilename(),'вправа 3.3.'+(i+1)+'.py');
  }
  await button('Практичне завдання 2').click();
  const editor=el('[data-sort-code="1"]');
  await editor.fill((await editor.inputValue()).replace('n = len(a)','n = 5'));
  await check('#sorting-task-1 .sorting-step-count','Крок 2 із 9');
  await check('#sorting-task-1','Найкращий результат: 100%');
  p.once('dialog',d=>d.accept());await button('Почати спочатку').click();
  await check('#sorting-task-1 .sorting-step-count','Крок 1 із 9');assert.equal(await editor.inputValue(),'');
  await check('#sorting-task-1','Найкращий результат: 100%');
  await button('Практичне завдання 1').click();
  await check('#sorting-task-0 .sorting-step-count','Перевірено 9 із 9');
  await click('[data-route=progress]');await check('#result-heading','12 із 12');await fit();
  await p.goto(base+'/9/progress.html');await check('.pupil-lesson:has(a[href*="lesson=20"])','Підсумок: 12 із 12');
  await p.goto(base+'/9/game.html?lesson=20#progress');
  p.once('dialog',d=>d.accept());await click('#reset-adventure');await p.waitForURL('**/game.html?lesson=20#theory');
  await check('#theory-position','1 із 8');assert.equal(await p.evaluate(k=>localStorage.getItem(k),unrelated),'{"schema":2,"opened":true}');
  await click('[data-route=progress]');await check('#result-heading','ще не оцінено');
  assert.deepEqual(errors,[]);await p.close();console.log('Lesson 20 verified at '+width+' px.');
 }}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
