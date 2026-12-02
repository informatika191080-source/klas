const fs = require('node:fs');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const cache = new Map();
const env = {window:{}, location:{hash:''}, localStorage:{
 getItem:key=>cache.get(key), setItem:(key,value)=>cache.set(key,value)
}};
for (const file of ['theory','academy']) vm.runInNewContext(fs.readFileSync('5/'+file+'.js','utf8'),env);
const theory=env.window.CyfroTheory;
const ids=env.window.CyfroAcademy.catalog().map(x=>x.id).concat(Array.from({length:8},(_,i)=>'city/'+(i+1)));
for(const id of ids){
 const cards=theory.topics[id].slice(1);
 assert(cards.length>=2);
 assert(theory.reading(id));
 for(let i=0;i<cards.length;i++){
  theory.restore({[id]:i});
  const page=theory.view(id);
  assert(page.includes(cards[i][0]));
  if(i===cards.length-1)assert(page.includes('Звірити міркування'));
 }
 theory.restore({[id]:cards.length}); assert(!theory.reading(id));
}
theory.reset();assert(ids.every(theory.reading));
console.log('All registered lessons and city missions have a theory sequence and self-check.');
