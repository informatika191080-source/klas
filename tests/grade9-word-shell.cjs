'use strict';
// BASE_URL=http://localhost:8000/klas CHROMIUM_PATH=/path/to/chrome node tests/grade9-word-shell.cjs
const A=require('node:assert/strict'),{chromium}=require('playwright');
const base=(process.env.BASE_URL||'https://informatika191080-source.github.io/klas').replace(/\/$/,'');
const lessonTests={
 '07':['[data-word="tab-Головна"]','.word07-paper'],
 '08':['[data-word08="tab-home"]','.word08-paper'],
 '10':['[data-word10="tab-layout"]','.word10-paper'],
};
const screens=[
 ['вузький телефон',320,568,true],['телефон',390,740,true],['телефон горизонтально',844,390,true],
 ['планшет',768,1024,true],['планшет горизонтально',1024,768,true],
 ['ноутбук',1280,720,false],['монітор',1440,900,false],['широкий монітор',1920,1080,false],
];
const variants=process.env.WIDTHS?process.env.WIDTHS.split(',').map(Number).map(w=>[String(w),w,900,w<=1024]):screens;
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']});
 try{for(const [label,width,height,touch] of variants){
  const p=await b.newPage({viewport:{width,height},hasTouch:touch}),errors=[];
  p.setDefaultTimeout(12000);
  p.on('pageerror',e=>errors.push(String(e)));
  await p.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
  let expected;
  const press=loc=>touch?loc.tap():loc.click();
  async function opened(frame,ids){
   for(const id of ids)await press(frame.locator(id).first());
  }
  for(const [id,[tab,doc]] of Object.entries(lessonTests))for(const stage of ['sim','practice']){
   await p.goto(base+'/9/game.html?lesson='+id+'#'+stage);
   const frame=p.locator('.word-window:visible').first();
   await press(frame.locator(tab));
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
   A.ok(result.order&&result.groups&&result.icon&&result.fits&&!result.clipped,id+' '+stage+' '+width+' '+JSON.stringify(result));
   if(id==='07'){
    await opened(frame,['[data-word="tab-Подання"]','[data-word="ruler"]']);
    await opened(frame,['[data-word="tab-Головна"]']);
   }else if(id==='08'){
    await opened(frame,['[data-word08="select-all"]','[data-word08="list-menu"]','[data-word08="list-template"]']);
    A.match(await frame.locator('.word08-line').first().innerText(),/^1\./);
   }else{
    await opened(frame,['[data-word10="part-1"]','[data-word10="break"]','[data-word10="split-next"]','[data-word10="orientation"]','[data-word10="landscape"]']);
    A.match(await frame.locator('.word10-paper-status').innerText(),/Розділ 2 · Альбомна/);
   }
   A.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'overflow after a command: '+p.url());
   const menu=p.locator('[data-route="progress"]:visible').first();await press(menu);
   await p.locator('#result-heading:visible').waitFor();
  }
  A.deepEqual(errors,[]);await p.close();console.log(width+' × '+height+' ('+label+'): Word simulation and practice, commands and Result');
 }}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
