'use strict';
const assert=require('node:assert/strict'),{chromium}=require('playwright');
const base=process.env.BASE_URL||'https://informatika191080-source.github.io/klas';
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox'],...(process.env.PLAYWRIGHT_PROXY?{proxy:{server:process.env.PLAYWRIGHT_PROXY}}:{})});
 try{for(const width of (process.env.WIDTHS||'320,390,768,1230,1440').split(',').map(Number)){
  const p=await browser.newPage({viewport:{width,height:900},ignoreHTTPSErrors:true});
  await p.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
  await p.goto(base+'/9/game.html?lesson=04#theory');
  const diagram=p.locator('#theory-art .access-diagram');
  for(let i=0;i<8;i++){
   await p.locator('#theory-position').filter({hasText:'Картка '+(i+1)+' із 8'}).waitFor();
   await diagram.evaluate(()=>document.fonts.ready.then(()=>true));
   const layout=await diagram.evaluate(svg=>{
    const r=e=>{const b=e.getBBox();return {x:b.x,y:b.y,w:b.width,h:b.height};};
    return [...svg.querySelectorAll(':scope > g')].map(tile=>{
     const text=tile.querySelector('text'),lines=[...tile.querySelectorAll('tspan')];
     return {tile:r(tile.querySelector('rect')),text:r(text),caption:lines.map(e=>e.textContent).join(' ')||text.textContent,lines:lines.length};
    });
   });
   assert.equal(layout.length,3);
   const expected=(await diagram.getAttribute('aria-label')).split(' → ');
   assert.deepEqual(layout.map(e=>e.caption),expected);
   for(const {tile,text,caption} of layout)assert.ok(text.x>=tile.x+4&&text.x+text.w<=tile.x+tile.w-4&&text.y>=tile.y+58&&text.y+text.h<=tile.y+tile.h-3,`Card ${i+1} @ ${width}: ${caption} ${JSON.stringify(text)}`);
   if(i===7)assert.equal(layout[2].lines,2);
   if(i<7)await p.getByRole('button',{name:'Наступна картка'}).click();
  }
  if(process.env.SHOTS)await diagram.screenshot({path:process.env.SHOTS+'/diagram-'+width+'.png'});
  console.log(width+' px: all 24 diagram labels fit, unabridged');
  await p.close();
 }}finally{await browser.close();}
})().catch(err=>{console.error(err);process.exitCode=1;});
