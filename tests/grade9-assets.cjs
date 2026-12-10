'use strict';
const assert=require('node:assert/strict'),{createHash}=require('node:crypto');
const {chromium}=require('playwright');
const base=(process.env.BASE_URL||'https://informatika191080-source.github.io/klas').replace(/\/$/,'');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox'],...(process.env.PLAYWRIGHT_PROXY?{proxy:{server:process.env.PLAYWRIGHT_PROXY}}:{})});
 try{await Promise.all([390,1440].map(async width=>{
  const p=await browser.newPage({viewport:{width,height:900},isMobile:width===390,hasTouch:width===390,ignoreHTTPSErrors:true});p.setDefaultTimeout(18000);
  const faults=[],responses=new Map();
  p.on('pageerror',e=>faults.push(e.message));
  p.on('request',r=>{if(r.url().startsWith(base+'/5/'))faults.push('Grade 5 dependency '+r.url());});
  p.on('response',r=>{if(r.url().startsWith(base+'/')&&r.status()>=400)faults.push(r.status()+' '+r.url());if(r.ok())responses.set(r.url(),r);});
  for(const url of ['/9/','/9/guide.html','/9/progress.html','/9/practice01.html','/9/practice04.html','/9/python-list-step.html','/9/game.html#theory','/9/game.html?lesson=02#sim','/9/game.html?lesson=06#theory','/9/game.html?lesson=07#theory','/9/game.html?lesson=03#practice']){
   await p.goto(base+url);
   await p.evaluate(()=>document.fonts.ready);
   const refs=await p.locator('link[rel=stylesheet],script[src]').evaluateAll(elements=>elements.map(e=>[e.tagName,e.href||e.src]));
   assert.equal(refs.filter(([tag])=>tag==='LINK').length,url.includes('game.html')?6:/practice0[14]\.html/.test(url)?8:(/progress|python-list-step/.test(url)||url==='/9/')?5:4);
   for(const [,href] of refs){
    const u=new URL(href),v=u.searchParams.get('v');
    assert.match(v||'',/^[a-f0-9]{16}$/u);assert.equal(u.searchParams.has('release'),false);
    const response=responses.get(href);
    assert(response,'No successful response for '+href);
    // DevTools may evict an earlier response body as bundles grow. Verify the
    // exact content-addressed URL via the same browser context instead.
    const asset=await p.request.get(href);
    assert(asset.ok(),'Cannot read '+href);
    const sum=createHash('sha256').update(await asset.body()).digest('hex').slice(0,16);
    await asset.dispose();
    assert.equal(sum,v,'Old or mismatched asset served: '+href);
   }
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),url+' overflows');
  }
  const practice=p.locator('[data-practice-go="1"]');await practice.click();await p.reload();
  await p.locator('[data-practice-card="1"]:visible').waitFor();
  const bip=p.locator(':is([data-bip-open],[data-header-help]):visible').first();await bip.click();await p.locator('#bip-dialog [data-bip-action=locate]').click();
  assert(await p.evaluate(()=>Boolean(document.activeElement.closest('#practice'))));
  assert.deepEqual(faults,[]);
  console.log(width,'seven Grade 9 pages; all asset hashes, direct lesson routes, practice F5 and BIP verified');await p.close();
 }));}finally{await browser.close();}
})().catch(e=>{console.error(e);process.exit(1);});
