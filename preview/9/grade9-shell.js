'use strict';
(() => {
 const $=id=>document.getElementById(id);
 const key='cyfropomich-preview/9/rain-lists-v1', visitKey='cyfropomich-preview/9/rain-lists-visited-v1';
 const toggle=$('g9MenuToggle'),header=toggle?.closest('header');
 function closeMenu(){header.dataset.menuOpen='false';toggle.setAttribute('aria-expanded','false');}
 toggle?.addEventListener('click',()=>{const open=header.dataset.menuOpen!=='true';header.dataset.menuOpen=String(open);toggle.setAttribute('aria-expanded',String(open));});
 document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&header?.dataset.menuOpen==='true'&&!window.CyfroBip9?.isOpen()){closeMenu();toggle.focus();}
 });
 const booleanArray=(arr,n)=>Array.isArray(arr)&&arr.length===n&&arr.every(x=>typeof x==='boolean');
 // Reads the existing pilot save without writing or converting its assessment data.
 function load(){
  try{
   const raw=JSON.parse(localStorage.getItem(key)||'null')||{};
   const sim=Array.from({length:3},(_,i)=>raw.sim?.[i]===true).filter(Boolean).length;
   const practice=booleanArray(raw.practice,4)?raw.practice.filter(Boolean).length:null;
   const quiz=booleanArray(raw.quiz,4)?raw.quiz.filter(Boolean).length:null;
   const count=Number(sim>0)+Number(practice!==null)+Number(quiz!==null);
   const mark=count===3?Math.max(1,Math.round((sim/3*20+practice/4*50+quiz/4*30)/100*12)):null;
   const started=count>0||localStorage.getItem(visitKey)==='1'||Boolean(raw.code?.trim?.()||raw.drafts?.some?.(x=>x?.trim?.())||raw.answers?.some?.(Number.isInteger));
   const target=count===3?'#progress':sim===0?'#sim':quiz===null&&!raw.code?.trim?.()&&practice===null?'#quiz':practice===null?'#practice':'#quiz';
   return {count,mark,started,target};
  }catch{return {count:0,mark:null,started:false,target:''};}
 }
 function show(){
  const x=load(),cta=$('grade9-cta');
  if(!cta)return;
  cta.textContent=x.count===3?'Повернутися до пригоди':x.started?'Продовжити пригоду':'Розпочати пригоду';
  cta.href='game.html'+(x.started?x.target:'');
  const card=$('grade9-card');if(card){card.dataset.status=x.count===3?'complete':x.started?'active':'new';card.classList.toggle('is-complete',x.count===3);$('grade9-status').textContent=x.count===3?'✓ Пригоду завершено':x.started?'◐ Пригода триває':'✦ Нова пригода';$('grade9-meter').value=x.count;}
  $('grade9-card-count').textContent=x.count+' із 3 оцінюваних розділів';
  if($('g9Completed')){
   $('g9Completed').textContent=(x.count===3?'1':'0')+' із 1';
   $('g9LastScore').textContent=x.mark===null?'Ще немає':x.mark+' із 12';
   $('g9Next').textContent=x.count===3?'Відкрий результат і переглянь, що можна покращити.':x.started?'Повернися до незавершеного етапу.':'Почни з теорії.';
  }
 }
 if(document.querySelector('[data-mission]'))try{localStorage.setItem(visitKey,'1');}catch{}
 window.addEventListener('storage',show);window.addEventListener('pageshow',show);show();
})();
