'use strict';
(() => {
 const $=id=>document.getElementById(id), c=window.CyfroLesson01, A=window.CyfroAdventure;
 if(!c||!A)return;
 const host=$('adventure-header'); if(host)A.header(host,{page:host.dataset.page,portal:host.dataset.portal,grade:document.body.dataset.grade});
 if(!$('grade9-cta'))return;
 function track(id,done,total){
  const meter=$(id);
  meter.setAttribute('aria-valuenow',done);
  meter.firstElementChild.style.width=(100*done/total)+'%';
 }
 function show(){
  const a=A.open(c),{g,n,started,target}=a.snapshot(),cta=$('grade9-cta');
  cta.textContent=g.final?'Повернутися до пригоди':started?'Продовжити пригоду':'Розпочати пригоду';
  cta.href='game.html'+(started?'#'+target:'');
  const card=$('grade9-card');if(card){card.dataset.status=g.final?'complete':started?'active':'new';card.classList.toggle('is-complete',g.final);$('grade9-status').textContent=g.final?'✓ Пригоду завершено':started?'◐ Пригода триває':'✦ Нова пригода';$('grade9-meter').value=n;}
  $('grade9-card-count').textContent=n+' із 3 оцінюваних розділів';
  if($('g9Completed')){
   const sims=Number(g.complete.sim),finished=Number(g.final);
   const practice=a.s.jobs.filter(job=>job.best!==null).length;
   $('g9Completed').textContent=finished+' із 1';
   $('g9SimCount').textContent=sims+' із 1';
   $('g9PracticeCount').textContent=practice+' із '+a.s.jobs.length;
   track('g9AdventureTrack',finished,1);
   track('g9SimTrack',sims,1);
   track('g9PracticeTrack',practice,a.s.jobs.length);
   const mark=$('g9LastScore');
   mark.textContent=!g.has?'Ще без оцінки':(g.final?'Підсумок: ':'Поки що: ')+g.mark+' із 12';
   mark.classList.toggle('is-final',g.final);
   $('g9Next').textContent=g.final?'Усі три складники виконано.':started?A.pending(g):'Почни з теорії.';
   $('g9LessonLink').href=cta.href;
   const heroAction=$('g9HeroAction');
   heroAction.textContent=started&&!g.final?'Продовжити пригоду':'До пригод';
   heroAction.href=started&&!g.final?cta.href:'./';
   $('g9FirstAchievement').textContent=g.final?'Здобуто! Є перша пригода з підсумковим балом.':'Пройди симулятор, тест і обидві практичні роботи, щоб завершити першу пригоду.';
   const skillStatus=[
    a.s.sim.slice(0,3).every(Boolean),a.s.jobs[0].best!==null,
    a.s.labDone[0]||(!a.s.legacySim&&a.s.sim[3]),a.s.labDone[1]||(!a.s.legacySim&&a.s.sim[4])
   ];
   ['g9SkillData','g9SkillCreate','g9SkillTools','g9SkillSafety'].forEach((id,i)=>{
    $(id).textContent=skillStatus[i]?'Є тренування':'Ще не виконано';
   });
   A.result($('adventure-result'),g,a.s,c);
  }
 }
 window.addEventListener('storage',show);window.addEventListener('pageshow',show);show();
})();