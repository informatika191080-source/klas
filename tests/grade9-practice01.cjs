'use strict';
const a=require('node:assert/strict'),{chromium}=require('playwright');
const base=(process.env.BASE_URL||'https://informatika191080-source.github.io/klas').replace(/\/$/,'');
const widths=(process.env.WIDTHS||'320,390,768,1440').split(',').map(Number);
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox'],...(process.env.PLAYWRIGHT_PROXY?{proxy:{server:process.env.PLAYWRIGHT_PROXY}}:{})});
 try{await Promise.all(widths.map(async width=>{
 const p=await b.newPage({viewport:{width,height:850},hasTouch:width<700,acceptDownloads:true,ignoreHTTPSErrors:true});
 p.setDefaultTimeout(17000);const errors=[];
 p.on('pageerror',err=>errors.push(err.message));p.on('response',r=>{if(r.url().startsWith(base)&&r.status()>=400)errors.push(r.status()+' '+r.url());});
 await p.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
 const L=s=>p.locator(s),show=async(s,t)=>L(s).filter({hasText:t}).waitFor(),go=path=>p.goto(base+path);
 const fit=async()=>a.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'overflow '+width+' '+p.url());
 await go('/9/');await L('#voice-catalog').waitFor();await fit();
 a.equal(await L('#voice-catalog').evaluate(e=>e.nextElementSibling.dataset.adventureCard),'software-review');
 await L('#voice-catalog img').evaluate(e=>e.decode());
 await p.evaluate(()=>localStorage.setItem('cyfropomich/9/practice04-lists-v1','[{"best":6},{"best":6}]'));
 await L('#voice-catalog-link').click();await L('#voice-theory').waitFor();
 a.deepEqual(await L('.lw-tabs button').evaluateAll(bs=>bs.map(b=>b.dataset.route)),['theory','practice','quiz','progress']);
 for(let i=1;i<=6;i++){
  await show('#theory-position',i+' із 6');await fit();
  if(i<6)await p.getByRole('button',{name:'Наступна картка',exact:true}).click();
 }
 await p.reload();await show('#theory-position','6 із 6');
 await L('#voice-to-work').click();
 await L('#voice-a0').fill('Субтитри показують сказані слова на екрані.');
 await L('#voice-check').click();await show('#voice-note','1 із 6 критеріїв');
 await L('#voice-hint').click();await L('#bip-dialog').waitFor();
 await L('#bip-dialog [data-bip-action=hint]').click();await show('#bip-dialog','крапка');
 await L('#bip-dialog [data-bip-close]').click();
 await p.reload();a.equal(await L('#voice-a0').inputValue(),'Субтитри показують сказані слова на екрані.');
 await L('[data-pr4-stage=control]').click();await L('#quiz-begin').click();
 await L('[data-quiz-answer="0"]').click();await show('#quiz-feedback','Правильно!');
 await p.reload();await show('#quiz-feedback','Правильно!');await L('[data-quiz-next]').click();
 for(const i of [2,1,3,1,2]){await L('[data-quiz-answer="'+i+'"]').click();await L('[data-quiz-next]').click();}
 await show('#voice-quiz','Контрольні питання завершено · 6 із 6');
 await L('[data-pr4-stage=result]').click();await show('#voice-result-score','Поточний результат: 5 із 12');
 await L('[data-pr4-stage=work]').click();
 await L('#voice-mode').selectOption(width<700?'rehearsal':'docs');
 await L('#voice-name').fill('практична 1');
 await L('#voice-a1').fill('Відкрий спеціальні можливості й збільш розмір тексту.');
 await L('#voice-a2').fill('Додай крапку з клавіатури після диктування.');
 await L('#voice-edit').fill('Розпізнавання мовлення перетворює голос на текст.');
 await L('#voice-first').selectOption(width<700?'no-mic':'retry');
 await L('#voice-reflect').fill('Я звірив написання слів і виправив пунктуацію.');
 await L('#voice-check').click();await show('#voice-note','Роботу перевірено');
 const [d]=await Promise.all([p.waitForEvent('download'),L('#voice-export').click()]);a.equal(d.suggestedFilename(),'практична 1.txt');
 a.ok(!(await p.evaluate(()=>JSON.stringify({...localStorage}))).includes('Субтитри показують сказані слова'));
 await L('[data-pr4-stage=result]').click();await show('#voice-result-score','12 із 12');await fit();
 await show('#voice-result-mode',width<700?'Тренування без мікрофона':'Google Документах');
 await go('/9/progress.html#voice-progress');await show('#voice-progress-mark','12 із 12');await fit();
 await L('#voice-progress a').click();await L('#voice-result-title').waitFor();
 p.once('dialog',d=>d.accept());await L('#voice-retry').click();await L('#voice-a0').waitFor();a.equal(await L('#voice-a0').inputValue(),'');await show('#voice-mark','12 із 12');
 await L('[data-pr4-stage=result]').click();
 p.once('dialog',d=>d.dismiss());await L('#voice-reset').click();await show('#voice-result-score','12 із 12');
 p.once('dialog',d=>d.accept());await L('#voice-reset').click();await p.waitForURL('**/practice01.html#voice-theory');await show('#voice-mark','Ще немає оцінки');
 a.equal(await p.evaluate(()=>localStorage.getItem('cyfropomich/9/practice04-lists-v1')),'[{"best":6},{"best":6}]');
 // A fresh learner may open practice directly, no prerequisite on the phone.
 await go('/9/practice01.html#voice-work');await L('#voice-a0').waitFor();
 a.equal(await L('#voice-a0').inputValue(),'');a.deepEqual(errors,[]);
 console.log(width+' px: theory, direct practice, BIP, edit/F5, export, six questions, partial and 12/12, progress and isolated reset');await p.close();
 }));}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
