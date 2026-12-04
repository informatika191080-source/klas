/* Shared completion card for the pupil simulator in every grade. */
(() => {
 'use strict';
 const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 function markup({title,description,skills,retries=0,hints=0,grade9=false}){
  const controls=grade9?[
   '<a class="btn" href="#quiz" id="sim-trophy-quiz">До тесту →</a>',
   '<a class="btn secondary" href="./">До списку пригод</a>',
   '<button type="button" class="btn secondary" id="sim-replay">Пройти ще раз</button>'
  ]:[
   '<button type="button" class="btn" data-lw="tab3">До тесту →</button>',
   '<button type="button" class="btn secondary" data-academy-link="topics">До списку пригод</button>',
   '<button type="button" class="btn secondary" data-class-replay>Пройти ще раз</button>'
  ];
  return '<section class="mission-done sim-finish"><div class="sim-finish-medal" role="img" aria-label="Нагорода"></div>'+
   '<h2'+(grade9?' id="sim-trophy-title" tabindex="-1"':'')+'>'+escape(title)+'</h2><p>'+escape(description)+'</p>'+
   '<div class="class-summary">'+skills.map(([name,detail])=>'<div><strong>'+escape(name)+'</strong><span>'+escape(detail)+'</span></div>').join('')+'</div>'+
   '<p>Повторні перевірки: <span'+(grade9?' id="sim-retry-count"':'')+'>'+escape(retries)+'</span> · підказки: <span'+(grade9?' id="sim-hint-count"':'')+'>'+escape(hints)+'</span></p>'+
   '<nav class="foot" aria-label="Після симулятора">'+controls.join('')+'</nav></section>';
 }
 window.CyfroSimFinish={markup};
})();
