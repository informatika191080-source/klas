'use strict';
window.CyfroSearchTasks=[
 {
  "title": "3.3.1 · Найнижча оцінка",
  "statement": "Зчитай вигадані цілі оцінки й упорядкуй їх методом вибору від більшої до меншої. Виведи список, найнижчу оцінку й кількість її входжень. Якщо список порожній, повідом про це.",
  "sample": "8 5 9 3 5 3",
  "cases": [
   "12 2 10 2 12",
   "7 7 7",
   ""
  ],
  "file": "завдання 3.3.1.py",
  "multi": false,
  "bonus": false,
  "source": "a = list(map(int, input(\"Оцінки через пропуск: \").split()))\nif len(a) == 0:\n    print(\"Список оцінок порожній\")\nelse:\n    n = len(a)\n    for i in range(n - 1):\n        m = max(a[i:])\n        ind = a.index(m, i)\n        a[i], a[ind] = a[ind], a[i]\n    print(\"Відсортовані оцінки:\", a)\n    lowest = a[-1]\n    k = a.count(lowest)\n    print(\"Найнижча оцінка:\", lowest)\n    print(\"Кількість учнів:\", k)",
  "expected": [
   "Відсортовані оцінки: [9, 8, 5, 5, 3, 3]\nНайнижча оцінка: 3\nКількість учнів: 2",
   "Відсортовані оцінки: [12, 12, 10, 2, 2]\nНайнижча оцінка: 2\nКількість учнів: 2",
   "Відсортовані оцінки: [7, 7, 7]\nНайнижча оцінка: 7\nКількість учнів: 3",
   "Список оцінок порожній"
  ]
 },
 {
  "title": "3.3.2 · Найчастіше число",
  "statement": "Зчитай непорожній або порожній упорядкований список цілих чисел. Знайди найчастіше число й кількість його появ. При однаковій частоті залиш перше з таких чисел. Якщо список порожній, повідом про це.",
  "sample": "1 1 2 2 2 3 3",
  "cases": [
   "-4 -4 2 2",
   "7",
   ""
  ],
  "file": "завдання 3.3.2.py",
  "multi": false,
  "bonus": false,
  "source": "a = list(map(int, input(\"Уведіть відсортовані числа через пропуск: \").split()))\nif len(a) == 0:\n    print(\"Список порожній\")\nelse:\n    max_count = 0\n    number = a[0]\n    for x in a:\n        k = a.count(x)\n        if k > max_count:\n            max_count = k\n            number = x\n    print(\"Список:\", a)\n    print(\"Найчастіше трапляється число:\", number)\n    print(\"Кількість повторень:\", max_count)",
  "expected": [
   "Список: [1, 1, 2, 2, 2, 3, 3]\nНайчастіше трапляється число: 2\nКількість повторень: 3",
   "Список: [-4, -4, 2, 2]\nНайчастіше трапляється число: -4\nКількість повторень: 2",
   "Список: [7]\nНайчастіше трапляється число: 7\nКількість повторень: 1",
   "Список порожній"
  ]
 },
 {
  "title": "3.3.3 · Різні значення",
  "statement": "Зчитай цілі числа. Впорядкуй їх методом sort(), а потім підрахуй різні значення, порівнюючи сусідів. Виведи впорядкований список і кількість різних значень. Для порожнього списку відповідь 0.",
  "sample": "1 2 4 1 2",
  "cases": [
   "4 4 4",
   "-3 -3 0 1",
   ""
  ],
  "file": "завдання 3.3.3.py",
  "multi": false,
  "bonus": false,
  "source": "a = list(map(int, input(\"Числа через пропуск: \").split()))\na.sort()\nn = len(a)\nk = 0\nfor i in range(n):\n    if i == 0 or a[i] != a[i - 1]:\n        k += 1\nprint(\"Відсортований список:\", a)\nprint(\"Кількість різних значень:\", k)",
  "expected": [
   "Відсортований список: [1, 1, 2, 2, 4]\nКількість різних значень: 3",
   "Відсортований список: [4, 4, 4]\nКількість різних значень: 1",
   "Відсортований список: [-3, -3, 0, 1]\nКількість різних значень: 3",
   "Відсортований список: []\nКількість різних значень: 0"
  ]
 },
 {
  "title": "3.3.4 · П’ять учасників бігу",
  "statement": "Зчитай п’ять вигаданих прізвищ і відповідний час (кожне значення з нового рядка). Використай два списки. Упорядкуй пари методом обміну від найменшого часу; при рівності збережи порядок введення. Виведи місце, прізвище й час.",
  "sample": "Орлик\n14.5\nСокіл\n13.8\nЛис\n14.1\nСова\n13.8\nКлен\n15.2",
  "cases": [
   "А\n9.5\nБ\n8.5\nВ\n10.5\nГ\n8.5\nД\n11.5",
   "А\n13.1\nБ\n13.2\nВ\n13.3\nГ\n13.4\nД\n13.5"
  ],
  "file": "завдання 3.3.4.py",
  "multi": true,
  "bonus": true,
  "source": "names = []\ntimes = []\nfor i in range(5):\n    name = input(\"Прізвище учасника: \")\n    t = float(input(\"Час бігу (с): \"))\n    names.append(name)\n    times.append(t)\n\nn = len(times)\nfor i in range(n - 1):\n    for j in range(n - 1 - i):\n        if times[j] > times[j + 1]:\n            times[j], times[j + 1] = times[j + 1], times[j]\n            names[j], names[j + 1] = names[j + 1], names[j]\nprint(\"Результати змагань:\")\nfor i in range(n):\n    print(i + 1, names[i], times[i], \"с\")",
  "expected": [
   "Результати змагань:\n1 Сокіл 13.8 с\n2 Сова 13.8 с\n3 Лис 14.1 с\n4 Орлик 14.5 с\n5 Клен 15.2 с",
   "Результати змагань:\n1 Б 8.5 с\n2 Г 8.5 с\n3 А 9.5 с\n4 В 10.5 с\n5 Д 11.5 с",
   "Результати змагань:\n1 А 13.1 с\n2 Б 13.2 с\n3 В 13.3 с\n4 Г 13.4 с\n5 Д 13.5 с"
  ]
 },
 {
  "title": "3.3.5 · Дострокове завершення обміну",
  "statement": "Зчитай цілі числа й упорядкуй їх за зростанням методом обміну. Після повного проходу без жодної перестановки припини зовнішній цикл командою break. Виведи впорядкований список.",
  "sample": "4 1 3 2 5",
  "cases": [
   "1 2 3 4 5",
   "4 4 1",
   ""
  ],
  "file": "завдання 3.3.5.py",
  "multi": false,
  "bonus": true,
  "source": "a = list(map(int, input(\"Уведіть числа: \").split()))\n\nn = len(a)\n\nfor i in range(n - 1):\n    f = False\n\n    for j in range(n - 1 - i):\n        if a[j] > a[j + 1]:\n            a[j], a[j + 1] = a[j + 1], a[j]\n            f = True\n\n    if f == False:\n        break\n\nprint(\"Відсортований список:\", a)",
  "expected": [
   "Відсортований список: [1, 2, 3, 4, 5]",
   "Відсортований список: [1, 2, 3, 4, 5]",
   "Відсортований список: [1, 4, 4]",
   "Відсортований список: []"
  ]
 },
 {
  "title": "3.3.6 · Вибір без зайвих обмінів",
  "statement": "Зчитай цілі числа. Упорядкуй їх за зростанням методом вибору. Обмінюй елементи лише тоді, коли індекс мінімуму відрізняється від початку невпорядкованої частини.",
  "sample": "8 2 6 2 9",
  "cases": [
   "1 2 3 4",
   "7 7 -2",
   ""
  ],
  "file": "завдання 3.3.6.py",
  "multi": false,
  "bonus": true,
  "source": "a = list(map(int, input(\"Уведіть числа: \").split()))\n\nn = len(a)\n\nfor i in range(n - 1):\n    m = min(a[i:])\n    ind = a.index(m, i)\n\n    if ind != i:\n        a[i], a[ind] = a[ind], a[i]\n\nprint(\"Відсортований список:\", a)",
  "expected": [
   "Відсортований список: [2, 2, 6, 8, 9]",
   "Відсортований список: [1, 2, 3, 4]",
   "Відсортований список: [-2, 7, 7]",
   "Відсортований список: []"
  ]
 }
];
'use strict';
window.CyfroSearchPractice=s=>{
const guide=window.CyfroLineExplanations;
const titles={
 'a = list':'Створи список із введених чисел',
 'if len(a)':'Перевір, чи список порожній',
 'a.sort()':'Відсортуй список за зростанням',
 'n = len':'Визнач кількість елементів',
 'lowest =':'Візьми останню, найнижчу оцінку',
 'm = min':'Знайди мінімум у невпорядкованій частині',
 'm = max':'Знайди максимум у невпорядкованій частині',
 'ind =':'Знайди індекс вибраного значення',
 'k = a.count':'Підрахуй повторення значення',
 'if i == 0 or':'Зарахуй перший елемент або відмінного сусіда',
 'k +=':'Збільш лічильник на одиницю',
 'for j':'Перебери пари сусідів',
 'for i':'Почни цикл за індексами',
 'for x':'Перебери значення списку',
 'else:':'Опиши випадок непорожнього списку',
 'break':'Зупини цикл',
 'print(':'Виведи повідомлення або результат',
 'if ':'Перевір умову'
};
function stepFor(line,task) {
 const clean=line.trim(), indent=line.length-line.trimStart().length;
 const labels=[
  {a:'список оцінок',n:'кількість оцінок у списку',k:'кількість входжень найнижчої оцінки'},
  {k:'кількість входжень поточного числа',x:'поточне число, повторення якого рахуємо'},
  {n:'кількість елементів списку',i:'індекс поточного числа',k:'кількість різних значень'},
  {n:'кількість учасників'},
  {n:'кількість чисел у списку',i:'лічильник зовнішніх проходів'},
  {n:'кількість чисел у списку',i:'індекс початку невпорядкованої частини'}
 ][task];
 const context=clean.includes('names[j],')?'Перестав прізвища з тими самими індексами, що й час, щоб не розірвати пари.':
  clean.includes('times[j] >')?'За однакового часу обміну немає: початковий порядок учасників зберігається.':
  clean.includes('if k > max_count')?'За однакової частоти не оновлюй максимум: так збережеться перше число.':
  clean==='if f == False:'?'Якщо за весь прохід нічого не помінялося, список уже впорядкований.':
  clean==='if ind != i:'?'Якщо мінімум уже на першій вільній позиції, обмін не потрібен.':
  clean==='if i == 0 or a[i] != a[i - 1]:'?'Першому числу не потрібен лівий сусід. Для решти перевір, чи число відрізняється від сусіда.':
  clean.startsWith('a = list')?'Метод split() повертає фрагменти тексту. Не забудь закрити окремо виклики типів map() і list().':
  clean.endsWith(':')?'Після заголовка постав двокрапку, а тіло почни з додаткових чотирьох пробілів.':
  'Звір знаки, дужки й відступ з поясненням цього кроку.';
 const title=clean.includes('],')&&clean.includes(' = ')?'Поміняй елементи місцями':
  Object.entries(titles).find(([start])=>clean.startsWith(start))?.[1]||
  (clean.includes(' = ')?'Запиши значення у змінну '+clean.split(' = ')[0]:'Додай значення до списку');
 return [title,indent,line,guide.points(line,labels),context];
}
const tasks=window.CyfroSearchTasks.map((t,i)=>({...t,steps:t.source.split('\n').filter(x=>x.trim()&&!x.trimStart().startsWith('#')).map(line=>stepFor(line,i))}));
function numbers(x){return x.trim()?x.trim().split(/\s+/).map(Number):[];}
const valid=(t,x)=>{
 if(t.multi){const a=x.trim().split(/\r?\n/);return a.length===10&&a.every((v,i)=>i%2===0?v.trim().length>0:/^\d+(?:\.\d+)?$/.test(v)&&Number(v)>0&&Number.isFinite(Number(v)));}
 const tokens=x.trim()?x.trim().split(/\s+/):[];
 return tokens.length<=36&&tokens.every(v=>/^-?\d+$/.test(v)&&Math.abs(Number(v))<=10000)&&(t===tasks[0]?tokens.every(v=>Number(v)>=1&&Number(v)<=12):true)&&(t===tasks[1]?numbers(x).every((v,k,a)=>k===0||a[k-1]<=v):true);
};
const normal=s=>s.trim().replace(/\r/g,'').replace(/[ \t]+/g,' ').replace(/ *\n */g,'\n').replace(/(\d)\.0(?=\D|$)/g,'$1');
function expect(i,x){
 const a=numbers(x),list=v=>'['+v.join(', ')+']';
 if(i===0){a.sort((a,b)=>b-a);const last=a.at(-1);return a.length?'Відсортовані оцінки: '+list(a)+'\nНайнижча оцінка: '+last+'\nКількість учнів: '+a.filter(v=>v===last).length:'Список оцінок порожній';}
 if(i===1){if(!a.length)return 'Список порожній';let b=a[0],max=0;for(const v of a){const k=a.filter(z=>z===v).length;if(k>max){b=v;max=k;}}return 'Список: '+list(a)+'\nНайчастіше трапляється число: '+b+'\nКількість повторень: '+max;}
 if(i===2){a.sort((a,b)=>a-b);return 'Відсортований список: '+list(a)+'\nКількість різних значень: '+new Set(a).size;}
 if(i===3){const z=x.split(/\r?\n/),records=[];for(let k=0;k<z.length;k+=2)records.push([z[k],Number(z[k+1])]);records.sort((a,b)=>a[1]-b[1]);return 'Результати змагань:\n'+records.map(([name,time],k)=>(k+1)+' '+name+' '+time+' с').join('\n');}
 return 'Відсортований список: '+list(a.sort((a,b)=>a-b));
}
function resultValues(i,output){
 const text=normal(output);
 if(i===3)return text.split('\n').filter(x=>/^\d+ /.test(x)).join('\n');
 if(/порожн/i.test(text)&&!/\[/.test(text))return 'EMPTY';
 return text.split('\n').map(l=>l.includes(':')?l.slice(l.lastIndexOf(':')+1).trim():l.trim()).join('\n');
}
const correct=(i,x,r)=>!!r&&!r.error&&r.read===(i===3?10:1)&&resultValues(i,r.output)===resultValues(i,expect(i,x));
s.scenario??={};s.scenario.searchBonus??={};
const bonus=i=>s.scenario.searchBonus[i]??=( {draft:{},best:null,attempts:0,hint:false,feedback:[]} );
return {tasks,bonus,valid,correct,invalid:t=>t.multi?'Введи рівно п’ять пар: вигадане прізвище та додатний час. Розділяй значення новим рядком; у дробах використовуй крапку.':t===tasks[0]?'Введи цілі оцінки від 1 до 12 через пропуск або залиш поле порожнім.':t===tasks[1]?'Введи цілі числа у порядку неспадання або залиш поле порожнім.':'Введи до 36 цілих чисел через пропуск або залиш поле порожнім.'};
};
