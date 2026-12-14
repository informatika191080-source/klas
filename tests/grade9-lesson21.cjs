'use strict';
const A=require('node:assert/strict'),{chromium}=require('playwright');
const base=(process.env.BASE_URL||'https://informatika191080-source.github.io/klas').replace(/\/$/,'');
const widths=(process.env.WIDTHS||'390,1440').split(',').map(Number);
(async()=>{
const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox']});
try{await Promise.all(widths.map(async width=>{
 const p=await b.newPage({viewport:{width,height:850},isMobile:width<600,hasTouch:width<600});
 p.setDefaultTimeout(18000);const faults=[];
 p.on('pageerror',e=>faults.push(e.message));
 p.on('response',r=>{if(r.url().startsWith(base)&&r.status()>=400)faults.push(r.status()+' '+r.url());});
 await p.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
 const loc=s=>p.locator(s), btn=t=>p.getByRole('button',{name:t,exact:true});
 const visible=async(s,t)=>{const l=loc(s).filter({hasText:t});await l.waitFor();return l;};
 const fit=async()=>A.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),'layout overflow at '+width);
 await p.goto(base+'/9/');const card=loc('[data-adventure-card=search]');
 await card.waitFor();A.match(await card.innerText(),/Урок №21/);
 await card.locator('img').evaluate(e=>e.decode());
 const unrelatedKey=await p.evaluate(()=>{const key=window.CyfroLesson20.key;localStorage.setItem(key,'{"schema":2,"opened":true}');return key;});
 await card.locator('.adventure-card-button').click();
 for(let i=1;i<=11;i++){await visible('#theory-position',i+' із 11');await fit();if(i<11)await btn('Наступна картка').click();}
 await p.reload();await visible('#theory-position','11 із 11');await loc('#theory-next').click();
 const next=()=>loc('#sim-byte-feedback button').click();
 for(const i of [0,2,4])await loc('[data-search-tile="'+i+'"]').click();
 await btn('Перевірити індекси').click();await next();
 await btn('Перейти до наступного індексу').click();await p.reload();
 await visible('#sim','Поточний індекс 1: 8 > 8?');
 if(width===390){
  await btn('Записати збіг і зупинитися').click();await visible('.sorting-status:visible','рівність не підходить');
  const opener=loc(':is([data-header-help],[data-bip-open]):visible').first();await opener.click();
  await loc('#bip-dialog [data-bip-action=hint]').click();await visible('#bip-dialog','строго');await loc('#bip-dialog [data-bip-close]').click();
 }
 await btn('Перейти до наступного індексу').click();await btn('Записати збіг і зупинитися').click();await next();
 await loc('[data-search-slot="3"]').click();await p.reload();await visible('#sim','Нове число: 12');await btn('Додати в кінець').click();await next();
 await visible('#sim-trophy',width===390?'90%':'100%');A.equal(await p.getByRole('link',{name:/до тесту/i}).count(),1);
 if(width===390){
  await loc('#sim-replay').click();await visible('#sim-exercise-title','Завдання 1 із 3');
  await visible('#g9-part-sim','90%');
  for(const i of [0,2,4])await loc('[data-search-tile="'+i+'"]').click();
  await btn('Перевірити індекси').click();await next();
  await btn('Перейти до наступного індексу').click();await btn('Перейти до наступного індексу').click();
  await btn('Записати збіг і зупинитися').click();await next();
  await loc('[data-search-slot="3"]').click();await btn('Додати в кінець').click();await next();
  await visible('#sim-trophy','100%');
 }
 await loc('#sim-trophy-quiz').click();await loc('#quiz-begin').click();
 const answers=await p.evaluate(()=>window.CyfroLesson21.quiz.map(x=>x.answer));
 for(const x of answers){await loc('[data-quiz-answer="'+x+'"]').click();await loc('[data-quiz-next]').click();}
 await loc('[data-route=progress]').click();await visible('#result-heading','поточний');await visible('#adventure-result','0 із 3 робіт');
 await loc('[data-route=practice]').click();
 const tasks=await p.evaluate(()=>window.CyfroSearchTasks);
 for(const [i,t] of tasks.entries()){
  await btn('Практичне завдання '+(i+1)).click();await fit();
  const pane=loc('#sorting-task-'+i),editor=pane.locator('.sorting-editor');
  A.equal(await editor.inputValue(),'');await pane.locator('.guided-task-brief pre').waitFor();
  const rows=t.source.split('\n').filter(l=>l.trim()&&!l.trimStart().startsWith('#'));
  for(const [k,row] of rows.entries()){
   if(i===0&&width===390&&row==='else:'){
    await editor.fill([...rows.slice(0,k),'else'].join('\n'));
    await pane.getByRole('button',{name:'Перевірити рядок'}).click();await visible('#sorting-task-0 .sorting-line-status','після ключового слова else'.replace('після','Після'));
   }
   await editor.fill(rows.slice(0,k+1).join('\n'));await pane.getByRole('button',{name:'Перевірити рядок'}).click();
   await visible('#sorting-task-'+i+' .sorting-step-count',k===rows.length-1?'Перевірено '+rows.length:'Крок '+(k+2)+' із');
   if(i===1&&k===2){const draft=await editor.inputValue();await p.reload();A.equal(await editor.inputValue(),draft);}
  }
  await pane.locator('pre[aria-label="Вивід програми"]').waitFor();
  await pane.getByRole('button',{name:t.bonus?'Перевірити результат':'Перевірити й зарахувати'}).click();
  await visible('#sorting-task-'+i+' .sorting-status',t.bonus?'Усі перевірки пройдено':'Результат зараховано');
 }
 await p.reload();await loc('#sorting-task-5:visible').waitFor();
 await loc('[data-route=progress]').click();await visible('#result-heading','12 із 12');await visible('#adventure-result','3 із 3 робіт');
 await p.goto(base+'/9/progress.html');await visible('.pupil-lesson:has(a[href*="lesson=21"])','Підсумок: 12 із 12');
 await p.goto(base+'/9/game.html?lesson=21#progress');p.once('dialog',d=>d.accept());await loc('#reset-adventure').click();
 await p.waitForURL('**/game.html?lesson=21#theory');await visible('#theory-position','1 із 11');
 A.equal(await p.evaluate(key=>localStorage.getItem(key),unrelatedKey),'{"schema":2,"opened":true}');
 A.deepEqual(faults,[]);await p.close();console.log(width+' px: full learner path, 6 Python programs, correct/incorrect branch, F5, 12/12 and isolated reset');
}));}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
