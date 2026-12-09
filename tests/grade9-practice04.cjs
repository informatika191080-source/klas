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
   await p.locator('#pr4-catalog-link').click();
   A(p.url().includes('practice04.html'));
   const get=id=>p.locator('#pr4-'+id);
   const message=text=>get('message').filter({hasText:text}).waitFor({timeout:20000});
   await p.evaluate(()=>localStorage.setItem('cyfropomich/other-lesson-regression','unchanged'));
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
   A.deepEqual(errors,[]);
   console.log(width,'px → real runs, error recovery, score 12/12, .py, drafts and progress');
   await p.close();
  }
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
