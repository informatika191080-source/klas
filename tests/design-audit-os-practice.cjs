'use strict';
const A=require('node:assert/strict'),{chromium}=require('playwright');
const base=(process.env.BASE_URL||'https://informatika191080-source.github.io/klas').replace(/\/$/,'');
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']});
try{for(const width of [390,1440]){
 const p=await b.newPage({viewport:{width,height:900},acceptDownloads:true});
 p.setDefaultTimeout(10000);
 await p.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
 await p.goto(base+'/9/game.html?lesson=02#practice');
 const task=i=>p.getByRole('button',{name:'Практичне завдання '+i,exact:true});
 const panel=p.locator('[data-practice-card]:visible');
 const act=k=>panel.locator('[data-l02-job-action="'+k+'"]').click();
 const check=async (q,re)=>A.match(await panel.locator(q).innerText(),re);
 const download=async filename=>{
  const event=p.waitForEvent('download');
  await act('download');
  const f=await event;A.equal(f.suggestedFilename(),filename);
  const stream=await f.createReadStream(),chunks=[];
  for await(const chunk of stream)chunks.push(chunk);
  const bytes=Buffer.concat(chunks);A.equal(bytes.toString('ascii',0,2),'PK');A.ok(bytes.length>1000);
 };
 await task(1).waitFor();
 await act('submit');await check('[data-l02-message]',/Спробу не витрачено/);
 for(const [key,target] of [['net','2'],['audio','1'],['video','1']]){
  await act('device:'+key);await act('open');await act('tools');
  await panel.locator('[data-l02-job-option='+key+']').selectOption(target);
  await act('run');await act('capture');
 }
 await act('submit');await check('[data-job-score]',/100% · Спроб: 1\/3/);
 await download('Драйвери трьох пристроїв.docx');
 await task(2).click();await act('identity');await act('page:startup');await act('login');
 await check('[data-l02-message]',/Налаштування не змінено/);
 await act('page:files');await act('dir:drivers');await act('path');
 await p.reload();A.equal(await task(2).getAttribute('aria-pressed'),'true');
 await act('submit');await check('[data-job-score]',/100% · Спроб: 1\/3/);
 await download('завдання 1.2.1.docx');
 await task(3).click();A.match(await panel.innerText(),/точні значення звір із джерелом/);
 A.equal(await panel.getByRole('link',{name:'Статистика: Україна (нова вкладка)'}).getAttribute('href'),'https://gs.statcounter.com/os-market-share/mobile/ukraine');
 await panel.getByLabel('Початковий місяць').fill('2023-01');await panel.getByLabel('Кінцевий місяць').fill('2025-02');
 await act('submit');await check('[data-l02-message]',/Спробу не витрачено/);
 await panel.getByLabel('Кінцевий місяць').fill('2025-01');
 // Synthetic values exercise the form/export; not factual market data.
 for(const region of ['Світ','Україна']){
  const g=panel.getByRole('group',{name:region,exact:true});
  await g.getByLabel('Назва ОС 1').fill('Умовна ОС А');await g.getByLabel('Назва ОС 2').fill('Умовна ОС Б');
  for(const [label,value] of [['Частка ОС 1 у початковому місяці (%)','64,5'],['Частка ОС 1 у кінцевому місяці (%)','70'],['Частка ОС 2 у початковому місяці (%)','35,5'],['Частка ОС 2 у кінцевому місяці (%)','30']])await g.getByLabel(label).fill(value);
 }
 await panel.getByLabel('Висновок: що саме змінилося?').fill('Умовні дані: частка першої системи зросла.');
 await p.reload();A.equal(await task(3).getAttribute('aria-pressed'),'true');
 A.equal(await panel.locator('meter').count(),8);
 await act('submit');await check('[data-job-score]',/100% · Спроб: 1\/3/);
 await download('завдання 1.2.3.pptx');
 A.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2));
 console.log(width+' px: all three current OS practices, wrong submissions preserve attempts, F5, DOCX ×2/PPTX.');
 await p.close();
}}finally{await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
