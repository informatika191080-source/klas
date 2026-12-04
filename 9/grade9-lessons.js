'use strict';
(() => {
 const lessons=[
  {id:'01',number:1,url:'game.html',world:'systems',title:'Інформаційні системи та програмне забезпечення',
   cover:'systems-cover.svg',alt:'Схема: люди, пристрої, програми й дані',
   description:'З’ясуй, як працюють інформаційні системи, і підбери програми для реальних завдань.',
   config:window.CyfroLesson01,skills:s=>[
    s.sim.slice(0,3).every(Boolean),s.jobs[0].best!==null,
    s.labDone[0]||(!s.legacySim&&s.sim[3]),s.labDone[1]||(!s.legacySim&&s.sim[4])]},
  {id:'02',number:2,url:'game.html?lesson=02',world:'os',title:window.CyfroLesson02.title,
   cover:'os-cover.svg',alt:'Схема зв’язку програми, операційної системи, драйвера й пристрою',
   description:'З’ясуй, як ОС керує пристроями, перевір сумісність редактора та склади паспорт ПК.',
   config:window.CyfroLesson02,skills:s=>[s.sim[0]||s.sim[2],s.jobs.some(j=>j.best!==null),s.sim[1],s.sim[0]]}
 ];
 window.CyfroGrade9Lessons=lessons;
})();
