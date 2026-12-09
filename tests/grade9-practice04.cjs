'use strict';
const A=require('node:assert/strict'),{chromium}=require('playwright');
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
   const p=await b.newPage({viewport:{width,height:900},ignoreHTTPSErrors:true,acceptDownloads:true,...(process.env.PLAYWRIGHT_PROXY?{proxy:{server:process.env.PLAYWRIGHT_PROXY}}:{})});
   const errors=[];
   p.on('pageerror',e=>errors.push(e.message));
   p.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
   await p.goto(base+'/9/');
   const card=p.locator('.curriculum-grid > #pr4-catalog-card');
   A.equal(await p.locator('.curriculum-grid > .curriculum-card').count(),5);
   A.equal(await p.locator('.curriculum-grid > .curriculum-card').last().getAttribute('id'),'pr4-catalog-card');
   A(await card.locator('img').evaluate(img=>img.decode().then(()=>img.naturalWidth>0)));
   const boxes=await p.locator('.curriculum-grid > .curriculum-card').evaluateAll(cards=>cards.map(c=>{
    const a=c.getBoundingClientRect(),cover=c.querySelector('.mission-cover').getBoundingClientRect(),b=c.querySelector('.adventure-card-button').getBoundingClientRect();
    return {card:a.width,cover:cover.height,button:b.width};
   }));
   for(const k of ['card','cover','button']) A(Math.abs(boxes[0][k]-boxes.at(-1)[k])<1,k+' uses common geometry');
   A.equal(await card.locator('meter').getAttribute('max'),'2');
   const click=p.locator('#pr4-catalog-link');
   await click.click();
   A(p.url().includes('practice04.html'));
   const get=id=>p.locator('#pr4-'+id);
   const message=text=>get('message').filter({hasText:text}).waitFor({timeout:20000});
   await p.evaluate(()=>localStorage.setItem('cyfropomich/other-lesson-regression','unchanged'));
   A.equal(await p.locator('#theory-position').textContent(),'Картка 1 із 8');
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
    }
   }
   await get('to-practice').click();
   await get('check').click();await message('Спочатку напиши');
   await get('code').fill(marks);
   await get('data').fill('6 1');
   await get('run').click();await message('рівно 8');
   await get('cases').getByRole('button',{name:'Дробове середнє'}).click();
   await get('run').click();await message('Зчитано 8 із 8 чисел');
   A.match(await get('console').textContent(),/8\.88/);
   await get('code').fill(marks.replace('x > 7:', 'x >= 7:'));
   await get('check').click();await message('4 із 6');
   await get('code').fill(marks);
   await get('check').click();await message('6 із 6');
   await get('hint').click();await get('hint-next').click();await p.keyboard.press('Escape');
   A.equal(await p.evaluate(()=>document.activeElement.id),'pr4-hint');
   await p.locator('[data-pr4-task="1"]').click();
   await get('code').fill(race);
   await get('data').fill('3\n9,6 9,6 11,8\n9,6');
   await get('run').click();await message('Зчитано 5 із 5 чисел');
   A.match(await get('console').textContent(),/повторено/);
   await get('check').click();await message('6 із 6');
   A.match(await get('total').textContent(),/12 із 12/);
   await p.locator('[data-pr4-stage=theory]').click();
   await p.locator('[data-pr4-stage=work]').click();
   A.equal(await get('code').inputValue(),race);
   const download=p.waitForEvent('download');await get('download').click();
   A.equal((await download).suggestedFilename(),'практична 4-2.py');
   await p.reload();
   A.equal(await get('code').inputValue(),race);
   A.match(await get('total').textContent(),/12 із 12/);
   await get('code').fill('a.append(7)');
   await get('check').click();await message('виправ помилку');
   A.match(await get('console').textContent(),/NameError/);
   A.match(await get('total').textContent(),/12 із 12/);
   if(width===390){
    await get('code').fill('while True:\n    pass');
    await get('run').click();
    await message('Є помилка');
    A.match(await get('console').textContent(),/зупинено/);
   }
   A.equal(await p.evaluate(()=>localStorage.getItem('cyfropomich/other-lesson-regression')),'unchanged');
   A(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
   if(width<940) A(await p.evaluate(()=>document.getElementById('adventure-header').getBoundingClientRect().bottom<document.querySelector('main').getBoundingClientRect().top+1));
   await p.goto(base+'/9/progress.html#pr4-progress');
   A.match(await get('progress-status').textContent(),/2\/2.*12\/12/);
   A.equal(await p.locator('#g9Completed').textContent(),'0 із 4');
   await p.goto(base+'/9/');
   await p.locator('#pr4-catalog-badge').filter({hasText:'Роботу виконано'}).waitFor();
   A.equal(await p.locator('#pr4-catalog-meter').evaluate(m=>m.value),2);
   A.equal(await p.locator('#pr4-catalog-link').textContent(),'Повернутися до роботи');
   A.deepEqual(errors,[]);
   console.log(width,'px → real runs, error recovery, score 12/12, .py, drafts and progress');
   await p.close();
  }
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
