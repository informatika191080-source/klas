'use strict';
const A=require('node:assert/strict');
const {chromium}=require('playwright');
const base=(process.env.BASE_URL||'https://informatika191080-source.github.io/klas').replace(/\/$/,'');
const paths=['/5/game.html#topics','/5/game.html#city','/9/'];
const key='cyfropomich.catalog-layout.v1';
const expectedCounts=[11,8,10];
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined,args:['--no-sandbox'],...(process.env.PLAYWRIGHT_PROXY?{proxy:{server:process.env.PLAYWRIGHT_PROXY}}:{})});
 try{for(const w of (process.env.WIDTHS||'320,390,768,1024,1440').split(',').map(Number)){
  const p=await browser.newPage({viewport:{width:w,height:850},hasTouch:w<680,ignoreHTTPSErrors:true});
  await p.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
  p.setDefaultTimeout(12000);const errors=[];p.on('pageerror',e=>errors.push(e.message));
  const group=p.getByRole('group',{name:'Вигляд пригод'});
  const grid=p.locator('.learning-cards.curriculum-grid:visible');
  const from=p.locator('.curriculum-card:visible');
  const getCards=()=>from.evaluateAll(nodes=>nodes.map(c=>[
   c.querySelector('.mission-name').textContent,c.querySelector('.card-status-pill').textContent,
   c.querySelector('.card-progress').textContent,c.querySelector('.adventure-card-button').getAttribute('href')??c.querySelector('.adventure-card-button').dataset.adventure
  ]));
  const go=async path=>{await p.goto(base+path,{waitUntil:'domcontentloaded'});};
  const view=async label=>{const btn=group.getByRole('button',{name:label,exact:true});await btn.click();A.equal(await btn.getAttribute('aria-pressed'),'true');A.equal(await group.locator('[aria-pressed=true]').count(),1)};
  const fit=async(mode,n)=>{
   const info=await grid.evaluate(g=>{
    const actualCols=new Set([...g.children].slice(0,4).filter(a=>Math.abs(a.getBoundingClientRect().top-g.firstElementChild.getBoundingClientRect().top)<1).map(a=>Math.round(a.getBoundingClientRect().left))).size;
    const overflow=[];
    for(const card of g.children){
     for(const el of card.querySelectorAll('.mission-card-body,.mission-name,.mission-description,.adventure-card-button,.card-progress,.card-status-pill')){
      if(el.scrollWidth>el.clientWidth+2||el.scrollHeight>el.clientHeight+2)overflow.push(el.className+': '+el.innerText);
     }
     const pill=card.querySelector('.card-status-pill').getBoundingClientRect(),token=card.querySelector('.world-mission-token').getBoundingClientRect();
     if(pill.right>token.left+1&&pill.top<token.bottom&&token.top<pill.bottom)overflow.push('badge overlaps token');
    }
    const controls=[...g.previousElementSibling.querySelectorAll('button')].map(b=>b.getBoundingClientRect().height);
    return {actualCols,overflow,controls,hasHScroll:document.documentElement.scrollWidth>innerWidth+2};
   });
   A.equal(await grid.getAttribute('data-catalog-layout'),mode);
   A.equal(info.actualCols,Math.min(4,n),JSON.stringify({w,mode,info,url:p.url()}));
   A.equal(info.hasHScroll,false,JSON.stringify({w,mode,url:p.url()}));
   A.ok(info.controls.every(h=>h>=44));
   A.deepEqual(info.overflow,[],JSON.stringify({w,mode,url:p.url()}));
  };
  for(const [j,path] of paths.entries()){
   await go(path);await group.waitFor();A.equal(await group.count(),1);
   A.equal(await from.count(),expectedCounts[j]);
   A.equal(await grid.getAttribute('data-catalog-layout'),j===0?'compact':'large');
   const before=await getCards();
   const count=w>=1170?4:w>=880?3:w>=600?2:1;
   await view('Список');await fit('list',1);
   await view('Компактні');await fit('compact',count);
   const compact=await from.first().locator('.mission-cover').evaluate(e=>e.getBoundingClientRect().height);
   await view('Великі');await fit('large',count);
   const large=await from.first().locator('.mission-cover').evaluate(e=>e.getBoundingClientRect().height);
   A.ok(large>=compact+50);
   A.deepEqual(await getCards(),before);
  }
  await p.reload();await group.waitFor();A.equal(await grid.getAttribute('data-catalog-layout'),'large');
  for(const i of [6,7,8]){
   await go('/'+i+'/');
   A.equal(await p.locator('script[src*="catalog-layout.js"]').count(),1);
   A.equal(await p.locator('link[href*="catalog-layout.css"]').count(),1);
   A.equal(await group.count(),0,'Empty classes should not show an empty switcher');
   A.equal(await p.evaluate(k=>localStorage.getItem(k),key),'large');
   await p.locator('main').evaluate(e=>{
    const g=document.createElement('div');g.className='learning-cards curriculum-grid';e.append(g);
    const a=document.createElement('article');a.className='mission-card curriculum-card';g.append(a);
   });
   await group.waitFor();
   A.equal(await grid.getAttribute('data-catalog-layout'),'large','Future cards automatically use global view');
  }
  await go('/9/');await group.waitFor();
  const nine=from.first().locator('.adventure-card-button');
  await Promise.all([p.waitForURL(url=>url.pathname.endsWith('/9/game.html')),nine.click()]);
  A.equal(await group.count(),0);
  await go('/5/game.html#topics');await group.waitFor();await view('Список');
  await from.first().locator('.adventure-card-button').click();
  await p.waitForFunction(()=>!document.querySelector('.catalog-layout-toolbar')||!document.querySelector('.catalog-layout-toolbar').getClientRects().length);
  await p.evaluate(()=>location.hash='topics');
  await group.waitFor();A.equal(await group.count(),1);A.equal(await grid.getAttribute('data-catalog-layout'),'list');
  A.deepEqual(errors,[]);
  console.log(w+' px: three views, five grades, preserved order, persisted preference and working routes');
  await p.close();
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
