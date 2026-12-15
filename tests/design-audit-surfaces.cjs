'use strict';
// Inspect entry and representative UI families with computed styles and axe.
const {chromium}=require('playwright'),fs=require('fs'),A=require('node:assert/strict');
const {source:axe}=require('axe-core');
const paths=['/','/portal.html','/5/','/5/lesson-01.html','/5/lesson-02.html','/5/game.html#topics','/5/game.html#guide','/5/game.html#report','/5/game.html#city','/5/game.html#finale','/5/materials/forest.html','/5/materials/space.html','/6/','/7/','/8/','/9/','/9/game.html?lesson=07#sim','/9/game.html?lesson=10#practice','/9/game.html?lesson=21#practice','/9/guide.html','/9/progress.html','/9/practice04.html','/9/practice01.html','/9/python-list-step.html','/5/game.html#slide-studio/practice','/5/game.html#slide-studio/sim','/5/game.html#city/3/sim'];
const base=(process.env.BASE_URL||'https://informatika191080-source.github.io/klas').replace(/\/$/,'');
const out=process.env.OUT;
if(out)fs.mkdirSync(out,{recursive:true});
(async()=>{const B=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']});try{
const result=[];
for(const [width,height] of [[320,800],[390,844],[844,390],[768,1024],[1024,550],[1440,900]]){
const p=await B.newPage({viewport:{width,height},hasTouch:width<900,reducedMotion:'reduce'});
await p.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
for(let i=0;i<paths.length;i++){
 const path=paths[i], errors=[], reads=[];
 const onError=e=>errors.push(e.message);const onResponse=r=>{if(r.status()>=400)reads.push([r.status(),r.url().split('/klas')[1]])};
 p.on('pageerror',onError);p.on('response',onResponse);
 await p.goto(base+path,{waitUntil:'load'});await p.locator('main:visible').first().waitFor();
 const dom=await p.evaluate(()=>{
  const V=e=>e.getClientRects().length&&getComputedStyle(e).visibility==='visible';
  const ctr=[...document.querySelectorAll('button,[role=button],a')].filter(V);
  const nav=[...document.querySelectorAll('header nav,main nav,.student-header nav')].filter(V).map(n=>({name:n.getAttribute('aria-label'),links:[...n.querySelectorAll('a,button')].filter(V).map(e=>e.innerText.trim())}));
  const avg=[...document.querySelectorAll('main img')].filter(V).map(e=>[e.getAttribute('src')?.split('?')[0],e.getAttribute('alt'),e.complete?e.naturalWidth:null]);
  return {overflow:document.documentElement.scrollWidth-innerWidth,title:document.title,nav,img:avg,controls:ctr.length,small:ctr.filter(e=>{const r=e.getBoundingClientRect();return r.height<24||r.width<24}).map(e=>[e.textContent.trim().slice(0,50),e.className]),brokenAria:ctr.filter(e=>e.getAttribute('aria-controls')&&!document.getElementById(e.getAttribute('aria-controls'))).map(e=>e.getAttribute('aria-label')||e.innerText.trim()),glyphs:(document.querySelector('main')?.innerText.match(/[□▯�]/g)||[]).length};
 });
 let axeResult=null;
 if([390,1440].includes(width)){
  await p.evaluate(axe);
  axeResult=await p.evaluate(async()=> (await globalThis.axe.run({runOnly:{type:'tag',values:['wcag2a','wcag2aa','wcag21aa','wcag22aa']}})).violations.map(x=>[x.id,x.nodes.map(n=>[n.target,n.failureSummary?.slice(0,300)])]));
 }
 if(out&&[390,1440].includes(width)&&[0,5,8,15,16,17,18,22,24].includes(i))await p.screenshot({path:out+'/'+width+'-'+i+'.jpg',type:'jpeg',quality:68});
 result.push({width,height,path,dom,axe:axeResult,errors,reads});
 p.off('pageerror',onError);p.off('response',onResponse);
}
await p.close();
if(out)fs.writeFileSync(out+'/scan.json',JSON.stringify(result,null,2));
console.log(width+'x'+height,paths.length,'screens');
}
const issues=result.filter(r=>r.dom.overflow>2||r.errors.length||r.reads.length||r.axe?.length||r.dom.brokenAria.length||r.dom.img.some(i=>i[1]===null||i[2]===0));
A.deepEqual(issues.map(({width,path,errors,reads,axe,dom})=>({width,path,errors,reads,axe,overflow:dom.overflow,brokenAria:dom.brokenAria,images:dom.img.filter(i=>i[1]===null||i[2]===0)})),[]);
}finally{await B.close()}})().catch(e=>{console.error(e);process.exitCode=1});
