'use strict';
const A=require('node:assert/strict'),{chromium}=require('playwright');
const base=process.env.BASE_URL||'http://127.0.0.1:8710';
const text='Це навчальний бал у «ЦифроПомочі», а не оцінка в журналі.';
(async()=>{
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']});
try{for(const width of [390,1440]){
 const p=await b.newPage({viewport:{width,height:900},acceptDownloads:true});
 const gap=()=>p.evaluate(()=>document.querySelector('.school-footer').getBoundingClientRect().top-document.querySelector('main').getBoundingClientRect().bottom);
 await p.goto(base+'/5/game.html#digital-class/theory');const gap5=await gap();
 await p.locator('.lw-tabs [data-lw=tab4]').click();A.match(await p.locator('main').innerText(),new RegExp(text));
 await p.goto(base+'/5/game.html#city/1/progress');A.match(await p.locator('main').innerText(),new RegExp(text));
 await p.goto(base+'/5/game.html#report');await p.locator('.portal-tools summary').first().click();
 const download=p.waitForEvent('download');await p.locator('#backup-progress').click();const file=await download;
 const data=require('node:fs').readFileSync(await file.path(),'utf8');A.doesNotThrow(()=>JSON.parse(data));
 const picker=p.waitForEvent('filechooser');await p.locator('#restore-progress').click();
 const confirm=p.waitForEvent('dialog').then(d=>d.accept());
 await (await picker).setFiles({name:'audit-progress.json',mimeType:'application/json',buffer:Buffer.from(data)});
 await confirm;await p.getByText('Прогрес успішно відновлено.',{exact:true}).waitFor();
 await p.goto(base+'/9/game.html');const gap9=await gap();A.ok(Math.abs(gap5-gap9)<=2,JSON.stringify({width,gap5,gap9}));
 await p.goto(base+'/9/game.html?lesson=06#quiz');
 await p.getByText('Тест · 24 запитання',{exact:true}).waitFor();
 A.deepEqual(await p.evaluate(()=>[1,2,4,5,11,12,21,24].map(CyfroAdventure.questionCount)),['1 запитання','2 запитання','4 запитання','5 запитань','11 запитань','12 запитань','21 запитання','24 запитання']);
 await p.locator('.lw-tabs [data-route=progress]').click();await p.locator('#progress:visible').waitFor();A.match(await p.locator('main').innerText(),new RegExp(text));
 await p.goto(base+'/9/practice01.html#voice-control');
 await p.locator('#quiz-begin').click();
 const first=await p.evaluate(()=>window.CyfroVoice01?.quiz?.[0]?.answer??null);
 const labels=await p.locator('[data-quiz-answer]').allTextContents();
 const i=first??labels.findIndex(x=>/мікрофон/i.test(x));
 if(i>=0)await p.locator('[data-quiz-answer="'+i+'"]').click();
 await p.goto(base+'/9/practice01.html#voice-result');
 A.doesNotMatch(await p.locator('main').innerText(),/1 правильних,/);
 await p.goto(base+'/9/practice04.html#pr4-work');await p.getByText('Перевірено рядків: 0 із 12',{exact:true}).waitFor();
 console.log('P3.01–03 '+width+' px: gap '+gap5+' / '+gap9+', backup/restore entry, counts and learning-grade note');await p.close();
}}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
