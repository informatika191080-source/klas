'use strict';
// Shared Grade 9 scoring, navigation and section transitions.
window.CyfroGrade9Run=({A,c,app,save,dispatch})=>{
const $=id=>document.getElementById(id),s=app.s;
const lesson=document.documentElement.dataset.grade9Lesson||'01';
const label=lesson==='08'?'8–9':String(Number(lesson));
function score(){
 const g=app.grade();
 $('grade9-live-score').textContent=A.heading(g);
 ['sim','quiz','practice'].forEach((k,i)=>{$('g9-part-'+k).textContent=A.weights[k]+'% · '+A.value([g.s,g.t,g.p][i]);});
 $('g9-pending').textContent=A.pending(g);
 $('result-heading').textContent='Результат уроку: '+(!g.has?'ще не оцінено':(g.final?'':'поточний ')+g.mark+' із 12 балів');
 $('result-success').hidden=!g.final;
 A.result($('adventure-result'),g,s,c);
 window.CyfroStudentResult?.mount($('result-heading'),{key:c.key,title:c.title||document.querySelector('main h1')?.textContent.trim(),
  score:!g.has?'Ще не оцінено':(g.final?'Підсумкова':'Поточна')+' оцінка: '+g.mark+' із 12'});

 const done={theory:s.theory,...g.complete,progress:g.final};
 const count=Object.values(done).filter(Boolean).length;
 $('adventure-section-count').textContent='9 клас · Урок №'+label+' · '+count+' із 5 розділів';
 document.querySelectorAll('[data-route]').forEach((b,i)=>{b.textContent=(done[b.dataset.route]?'✓ ':'')+(i+1)+'. '+A.labels[b.dataset.route];});
}
function boot(){
 // Older versions checked theory on opening it. Never touch graded sections;
 // correct the old badge when there is no record of assessed work.
 if(!s.theoryConfirmed){
  if(!app.grade().has)s.theory=false;
  s.theoryConfirmed=true;
 }
 const theoryHost=$('theory-reference'),lastCard=theoryHost.querySelectorAll('[data-theory-card]').length-1;
 function checkTheory(){
  if(!$('theory').hidden&&lastCard>=0&&s.theoryPage===lastCard&&!s.theory){
   s.theory=true;save();score();
  }
 }
 $('theory-pager').addEventListener('click',checkTheory);
$('reset-adventure').addEventListener('click',()=>{
 const title=c.title||document.querySelector('main h1')?.textContent.trim()||'цей урок';
 if(!window.confirm('Скинути результат уроку «'+title+'»? Бали, відповіді, чернетки й поступ цього уроку буде стерто. Інші уроки не зміняться.'))return;
 const before=new Map();
 try{
  for(const key of new Set([c.key,c.oldKey].filter(Boolean)))before.set(key,localStorage.getItem(key));
  for(const key of before.keys())localStorage.removeItem(key);
 }catch{
  for(const [key,value] of before)try{if(value===null)localStorage.removeItem(key);else localStorage.setItem(key,value);}catch{}
  const out=$('reset-adventure-error');out.textContent='Не вдалося скинути результат. Спробуй ще раз.';out.hidden=false;
  return;
 }
 history.replaceState(null,'','#theory');location.reload();
});
function route(focus=false){
 const hash=location.hash.slice(1),id=A.routes.includes(hash)?hash:'theory';
 for(const r of A.routes)$(r).hidden=r!==id;
 document.querySelectorAll('button[data-route]').forEach(b=>{const current=b.dataset.route===id;b.classList.toggle('active',current);if(current)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');});
 if(focus)$(id).querySelector('h2').focus();
 s.opened=true;s.tab=id;checkTheory();save();score();dispatch('stage',id);
}
document.querySelectorAll('button[data-route]').forEach(b=>b.addEventListener('click',()=>{if(location.hash==='#'+b.dataset.route)route(true);else location.hash=b.dataset.route;}));
window.addEventListener('hashchange',()=>route(true));A.quiz(app,c,$('quiz-body'),score,save);route();
}
return {score,boot};
};
