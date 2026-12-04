'use strict';
(() => {
 const $=id=>document.getElementById(id), c=window.CyfroLesson01, A=window.CyfroAdventure;
 if(!c||!A)return;
 const host=$('adventure-header'); if(host)A.header(host,{page:host.dataset.page,portal:host.dataset.portal,grade:document.body.dataset.grade});
 if(!$('grade9-cta'))return;
 function show(){
  const a=A.open(c),{g,n,started,target}=a.snapshot(),cta=$('grade9-cta');
  cta.textContent=g.final?'Повернутися до пригоди':started?'Продовжити пригоду':'Розпочати пригоду';
  cta.href='game.html'+(started?'#'+target:'');
  const card=$('grade9-card');if(card){card.dataset.status=g.final?'complete':started?'active':'new';card.classList.toggle('is-complete',g.final);$('grade9-status').textContent=g.final?'✓ Пригоду завершено':started?'◐ Пригода триває':'✦ Нова пригода';$('grade9-meter').value=n;}
  $('grade9-card-count').textContent=n+' із 3 оцінюваних розділів';
  if($('g9Completed')){
   $('g9Completed').textContent=(g.final?'1':'0')+' із 1';
   $('g9LastScore').textContent=!g.has?'Ще немає':(g.final?'Підсумкова · ':'Поточна · ')+g.mark+' із 12';
   $('g9Next').textContent=g.final?'Усі три складники виконано.':started?A.pending(g):'Почни з теорії.';
   A.result($('adventure-result'),g,a.s,c);
  }
 }
 window.addEventListener('storage',show);window.addEventListener('pageshow',show);show();
})();