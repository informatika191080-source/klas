'use strict';
(() => {
 const $=id=>document.getElementById(id), A=window.CyfroAdventure;
 if(!A)return;
 const host=$('adventure-header');
 if(host)A.header(host,{page:host.dataset.page,portal:host.dataset.portal,grade:document.body.dataset.grade});
 const list=window.CyfroGrade9Lessons,first=$('grade9-card');
 const links=lesson=>lesson.url+(lesson.started?'#'+lesson.target:'');
 const caption=({g,started})=>g.final?'Повернутися до уроку':started?'Продовжити урок':'Розпочати урок';
 const make=(tag,t,p,cls)=>{const x=document.createElement(tag);if(t)x.textContent=t;if(cls)x.className=cls;if(p)p.append(x);return x;};
 const track=(id,label,done,total)=>{
  $(label).textContent=done+' із '+total;
  const meter=$(id);meter.setAttribute('aria-valuemax',total);meter.setAttribute('aria-valuenow',done);meter.firstElementChild.style.width=(total?100*done/total:0)+'%';
 };
 if(!list||(!first&&!$('g9Completed')))return;
 const cards=new Map();
 if(first)for(const lesson of list){
  const el=lesson===list[0]?first:first.cloneNode(true);
  if(el!==first){
   [el,...el.querySelectorAll('[id]')].forEach(x=>x.removeAttribute('id'));
   const heading=el.querySelector('.mission-name');heading.id='adventure-'+lesson.world;
   el.dataset.adventureCard=lesson.world;el.dataset.lessonNumber=lesson.number;el.setAttribute('aria-labelledby',heading.id);
   heading.textContent=lesson.title;
   el.querySelector('.card-topic').textContent='Урок №'+(lesson.label||lesson.number)+' · '+(lesson.topic||'Програмне забезпечення');
   el.querySelector('.mission-description').textContent=lesson.description;
   const img=el.querySelector('.adventure-cover-img');img.src=lesson.cover;img.alt=lesson.alt;
   first.parentElement.append(el);
  }
  cards.set(lesson.id,el);
 }
 function show(){
  const data=list.map(l=>{const a=A.open(l.config);return {...l,a,...a.snapshot()};});
  for(const l of data){
   const el=cards.get(l.id);if(!el)continue;
   el.dataset.status=l.g.final?'complete':l.started?'active':'new';
   el.classList.toggle('is-complete',l.g.final);
   el.querySelector('.card-status-pill').innerHTML=window.CyfroVisual.icon({complete:'check',active:'progress',new:'spark'}[el.dataset.status])+' '+({complete:'Урок завершено',active:'Урок триває',new:'Новий урок'}[el.dataset.status]);
   el.querySelector('.world-mission-token').innerHTML=window.CyfroVisual.icon(l.g.final?'check':'spark');
   el.querySelector('meter').value=l.n;el.querySelector('.card-progress span').textContent=l.n+' із 3 оцінюваних розділів';
   const a=el.querySelector('.adventure-card-button');a.href=links(l);a.textContent=caption(l);
  }
  if(!$('g9Completed'))return;
  const finished=data.filter(l=>l.g.final).length;
  track('g9AdventureTrack','g9Completed',finished,data.length);
  track('g9SimTrack','g9SimCount',data.filter(l=>l.g.complete.sim).length,data.length);
  track('g9PracticeTrack','g9PracticeCount',data.reduce((sum,l)=>sum+l.a.s.jobs.filter(j=>j.best!==null).length,0),data.reduce((sum,l)=>sum+l.a.s.jobs.length,0));
  const cur=data.find(l=>l.started&&!l.g.final)||data.find(l=>!l.g.final)||null;
  const hero=$('g9HeroAction');hero.href=cur?.started?links(cur):'./';hero.textContent=cur?.started?'Продовжити урок':'До уроків';
  const cta=$('grade9-cta');cta.href=cur?links(cur):'./';cta.textContent=cur?caption(cur):'До уроків';
  $('g9FirstAchievement').textContent=finished?'Здобуто! Є перший урок із підсумковим балом.':'Пройди симулятор, тест і всі залікові роботи одного уроку.';
  ['g9SkillData','g9SkillCreate','g9SkillTools','g9SkillSafety'].forEach((id,i)=>{
   $(id).textContent=data.some(l=>l.skills(l.a.s)[i])?'Є тренування':'Ще не виконано';
  });
  const container=$('g9LessonResults');const opened=new Set([...container.querySelectorAll('details[open]')].map(el=>el.dataset.lesson));
  container.replaceChildren();
  data.forEach(l=>{
   const p=make('article',null,container,'pupil-lesson');
   const h=make('h3',null,p);const a=make('a','Урок №'+(l.label||l.number)+' · '+l.title,h,'pupil-lesson-link');a.href=links(l);
   const mark=make('p',!l.g.has?'Ще без оцінки':(l.g.final?'Підсумок: ':'Поки що: ')+l.g.mark+' із 12',p,'pupil-mark');
   mark.classList.toggle('is-final',l.g.final);
   make('p',l.n+' із 3 оцінюваних розділів',p);
   const d=make('details',null,p,'lw-report-item');d.dataset.lesson=l.id;d.open=opened.has(l.id);
   const label=make('summary','Складники оцінки',d);
   make('span',' '+l.title,label,'pupil-sr-only');
   const s=l.a.s,g=l.g,completed=s.sim.filter(Boolean).length,jobs=s.jobs.filter(j=>j.best!==null).length;
   const body=make('div',null,d);
   body.innerHTML=window.CyfroVisual.scoreBreakdown({g,pending:g.pending,parts:{
    sim:{done:g.complete.sim,started:!!(completed||s.simErrors||s.simRunHints),detail:completed+' із '+l.config.length+' етапів виконано'},
    quiz:{done:g.complete.quiz,started:s.begun||g.answered>0,detail:g.answered+' із '+l.config.quiz.length+' відповідей · правильних: '+g.correct},
    practice:{done:g.complete.practice,started:jobs>0||s.jobs.some(j=>j.hint||Object.values(j.draft).some(v=>String(v).trim())),detail:jobs+' із '+s.jobs.length+' робіт перевірено'}
   }});
  });
 }
 window.addEventListener('storage',show);
 window.addEventListener('pageshow',show);show();
})();
