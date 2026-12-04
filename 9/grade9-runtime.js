'use strict';
// Shared Grade 9 scoring, navigation and section transitions.
window.CyfroGrade9Run=({A,c,app,save,dispatch})=>{
const $=id=>document.getElementById(id),s=app.s;
function score(){
 const g=app.grade();
 $('grade9-live-score').textContent=A.heading(g);
 ['sim','quiz','practice'].forEach((k,i)=>{$('g9-part-'+k).textContent=A.weights[k]+'% · '+A.value([g.s,g.t,g.p][i]);});
 $('g9-pending').textContent=A.pending(g);
 $('result-heading').textContent='Результат пригоди: '+(!g.has?'ще не оцінено':(g.final?'':'поточний ')+g.mark+' із 12 балів');
 $('result-success').hidden=!g.final;
 A.result($('adventure-result'),g,s,c);
 const done={theory:s.theory,...g.complete,progress:g.final};
 const count=Object.values(done).filter(Boolean).length;
 $('adventure-section-count').textContent='9 клас · '+count+' із 5 розділів';
 document.querySelectorAll('[data-route]').forEach((b,i)=>{b.textContent=(done[b.dataset.route]?'✓ ':'')+(i+1)+'. '+A.labels[b.dataset.route];});
}
function boot(){
function route(focus=false){
 const hash=location.hash.slice(1),id=A.routes.includes(hash)?hash:'theory';
 for(const r of A.routes)$(r).hidden=r!==id;
 document.querySelectorAll('button[data-route]').forEach(b=>{const current=b.dataset.route===id;b.classList.toggle('active',current);if(current)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');});
 if(focus)$(id).querySelector('h2').focus();
 s.opened=true;s.tab=id;if(id==='theory')s.theory=true;save();score();dispatch('stage',id);
}
document.querySelectorAll('button[data-route]').forEach(b=>b.addEventListener('click',()=>{if(location.hash==='#'+b.dataset.route)route(true);else location.hash=b.dataset.route;}));
window.addEventListener('hashchange',()=>route(true));A.quiz(app,c,$('quiz-body'),score,save);route();
}
return {score,boot};
};
