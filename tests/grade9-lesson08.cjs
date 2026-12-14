'use strict';
const A=require('node:assert/strict'),fs=require('node:fs/promises'),{chromium}=require('playwright');
const base=(process.env.BASE_URL||'https://informatika191080-source.github.io/klas').replace(/\/$/,'');
const widths=(process.env.WIDTHS||'320,390,1440').split(',').map(Number);
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']});
 try{await Promise.all(widths.map(async width=>{
 const page=await b.newPage({viewport:{width,height:900},hasTouch:width<=390,acceptDownloads:true});
 const faults=[];page.on('pageerror',e=>faults.push(e.message));page.on('response',r=>{if(r.url().startsWith(base)&&r.status()>=400)faults.push(r.status()+' '+r.url());});
 await page.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
 const L=s=>page.locator(s),B=t=>page.getByRole('button',{name:t,exact:true});
 const visible=async(s,t)=>await L(s).filter({hasText:t}).waitFor();
 const fit=async()=>A.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'overflow '+width+' '+page.url());
 const tool=(section,id)=>L(section+' [data-word08="'+id+'"]:visible');
 const click=(section,id)=>tool(section,id).click();
 const list=async(section,rows)=>{
  await click(section,'select-all');await click(section,'list-menu');await click(section,'list-template');await click(section,'clear');
  for(const i of rows)await L(section+' [data-word08-row="'+i+'"]').click();
  await click(section,'indent');await click(section,'clear');await fit();
 };
 async function symbols(section,pairs){
  await click(section,'tab-insert');await click(section,'symbols');await click(section,'more-symbols');
  for(const [group,id] of pairs){
   await tool(section,'symbol-group').selectOption(String(group));
   await click(section,'symbol-'+id);await click(section,'symbol-apply');
  }
  await click(section,'symbol-close');
 }
 async function frac(section,i,top,btm){
  await click(section,'fraction');await L(section+' [data-word08-part="top'+i+'"]').fill(top);
  await L(section+' [data-word08-part="bottom'+i+'"]').fill(btm);await fit();
 }
 async function saveDoc(section,name){
  await click(section,'tab-file');
  const [download]=await Promise.all([page.waitForEvent('download'),click(section,'download')]);
  A.match(download.suggestedFilename(),/\.docx$/);
  const f=await download.path();const data=await fs.readFile(f);
  A.equal(data.subarray(0,2).toString(),'PK');
  if(process.env.WORD08_DOC_DIR&&width===1440)await download.saveAs(process.env.WORD08_DOC_DIR+'/'+name+'.docx');
  return data.toString();
 }
 await page.goto(base+'/9/');
 if(await L('#g9MenuToggle').isVisible())await L('#g9MenuToggle').click();
 await visible('#city-main-menu','Уроки');
 const card=L('[data-adventure-card="word-lists-symbols"]');await card.waitFor();
 A.match(await card.innerText(),/Урок №8–9/);
 A.equal(await L('.card-topic').filter({hasText:'Урок №'}).count(),10);
 A.equal(await L('.card-status-pill').filter({hasText:'Нова пригода'}).count(),0);
 const prevKey=await page.evaluate(()=>CyfroText07.key);
 await page.evaluate(key=>localStorage.setItem(key,'{"schema":2,"opened":true}'),prevKey);
 await card.locator('.adventure-card-button').click();
 for(let i=1;i<=6;i++){await visible('#theory-position',i+' із 6');await fit();if(i<6)await B('Наступна картка').click();}
 await L('#theory-next').click();
 await B('Перевірити дію').click();await visible('#sim .note','Спробу не враховано');
 if(width===390){await L(':is([data-header-help],[data-bip-open]):visible').first().click();await L('#bip-dialog [data-bip-action=hint]').click();await visible('#bip-dialog','Застосуй шаблон');await L('#bip-dialog [data-bip-close]').click();}
 await list('#sim',[1,2,4,5]);await B('Перевірити дію').click();
 await L('#sim-byte-feedback button').click();
 await symbols('#sim',[[3,'00B0'],[2,'2248']]);A.equal(await tool('#sim','symbol-input').inputValue(),'°≈');
 await B('Перевірити дію').click();await L('#sim-byte-feedback button').click();
 await click('#sim','tab-insert');await click('#sim','new-equation');await frac('#sim',1,'a+1','3');
 await B('Перевірити дію').click();await L('#sim-byte-feedback button').click();
 await visible('#sim-trophy','До списку уроків');await visible('#g9-part-sim','100%');
 await L('#sim-trophy-quiz').click();await L('#quiz-begin').click();
 const answers=await page.evaluate(()=>CyfroWord08.quiz.map(x=>x.answer));
 for(const answer of answers){await L('[data-quiz-answer="'+answer+'"]').click();await L('[data-quiz-next]').click();}
 await L('[data-route="practice"]').click();await B('Перевірити роботу').click();await visible('#practice .note','Спробу не витрачено');
 const expected=await page.evaluate(()=>CyfroWordEditor08.inputs('list').flatMap((x,i)=>x.level?[i]:[]));
 await list('#practice',expected);
 await page.reload();A.equal(await L('#practice .word08-line[data-level="1"]').count(),18);
 await click('#practice','marker-0');
 await tool('#practice','marker-font').selectOption('Verdana');
 await tool('#practice','marker-size').selectOption('14');
 await tool('#practice','marker-color').selectOption('FF0000');
 await click('#practice','marker-'+expected[0]);
 await tool('#practice','marker-color').selectOption('0000FF');
 await click('#practice','paragraphs');
 A.equal(await L('#practice .word08-paragraph-sign:visible').count(),22);
 await B('Перевірити роботу').click();await visible('#practice .note','Зараховано: 100%');
 const listDoc=await saveDoc('#practice','list');A.match(listDoc,/word\/numbering\.xml/);A.equal((listDoc.match(/<w:numPr>/g)||[]).length,22);A.match(listDoc,/w:ascii="Verdana"/);A.match(listDoc,/w:val="FF0000"/);A.match(listDoc,/w:val="0000FF"/);
 await B('Практичне завдання 2').click();
 await symbols('#practice',[[0,'03C0'],[0,'03A3'],[1,'20AC'],[2,'222B'],[2,'2248'],[2,'221E'],[3,'00A7'],[3,'00BC'],[3,'00B1']]);
 const symbolsDoc=await saveDoc('#practice','symbols');A.match(symbolsDoc,/πΣ€∫≈∞§¼±/);A.doesNotMatch(symbolsDoc,/<m:oMath>/);
 await click('#practice','tab-insert');
 await B('Документ 2 · Рівняння').click();
 await click('#practice','new-equation');await frac('#practice',1,'3х + 7','4');await click('#practice','equals');await click('#practice','index-menu');await click('#practice','power');
 await L('#practice [data-word08-part="top2"]').fill('(х – 3)');await L('#practice [data-word08-part="bottom2"]').fill('2');
 await B('Перевірити роботу').click();await visible('#practice .note','фіолетовий колір');
 await click('#practice','select-equation');await click('#practice','tab-home');
 await tool('#practice','size').selectOption('16');await tool('#practice','color').selectOption('7030A0');await click('#practice','bold');
 await page.reload();A.equal(await L('#practice [data-word08-part="top2"]').inputValue(),'(х – 3)');
 await B('Документ 1 · Символи').click();A.equal(await tool('#practice','symbol-input').inputValue(),'πΣ€∫≈∞§¼±');
 await B('Документ 2 · Рівняння').click();
 await B('Перевірити роботу').click();await visible('#practice .note','Зараховано: 100%');
 const mathDoc=await saveDoc('#practice','math');A.equal((mathDoc.match(/<m:f>/g)||[]).length,1);A.match(mathDoc,/<m:sSup>/);A.match(mathDoc,/<w:b\/>/);A.doesNotMatch(mathDoc,/πΣ€∫≈∞§¼±/);A.match(mathDoc,/<w:color w:val="7030A0"\/>/);A.match(mathDoc,/<w:sz w:val="32"\/>/);
 await L('[data-route="progress"]').click();await visible('#result-heading','12 із 12');await fit();
 await page.goto(base+'/9/progress.html');await visible('.pupil-lesson:has(a[href*="lesson=08"])','Урок №8–9');await visible('.pupil-lesson:has(a[href*="lesson=08"])','Підсумок: 12 із 12');
 await page.goto(base+'/9/game.html?lesson=09#progress');await visible('#result-heading','12 із 12');
 page.once('dialog',d=>d.accept());await L('#reset-adventure').click();
 await visible('#theory-position','1 із 6');
 A.equal(await page.evaluate(k=>localStorage.getItem(k),prevKey),'{"schema":2,"opened":true}');
 A.deepEqual(faults,[]);await page.close();console.log(width+' px: full Word lesson, 12/12, DOCX, F5, labels and isolated reset');
 }));}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
