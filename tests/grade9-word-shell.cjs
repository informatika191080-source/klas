'use strict';
// BASE_URL=http://localhost:8000/klas CHROMIUM_PATH=/path/to/chrome node tests/grade9-word-shell.cjs
const A=require('node:assert/strict'),{chromium}=require('playwright');
const base=(process.env.BASE_URL||'https://informatika191080-source.github.io/klas').replace(/\/$/,'');
const lessonTests={
 '07':['[data-word="tab-Головна"]','.word07-paper'],
 '08':['[data-word08="tab-home"]','.word08-paper'],
 '10':['[data-word10="tab-layout"]','.word10-paper'],
};
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']});
 try{for(const width of (process.env.WIDTHS||'320,390,1440').split(',').map(Number)){
  const p=await b.newPage({viewport:{width,height:900}}),errors=[];
  p.setDefaultTimeout(8000);
  p.on('pageerror',e=>errors.push(String(e)));
  await p.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
  let expected;
  for(const [id,[tab,doc]] of Object.entries(lessonTests)){
   await p.goto(base+'/9/game.html?lesson='+id+'#sim');
   const frame=p.locator('.word-window:visible');
   await frame.locator(tab).click();
   const result=await frame.evaluate((root,doc)=>{
    const $=s=>root.querySelector(s),rect=e=>e.getBoundingClientRect(),bg=e=>getComputedStyle(e).backgroundColor,bar=$('.word07-title'),tabs=$('.word07-ribbon'),tools=$('.word07-tools'),sheet=$(doc),status=$('.word07-status');
    return {
     colors:[bg(bar),bg(tabs),bg(tools),bg(sheet)],
     frame:[getComputedStyle(root).borderRadius,getComputedStyle(root).borderColor],
     order:rect(bar).bottom<=rect(tabs).top+1&&rect(tabs).bottom<=rect(tools).top+1&&rect(tools).bottom<=rect(sheet).top+1&&rect(status).top>rect(tools).bottom,
     clipped:[...tools.querySelectorAll('button')].filter(e=>rect(e).right>rect(root).right).length,
     groups:[...tools.querySelectorAll('.word07-group')].every(g=>g.querySelector('small')&&g.querySelector('.word07-controls')),
     icon:!!bar.querySelector('svg'),fits:document.documentElement.scrollWidth<=innerWidth+1,
    };
   },doc);
   expected??={colors:result.colors,frame:result.frame};
   A.deepEqual({colors:result.colors,frame:result.frame},expected);
   A.ok(result.order&&result.groups&&result.icon&&result.fits&&!result.clipped,id+' '+width+' '+JSON.stringify(result));
  }
  A.deepEqual(errors,[]);await p.close();console.log(width+' px: same Word window in 07, 08–09, 10');
 }}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
