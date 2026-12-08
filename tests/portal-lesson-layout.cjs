'use strict';
// Responsive release check: discover every pupil adventure and visit every tab,
// then step through every theory card. Run Chrome/Chromium via Playwright.
const assert=require('node:assert/strict'),{chromium}=require('playwright');
const base=(process.env.BASE_URL||'https://informatika191080-source.github.io/klas').replace(/\/$/,'');
const widths=(process.env.WIDTHS||'320,390,768,1024,1230,1440').split(',').map(Number);
const problems=[];
(async()=>{const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox'],...(process.env.PLAYWRIGHT_PROXY?{proxy:{server:process.env.PLAYWRIGHT_PROXY}}:{})});
try{for(const width of widths){
 const p=await b.newPage({viewport:{width,height:850},ignoreHTTPSErrors:true});p.setDefaultTimeout(10000);
 await p.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
 const errors=[];p.on('pageerror',e=>errors.push(e.message));
 const go=path=>p.goto(base+path,{waitUntil:'domcontentloaded'});
 await go('/5/game.html#topics');await p.locator('[data-adventure-card]').first().waitFor();
 const grade5=await p.evaluate(()=>[...window.CyfroAcademy.catalog().map(x=>x.id),...window.CyfroAcademy.cityOrder().map(i=>'city/'+(i+1))]);
 await go('/9/');await p.locator('[data-adventure-card]').first().waitFor();
 const grade9=await p.evaluate(()=>window.CyfroGrade9Lessons.map(x=>'/9/'+x.url));
 const filter=process.env.CASES?.split(',');
 const check=async note=>{
  const out=await p.evaluate(()=>{
   const problems=[],vw=document.documentElement.clientWidth;
   const visible=e=>e.getClientRects().length&&getComputedStyle(e).visibility==='visible';
   const clean=x=>x.replace(/\s+/g,' ').trim().slice(0,95);
   if(document.documentElement.scrollWidth>vw+2)problems.push('page width '+document.documentElement.scrollWidth+' > '+vw);
   for(const box of document.querySelectorAll('main .lw-card article,main .lw-card figure,main .lw-tabs button,main>.lw-foot button,main h1,main .lw-card h2,main .lw-card figcaption')){
    if(!visible(box))continue;
    const r=box.getBoundingClientRect(),style=getComputedStyle(box);
    if(r.x< -2||r.right>vw+2)problems.push('outside viewport: '+clean(box.textContent));
    if(box.clientWidth&&box.scrollWidth>box.clientWidth+3&&['hidden','clip'].includes(style.overflowX))problems.push('clipped content: '+clean(box.textContent));
    if(box.matches('button,h1,h2,figcaption')){
     const w=document.createTreeWalker(box,NodeFilter.SHOW_TEXT);
     for(let txt=w.nextNode();txt;txt=w.nextNode()){
      if(!txt.textContent.trim()||!visible(txt.parentElement))continue;
      const range=document.createRange();range.selectNodeContents(txt);
      if([...range.getClientRects()].some(x=>x.width&&(x.x<r.x-2||x.right>r.right+2)))problems.push('text outside box: '+clean(txt.textContent));
     }
    }
   }
   for(const svg of document.querySelectorAll('main .lw-card svg[viewBox]')){
    if(!visible(svg))continue;
    // SVG labels can exceed the view box without affecting page scrollWidth.
    const view=svg.viewBox.baseVal,screen=svg.getScreenCTM();
    if(!screen)continue;
    for(const text of svg.querySelectorAll('text')){
     const r=text.getBBox(),ctm=text.getScreenCTM();if(!ctm)continue;
     const m=screen.inverse().multiply(ctm),a=new DOMPoint(r.x,r.y).matrixTransform(m),z=new DOMPoint(r.x+r.width,r.y+r.height).matrixTransform(m);
     if(a.x<view.x-.75||z.x>view.x+view.width+.75||a.y<view.y-.75||z.y>view.y+view.height+.75)problems.push('SVG label clipped: '+clean(text.textContent));
    }
   }
   return problems;
  });
  for(const issue of new Set(out))problems.push(width+'px '+note+' '+issue);
 };
 const theory=async(label)=>{
  const card=p.locator('main .lw-card:visible').first();await card.waitFor();
  await p.evaluate(()=>document.fonts.ready.then(()=>true));
  for(let i=1;i<=32;i++){
   await check(label+'/theory '+i);
   const next=p.getByRole('button',{name:'Наступна картка',exact:true});
   if(!(await next.count())||await next.isDisabled())return;
   await next.click();
  }
  throw Error('Theory navigation did not end: '+label);
 };
 const auditTabTarget=async control=>{
  const hit=await control.evaluate(el=>{
   el.scrollIntoView({block:'center',behavior:'instant'});
   const r=el.getBoundingClientRect(),target=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
   return el.contains(target);
  });
  return hit;
 };
 for(const id of grade5.filter(k=>!filter||filter.includes(k))){
  await go('/5/game.html#'+id);await p.locator('.lw-tabs').waitFor();
  const nav=i=>p.locator('.lw-tabs [data-lw=tab'+i+']');
  await nav(0).click();await theory(id);
  for(const i of [1,3,2,4]){
   if(!await auditTabTarget(nav(i)))problems.push(width+'px '+id+' tab '+i+' covered');
   await nav(i).click();await check(id+'/tab'+i);
  }
 }
 for(const path of grade9.filter(k=>!filter||filter.includes(k))){
  await go(path+'#theory');await p.locator('#theory').waitFor();await theory(path);
  for(const i of ['sim','quiz','practice','progress']){
   const nav=p.locator('.lw-tabs [data-route='+i+']');
   if(!await auditTabTarget(nav))problems.push(width+'px '+path+' tab '+i+' covered');
   await nav.click();await p.locator('#'+i).waitFor();await check(path+'/'+i);
  }
 }
 assert.deepEqual(errors,[]);
 await p.close();console.log(width+' px: '+(filter?'selected adventures':grade5.length+grade9.length+' catalogued adventures'));
}
assert.deepEqual(problems,[],problems.join('\n'));
}finally{await b.close();}})().catch(e=>{console.error(e.message);process.exitCode=1;});
