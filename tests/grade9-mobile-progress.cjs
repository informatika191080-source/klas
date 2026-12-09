'use strict';
const A=require('node:assert/strict'),{chromium}=require('playwright');
const base=(process.env.BASE_URL||'https://informatika191080-source.github.io/klas').replace(/\/$/,'');
const opts=process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']}:{};
(async()=>{
 const b=await chromium.launch(opts);
 try{
 for(const [width,zoom] of [[320,100],[360,100],[390,100],[390,150],[568,100],[1440,100]]){
  const mobile=width<940;
  const p=await b.newPage({viewport:{width,height:820},hasTouch:mobile,ignoreHTTPSErrors:true,...(process.env.PLAYWRIGHT_PROXY?{proxy:{server:process.env.PLAYWRIGHT_PROXY}}:{})});
  await p.goto(base+'/9/progress.html');
  await p.evaluate(zoom=>{document.documentElement.style.fontSize=zoom+'%';},zoom);
  const lines=p.locator('.pupil-lesson h3 a');
  A.equal(await lines.count(),5);
  const rects=await lines.evaluateAll(links=>links.map(a=>{
   const r=a.getBoundingClientRect(), box=a.closest('.pupil-lesson').getBoundingClientRect();
   return {fragments:a.getClientRects().length,display:getComputedStyle(a).display,fits:r.left>=box.left-.5&&r.right<=box.right+.5&&a.scrollWidth<=a.clientWidth+.5};
  }));
  A(rects.every(r=>r.fragments===1&&r.display==='block'&&r.fits),JSON.stringify({width,zoom,rects}));
  A(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
  if(mobile){
   const fit=await p.locator('#adventure-header').evaluate(h=>{
    const logo=h.querySelector('.logo'),a=logo.getBoundingClientRect(),b=h.querySelector('#g9MenuToggle').getBoundingClientRect(),
     c=h.querySelector('.g9-bip-dock').getBoundingClientRect(),hr=h.getBoundingClientRect(),r=new Range();
    r.selectNodeContents(logo.querySelector(':scope > span'));
    const text=[...r.getClientRects()];
    return a.right<=b.left+.5&&b.right<=c.left+.5&&c.right<=hr.right+.5&&
     text.every(t=>t.right<=b.left+.5&&t.left>=a.left-.5)&&b.width>=44&&c.width>=44;
   });
   A(fit,'The brand, Menu and BIP must have separate space at '+width+'/'+zoom);
   await p.locator('#g9MenuToggle').tap();
   await p.getByRole('navigation',{name:'Головне меню'}).getByRole('link',{name:'Як грати'}).waitFor();
   await p.locator('#g9MenuToggle').tap();
   await p.getByRole('navigation',{name:'Головне меню'}).waitFor({state:'hidden'});
   await p.locator('.g9-bip-dock').tap();
   await p.getByRole('dialog',{name:'Допомога БІПа'}).waitFor();
   await p.keyboard.press('Escape');
  }
  await p.getByText('Бали в «Моєму поступі» оновлюються автоматично',{exact:false}).waitFor();
  await p.locator('.pupil-lesson summary').first().click();
  await p.locator('.pupil-lesson details[open] .pupil-breakdown').first().waitFor();
  console.log(width+' px / '+zoom+'% → one title box, readable header, actual controls, score explanation');
  await p.close();
 }
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
