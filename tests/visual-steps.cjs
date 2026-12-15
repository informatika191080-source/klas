'use strict';
const A=require('node:assert/strict'),{chromium}=require('playwright');
const base=(process.env.BASE_URL||'https://informatika191080-source.github.io/klas').replace(/\/$/,'');
(async()=>{const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']});
try{
 for(const [width,height] of [[390,844],[1440,900],[320,800],[844,390]]){
  const p=await browser.newPage({viewport:{width,height},hasTouch:width<900,reducedMotion:'reduce'});
  const errors=[],bad=[];p.on('pageerror',e=>errors.push(e.message));p.on('response',r=>{if(r.url().startsWith(base)&&r.status()>=400)bad.push(r.url())});
  p.setDefaultTimeout(10000);
  await p.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
  const go=path=>p.goto(base+path,{waitUntil:'load'});
  const state=()=>p.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort()));
  async function openSteps(path,expected='Наочні кроки'){
   await go(path);
   const guide=p.locator('aside[data-visual-steps]:visible');
   await guide.waitFor();
   A.equal(await guide.count(),1,path);
   A.ok(await guide.getByText(/Що має вийти:/).count(),path);
   const before=await state();
   const details=guide.locator('details'),summary=details.locator('summary');
   A.equal((await summary.innerText()).trim(),expected,path);
   await summary.press('Enter');
   await guide.locator('figcaption').first().waitFor();
   A.equal(await guide.locator('figcaption:visible').count(),3,path);
   A.equal(await state(),before,path+' visual steps must not change grades, attempts, or drafts');
   A.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+2),path);
   await summary.press('Space');
   A.equal(await details.getAttribute('open'),null,path);
  }
  await go('/5/game.html#topics');
  const five=await p.evaluate(()=>[...CyfroAcademy.catalog().map(x=>x.id),...CyfroAcademy.cityOrder().map(x=>'city/'+(x+1))]);
  await go('/9/');
  const nine=await p.evaluate(()=>CyfroGrade9Lessons.map(x=>'/9/'+x.url));
  const all=[...five.flatMap(id=>['sim','practice'].map(stage=>'/5/game.html#'+id+'/'+stage)),...nine.flatMap(path=>['sim','practice'].map(stage=>path+'#'+stage)), '/9/practice01.html#voice-work','/9/practice04.html#pr4-work'];
  const paths=width===390||width===1440?all:all.filter(path=>/objects|media-detective|slide-studio|city\/3|lesson=10|lesson=21|practice04\.html/.test(path));
  for(const path of paths)await openSteps(path);
  for(const [path,n,match] of [['/5/game.html#media-detective/theory',3,/12 квітня 2025/],['/9/game.html?lesson=10#theory',1,/Розриви розділів/]]){
   await go(path);
   const next=p.getByRole('button',{name:'Наступна картка',exact:true});
   for(let i=0;i<n;i++)await next.press('Enter');
   const d=p.locator('aside[data-visual-steps$="/theory"] details');
   const summary=d.locator('summary');await summary.waitFor();
   await summary.press('Enter');
   A.match(await d.innerText(),match,path);
   A.equal(await d.locator('.visual-step:visible').count(),3,path);
   if(path.includes('lesson=10')){
    for(const img of await d.locator('img').all()){
     await img.scrollIntoViewIfNeeded();
     A.ok(await img.evaluate(async e=>{try{await e.decode();return e.naturalWidth>0&&e.alt.length>15}catch{return false}}));
    }
   }
   await next.press('Enter');await d.waitFor({state:'detached'});
  }
  await go('/5/game.html#slide-studio/practice');
  await p.getByRole('button',{name:'Практичне завдання 2',exact:true}).click();
  await p.locator('[data-visual-steps]').getByText(/Презентація «Домашні улюбленці»/).waitFor();
  await go('/9/game.html?lesson=10#sim');
  await p.locator('#sim-pager').getByRole('button',{name:'Наступне завдання',exact:true}).click();
  await p.locator('[data-visual-steps]').getByText(/Лише аркуш із мапою/).waitFor();
  await go('/9/game.html?lesson=10#practice');
  const word=p.locator('#practice .word10-editor-pane');
  const before=await state();
  await p.locator('[data-visual-steps] summary').press('Enter');
  A.equal(await state(),before,'opening Word screenshots must not change state');
  A.equal(await p.locator('[data-visual-steps] img').count(),2);
  const pages=p.locator('[data-visual-steps] .visual-step-word-page');
  A.deepEqual(await pages.locator('span').allTextContents(),['Сторінка 1','Сторінка 2']);
  A.equal(await p.locator('[data-visual-steps]').getByText('Сторінка 2 із 2 · Розділ 2',{exact:true}).count(),0,'no duplicated strip in the result card');
  await word.locator('[data-word10="part-1"]').click();
  await word.locator('[data-word10="break"]').click();
  await word.locator('[data-word10="split-next"]').click();
  await word.getByText('Сторінка 2 із 2 · Розділ 2',{exact:false}).last().waitFor();
  for(const path of ['/5/game.html#objects/quiz','/5/game.html#city/3/progress','/9/game.html?lesson=10#quiz','/9/game.html?lesson=10#progress','/9/practice04.html#pr4-control']){
   await go(path);A.equal(await p.locator('[data-visual-steps]:visible').count(),0,path);
  }
  A.deepEqual(errors,[]);A.deepEqual(bad,[]);
  console.log(width+'x'+height+' · '+paths.length+' workspace guides, 2 theory examples, no changes to stored progress');
  await p.close();
 }
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1});
