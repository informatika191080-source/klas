'use strict';
const A=require('node:assert/strict');
global.window={};
require('../9/lesson08-content.js');
require('../9/lesson08-editor.js');
const E=window.CyfroWordEditor08;
const W=window.CyfroWord08;
const raw={
 tab:'home',symbols:'πΣ€∫≈∞§¼±',equation:true,bold:true,size:16,color:'7030A0',tokens:[
  {type:'frac',top:'3х + 7',bottom:'4'},
  {type:'eq'},
  {type:'pow',top:'(х – 3)',bottom:'2'}
 ]};
const preserved=E.restore('symbols-math',raw);
A.equal(preserved.tokens[0].top,'3х + 7');
A.deepEqual(E.problems('symbols-math',preserved),[],'visually equivalent Ukrainian keyboard input');
for(const [top1,top2] of [['3x + 7','(x - 3)'],['3x+7','(x−3)'],['(3х + 7)','(х ‑ 3)']]){
 const d=E.restore('symbols-math',raw);d.tokens[0].top=top1;d.tokens[2].top=top2;
 A.deepEqual(E.problems('symbols-math',d),[]);
}
const wrong=E.restore('symbols-math',raw);wrong.tokens[0].top='3х + 8';wrong.tokens[2].bottom='4';
A.match(E.problems('symbols-math',wrong)[0],/лівому чисельнику.*3x \+ 7/);
A.match(E.problems('symbols-math',wrong)[1],/верхньому індексі.*2/);
const legacy=E.restore('symbols-math',{...raw,tokens:[...raw.tokens.slice(0,2),{type:'frac',top:'х – 3',bottom:'2'}]});
A.equal(legacy.tokens[2].type,'frac','legacy authored structure is preserved without silently changing the learner draft');
A.match(E.problems('symbols-math',legacy)[0],/верхній індекс/);
const mixed=E.restore('symbols-math',raw);mixed.symbols=mixed.symbols.replace('Σ','σ');
A.match(E.problems('symbols-math',mixed)[0],/позиції 2.*Σ/);
const train={...E.fresh(),equation:true,tokens:[{type:'frac',top:'а + 1',bottom:'3'}]};
A.deepEqual(E.problems('train-math',train),[]);
console.log('Formula keyboard variants, restored drafts, actual errors and symbol distinctions verified.');
