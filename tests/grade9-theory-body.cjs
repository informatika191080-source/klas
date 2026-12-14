'use strict';
const A=require('node:assert/strict'),{chromium}=require('playwright');
const base=(process.env.BASE_URL||'https://informatika191080-source.github.io/klas').replace(/\/$/,'');
const ids=(process.env.LESSONS||'01,02,03,04,06,07,08,20,21').split(',');
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']});
 try{await Promise.all([390,1440].map(async width=>{
  const p=await b.newPage({viewport:{width,height:920},ignoreHTTPSErrors:true});
  await p.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  let shown=0;
  for(const id of ids){
   await p.goto(base+'/9/game.html?lesson='+id+'#theory');
   await p.locator('#theory').waitFor();
   const cards=await p.locator('[data-theory-card]').count();
   for(let i=0;i<cards;i++){
    const info=await p.evaluate(i=>{
     const template=document.querySelectorAll('[data-theory-card]')[i],body=Array.from(template.content.children).find(el=>el.matches('div,article,[data-theory-body]'));
     const expected=body?.querySelector('p')?.textContent.trim();
     const main=document.getElementById('theory-content'),first=main.querySelector('p');
     const rect=first?.getBoundingClientRect();
     const diagram=document.querySelector('#theory-art .word08-theory-art'),rows=diagram?[...diagram.querySelectorAll(':scope > span')].map(el=>el.getBoundingClientRect()):[];
     return {expected,actual:first?.textContent.trim(),visible:!!(rect?.width&&rect?.height),panels:main.querySelectorAll('li').length,
      example:!!document.querySelector('#theory-art .lw-illustration-example'),spread:rows.every((r,i)=>!i||r.top>=rows[i-1].bottom),
      fits:document.documentElement.scrollWidth<=innerWidth+1};
    },i);
    A.ok(info.expected?.length>30,id+' has no explanatory paragraph on card '+(i+1));
    A.equal(info.actual,info.expected,id+' rendered the illustration instead of the theory on card '+(i+1));
    A.ok(info.visible&&info.fits,id+' theory should be readable at '+width);
    if(id==='08'){A.equal(info.panels,3);A.ok(info.example&&info.spread);}
    if(i+1<cards)await p.getByRole('button',{name:'Наступна картка',exact:true}).click();
    shown++;
   }
   if(id==='08'){await p.reload();await p.locator('#theory-content > p').first().waitFor();A.match(await p.locator('#theory-position').innerText(),/6 із 6/);}
  }
  A.deepEqual(errors,[]);await p.close();console.log(width+' px: '+shown+' cards with actual, visible theory');
 }));}finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
