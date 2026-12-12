'use strict';
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const base=process.env.BASE_URL||'http://127.0.0.1:8710';
(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']});
 try{
  for(const width of [320,390,768,1440]){
   const p=await b.newPage({viewport:{width,height:900}});
   for(const [id,selector] of [['city/3','.m3-chatapp .m3-mute'],['objects','.editor-bar > span:first-child']]){
    await p.goto(base+'/5/game.html#'+id);
    await p.locator('.lw-tabs [data-lw=tab1]').click();
    const ratio=await p.locator(selector).first().evaluate(e=>{
     let bg='',n=e;
     while(n){let t=getComputedStyle(n).backgroundColor;if(t!=='rgba(0, 0, 0, 0)'&&t!=='transparent') {bg=t;break;}n=n.parentElement;}
     const l=s=>s.match(/\d+/g).slice(0,3).map(x=>x/255).map(x=>x<=.04045?x/12.92:((x+.055)/1.055)**2.4).reduce((a,v,i)=>a+v*[.2126,.7152,.0722][i],0);
     const x=l(getComputedStyle(e).color),y=l(bg||'rgb(255, 255, 255)');
     return (Math.max(x,y)+.05)/(Math.min(x,y)+.05);
    });
    console.log(id,width,ratio.toFixed(2));assert.ok(ratio>=4.5,id+' '+width);
   }
   await p.close();
  }
 }finally{await b.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
