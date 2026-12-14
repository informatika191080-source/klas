'use strict';
const A=require('node:assert/strict');
global.window={};
for(const name of ['python-line-explanations','practice04-guide','lesson20-guide','lesson21-guide']) require('../9/'+name+'.js');
const {points}=window.CyfroLineExplanations;
const practical=window.CyfroPracticeGuide;
const sorting=window.CyfroSortingGuide;
const search=window.CyfroSearchPractice({}).tasks;
const groups=[
 ...practical.sets.map((rows,i)=>rows.map(row=>practical.points(row,i))),
 ...sorting.map(rows=>rows.map(row=>row[3])),
 ...search.map(task=>task.steps.map(row=>row[3]))
];
A.deepEqual(groups.map(rows=>rows.length),[12,21,9,9,14,14,9,16,11,8]);
for(const list of groups.flat()){
 A(list.length>=2);
 A(list.some(point=>point.includes('**')));
 A(list.every(point=>!point.includes('undefined')&&!point.includes('частина виразу')));
}
for(const rows of [sorting[0][0][3],sorting[1][0][3],search[0].steps[0][3],search[1].steps[0][3]]){
 A.equal(rows.length,6);
 A(rows[0].includes('змінну `a`')&&rows[0].includes('оператор присвоєння'));
 A(rows[1].includes('вбудованого типу даних')&&rows[1].includes('**`list`**'));
 A(rows[2].includes('вбудованого типу ітератора')&&rows[2].includes('без дужок'));
 A.match(rows[3],/функції.*input\(\).*лапками.*закривальну круглу дужку/);
 A.match(rows[4],/^Після \*\*функції\*\*.*крапку.*метод рядка.*split\(\)/);
 A.match(rows[5],/першою.*типу ітератора.*map\(\).*другою.*даних «список».*list\(\)/);
}
A.match(points('for i in range(n):').join(' '),/тип даних.*range.*аргумент.*не включаючи її.*двокрапку.*4 пробіли/);
A.match(points('        if times[j] > times[j + 1]:').join(' '),/квадратну дужку.*оператор.*додавання.*12 пробілів/);
A.match(points('    t = float(input("Час бігу (с): "))').join(' '),/вбудованого типу.*float\(\).*функцію.*input.*закривальну круглу дужку.*float\(\)/);
A.match(points('s = sum(a) / len(a)').join(' '),/функцію.*sum.*оператор ділення.*функцію.*len/);
A.match(points('k = a.count(lowest)').join(' '),/крапку.*метод списку.*count.*аргумент.*lowest/);
A.throws(()=>points('unknown$editing'),/Відсутнє пояснення/);
console.log('OK: '+groups.flat().length+' explained Python lines in '+groups.length+' tasks');
