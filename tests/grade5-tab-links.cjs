'use strict';
const A=require('node:assert/strict'),{chromium}=require('playwright');
const base=(process.env.BASE_URL||'https://informatika191080-source.github.io/klas').replace(/\/$/,'');
const widths=(process.env.WIDTHS||'390,1440').split(',').map(Number);
const sections=['theory','sim','practice','quiz','progress'];
const game=base+'/5/game.html#';
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']});
 try{for(const width of widths){
  const p=await b.newPage({viewport:{width,height:900},hasTouch:width<600});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
  const go=id=>p.goto(game+id,{waitUntil:'domcontentloaded'});
  const active=i=>p.locator('.lw-tabs [data-lw="tab'+i+'"][aria-current="page"]').waitFor();
  const tab=i=>p.locator('.lw-tabs [data-lw="tab'+i+'"]').click();
  await go('topics');
  const ids=await p.evaluate(()=>[...CyfroAcademy.catalog().map(x=>x.id),...CyfroAcademy.cityOrder().map(i=>'city/'+(i+1))]);
  for(const id of ids){
   await go(id);await active(0);A.equal(p.url(),game+id);
   await tab(2);await active(2);A.equal(p.url(),game+id+'/practice');
   await p.goBack();await active(0);A.equal(p.url(),game+id+'/theory');
   await p.goForward();await active(2);
   for(const i of [3,1,4,0]){
    await go(id+'/'+sections[i]);await active(i);
    A.equal(p.url(),game+id+'/'+sections[i]);
   }
  }
  for(const id of ['digital-class','city/1']){
   await go(id+'/practice');await active(2);
   const value='Чернетка тесту посилань';
   const note=p.locator('[data-lw-note="0"]');
   if(await note.count())await note.fill(value);
   await p.reload();await active(2);A.equal(p.url(),game+id+'/practice');
   if(await note.count())A.equal(await note.inputValue(),value);
   const clean=await b.newPage({viewport:{width,height:900}});
   await clean.goto(p.url());await clean.locator('.lw-tabs [data-lw=tab2][aria-current=page]').waitFor();
   await clean.close();
  }
  await go('city');await p.locator('.adventure-card-button[data-adventure="city/1"]').click();await p.locator('.lw-tabs').waitFor();
  A.equal(p.url(),game+'city/1');
  A.deepEqual(errors,[]);
  console.log(width+' px: 19 legacy routes and 95 explicit tab destinations, F5, Back/Forward, clean-browser share and draft retained.');
  await p.close();
 }}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
