'use strict';
// Match exactly the scripts each public lesson needs; ensure content and BIP
// are ready on direct entry and catalog/progress can still read all results.
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const base=(process.env.BASE_URL||'https://informatika191080-source.github.io/klas').replace(/\/$/,'');
const byLesson={
 '01':['lesson01-content','lesson07-formats','lesson01-practice','lesson01'],
 '02':['lesson02-content','lesson02-view','lesson07-formats','pptx-template','pptx-export','lesson02-practice','lesson02'],
 '03':['lesson03-content','lesson03-practice','lesson03'],
 '04':['lesson04-content','lesson04-practice','lesson04'],
 '06':['lesson06-content','lesson07-formats','lesson06-practice','lesson06'],
 '07':['lesson07-content','word-editor-shell','lesson07-formats','lesson07-editor','lesson07'],
 '08':['lesson08-content','word-editor-shell','lesson07-formats','lesson08-editor','lesson08-export','lesson08'],
 '10':['lesson10-content','word-editor-shell','lesson07-formats','lesson10-editor','lesson10-export','lesson10'],
 '20':['lesson20-content','lesson20-python','python-guided','python-line-explanations','lesson20-guide','lesson20-practice','lesson20'],
 '21':['lesson21-content','lesson20-python','python-guided','python-line-explanations','lesson20-practice','lesson21-guide','lesson21'],
};
(async()=>{
 const browser=await chromium.launch(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']}:undefined);
 try{
  const p=await browser.newPage({viewport:{width:390,height:900}});
  await p.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
  const failures=[];p.on('pageerror',e=>failures.push(e.message));
  p.on('response',r=>{if(r.url().startsWith(base)&&r.status()>=400)failures.push(r.status()+' '+r.url());});
  await p.goto(base+'/9/');
  const entries=await p.evaluate(()=>window.CyfroGrade9Lessons.map(({id,url,world,title})=>({id,url,world,title})));
  assert.equal(entries.length,10);
  for(const {id,url,world,title} of entries){
   await p.goto(base+'/9/'+url+'#practice');
   await p.locator('#main-content[data-mission="'+world+'"]').waitFor();
   await p.locator('#practice:visible').waitFor();
   await p.locator('#live-bip-root [data-bip-open]').waitFor({state:'attached'});
   assert.equal((await p.locator('main h1').textContent()).trim(),title);
   const delivered=await p.evaluate(()=>performance.getEntriesByType('resource').map(e=>e.name.match(/\/(lesson\d\d[^/?]*|python-guided|python-line-explanations|word-editor-shell|pptx-template|pptx-export)\.js\?/u)?.[1]).filter(Boolean));
   assert.deepEqual([...delivered].sort(),[...byLesson[id]].sort(),id+' script set');
   assert.equal(await p.locator('script[src^="grade9-lessons.js"]').count(),0);
   await p.reload();await p.locator('#practice:visible').waitFor();
  }
  await p.goto(base+'/9/game.html?lesson=invalid#quiz');
  await p.locator('#main-content[data-mission="systems"] #quiz:visible #quiz-begin').waitFor();
  await p.goto(base+'/9/progress.html');
  assert.equal(await p.locator('#g9LessonResults article').count(),10);
  assert.equal(await p.locator('#g9PracticeCount').textContent(),'0 із 27');
  await p.goto(base+'/');
  await p.locator('h1').waitFor();
  const art=await p.evaluate(async()=>{
   const cs=getComputedStyle(document.documentElement),url=cs.getPropertyValue('--city-bg').trim().replace(/^url\(["']?|["']?\)$/g,'');
   const image=new Image();image.src=url;await image.decode();
   return [image.naturalWidth,image.naturalHeight];
  });
  assert.deepEqual(art,[1648,927]);
  assert.deepEqual(failures,[]);
  console.log('Grade 9: all lesson script sets, direct Practice, F5, invalid ID fallback, BIP, progress; portal artwork loads.');
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
