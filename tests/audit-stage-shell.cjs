'use strict';
const a=require('node:assert/strict'),{chromium}=require('playwright');
const base=(process.env.BASE_URL||'https://informatika191080-source.github.io/klas').replace(/\/$/,'');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox'],...(process.env.PLAYWRIGHT_PROXY?{proxy:{server:process.env.PLAYWRIGHT_PROXY}}:{})});
 try{
  for(const width of [320,390,1440]){
   const p=await b.newPage({viewport:{width,height:900},hasTouch:width<600,ignoreHTTPSErrors:true});
   p.setDefaultTimeout(6000);
   const errors=[];p.on('pageerror',e=>errors.push(e.message));
   await p.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
   const go=path=>p.goto(base+path,{waitUntil:'domcontentloaded'}), q=x=>p.locator(x);
   const before=await go('/5/game.html#digital-class');
   a.ok(before.ok());await q('.lw-tabs').waitFor();
   if(width!==320){
    const ids=await p.evaluate(()=>[...CyfroAcademy.catalog().map(x=>x.id),...CyfroAcademy.cityOrder().map(x=>'city/'+(x+1))]);
    for(const id of ids){
     await go('/5/game.html#'+id);
     await q('.lw-tabs [data-lw="tab0"]').click();
     const start=await q('main.stage').evaluate(el=>el.offsetTop);
     await q('.lw-tabs [data-lw="tab1"]').click();
     a.equal(await q('.mission-switcher:visible').count(),0,id);
     const now=await q('main.stage').evaluate(el=>el.offsetTop);
     a.ok(Math.abs(start-now)<=3,id+' '+start+' '+now);
     if(id.startsWith('city/')){
      await q('.lw-header [data-go="home"]').first().click();
      a.equal(await p.evaluate(()=>location.hash),'#city');
     }else{
      await q('.lw-header [data-go="academy"]').click();
      a.equal(await p.evaluate(()=>location.hash),'#topics');
     }
    }
   }
   const style=selector=>q(selector).evaluate(el=>{
    const s=getComputedStyle(el), rect=el.getBoundingClientRect(), host=el.parentElement.getBoundingClientRect();
    return {font:s.fontSize,height:rect.height,radius:s.borderRadius,fill:s.backgroundImage,edge:Math.round(host.right-rect.right)};
   });
   const mobile=[];
   for(const [n,route] of [[5,'/5/game.html#digital-class'],[9,'/9/game.html?lesson=02#quiz']]){
    await go(route);
    if(n===5)await q('.lw-tabs [data-lw="tab3"]').click();
    const next=await style('.lesson-stage-links .btn');
    const back=await style('.lesson-stage-links .navbtn');
    a.equal(next.edge,0);
    a.equal(await q('.lesson-stage-links .navbtn').evaluate(el=>Math.round(el.getBoundingClientRect().left-el.parentElement.getBoundingClientRect().left)),0);
    const s=[next,{...back,edge:0}];
    if(n===9)a.deepEqual(s,mobile[0]);else mobile.push(s);
    if(width<600){
     const header=q('.student-header'), menu=header.getByRole('button',{name:'Меню',exact:true}),help=header.getByRole('button',{name:'БІП · швидка допомога'});
     const dims=await header.evaluate(el=>{
      const arr=[el.querySelector('.logo'),el.querySelector('.city-menu-toggle'),el.querySelector('.class-bip-dock')];
      return arr.map(x=>[getComputedStyle(x).fontSize,Math.round(x.getBoundingClientRect().height)]);
     });
     if(n===9)a.deepEqual(dims,mobile[1]);else mobile.push(dims);
     await menu.click();a.equal(await menu.getAttribute('aria-expanded'),'true');
     await header.getByRole('button',{name:/Допомога/}).last().focus();
     await p.keyboard.press('Escape');a.equal(await menu.getAttribute('aria-expanded'),'false');
     a.ok(await menu.evaluate(el=>el===document.activeElement));
     await help.click();await q('#bip-dialog :is([data-bip-close],button)').first().waitFor();
     a.equal(await help.getAttribute('aria-expanded'),'true');
     await p.keyboard.press('Escape');a.equal(await help.getAttribute('aria-expanded'),'false');
     a.ok(await help.evaluate(el=>el===document.activeElement));
    }
   }
   for(const [path,hash,sel] of [
    ['/5/game.html#digital-class',null,'.lw-tabs [data-lw="tab4"]'],
    ['/9/game.html','#progress',null],
    ['/9/practice01.html','#voice-result',null],
    ['/9/practice04.html','#pr4-results',null],
   ]){
    await go(path+(hash||''));
    if(sel)await q(sel).click();
    const zone=q('.lesson-reset-zone:visible'), button=zone.getByRole('button',{name:'Скинути результат'});
    await button.waitFor();
    const pos=await zone.evaluate(el=>{const last=el.previousElementSibling;return !!last?.matches('nav,.adventure-footer')&&last.getBoundingClientRect().bottom<=el.getBoundingClientRect().top;});
    a.ok(pos,path);
    p.once('dialog',d=>d.dismiss());await button.click();await button.waitFor();
   }
   a.deepEqual(errors,[]);
   console.log(width+' px: navigation, comparison of control styles, reset zones and keyboard help');
   await p.close();
  }
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
