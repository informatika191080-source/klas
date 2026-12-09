'use strict';
const assert=require('node:assert/strict'),{chromium}=require('playwright');
const base=(process.env.BASE_URL||'https://informatika191080-source.github.io/klas').replace(/\/$/,'');
const paths=['/','/portal.html','/5/game.html','/5/materials/forest.html','/5/materials/space.html','/6/','/7/','/8/','/9/','/9/game.html?lesson=20','/9/progress.html','/9/guide.html','/9/practice04.html','/9/python-list-step.html'];
(async()=>{
 const args=['--no-sandbox'];
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args,...(process.env.PLAYWRIGHT_PROXY?{proxy:{server:process.env.PLAYWRIGHT_PROXY}}:{})});
 try{
 for(const width of (process.env.WIDTHS||'390,1440').split(',').map(Number)){
  const p=await b.newPage({viewport:{width,height:850},ignoreHTTPSErrors:true});
  p.setDefaultTimeout(15000);
  await p.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
  for(const route of paths){
   await p.goto(base+route);
   const f=p.locator('.school-footer');await f.waitFor();
   assert.equal(await f.count(),1,route);
   await f.scrollIntoViewIfNeeded();
   for(const t of ['Дніпровська гімназія №56 Дніпровської міської ради','Панаса Феденка, 41','716 47 41'])assert((await f.innerText()).includes(t),route+': '+t);
   assert.equal(await f.locator('a[href^="tel:"]').getAttribute('href'),'tel:+380567164741');
   assert.equal(await f.getByRole('link',{name:'Профіль гімназії в ІСУО'}).getAttribute('href'),'https://dp.isuo.org/schools/view/id/3471');
   await p.waitForFunction(()=>document.querySelector('.school-footer img')?.naturalWidth===2047,undefined,{timeout:10000});
   assert.equal(await f.getByText('Усі права захищено.',{exact:false}).count(),Number(['/', '/portal.html'].includes(route)));
   assert(await f.evaluate(el=>{const r=el.getBoundingClientRect();return r.left>=0&&r.right<=innerWidth+1&&el.clientWidth>=el.scrollWidth;}),'footer overflow on '+route);
   const header=p.locator('.container > header.header, body > main.container').first();
   await header.waitFor({state:'visible'});
   const [top,bottom]=await Promise.all([
    header.evaluate(e=>{const {left,right}=e.getBoundingClientRect();return {left,right};}),
    f.evaluate(e=>{const {left,right}=e.getBoundingClientRect();return {left,right};})
   ]);
   assert(Math.abs(top.left-bottom.left)<1&&Math.abs(top.right-bottom.right)<1,
    route+' at '+width+' px: '+JSON.stringify({top,bottom}));

  }
  await p.goto(base+'/preview/9/game.html?lesson=20#progress');await p.waitForURL(base+'/9/game.html?lesson=20#progress');await p.locator('.school-footer').waitFor();
  await p.close();console.log(paths.length+' pages share one verified school footer at '+width+' px.');
 }
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
