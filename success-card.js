/* One confirmed-answer card for every lesson and class. */
(() => {
 'use strict';
 function create({role='bayt',title='Правильно!',text='',nextLabel='Далі →'}={}){
  if(!['bayt','pixel','kiber'].includes(role))role='bayt';
  const box=document.createElement('section');
  box.className='success-card';box.id='success-card';box.setAttribute('role','region');box.setAttribute('aria-label','Правильне рішення');
  box.innerHTML='<div class="success-hero" aria-hidden="true"></div><div class="success-copy"><span class="success-kicker"></span><h2></h2><p></p></div><button type="button" class="btn success-next" data-success-next></button><div class="success-sparks" aria-hidden="true">✦ <i>✧</i> ✦ <b>✧</b></div>';
  box.querySelector('.success-hero').innerHTML=window.CyfroVisual.character(role,'celebrate');
  box.querySelector('.success-kicker').textContent=({bayt:'БАЙТ',pixel:'ПІКСЕЛЬ',kiber:'КІБЕР'})[role]+' · ВІДПОВІДЬ ПЕРЕВІРЕНО';
  box.querySelector('h2').textContent=title;box.querySelector('p').textContent=text;box.querySelector('button').textContent=nextLabel;
  return box;
 }
 window.CyfroSuccessCard={create};
})();
