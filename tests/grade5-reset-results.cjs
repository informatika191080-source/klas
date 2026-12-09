'use strict';
const A=require('node:assert/strict'),{chromium}=require('playwright');
const base=(process.env.BASE_URL||'https://informatika191080-source.github.io/klas').replace(/\/$/,'');
const opts=process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']}:{};
(async()=>{
 const browser=await chromium.launch(opts);
 try{
 for(const width of [390,1440]){
  const p=await browser.newPage({viewport:{width,height:850},hasTouch:width<700,ignoreHTTPSErrors:true,...(process.env.PLAYWRIGHT_PROXY?{proxy:{server:process.env.PLAYWRIGHT_PROXY}}:{})});
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  const url=base+'/5/game.html#';
  await p.goto(url+'digital-class');
  const routes=await p.evaluate(()=>[...window.CyfroAcademy.catalog().map(a=>a.id),...Array.from({length:8},(_,i)=>'city/'+(i+1))]);
  A.equal(routes.length,19);
  for(const route of routes){
   await p.goto(url+route);
   const id=Number(route.split('/')[1]);
   const other=route==='objects'?'digital-class':'objects';
   const prepared=await p.evaluate(({route,other,id})=>{
    const catalog=window.CyfroAcademy.catalog(),key=r=>'cyfropomich5_workbook_v1/'+r;
    const scored=r=>({...window.CyfroWorkbook.get(r),layout:2,tab:0,begun:true,answers:[0,1,2],seen:[0],sim:100,jobs:[{best:100,attempts:1,note:'Тестова чернетка'},{best:100,attempts:1}]});
    localStorage.setItem(key(route),JSON.stringify(scored(route)));
    localStorage.setItem(key(other),JSON.stringify(scored(other)));
    const def=catalog.find(a=>a.id===route),keep=catalog.find(a=>a.id===other);
    if(def)localStorage.setItem(def.storageKey,JSON.stringify({stage:3}));
    localStorage.setItem(keep.storageKey,JSON.stringify({stage:1}));
    const shared=['cyfropomich5_theory_v1','cyfropomich5_completed_attempts_v1'];
    for(const k of shared)localStorage.setItem(k,JSON.stringify({[route]:1,[other]:2}));
    localStorage.setItem('cyfropomich5_success_v1',JSON.stringify({route:'#'+route}));
    if(id){
     const saved=JSON.parse(localStorage.getItem('cyfropomich_v3')||'{}');
     saved.results=Object.fromEntries(Array.from({length:24},(_,n)=>[(Math.floor(n/3)+1)+'-'+n%3,true]));
     saved.coach={'0-a':{hints:1},'1-a':{hints:1},[(id-1)+'-a']:{hints:2}};
     saved.reflections={0:'hard',1:'hard',[id-1]:'clear'};
     saved.finale={stage:3,mistakes:1,done:true};
     saved.finishedAt='2026-12-09T08:00:00.000Z';
     localStorage.setItem('cyfropomich_v3',JSON.stringify(saved));
    }
    return {shared,storageKey:def?.storageKey,unaffected:Object.fromEntries([key(other),keep.storageKey].map(k=>[k,localStorage.getItem(k)]))};
   },{route,other,id});
   await p.reload();
   await p.locator('[data-lw=tab4]').click();
   const reset=p.getByRole('button',{name:'Скинути результат',exact:true});
   await reset.waitFor();
   const next=()=>Promise.all([p.waitForEvent('dialog'),reset.click()]);
   // Respond to the native dialog without changing anything on cancellation.
   if(route===routes[0]||route==='city/6'){
    const cancel=p.waitForEvent('dialog').then(async d=>{A.match(d.message(),/Інші пригоди не зміняться/);await d.dismiss();});
    await Promise.all([cancel,reset.click()]);
    A(await reset.isVisible());
    A((await p.evaluate(r=>window.CyfroWorkbook.grade(r),route)).p>0);
   }
   const confirm=p.waitForEvent('dialog').then(d=>d.accept());
   await Promise.all([confirm,reset.click()]);
   await p.locator('[data-lw=tab0][aria-current=page]').waitFor();
   A.equal(new URL(p.url()).hash,'#'+route);
   const data=await p.evaluate(({route,other,prepared})=>{
    const w=window.CyfroWorkbook.get(route),g=window.CyfroWorkbook.grade(route);
    const archive=Object.fromEntries(prepared.shared.map(k=>[k,JSON.parse(localStorage.getItem(k))]));
    return {card:w.card,quiz:w.answers.length,jobs:w.jobs.map(j=>j.best),grade:[g.s,g.p,g.t],archive,
     event:localStorage.getItem('cyfropomich5_success_v1'),game:JSON.parse(localStorage.getItem('cyfropomich_v3')||'null'),
     selectedSave:prepared.storageKey?localStorage.getItem(prepared.storageKey):null,
     unaffected:Object.fromEntries(Object.keys(prepared.unaffected).map(k=>[k,localStorage.getItem(k)]))};
   },{route,other,prepared});
   A.equal(data.card,0);
   A.equal(data.quiz,0);
   A.deepEqual(data.jobs,[null,null]);
   A.deepEqual(data.grade,[null,null,null],route);
   A.deepEqual(data.unaffected,prepared.unaffected);
   A.equal(data.event,null);
   A.equal(data.selectedSave,null);
   for(const k of prepared.shared)A.deepEqual(data.archive[k],{[other]:2});
   if(id){
    const keep=id===1?'2':'1';
    A.equal(Object.keys(data.game.results).length,21);
    A.equal(data.game.results[id+'-0'],undefined);A.equal(data.game.results[keep+'-0'],true);
    A.equal(data.game.coach[(id-1)+'-a'],undefined);A.equal(data.game.coach[(Number(keep)-1)+'-a']?.hints,1);
    A.equal(data.game.reflections[id-1],undefined);A.equal(data.game.reflections[Number(keep)-1],'hard');
    A.equal(data.game.finishedAt,null);A(data.game.finale.done);A(data.game.finalePendingAfterReset);
   }
  }
  await p.evaluate(()=>{
   const key='cyfropomich_v3',s=JSON.parse(localStorage.getItem(key));
   s.results=Object.fromEntries(Array.from({length:24},(_,i)=>[(Math.floor(i/3)+1)+'-'+i%3,true]));
   s.finale={stage:3,done:true,mistakes:2};s.finishedAt='2026-12-09T08:00:00.000Z';
   localStorage.setItem(key,JSON.stringify(s));
  });
  await p.goto(url+'city');await p.reload();
  await p.locator('.final-feature [data-go=finale]').click();
  await p.getByRole('heading',{name:'Секретну місію виконано!'}).waitFor();
  const d=p.waitForEvent('dialog').then(d=>d.accept());
  await Promise.all([d,p.getByRole('button',{name:'Скинути результат',exact:true}).click()]);
  await p.getByText('Етап 1 із 3',{exact:true}).waitFor();
  const finale=await p.evaluate(()=>JSON.parse(localStorage.getItem('cyfropomich_v3')));
  A.equal(Object.keys(finale.results).length,24);
  A.equal(finale.finishedAt,'2026-12-09T08:00:00.000Z');
  A.equal(finale.finale.stage,0);A.equal(finale.finale.done,false);
  A.deepEqual(errors,[]);
  console.log(width+' px → 11 Grade 5 adventures + 8 city missions reset independently, city finale preserved');
  await p.close();
 }
 }finally{await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
