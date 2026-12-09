'use strict';
(() => {
 const G=window.CyfroPracticeGuide;
 const KEY = 'cyfropomich/9/practice04-lists-v1';
 const tasks = [
  {
   title:'4-1. Середня оцінка за тему',
   instruction:'Напиши програму, яка зчитує 8 цілих оцінок, зберігає їх у списку, виводить список і середнє та рахує, скільки оцінок строго більші за 7. Для запусків використовуй вигадані числа, без імен учнів.',
   plan:['Створи порожній список перед циклом. Зчитай і додай до нього всі 8 чисел.', 'Обчисли середнє арифметичне. Покажи результат із точністю до двох десяткових знаків.', 'Підрахуй оцінки, які більші за 7. Сімка до цього підрахунку не входить.'],
   start:'# 4-1. Опрацювання оцінок\n# Створи список і зчитай 8 оцінок.\n\n# Знайди середню та кількість оцінок, вищих за 7.\n\n# Виведи список, середню та кількість.\n',
   example:'Оцінки: [6, 8, 10, 7, 9, 5, 12, 7]\nСередня оцінка: 8.0\nКількість оцінок, вищих за 7: 4',
   dataHelp:'Введи 8 цілих чисел від 1 до 12. Розділяй їх пробілами або переносами рядка. Кожен input() одержить одне число.',
   hints:['Коли список створено всередині циклу, на наступному повторі він знову стає порожнім. Де створити його один раз?', 'Середнє: сума всіх елементів, поділена на їхню кількість. Які дві функції це дають?', 'Лічильник починається з нуля. Уяви список [7, 8]. Для якого значення умова «більше за 7» істинна?'],
   caseNames:['Змішані оцінки','Усі оцінки 7','Дробове середнє','Усі оцінки вищі за 7'],
   cases:[[6,8,10,7,9,5,12,7],[7,7,7,7,7,7,7,7],[6,7,8,8,9,10,11,12],[8,9,10,12,8,11,10,12]],
   rows:[['Введено і виведено всі 8 оцінок у тому самому порядку',2],['Правильно обчислено середню',2],['Правильно пораховано оцінки, строго вищі за 7',2]]
  },
  {
   title:'4-2. Результати бігу на 60 метрів',
   instruction:'Напиши програму, яка зчитує кількість учасників, їхні результати в секундах і попередній рекорд. Знайди найменший і найбільший час, порахуй учасників із найкращим часом і визнач, що сталося з рекордом.',
   plan:['Зчитай кількість учасників. Створи список і додай до нього стільки значень часу, скільки учасників.', 'Знайди найменший та найбільший час. Якщо найкращий час показали кілька учасників, порахуй усіх.', 'Порівняй найкращий час із попереднім рекордом: менше означає «оновлено», рівно означає «повторено», більше означає «не оновлено».'],
   start:'# 4-2. Результати бігу на 60 м\n# Зчитай кількість учасників і створи список результатів.\n\n# Знайди найкращий і найгірший час та кількість збігів із мінімумом.\n\n# Зчитай чинний рекорд і виведи висновок.\n',
   example:'Найкращий час: 9.8 с\nНайгірший час: 11.2 с\nКількість спортсменів з найкращим часом: 2\nРекорд закладу оновлено!',
   dataHelp:'Перше число: кількість учасників (від 1 до 30). Далі їхні додатні результати, останнє число: чинний рекорд. Розділяй числа пробілами або новими рядками. У дробах можна вводити кому або крапку.',
   hints:['Кількість введень залежить від n. У чому різниця між int для кількості та float для часу?', 'У бігу менше секунд означає кращий результат. Збільшуй лічильник для кожного результату, що дорівнює мінімуму.', 'Передбач три випадки. Якщо найкращий час дорівнює рекорду, це не новий рекорд.'],
   caseNames:['Новий рекорд; двоє найшвидших','Повторення рекорду','Рекорд не оновлено','Один учасник'],
   cases:[[5,9.8,10.1,9.8,11.2,10.5,9.9],[4,9.6,10.5,9.6,10.2,9.6],[3,11.9,11.8,12.2,10.9],[1,10.2,10.1]],
   rows:[['Зчитано кількість, час усіх учасників і рекорд',1],['Знайдено найкращий і найгірший час',2],['Пораховано всіх, хто показав найкращий час',1],['Розрізнено оновлення, повторення і неоновлення рекорду',2]]
  }
 ];
 const showInput = (index, values) => index === 0 ? values.join(' ') : [values[0], values.slice(1,-1).join(' '), values.at(-1)].join('\n');
 const blank = (task,i) => ({code:'',data:showInput(i,task.cases[0]),best:null,verified:0,preview:''});
 function load() {
  let s;
  try {s=JSON.parse(localStorage.getItem(KEY));} catch {}
  return tasks.map((t,i)=>{
   const q=s?.[i], d=blank(t,i);
   if(typeof q?.code==='string'&&q.code!==t.start)d.code=q.code.slice(0,16000);
   if(typeof q?.data==='string')d.data=q.data.slice(0,450);
   if(Number.isInteger(q?.best)&&q.best>=0&&q.best<=6)d.best=q.best;
   if(typeof q?.preview==='string')d.preview=q.preview.slice(0,6800);
   if(typeof q?.backup?.code==='string'){
    const code=q.backup.code.slice(0,16000);
    d.backup={code,verified:Math.min(Math.max(Number(q.backup.verified)||0,0),G.prefix(i,code)),preview:typeof q.backup.preview==='string'?q.backup.preview.slice(0,6800):''};
   }
   const fitted=G.prefix(i,d.code);
   d.verified=Number.isInteger(q?.verified)?Math.min(Math.max(q.verified,0),fitted):(d.best===6?fitted:0);
   return d;
  });
 }
 function save(drafts, index){
  try {
   const current=load(), d=drafts[index];
   const previous=current[index].best;
   if(previous!==null)d.best=Math.max(previous,d.best??0);
   current[index]=d;
   localStorage.setItem(KEY,JSON.stringify(current));
   return current;
  } catch {return null;}
 }
 const readInputs = (index, source) => {
  const tokens = source.trim().split(/\s+/).map(s=>s.replace(',','.'));
  const nums=tokens.map(Number), decimals=/^\d+(?:\.\d+)?$/;
  if(index===0) {
   if(tokens.length!==8||tokens.some((s,i)=>!/^\d+$/.test(s)||nums[i]<1||nums[i]>12)) throw Error('Потрібно рівно 8 цілих оцінок від 1 до 12.');
  } else {
   const n=nums[0];
   if(!/^\d+$/.test(tokens[0])||n<1||n>30||tokens.length!==n+2||tokens.slice(1).some((s,i)=>!decimals.test(s)||!Number.isFinite(nums[i+1])||nums[i+1]<=0)) throw Error('Перевір формат даних: кількість учасників, по одному додатному часу для кожного, а в кінці додатний час рекорду.');
  }
  return tokens;
 };
 function judge(index, data, result) {
  if(result.error)return tasks[index].rows.map(()=>false);
  const lines=result.output.trim().toLowerCase().split(/\r?\n/).map(s=>s.trim());
  const line = re => lines.find(s=>re.test(s))||'';
  const afterColon = s => s.slice(s.indexOf(':')+1).trim();
  const number = re => {
   const s=afterColon(line(re)).match(/^-?\d+(?:[.,]\d+)?(?=\s|$)/);
   return s?Number(s[0].replace(',','.')):NaN;
  };
  const near = (a,b,delta=1e-8) => Math.abs(a-b)<=delta;
  if(index===0){
   const printed=afterColon(line(/^оцінки\s*:/));
   const list=/^\[\s*(?:[0-9]+\s*,\s*)*[0-9]+\s*\]$/.test(printed)?printed.slice(1,-1).split(',').map(Number):[];
   return [
    result.read===8&&list.length===8&&list.every((n,i)=>n===data[i]),
    near(number(/^середня оцінка\s*:/),data.reduce((a,b)=>a+b,0)/8,0.00500001),
    number(/^кількість оцінок.*:/)===data.filter(x=>x>7).length
   ];
  }
  const times=data.slice(1,-1), best=Math.min(...times), worst=Math.max(...times), record=data.at(-1);
  const status=line(/^рекорд\s/u);
  const expected=best<record?'оновлено':best===record?'повторено':'не оновлено';
  const actual=status.match(/(?:не\s+оновлено|оновлено|повторено)(?=[!.\s]|$)/u)?.[0]?.replace(/\s+/g,' ');
  return [
   result.read===data.length,
   near(number(/^найкращий час\s*:/),best)&&near(number(/^(?:найгірший|найбільший) час\s*:/),worst),
   number(/^кількість (?:спортсменів|учасників).*:/)===times.filter(t=>t===best).length,
   actual===expected
  ];
 }
 window.CyfroPractice04={KEY,tasks,load,save,readInputs,showInput,judge};
})();
