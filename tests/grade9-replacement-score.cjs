'use strict';
const vm=require('node:vm'),fs=require('node:fs'),path=require('node:path'),A=require('node:assert/strict');
const ctx=vm.createContext({window:{}});
for(const f of ['shared/adventure.js','9/lesson08-content.js'])vm.runInContext(fs.readFileSync(path.join(__dirname,'..',f),'utf8'),ctx);
const c=ctx.window.CyfroWord08,engine=ctx.window.CyfroAdventure;
const encoded=kind=>JSON.stringify({equation:true,tokens:[{type:'frac',top:'3x+7',bottom:'4'},{type:'eq'},{type:kind,top:'(x-3)',bottom:'2'}]});
for(const attempts of [1,3]){
 let value=JSON.stringify({schema:2,sim:Array(c.length).fill(true),answers:c.quiz.map(q=>q.answer),jobs:[{best:80,attempts:1},{best:40,attempts,draft:{editor:encoded('frac')}}]});
 const storage={getItem:()=>value,setItem:(_,v)=>value=v};
 const app=engine.open(c,storage),j=app.s.jobs[1];
 A.equal(app.grade().p,60);A.equal(app.grade().final,true);
 A.equal(j.attempts,0);A.equal(j.best,null);A.equal(j.draft.editor,encoded('frac'));
 j.draft.editor=encoded('pow');
 A.equal(app.job(1,[{ok:true,label:'Верхній індекс'}]),true);
 A.equal(engine.open(c,storage).s.jobs[1].best,100);
 A.equal(engine.open(c,storage).grade().p,90);
}
const modern={schema:2,jobs:[{}, {best:70,attempts:2,draft:{editor:encoded('pow')}}]};
A.equal(engine.open(c,{getItem:()=>JSON.stringify(modern)}).s.jobs[1].attempts,2);
console.log('Word exercise: historical mark preserved, new equation has independent attempts, existing valid attempts survive reload.');
