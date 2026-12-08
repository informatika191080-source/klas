'use strict';
const assert=require('node:assert/strict'),{chromium}=require('playwright');
const base=(process.env.BASE_URL||'https://informatika191080-source.github.io/klas').replace(/\/$/,'');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox'],...(process.env.PLAYWRIGHT_PROXY?{proxy:{server:process.env.PLAYWRIGHT_PROXY}}:{})});
 try{await Promise.all([320,390,768,1440,1740].map(async width=>{
  const p=await b.newPage({viewport:{width,height:920},isMobile:width<=390,hasTouch:width<=390,ignoreHTTPSErrors:true});p.setDefaultTimeout(20000);
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  const act=k=>p.locator('[data-isp="'+k+'"]').click();
  async function geometry(selector,minimum){
   const items=p.locator(selector+' > button:visible');await items.first().waitFor();
   const rects=await items.evaluateAll(els=>els.map(e=>{const {left,right,top,bottom}=e.getBoundingClientRect();return {left,right,top,bottom};}));
   assert(rects.length>=minimum,selector+' not fully rendered');
   for(let i=0;i<rects.length;i++)for(let j=i+1;j<rects.length;j++){
    const a=rects[i],b=rects[j],gap=Math.max(b.left-a.right,a.left-b.right,b.top-a.bottom,a.top-b.bottom);
    assert(gap>=10,`${width}px ${selector}: only ${gap}px between buttons ${i+1} and ${j+1}`);
   }
  }
  await p.goto(base+'/5/game.html#information-systems');
  await p.locator('.lw-tabs [data-lw="tab2"]').click();
  for(const w of [0,1]){
   await act('work-'+w);await act('read');await act('demo');
   await act('pick-authors');
   await geometry('[data-isp-workspace] .isp-switch',2);
   await geometry('[data-isp-workspace] .isp-pool',5);
   await geometry('[data-isp-workspace] .isp-result > .actions',2);
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'page overflows');
  }
  await p.reload();assert.equal(await p.locator('[data-isp=work-1]').getAttribute('aria-pressed'),'true');
  await geometry('[data-isp-workspace] .isp-switch',2);
  assert.deepEqual(errors,[]);console.log(width,'tabs, selected evidence and result buttons separated; F5 preserved practice');
  await p.close();
 }));}finally{await b.close();}
})().catch(e=>{console.error(e);process.exit(1);});
