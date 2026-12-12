const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const cache=new Map();
let simulator={stage:0,errors:0,finished:false};
const ctx={window:{CyfroAcademy:{lessonStatus:()=>simulator}},state:{results:{}},localStorage:{getItem:k=>cache.get(k),setItem:(k,v)=>cache.set(k,v),removeItem:k=>cache.delete(k)}};
for(const f of ['lesson-content','lesson-workbook'])vm.runInNewContext(fs.readFileSync('5/'+f+'.js','utf8'),ctx);
const api=ctx.window.CyfroWorkbook,units=ctx.window.CyfroUnits;
const routes=[...Object.keys(units).filter(id=>id!=='networks'),...Array.from({length:8},(_,i)=>'city/'+(i+1))];
for(const id of routes){
 const s=api.get(id);
 assert(api.reading(id));assert.equal(api.grade(id).mark,1);
 for(const tab of [0,2,3,4]){s.tab=tab;const html=api.view(id);assert(html.includes('Практика 50%'));assert(html.includes('aria-current="page"'));assert(html.includes('із 5 розділів'));assert(!html.includes('undefined'));assert(!/Покроково|Промпти для ШІ|PPTX|lesson-figures/.test(html));}
 s.tab=1;assert(!api.reading(id));
}
const report=api.report();assert(report.includes('class="lw-report-grid"'));assert.equal((report.match(/class="lw-report-item"/g)||[]).length,routes.length);assert(!report.includes('class="lw-report-item" open'));
for(const u of Object.values(units)){
 const prompts=new Set();for(let i=0;i<12;i++){const q=api.question(u,i);assert.equal(new Set(q.choices).size,3);assert(q.choices[q.answer]);assert(q.prompt);assert(!prompts.has(q.prompt));prompts.add(q.prompt);}
}
const id='slide-studio',s=api.get(id),u=units[id];s.jobs[0].best=100;s.jobs[0].attempts=1;s.jobs[1].best=50;s.jobs[1].attempts=1;
simulator={stage:0,errors:0,finished:false};
s.answers=Array.from({length:12},(_,i)=>api.question(u,i).answer);
s.tab=4;
const pending=api.view(id);assert(pending.includes('Тест: 12 із 12 відповідей. Правильних відповідей: 12'));
assert(pending.includes('залишилося виконати: симулятор'));
assert(!pending.includes('виконай дві роботи, симулятор і тест'));
simulator={stage:3,errors:2,finished:true};
s.answers=Array.from({length:12},(_,i)=>{const a=api.question(u,i).answer;return i<9?a:(a+1)%3;});
const g=api.grade(id);assert.equal(g.p,75);assert.equal(g.s,80);assert.equal(g.t,75);assert.equal(g.pct,76);assert.equal(g.mark,9);assert(g.final);
const previous=JSON.parse(JSON.stringify(api.snapshot()));api.reset();api.restore(previous);assert.equal(api.grade(id).pct,76);
const legacy=Object.fromEntries(routes.slice(0,6).map((route,i)=>[route,{tab:i,seen:[0,1],jobs:[{choices:[0,0],attempts:1,best:90},{choices:[0,0],attempts:1,best:80}],answers:[0,1]}]));
api.restore(legacy);routes.slice(0,6).forEach((route,i)=>{assert.equal(api.get(route).tab,[0,0,1,2,3,4][i]);assert.equal(api.get(route).jobs[0].best,90);assert.equal(api.get(route).answers.length,2);});
api.restore(undefined);assert.equal(api.get(id).answers.length,0);
assert.equal(ctx.window.CyfroLessonFigures,undefined);
console.log('PASS: 18 routes, five sections, legacy tab migration and progress, distinct questions, NUSH result and backups.');
