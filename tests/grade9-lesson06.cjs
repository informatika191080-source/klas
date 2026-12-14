'use strict';
const A=require('node:assert/strict'), {chromium}=require('playwright');
const base=(process.env.BASE_URL||'https://informatika191080-source.github.io/klas').replace(/\/$/,'');
(async()=>{ const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox'],...(process.env.PLAYWRIGHT_PROXY?{proxy:{server:process.env.PLAYWRIGHT_PROXY}}:{})});
try{await Promise.all((process.env.WIDTHS||'320,390,768,1440').split(',').map(Number).map(async w=>{
 const p=await b.newPage({viewport:{width:w,height:850},hasTouch:w<600,ignoreHTTPSErrors:true,acceptDownloads:true});
 p.setDefaultTimeout(20000);const errs=[];
 p.on('pageerror',e=>errs.push(e.message));p.on('response',r=>{if(r.url().startsWith(base)&&r.status()>=400)errs.push(r.url()+': '+r.status());});
 await p.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
 const L=s=>p.locator(s),btn=(name,root=p)=>root.getByRole('button',{name,exact:true}),wait=(s,t)=>L(s).filter({hasText:t}).waitFor();
 const fit=async()=>A.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'overflows at '+w+' '+p.url());
 await p.goto(base+'/9/');const card=L('[data-adventure-card=software-review]');await card.waitFor();A.match(await card.innerText(),/Урок №6/);
 await card.locator('img').evaluate(e=>e.decode());
 A.equal(await L('#voice-catalog').evaluate(e=>e.nextElementSibling.dataset.adventureCard),'software-review');
 const unrelated=await p.evaluate(()=>{const key=window.CyfroLesson21.key;localStorage.setItem(key,'{"schema":2,"opened":true}');return key;});
 await card.locator('.adventure-card-button').click();await L('#theory').waitFor();
 for(let i=1;i<=8;i++){
  await wait('#theory-position',i+' із 8');await fit();
  const diagram=L('#theory-art .review06-scheme');
  const readable=await diagram.evaluate(el=>{
   const rows=[...el.querySelectorAll('.review06-scheme-step')];
   const boxes=rows.map(r=>r.getBoundingClientRect());
   return {name:el.getAttribute('aria-label'),text:el.textContent,rows:rows.length,
    separated:boxes.every((b,j)=>b.width>0&&b.height>0&&(j===0||b.top>=boxes[j-1].bottom))};
  });
  A.equal(readable.text.trim(),readable.name,'Diagram text must retain all separators, even when copied');
  A.ok(readable.rows>=3&&readable.separated,'Diagram labels must be on separate, visible rows at '+w);
  if(i===7)A.equal(readable.text,'Офіційне джерело → перевірка → рішення');
  if(i===8)A.equal(readable.text,'Текст · введення · звук');
  const theory=L('#theory-content');
  A.equal(await theory.locator('.review06-scheme').count(),0,'Text should not contain a duplicate diagram');
  A.ok((await theory.innerText()).trim().split(/\s+/).length>=90,'Theory must explain each topic, not just name it');
  A.ok(await theory.locator('li > b').count()>=3);
  await wait('#theory-art .lw-illustration-example','Розібраний приклад.');
  await wait('#theory-content','Типова помилка.');
  const reveal=theory.locator('details'), summary=reveal.locator('summary');
  A.equal(await summary.innerText(),'Показати пояснення');
  A.ok(await theory.locator('.review06-question').isVisible());
  A.equal(await reveal.locator('p').last().isVisible(),false);
  if(w===1440){await summary.focus();await p.keyboard.press('Enter');}else await summary.click();
  await wait('#theory-content details[open]','Пояснення.');
  A.ok(await reveal.locator('p').last().isVisible());
  await fit();
  await summary.click();
  if(i<8)await btn('Наступна картка').click();
 }
 await p.reload();await wait('#theory-position','8 із 8');await L('#theory-next').click();
 async function sim(wrong=false){
  if(wrong){await L('[data-review-package="1"]').click();await L('[data-review-select="1"]').click();
   await wait('#sim .review06-feedback','28 ГБ не вміщуються');
   await L(':is([data-header-help],[data-bip-open]):visible').first().click();await L('#bip-dialog [data-bip-action=hint]').click();await wait('#bip-dialog','пакет');await L('#bip-dialog [data-bip-close]').click();
  }
  await L('[data-review-package="0"]').click();await L('[data-review-select="0"]').click();await L('#sim-byte-feedback button').click();
  await btn('Зробити резервну копію').click();await p.reload();await wait('#sim .practice-exchange','Резервна копія: є');await btn('Видалити зі списку програм').click();await L('#sim-byte-feedback button').click();
  await btn('Увімкнути субтитри').click();await btn('Збільшити текст субтитрів').click();await btn('Підтвердити читабельність').click();await L('#sim-byte-feedback button').click();
 }
 await sim(w===390);await wait('#sim-trophy',w===390?'90%':'100%');
 if(w===390){await L('#sim-replay').click();await sim();await wait('#sim-trophy','100%');}
 A.equal(await p.getByRole('link',{name:/до тесту/i}).count(),1);
 await L('.lw-tabs [data-route=practice]').click();
 const pick=async (i)=>{await btn('Завдання '+(i+1)).click();await L('#review06-task-'+i).waitFor();await fit();return L('#review06-task-'+i);};
 const set=(k,v)=>L('[data-review-field="'+k+'"]:visible').selectOption(v);
 const type=(k,v)=>L('[data-review-field="'+k+'"]:visible').fill(v);
 const submit=async(pane)=>{await btn('Перевірити звіт',pane).click();await pane.locator('.review06-feedback').filter({hasText:'Усі перевірювані дії зараховано'}).waitFor();};
 let pane=await pick(0);
 await btn('Перевірити звіт',pane).click();await wait('#review06-task-0 .review06-feedback','Спробу не витрачено');
 for(const [k,t,u,c] of [['win','system','os','paid'],['chrome','app','web','free'],['word','app','text','paid'],['paint','app','art','included'],['zip','utility','zip','free']]){
  await L('[data-review-app="'+k+'"]').click();
  for(const [x,v] of [['type',t],['use',u],['price',c],['mine','yes']])await set(k+'-'+x,v);
 }
 await type('synth','Системне ПЗ керує комп’ютером, а прикладне потрібне для роботи користувача.');
 await p.reload();await L('#review06-task-0').waitFor();A.equal(await L('[data-review-field=win-type]').inputValue(),'system');
 await submit(pane);
 const [d]=await Promise.all([p.waitForEvent('download'),btn('Зберегти звіт (.txt)',pane).click()]);A.equal(d.suggestedFilename(),'практика-06-1.txt');
 const [report]=await Promise.all([p.waitForEvent('download'),btn('Зберегти звіт (.docx)',pane).click()]);
 A.equal(report.suggestedFilename(),'практика-06-1.docx');
 const xml=require('node:fs').readFileSync(await report.path());
 A.ok(xml.includes('<w:tbl>')&&xml.includes('Чи користуєшся?'));
 pane=await pick(1);for(let i=0;i<4;i++)await set('req'+i,'ok');await set('conclusion','yes');await type('extra','Звірити процесор, відеокарту, ліцензію і джерело.');await submit(pane);
 pane=await pick(2);for(const key of ['devices','queue','driver','official','apply','reboot','print'])await pane.locator('[data-review-printer="'+key+'"]').click();
 await type('driver','Драйвер допомагає операційній системі взаємодіяти з пристроєм.');await submit(pane);
 pane=await pick(3);for(const [k,v] of [['notes','free'],['studio','trial'],['draw','paid'],['archive','share']])await set('lic-'+k,v);
 await type('license-why','Умови ліцензії визначають дозволи на користування та поширення.');await submit(pane);
 pane=await pick(4);await pane.locator('[data-review-reject]').click();for(const k of ['malware','data','files'])await pane.locator('[data-review-risk="'+k+'"]').check();await set('source','official');await submit(pane);
 pane=await pick(5);for(const k of ['text','input','caption'])await pane.locator('[data-review-access="'+k+'"]').click();
 await type('access-note','Більший текст полегшує читання, екранна клавіатура допомагає вводити, субтитри показують мовлення.');await submit(pane);
 await L('.lw-tabs [data-route=progress]').click();await wait('#result-heading','поточний');await wait('#adventure-result','6 із 6 робіт');
 await L('.lw-tabs [data-route=quiz]').click();await L('#quiz-begin').click();
 const answers=await p.evaluate(()=>window.CyfroReview06.quiz.map(x=>x.answer));A.equal(answers.length,24);
 for(const i of answers){await L('[data-quiz-answer="'+i+'"]').click();await L('[data-quiz-next]').click();}
 await L('.lw-tabs [data-route=progress]').click();await wait('#result-heading','12 із 12');await fit();
 await p.goto(base+'/9/progress.html');await wait('.pupil-lesson:has(a[href*="lesson=06"])','Підсумок: 12 із 12');
 await p.goto(base+'/9/game.html?lesson=06#progress');p.once('dialog',d=>d.accept());await L('#reset-adventure').click();
 await p.waitForURL('**/game.html?lesson=06#theory');await wait('#theory-position','1 із 8');
 A.equal(await p.evaluate(key=>localStorage.getItem(key),unrelated),'{"schema":2,"opened":true}');A.deepEqual(errs,[]);
 console.log(w+' px: 8 cards, simulation, 6 practice cases, 24 quiz answers, 12/12, progress and isolated reset');await p.close();
}));}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
