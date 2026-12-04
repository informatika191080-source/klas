'use strict';
(() => {
 const $=id=>document.getElementById(id);
 const key='cyfropomich-preview/9/rain-lists-v1', visitKey='cyfropomich-preview/9/rain-lists-visited-v1';
 const menu=$('g9Menu'),toggle=$('g9MenuToggle');
 function closeMenu(){menu.classList.remove('is-open');toggle.setAttribute('aria-expanded','false');}
 toggle?.addEventListener('click',()=>{const open=menu.classList.toggle('is-open');toggle.setAttribute('aria-expanded',String(open));});
 document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&menu?.classList.contains('is-open')&&!$('g9Bip')?.open){closeMenu();toggle.focus();}
 });
 const dialog=$('g9Bip');
 const help={theory:'Почни з прикладу зі списком. Перший елемент має індекс 0.',sim:'Спочатку запусти код і прочитай вивід. Якщо є помилка, перевір указаний рядок.',practice:'Звір назви змінних із критеріями. Пробний запуск не змінює бал.',quiz:'Познач по одній відповіді на всі запитання, а тоді натисни «Перевірити тест».',progress:'У результаті видно три складники бала. Виконай пропущений етап або повтори тест.'};
 $('g9Help')?.addEventListener('click',()=>{
  if(document.querySelector('[data-mission]'))$('g9-bip-text').textContent=help[location.hash.slice(1)]||help.theory;
  if(dialog?.showModal)dialog.showModal();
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
   const target=count===3?'#progress':sim===0?'#sim':practice===null?'#practice':'#quiz';
   return {count,mark,started,target};
  }catch{return {count:0,mark:null,started:false,target:''};}
 }
 function show(){
  const x=load(),cta=$('grade9-cta');
  if(!cta)return;
  cta.textContent=x.count===3?'Повернутися до пригоди':x.started?'Продовжити пригоду':'Розпочати пригоду';
  cta.href='game.html'+(x.started?x.target:'');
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
