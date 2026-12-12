'use strict';
const A=require('node:assert/strict'),fs=require('node:fs/promises'),{chromium}=require('playwright');
const base=(process.env.BASE_URL||'https://informatika191080-source.github.io/klas').replace(/\/$/,'');
const marks=`a = []
for i in range(8):
    x = int(input("Введіть оцінку: "))
    a.append(x)

s = sum(a) / len(a)
k = 0
for x in a:
    if x > 7:
        k += 1
print("Оцінки:", a)
print("Середня оцінка:", round(s, 2))
print("Кількість оцінок, вищих за 7:", k)`;
const race=`a = []
n = int(input("Кількість учасників: "))
for i in range(n):
    x = float(input("Введіть час у секундах: "))
    a.append(x)
minimum = min(a)
maximum = max(a)
k = 0
for x in a:
    if x == minimum:
        k += 1
record = float(input("Чинний рекорд: "))
print("Найкращий час:", minimum, "с")
print("Найгірший час:", maximum, "с")
print("Кількість спортсменів з найкращим часом:", k)
if minimum < record:
    print("Рекорд закладу оновлено!")
elif minimum == record:
    print("Рекорд закладу повторено!")
else:
    print("Рекорд закладу не оновлено.")`;
(async()=>{
 const b=await chromium.launch(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']}:undefined);
 try{
  for(const width of [320,390,768,1440]){
   const p=await b.newPage({viewport:{width,height:900},hasTouch:width<768,ignoreHTTPSErrors:true,acceptDownloads:true,...(process.env.PLAYWRIGHT_PROXY?{proxy:{server:process.env.PLAYWRIGHT_PROXY}}:{})});
   const errors=[];
   p.on('pageerror',e=>errors.push(e.message));
   p.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
   await p.goto(base+'/9/');
   const card=p.locator('.curriculum-grid > #pr4-catalog-card');
   A.equal(await p.locator('.curriculum-grid > .curriculum-card').count(),10);
   A.equal(await card.locator('xpath=following-sibling::article[1]').getAttribute('data-adventure-card'),'sorting');
   A(await card.locator('img').evaluate(img=>img.decode().then(()=>img.naturalWidth>0)));
   const boxes=await p.locator('.curriculum-grid > .curriculum-card').evaluateAll(cards=>cards.map(c=>{
    const a=c.getBoundingClientRect(),cover=c.querySelector('.mission-cover').getBoundingClientRect(),b=c.querySelector('.adventure-card-button').getBoundingClientRect();
    return {card:a.width,cover:cover.height,button:b.width};
   }));
   for(const k of ['card','cover','button']) A(Math.abs(boxes[0][k]-boxes.at(-2)[k])<1,k+' uses common geometry');
   A.equal(await card.locator('meter').getAttribute('max'),'2');
   const click=p.locator('#pr4-catalog-link');
   await click.click();
   A(p.url().includes('practice04.html'));
   const get=id=>p.locator('#pr4-'+id);
   const message=text=>get('message').filter({hasText:text}).waitFor({timeout:20000});
   await p.evaluate(()=>localStorage.setItem('cyfropomich/other-lesson-regression','unchanged'));
   await p.locator('#theory-position').filter({hasText:'Картка 1 із 8'}).waitFor();
   A.equal(await p.locator('main').evaluate(e=>e.classList.contains('lw-page')),true);
   A.equal(await p.locator('.lw-header .grade9-topic-picture').getAttribute('src'),'workshop-team.webp');
   A.equal(await p.locator('.pr4-live-score .city-score-part').count(),2);
   const standard=await b.newPage({viewport:{width,height:900},ignoreHTTPSErrors:true,...(process.env.PLAYWRIGHT_PROXY?{proxy:{server:process.env.PLAYWRIGHT_PROXY}}:{})});
   await standard.goto(base+'/9/game.html#theory');
   await standard.locator('.lw-tabs [data-lw=tab0][aria-current=page]').waitFor();
   const visual=el=>{
    const box=getComputedStyle(el), icon=getComputedStyle(el,'::before');
    return [box.backgroundImage,box.color,box.borderRadius,box.fontSize,box.boxShadow,icon.backgroundImage,icon.width,icon.height];
   };
   for(const id of ['tab0','tab3','tab2','tab4']){
    const current=p.locator('.lw-tabs [data-lw='+id+']');
    A.equal(await current.locator('span,svg,img,i').count(),0);
    A.deepEqual(await current.evaluate(visual),await standard.locator('.lw-tabs [data-lw='+id+']').evaluate(visual),id+' reused the same button and icon style');
   }
   await standard.close();
   A(await get('work').isHidden());
   A.match(await p.locator('#theory-content').textContent(),/Список зберігає кілька значень/);
   A.equal(await p.locator('#theory-content p').count(),3);
   const next=p.getByRole('button',{name:'Наступна картка'});
   for(let i=0;i<7;i++){
    await next.click();
    A.equal(await p.locator('#theory-position').textContent(),'Картка '+(i+2)+' із 8');
    A.equal(await p.locator('#theory-content p').count(),3);
    A(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
    if(i===1){
     await get('step-demo').locator('summary').click();
     await p.locator('#python-next').click();await p.locator('#python-next').click();
     A.equal(await p.locator('#python-list').textContent(),'[3, 5, 7]');
     A.equal(p.context().pages().length,1);
     await p.locator('#python-help').click();
     await p.locator('#live-bip-root .live-bip-panel').waitFor();
     A.match(await p.locator('#live-bip-root .live-bip-message').textContent(),/відлік індексів/);
     await p.keyboard.press('Escape');
    }
   }
   const stages=p.locator('[data-pr4-stage]');
   A.deepEqual((await stages.allTextContents()).map(name=>name.replace(/^✓ /,'')),['1. Теорія','2. Практична робота № 4','3. Контрольні питання','4. Результат']);
   const workTab=p.locator('[data-pr4-stage=work]');
   const controlTab=p.locator('[data-pr4-stage=control]');
   const press=locator=>width<768?locator.tap():locator.click();
   await press(get('to-practice'));
   await get('code').waitFor();
   A(await get('control').isHidden());
   A.notEqual(await workTab.getAttribute('aria-disabled'),'true');
   await press(get('work-next'));
   await get('control').waitFor();
   await press(get('control-back'));
   await get('code').waitFor();
   await press(get('work-next'));
   await p.locator('#quiz-begin').click();
   await p.locator('[data-quiz-answer="0"]').click();
   await p.getByRole('status').filter({hasText:'Ще не так'}).waitFor();
   await press(workTab);
   await get('code').waitFor();
   await p.reload();
   await get('code').waitFor();
   const choices=await p.evaluate(()=>window.CyfroPractice04Control.quiz.map(q=>q.answer));
   const oneCorrect=process.env.AUDIT_ONE_CONTROL==='1',firstCorrect=oneCorrect?1:5,firstFinal=oneCorrect?9:11;
   const answerRemaining=async (start)=>{
    for(const [i,key] of choices.slice(start).entries()){
     const a=oneCorrect&&start===1&&i>0?(key+1)%4:key;
     await p.locator('[data-quiz-answer="'+a+'"]').click();
     await p.locator('[data-quiz-next]').click();
    }
    await get('quiz-body').getByText('Контрольні питання пройдено · '+(start===1?firstCorrect:6)+' із 6',{exact:true}).waitFor();
   };
   A.equal(await get('code').inputValue(),'');
   A(await get('output').isHidden());
   const checkWorkspace=async title=>{
    A.match(await get('task-title').textContent(),title);
    A(await get('task-brief').isVisible());
    A(await get('example').isVisible());
    A.equal(await get('format').locator('summary').count(),0);
    const boxes=await get('workspace').evaluate(w=>{
     const rect=e=>e.getBoundingClientRect();
     const i=rect(w.querySelector('.pr4-guided-card')), e=rect(w.querySelector('.pr4-code-box')),
      b=rect(w.previousElementSibling);
     return {il:i.left,ir:i.right,it:i.top,ib:i.bottom,iw:i.width,el:e.left,et:e.top,er:e.right,ew:e.width,
      bl:b.left,br:b.right,bb:b.bottom,columns:getComputedStyle(w).gridTemplateColumns.split(' ').length,decorative:w.querySelectorAll('.pr4-guided-card figure').length};
    });
    A.equal(boxes.decorative,0);
    A(boxes.bb<=Math.min(boxes.it,boxes.et));
    A(boxes.bl<=boxes.il+.5&&boxes.br>=boxes.er-.5);
    if(width>=950){
     A.equal(boxes.columns,2);A(boxes.el>boxes.ir);
     A(Math.abs(boxes.it-boxes.et)<1);A(Math.abs(boxes.iw-boxes.ew)<1);
    }else{A.equal(boxes.columns,1);A(boxes.et>boxes.ib);}
    A(await get('code').isVisible());
    A(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   };
   await checkWorkspace(/^4-1\./);
   A.equal(await get('example').textContent(),'Оцінки: [6, 8, 10, 7, 9, 5, 12, 7]\nСередня оцінка: 8.0\nКількість оцінок, вищих за 7: 4');

   A.equal(await p.locator('.practice-choices button[aria-pressed=true]').textContent(),'Практичне завдання 1');
   A.equal(await get('new-attempt').textContent(),'Почати спочатку');
   await get('task-pager').getByRole('button',{name:'Наступне завдання'}).click();
   A.equal(await p.locator('.practice-choices button[aria-pressed=true]').textContent(),'Практичне завдання 2');
   await get('task-pager').getByRole('button',{name:'Попереднє завдання'}).click();

   const checkLine=get('line-check'), status=get('line-status'), code=get('code');
   const tryLine=async (wrong,fragment)=>{
    await code.fill(wrong);await checkLine.click();await status.filter({hasText:fragment}).waitFor();
   };
   await get('indent').click();
   A.equal(await code.inputValue(),'    ');
   A.equal(await code.evaluate(e=>e.selectionStart),4);
   A.match(await get('current-indent').textContent(),/4 пробіли/);
   await get('unindent').click();
   A.equal(await code.inputValue(),'');
   await code.press('Tab');
   A.equal(await code.inputValue(),'    ');
   A.equal(await code.evaluate(e=>e.selectionStart),4);
   A.equal(await p.evaluate(()=>document.activeElement.id),'pr4-code');
   await code.press('Shift+Tab');
   A.equal(await code.inputValue(),'');
   await code.press('Escape');await p.keyboard.press('Tab');
   A.notEqual(await p.evaluate(()=>document.activeElement.id),'pr4-code');
   await tryLine('a = [','Python не прийняв синтаксис');
   await tryLine('    a = []','неправильний відступ');
   await tryLine('a = 0','має правильний синтаксис, але');
   A.equal(await get('work').getAttribute('data-verified'),'0');
   A.equal(await p.getByText('Як набрати рядок зліва направо',{exact:true}).count(),0);
   const fullBreakdown=await p.evaluate(()=>window.CyfroPracticeGuide.sets.map(steps=>steps.map(step=>{
    const parts=window.CyfroPracticeGuide.spell(step);
    return parts.length>1&&parts.map(p=>p[0]).join('')===step.line.trim();
   })));
   A.deepEqual(fullBreakdown.map(x=>x.length),[12,21]);
   A(fullBreakdown.flat().every(Boolean));
   const writeProgram=async (program,part)=>{
    const lines=program.split('\n').filter(x=>x.trim());
    for(let i=0;i<lines.length;i++){
     const chunk=lines.slice(0,i+1).join('\n');
     A((await get('pieces').locator('li').count())>1);
     A(await get('spell').isVisible());
     if(part===1&&i===1){
      const explanation=await get('pieces').textContent();
      for(const fragment of ['Кількість учасників:', 'закривальної лапки', 'закрий input', 'закрий int']) A(explanation.includes(fragment));
      await tryLine('a = []\nn = int(input("Кількість учасників: ")','Python не прийняв синтаксис');
     }
     if(part===1&&i===2){
      const explanation=await get('pieces').textContent();
      for(const fragment of ['відкрий круглу дужку', 'аргумент n без лапок', 'Закрий круглу дужку', 'Після дужки постав двокрапку']) A(explanation.includes(fragment));
     }
     if(part===1&&i===3){
      const step=await get('step-explain').textContent(), pieces=await get('pieces').textContent();
      for(const text of ['ім’я змінної x','постав знак присвоєння =','виклик функції float()','функцію input()']) A(step.includes(text));
      A(pieces.includes('ім’я функції float'));
      A(pieces.includes('ім’я функції input'));
     }
     if((part===0&&i===3)||(part===1&&i===4)){
      const explanation=await get('step-explain').textContent();
      A.match(explanation,/ім’я змінної a: у ній зберігається список/);
      A.match(explanation,/змінну x: у ній щойно введене число/);
      A(!explanation.includes('Почни з a'));
     }
     if(part===0&&i===4){
      const explanation=await get('step-explain').textContent();
      for(const text of ['ім’я змінної s','знак присвоєння =','функції sum()','оператор ділення /','функції len() з аргументом a']) A(explanation.includes(text));
     }
     if(part===0&&i===7)await tryLine(chunk.replace('x > 7:', 'x >= 7:'),'потрібен >, не >=');
     await code.fill(chunk);
     if(part===0&&i===1){
      await code.press('End');await code.press('Enter');
      A.equal(await code.inputValue(),chunk+'\n    ');
      A.equal(await code.evaluate(e=>e.selectionStart),(chunk+'\n    ').length);
     }
     await checkLine.click();
     await p.waitForFunction(k=>document.getElementById('pr4-work').dataset.verified===String(k),i+1);
     if(part===0&&[1,7,8].includes(i)){
      const n=i===1?4:i===7?8:0;
      await p.waitForFunction(want=>document.querySelector('#pr4-code').value===want,chunk+'\n'+' '.repeat(n));
      A.equal(await code.evaluate(e=>e.selectionStart),(chunk+'\n'+' '.repeat(n)).length);
      A.equal(await p.evaluate(()=>document.activeElement.id),'pr4-code');
     }
     if(i===2 && part===0){
      await p.reload();await get('code').waitFor();
      A.equal((await code.inputValue()).trimEnd(),chunk);
      A.equal(await get('work').getAttribute('data-verified'),'3');
     }
    }
    await message('6 із 6');
   };
   await get('hint').click();
   await p.locator('#live-bip-root .live-bip-panel').waitFor();
   await get('hint-next').click();
   A.equal(await get('line-example').textContent(),'a = []');
   await p.keyboard.press('Escape');
   await p.locator('#bip-dialog').waitFor({state:'hidden'});
   A.equal(await p.evaluate(()=>document.activeElement.id),'pr4-hint');
   await writeProgram(marks,0);
   A.match(await get('console').textContent(),/Середня оцінка: 8/);
   await get('data').fill('6 1');await get('run').click();await message('рівно 8');
   await get('cases').getByRole('button',{name:'Дробове середнє'}).click();
   await get('run').click();await message('Зчитано 8 із 8 чисел');
   A.match(await get('console').textContent(),/8\.88/);
   await p.locator('[data-pr4-task="1"]').click();
   await checkWorkspace(/^4-2\./);
   A.match(await get('example').textContent(),/Найкращий час: 9\.8 с/);
   A.equal(await code.inputValue(),'');
   await writeProgram(race,1);
   A.match(await get('console').textContent(),/оновлено/);
   await get('data').fill('3\n9,6 9,6 11,8\n9,6');
   await get('run').click();await message('Зчитано 5 із 5 чисел');
   A.match(await get('console').textContent(),/повторено/);
   A.equal(await get('total').textContent(),'Поточна оцінка: 8 із 12');
   A.match(await get('result-pending').textContent(),/завершити контрольні питання/);
   A.match(await get('live-work').textContent(),/12 із 12 за дві програми/);
   await press(get('work-next'));
   await p.getByRole('status').filter({hasText:'Ще не так'}).waitFor();
   await p.locator('[data-quiz-next]').click();
   await answerRemaining(1);
   const answersFile=p.waitForEvent('download');await get('control-download').click();
   A.equal((await answersFile).suggestedFilename(),'Практична 4. Контрольні питання.txt');
   A.match(await fs.readFile(await (await answersFile).path(),'utf8'),new RegExp(firstCorrect+' із 6 правильних'));
   await press(get('control-next'));
   await get('results').waitFor();
   A.match(await get('total').textContent(),new RegExp('Підсумкова оцінка: '+firstFinal+' із 12'));
   A.match(await get('scores').textContent(),new RegExp('8,4 із 8,4.*'+(oneCorrect?'0,6':'3')+' із 3,6'));
   await press(workTab);
   await code.waitFor();
   const rawRace=race.split('\n').filter(x=>x.trim()).join('\n');
   await p.locator('[data-pr4-stage=theory]').click();
   await p.locator('[data-pr4-stage=work]').click();
   await code.waitFor();A.equal(await code.inputValue(),rawRace);
   const download=p.waitForEvent('download');await get('download').click();
   A.equal((await download).suggestedFilename(),'практична 4-2.py');
   await p.reload();await code.waitFor();
   A.equal(await code.inputValue(),rawRace);
   A.equal(await get('work').getAttribute('data-verified'),'21');
   A.match(await get('console').textContent(),/повторено/);
   await code.fill(rawRace.replace(/^a =/,'b ='));
   await status.filter({hasText:'повторну перевірку з кроку 1'}).waitFor();
   A(await get('output').isHidden());
   A.match(await get('total').textContent(),new RegExp(firstFinal+' із 12'));
   await code.fill(rawRace.replace(/^a =/,'a ='));
   await get('new-attempt').click();
   A.equal(await code.inputValue(),'');
   await get('restore-attempt').click();
   A.equal(await code.inputValue(),rawRace);
   A.match(await get('total').textContent(),new RegExp(firstFinal+' із 12'));
   await p.locator('[data-pr4-stage=results]').click();
   await get('replay').waitFor();
   A(await get('results').evaluate(c=>c.classList.contains('grade9-stage')&&c.classList.contains('lw-panel')));
   A.match(await get('achieved').textContent(),new RegExp(firstCorrect+' із 6 правильних'));
   A.equal(await get('medal').getAttribute('src'),'../assets/scenes/success.png');
   A.equal(await get('medal').isVisible(),!oneCorrect);
   await get('replay').click();
   A.equal(await p.locator('#theory-position').textContent(),'Картка 1 із 8');
   A.notEqual(await workTab.getAttribute('aria-disabled'),'true');
   await p.locator('[data-pr4-stage=control]').click();await get('control').waitFor();
   await p.locator('#quiz-begin').click();
   await answerRemaining(0);
   await press(get('control-next'));await get('results').waitFor();
   A.match(await get('total').textContent(),/Підсумкова оцінка: 12 із 12/);
   await press(workTab);await code.waitFor();
   A.equal(await code.inputValue(),'');
   await p.locator('[data-pr4-stage=results]').click();await get('restore-all').click();
   await code.waitFor();A.equal(await code.inputValue(),marks.split('\n').filter(x=>x.trim()).join('\n'));
   A.match(await get('total').textContent(),/12 із 12/);
   A.equal(await p.evaluate(()=>localStorage.getItem('cyfropomich/other-lesson-regression')),'unchanged');
   A(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   if(width<940) A(await p.evaluate(()=>document.getElementById('adventure-header').getBoundingClientRect().bottom<document.querySelector('main').getBoundingClientRect().top+1));
   await p.goto(base+'/9/progress.html#pr4-progress');
   A.equal(await get('progress-mark').textContent(),'Підсумкова оцінка: 12 із 12');
   A.match(await get('progress-status').textContent(),/2 із 2.*12 із 12.*6 із 6/);
   A.equal(await p.locator('#g9Completed').textContent(),'0 із 8');
   await p.goto(base+'/9/');
   await p.locator('#pr4-catalog-badge').filter({hasText:'Роботу виконано'}).waitFor();
   A.equal(await p.locator('#pr4-catalog-meter').evaluate(m=>m.value),2);
   A.equal(await p.locator('#pr4-catalog-link').textContent(),'Повернутися до роботи');
   await p.locator('#pr4-catalog-link').click();
   await get('results').waitFor();
   const cancelled=p.waitForEvent('dialog').then(async d=>{
    A.match(d.message(),/практичної роботи № 4/);await d.dismiss();
   });
   await Promise.all([cancelled,get('reset').click()]);
   A.match(await get('total').textContent(),/12 із 12/);
   const reset=p.waitForEvent('dialog').then(d=>d.accept());
   await Promise.all([reset,get('reset').click()]);
   await p.locator('#theory-position').filter({hasText:'Картка 1 із 8'}).waitFor();
   A.equal(await get('live-mark').textContent(),'Ще немає оцінки');
   A.deepEqual(await p.evaluate(()=>Object.keys(localStorage).filter(k=>k.startsWith('cyfropomich/9/practice04-lists-v1'))),[]);
   A.equal(await p.evaluate(()=>localStorage.getItem('cyfropomich/other-lesson-regression')),'unchanged');
   await p.goto(base+'/9/progress.html#pr4-progress');
   await get('progress-status').getByText(/0 із 2 перевірено/).waitFor();
   A.equal(await get('progress-mark').textContent(),'Ще немає оцінки');
   A.deepEqual(errors,[]);
   console.log(width,'px → theory, 33 checked lines, syntax/indent, backups, 70/30 scoring and .py');
   await p.close();
  }
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
