const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']});
 try{
 for(const width of [390,1440]){
  const p=await browser.newPage({viewport:{width,height:850},acceptDownloads:true});
  p.setDefaultTimeout(6000);const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.route('**/*',async r=>{const u=new URL(r.request().url());const f=path.join(__dirname,'..',u.pathname.replace(/^\/klas\//,''));
   if(u.hostname!=='test.cyfro'||!fs.existsSync(f)||!fs.statSync(f).isFile())return r.abort();return r.fulfill({path:f});});
  for(const id of ['01','02','03','04']){
   const href='http://test.cyfro/klas/9/game.html?lesson='+id+'#practice';
   await p.goto(href);const section=p.locator('#practice');
   await section.waitFor();
   const tab=i=>section.getByRole('button',{name:'Практичне завдання '+(i+1),exact:true});
   const pane=()=>section.locator('[data-practice-card]:visible');
   if(id==='01'){
    await pane().getByRole('button',{name:'Перевірити документ'}).click();
    assert.match(await pane().getByRole('status').textContent(),/Спробу не витрачено/i);
    for(const [i,size] of [[0,13],[1,24],[2,16]]){
     await tab(i).click();
     const fields=pane().locator('textarea,select');assert.equal(await fields.count(),size);
     for(let j=0;j<size;j++){
       const x=fields.nth(j);if(await x.evaluate(e=>e.tagName==='SELECT'))
        await x.selectOption({index:(Math.floor(j/(i===1?3:4))%4)+1});
       else await x.fill('Навчальний приклад '+(j+1));
     }
     await p.reload();assert.match(await pane().getByRole('heading',{level:3}).textContent(),new RegExp(['Досліди інформаційну','Досліди встановлені','З’ясуй умови'][i]));assert.match(await pane().locator('textarea').first().inputValue(),/Навчальний/);
     await pane().getByRole('button',{name:'Перевірити документ'}).click();
     const dl=p.waitForEvent('download');await pane().getByRole('button',{name:/Завантажити/}).click();const d=await dl;
     assert.equal(d.suggestedFilename(),'вправа 1.'+(i+1)+'.docx');const zip=fs.readFileSync(await d.path());assert(zip.includes(Buffer.from('word/document.xml')));
     if(i===0)assert(zip.includes(Buffer.from('word/media/diagram.png')));
    }
   }else if(id==='02'){
    await tab(1).click();const act=key=>pane().locator('[data-l02-job-action="'+key+'"]').click();
    await act('identity');await act('page:startup');assert.equal(await pane().getByRole('checkbox').count(),0);await act('login');await act('page:files');await act('dir:drivers');await act('path');await act('submit');
    assert.match(await pane().locator('[data-job-score]').textContent(),/100%/);
    await tab(2).click();
    const month=pane().locator('input[type=month]');await month.nth(0).fill('2024-05');await month.nth(1).fill('2026-05');
    const fields=pane().locator('input[type=text]');
    for(let n=0;n<12;n++)await fields.nth(n).fill(n%6===0?'Android':n%6===3?'iOS':String(30+n));
    await pane().locator('textarea').fill('Частки змінилися по-різному в обох регіонах.');
    assert.equal(await pane().locator('meter').count(),8);await act('submit');
    assert.match(await pane().locator('[data-job-score]').textContent(),/100%/);
    const dl=p.waitForEvent('download');await act('download');const d=await dl;
    assert.equal(d.suggestedFilename(),'завдання 1.2.3.pptx');
    const zip=fs.readFileSync(await d.path());assert(zip.includes(Buffer.from('ppt/slides/slide4.xml')));assert(zip.includes(Buffer.from('ppt/media/slide-2-0.png')));
   }else if(id==='03'){
    const act=key=>pane().locator('[data-work-action="'+key+'"]').click();
    await act('sort');for(const k of ['wav','draw','zip'])await pane().locator('[data-work-change="row:'+k+'"]').check();await act('registry');
    await act('tab:features');await act('snapshot');const feature=i=>pane().locator('[data-work-change="feat:'+i+'"]');
    await feature(0).check();await feature(1).check();await feature(2).uncheck();await act('apply');await act('reboot');
    await feature(0).uncheck();await feature(1).uncheck();await feature(2).check();await act('apply');await act('submit');assert.match(await pane().locator('[data-job-score]').textContent(),/100%/);
    await tab(1).click();
    await act('get');await act('tab:files');await act('setup');await act('install');await act('finish-setup');await act('tab:apps');await act('inspect');await act('tab:start');await act('launch');await act('close');await act('submit');
    assert.match(await pane().locator('[data-job-score]').textContent(),/100%/);
    await act('reset');assert.match(await pane().locator('[data-job-score]').textContent(),/100%/);await p.reload();assert(await pane().locator('[data-work-action=get]').isVisible());
   }else{
    const caption=key=>pane().locator('[data-access-field="'+key+'"]');
    await caption('caption-language').selectOption('uk');await caption('caption-position').selectOption('bottom');
    for(const [i,v] of ['start','bell','meet'].entries())await caption('slot:'+i).selectOption(v);
    await pane().locator('[data-access-action=review]').click();await pane().locator('[data-access-action=submit]').click();assert.match(await pane().locator('.practice-score').textContent(),/100%/);
    await tab(1).click();await pane().getByRole('button',{name:/Відкрити редактор для диктування/}).click();
    await pane().locator('[data-access-editor]').fill('Це довгий вигаданий текст для перевірки роботи редактора.');
    await pane().locator('textarea').nth(1).fill('Я перевірив розділові знаки в кінці речень.');
    const act=key=>pane().locator('[data-access-action="'+key+'"]').click();
    await act('review');await act('submit');assert.match(await pane().locator('.practice-score').textContent(),/100%/);
    await tab(2).click();const original=await pane().locator('.access-sheet h4').evaluate(x=>parseFloat(getComputedStyle(x).fontSize));await act('zoom:200');
    const zoomed=await pane().locator('.access-sheet h4').evaluate(x=>parseFloat(getComputedStyle(x).fontSize));assert(zoomed>=original*1.8);
    assert.equal(await pane().locator('.access-sheet').getAttribute('data-zoom'),'200');
    await pane().locator('textarea').nth(0).fill('Інформаційна доступність');await pane().locator('textarea').nth(1).fill('Збільшення допомагає прочитати дрібний текст.');
    await act('submit');assert.match(await pane().locator('.practice-score').textContent(),/100%/);
   }
   assert(!errors.length,errors.join('\n'));assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'overflow '+id);
   console.log('ok',width,id);
  }
  await p.close();
 }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1});
