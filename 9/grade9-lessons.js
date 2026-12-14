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
   config:window.CyfroLesson02,skills:s=>[s.sim[0]||s.sim[2],s.jobs.some(j=>j.best!==null),s.sim[1],s.sim[0]]},
  {id:'03',number:3,url:'game.html?lesson=03',world:'install',title:window.CyfroLesson03.title,
   cover:'install-cover.svg',alt:'Пакет встановлення та список програм на екрані',
   description:'Установи навчальну копію Recuva, досліди засоби Windows і розрізни видалення ярлика та програми.',
   config:window.CyfroLesson03,skills:s=>[s.sim[1],s.jobs.some(j=>j.best!==null),s.sim[0]||s.sim[2],s.sim[2]]},
  {id:'04',number:4,url:'game.html?lesson=04',world:'accessibility',title:window.CyfroLesson04.title,
   cover:'access-cover.svg',alt:'Програвач із субтитрами, лупа та клавіатура',
   description:'Налаштуй читабельний інтерфейс, перевір клавіатурну навігацію і зроби доступними два шкільні оголошення.',
   config:window.CyfroLesson04,skills:s=>[s.sim[1],s.jobs.some(j=>j.best!==null),s.sim[0]||s.sim[2],false]},
  {id:'06',number:6,url:'game.html?lesson=06',world:'software-review',title:window.CyfroReview06.title,
   cover:'software-review-cover.svg',alt:'Контрольний список для перевірки програм і пристроїв',
   description:'Три заняття: повторення, шість практичних кейсів та підсумкова самоперевірка.',
   config:window.CyfroReview06,skills:s=>[s.sim[0],s.jobs.some(j=>j.best!==null),s.sim[2]||s.jobs[5].best!==null,s.sim[1]||s.jobs[4].best!==null]},
  {id:'07',number:7,url:'game.html?lesson=07',world:'text-documents',title:window.CyfroText07.title,topic:'Опрацювання текстів',
   description:'Досліди об’єкти документа, збережи копії в різних форматах і порівняй два файли в навчальному редакторі.',
   cover:'text-cover.svg',alt:'Ілюстрація редактора з абзацами й таблицею',
   config:window.CyfroText07,skills:s=>[s.sim[1],s.jobs.some(j=>j.best!==null),s.sim[2],false]},
  {id:'08',number:8,label:'8–9',url:'game.html?lesson=08',world:'word-lists-symbols',title:window.CyfroWord08.title,topic:'Опрацювання текстів',
   description:'Два заняття: оформи вкладений список, встав спеціальні символи та склади рівняння з дробами.',
   cover:'word-08-cover.svg',alt:'Аркуш із вкладеним списком, символом пі та дробом',
   config:window.CyfroWord08,skills:s=>[s.sim[0],s.jobs.some(j=>j.best!==null),s.sim[1]||s.sim[2],false]},
  {id:'20',number:20,url:'game.html?lesson=20',world:'sorting',title:window.CyfroLesson20.title,topic:'Алгоритми та програми',
   cover:'sorting-cover.svg',alt:'Чотири стовпчики чисел від більшого до меншого',
   description:'Упорядкуй числа методом вибору й методом обміну та запусти обидві програми Python.',
   config:window.CyfroLesson20,skills:s=>[s.sim.every(Boolean),s.jobs.some(j=>j.best!==null),s.sim[0],false]},
  {id:'21',number:21,url:'game.html?lesson=21',world:'search',title:window.CyfroLesson21.title,topic:'Алгоритми та програми',
   cover:'search-cover.svg',alt:'Лупа над індексами й числами списку',
   description:'Знайди збіги, встав число без порушення порядку й напиши програми Python. Урок розраховано на два заняття.',
   config:window.CyfroLesson21,skills:s=>[s.sim.every(Boolean),s.jobs.some(j=>j.best!==null),s.sim[0],false]}
 ];
 window.CyfroGrade9Lessons=lessons;
})();
