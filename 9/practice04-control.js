'use strict';
(() => {
 // The six prompts follow the accompanying teacher’s sheet for Practical Work 4.
 const quiz=[
  {prompt:'Як створити список із числовими значеннями в Python?',choices:['a = (5, 8, 10)','a = [5, 8, 10]','a = "5, 8, 10"','a = {5, 8, 10}'],answer:1,explain:'Елементи списку записуємо у квадратних дужках і відокремлюємо комами. У цьому прикладі всі три елементи є числами.'},
  {prompt:'Як звернутися до певного елемента списку за його індексом?',choices:['a(i)','a.i','a[i]','a{i}'],answer:2,explain:'Індекс пишемо в квадратних дужках після імені списку. Перший елемент має індекс 0: a[0].'},
  {prompt:'Який цикл зручно використати для перебору елементів списку?',choices:['for x in a:','if x in a:','for x = a:','while a:'],answer:0,explain:'У циклі for x in a: змінна x по черзі отримує кожне значення зі списку a.'},
  {prompt:'Чим відрізняється перебір за значеннями від перебору за індексами?',choices:['Перебір за значеннями можливий лише для чисел.','Перебір за індексами завжди починається з 1.','Ці способи нічим не відрізняються.','За значеннями отримуємо самі елементи; за індексами отримуємо їхні позиції.'],answer:3,explain:'У for x in a змінна x отримує значення. У for i in range(len(a)) змінна i отримує індекс, а a[i] дає елемент за цим індексом.'},
  {prompt:'Як обчислити суму елементів числового списку a?',choices:['len(a)','sum(a)','max(a)','a.append()'],answer:1,explain:'Функція sum() додає числові елементи. Наприклад, для списку [4, 6, 10] виклик sum(a) поверне 20.'},
  {prompt:'Для чого під час опрацювання списків використовують умовний оператор if?',choices:['Щоб автоматично відсортувати елементи.','Щоб створити новий порожній список.','Щоб виконати певну дію лише тоді, коли умова істинна.','Щоб знайти довжину списку без умов.'],answer:2,explain:'Умова визначає, чи виконувати команди у тілі if. Наприклад, збільшувати лічильник лише для оцінок, строго вищих за 7.'}
 ];
 const key='cyfropomich/9/practice04-lists-v1:control';
 function loadReady(legacyOpen=false){
  let raw;
  try{raw=JSON.parse(localStorage.getItem(key));}catch{}
  const answers=[];
  if(Array.isArray(raw?.answers))for(let i=0;i<Math.min(raw.answers.length,quiz.length);i++){
   const n=raw.answers[i];if(!Number.isInteger(n)||n<0||n>=quiz[i].choices.length)break;
   answers.push(n);
  }
  return {answers,begun:answers.length>0||raw?.begun===true,quizReview:answers.length>0&&raw?.quizReview===true,
   legacyOpen:typeof raw?.legacyOpen==='boolean'?raw.legacyOpen:legacyOpen,
   best:Number.isInteger(raw?.best)&&raw.best>=0&&raw.best<=quiz.length?raw.best:null};
 }
 const complete=s=>s.answers.length===quiz.length&&!s.quizReview;
 const correct=s=>s.answers.reduce((n,a,i)=>n+Number(a===quiz[i].answer),0);
 function connected(host,legacyOpen,onUpdate){
  const s=loadReady(legacyOpen);
  const grade=()=>({correct:correct(s)});
  function save(){
   const previous=loadReady().best;
   if(previous!==null)s.best=Math.max(s.best??0,previous);
   if(complete(s))s.best=Math.max(s.best??0,correct(s));
   try{localStorage.setItem(key,JSON.stringify(s));}catch{}
   onUpdate();
  }
  function render(){
   window.CyfroAdventure.quiz({s,grade},{quiz},host,()=>{},save,{
    title:'Контрольні питання',intro:'Дай відповідь на шість запитань перед практичною роботою. Після кожного запитання побачиш пояснення. Самоперевірка зберігається окремо від оцінки за дві програми.',
    begin:'Розпочати →',completed:'Контрольні питання пройдено',finish:'Переглянути підсумок →'
   });
  }
  function reset(){s.answers=[];s.begun=false;s.quizReview=false;s.legacyOpen=false;save();render();}
  function download(){
   if(!complete(s))return;
   const body=['Практична робота № 4 «Опрацювання списків»','Контрольні питання: '+correct(s)+' із '+quiz.length+' правильних відповідей','',...quiz.flatMap((q,i)=>[(i+1)+'. '+q.prompt,'Моя відповідь: '+q.choices[s.answers[i]],''])].join('\n');
   const a=document.createElement('a'),url=URL.createObjectURL(new Blob([body],{type:'text/plain;charset=utf-8'}));
   a.href=url;a.download='Практична 4. Контрольні питання.txt';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),3000);
  }
  render();
  return {s,reset,download,resumeDraft(){s.legacyOpen=true;save();}};
 }
 window.CyfroPractice04Control={quiz,connected,complete,correct,loadReady,key};
})();
