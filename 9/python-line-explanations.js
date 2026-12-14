'use strict';
// Teaching prose for the supported practice patterns, not a tokenizer or a validator.
window.CyfroLineExplanations=(()=>{
 const b=s=>'**`'+s+'`**';
 const variables={
  a:'список чисел',n:'кількість елементів або учасників',i:'індекс або номер поточного проходу',j:'індекс лівого сусіда',
  m:'найбільше або найменше значення в невпорядкованій частині',ind:'індекс знайденого значення',
  k:'кількість знайдених збігів',lowest:'найнижча оцінка',max_count:'найбільша знайдена частота',
  number:'число з найбільшою частотою',x:'поточне число',names:'список вигаданих прізвищ',times:'список часу учасників',
  name:'введене прізвище',t:'введений час у секундах',f:'ознака того, чи був обмін під час проходу',
  first:'індекс початку невпорядкованої частини',s:'середня оцінка',minimum:'найкращий час',
  maximum:'найгірший час',record:'чинний рекорд у секундах'
 };
 const op={'=':'присвоєння','+=':'додавання з присвоєнням','+':'додавання','-':'віднімання','/':'ділення',
   '==':'рівності','!=':'нерівності','>':'«строго більше»','<':'«строго менше»',or:'«або»'};
 const operator=s=>'**оператор '+op[s]+'** '+b(s);
 const types={list:'список',map:'ітератор',int:'цілі числа',float:'числа з рухомою крапкою',range:'діапазон'};
 const calls={
  input:'показує підказку й читає введення як рядок',len:'повертає кількість елементів',
  min:'знаходить найменше значення',max:'знаходить найбільше значення',sum:'обчислює суму',
  round:'округлює число до заданої кількості знаків після крапки',
  print:'виводить передані значення на екран, відокремлюючи їх пробілами',
  int:'перетворює текст на ціле число',float:'перетворює текст на число, яке може мати дробову частину',
  range:'дає значення від нуля до заданої межі, не включаючи її',
  sort:'упорядковує цей самий список за зростанням',
  count:'рахує, скільки разів передане значення трапляється у списку',
  index:'повертає індекс першого збігу, починаючи з переданого індексу',
  append:'додає передане значення в кінець списку'
 };
 const role=(name,receiver='')=>receiver?'методу списку':name in types?'вбудованого типу':'функції';
 const varRef=(v,labels)=>'**змінну '+b(v).slice(2,-2)+'** ('+labels[v]+')';
 const lit=s=>'**число** '+b(s);
 const open=(name,receiver)=>'**відкривальну круглу дужку** '+b('(')+' виклику '+role(name,receiver)+' '+b(name+'()');
 const close=(name,receiver)=>'**закривальну круглу дужку** '+b(')')+' виклику '+role(name,receiver)+' '+b(name+'()');
 const quoted=s=>'текст '+b(s.slice(1,-1))+' між **відкривальною** та **закривальною прямими подвійними лапками** '+b('"')+(s.includes(':')?' (двокрапка в лапках є частиною тексту)':'')+(s.endsWith(' "')?' (перед закривальною лапкою в зразку є пробіл)':'');
 const comma='**кому** '+b(',');
 // Split arguments only at the current level, without treating punctuation inside quotes as syntax.
 function split(s,separator){
  const parts=[];let depth=0,quoted=false,start=0;
  for(let i=0;i<s.length;i++){
   const ch=s[i];
   if(ch==='"'){quoted=!quoted;continue;}
   if(quoted)continue;
   if(ch==='('||ch==='[')depth++;
   if(ch===')'||ch===']')depth--;
   if(depth===0&&s.startsWith(separator,i)){parts.push(s.slice(start,i).trim());i+=separator.length-1;start=i+1;}
  }
  parts.push(s.slice(start).trim());
  return parts;
 }
 function expr(s,labels){
  let m;
  for (const [sep, symbols] of [[' or ',['or']],[' == ',['==']],[' != ',['!=']],[' > ',['>']],[' < ',['<']],[' / ',['/']]]){
   const a=split(s,sep);
   if(a.length>1)return a.map(x=>expr(x,labels)).join('; потім '+operator(symbols[0])+' та ');
  }
  const additive=s.match(/^([\w]+)( [+-] [\w]+)+$/);
  if(additive){
   const parts=s.split(' '); let out=expr(parts[0],labels);
   for(let j=1;j<parts.length;j+=2)out+=', '+operator(parts[j])+' і '+expr(parts[j+1],labels);
   return out;
  }
  if(s==='[]')return '**відкривальну квадратну дужку** '+b('[')+' й одразу **закривальну квадратну дужку** '+b(']')+': між ними нічого немає, тому список порожній';
  if((m=s.match(/^(\w+)\[(.*)\]$/u))){
   const [,v,index]=m;
   const inside=index.endsWith(':')?expr(index.slice(0,-1),labels)+' як початок і **двокрапку зрізу** '+b(':')+' (без правої межі беремо до кінця списку)':
     index==='-1'?'**від’ємний індекс** '+b('-1')+': знак мінус перед '+b('1')+' означає останній елемент':expr(index,labels)+' як індекс';
   return varRef(v,labels)+', **відкривальну квадратну дужку** '+b('[')+', '+inside+' і **закривальну квадратну дужку** '+b(']');
  }
  if((m=s.match(/^(?:(\w+)\.)?(\w+)\((.*)\)$/u))){
   const [,receiver,name,args]=m;
   const subject=receiver?varRef(receiver,labels)+', **крапку** '+b('.')+' та **метод списку** '+b(name):
    name in types?'**вбудований тип даних** '+b(name)+' ('+types[name]+')':'**функцію** '+b(name);
   if(!Object.hasOwn(calls,name))throw Error('Відсутнє пояснення виклику '+name);
   let argumentText='';
   if(args){
    const argsText=split(args,',').map(v=>expr(v,labels));
    argumentText='; '+(argsText.length===1?'у дужках передай аргумент: ':'у дужках передай аргументи в такому порядку: ')+argsText.join('; '+comma+' між аргументами; ');
   }else argumentText='; залиш дужки порожніми, бо аргументів немає';
   return subject+'; постав '+open(name,receiver)+argumentText+'; постав '+close(name,receiver)+'. Цей виклик '+calls[name];
  }
  if(/^".*"$/.test(s))return quoted(s);
  if(/^\d+$/.test(s))return lit(s)+' без лапок';
  if(s==='True'||s==='False')return '**логічне значення** '+b(s)+' («'+(s==='True'?'істина':'хиба')+'») без лапок, з великої літери';
  if(Object.hasOwn(labels,s))return varRef(s,labels)+' без лапок';
  throw Error('Відсутнє пояснення виразу: '+s);
 }
 function inputPoint(caption){
  return 'Запиши **функцію** '+b('input')+' і постав '+open('input')+'. Її аргумент — '+quoted(caption)+'. Потім постав '+close('input')+'. Функція повертає введений текст.';
 }
 function points(line,labels={}) {
  const code=line.trim(), depth=line.length-line.trimStart().length;
  labels={...variables,...labels};
  let m;
  if((m=code.match(/^a = list\(map\((int|float), input\((".*")\)\.split\(\)\)\)$/u))){
   const [,type,caption]=m;
   return [
    'Запиши '+varRef('a',labels)+'. Після неї постав '+operator('=')+'.',
    'Напиши назву **вбудованого типу даних** '+b('list')+' (список). Одразу після неї постав '+open('list')+': тут починається аргумент. Виклик збере перетворені числа у список.',
    'Усередині напиши назву **вбудованого типу ітератора** '+b('map')+' і постав '+open('map')+'. Перший аргумент — **тип** '+b(type)+' без дужок: його буде застосовано до кожного фрагмента тексту. Постав '+comma+' між аргументами.',
    'Другий аргумент почни з **функції** '+b('input')+'. Постав '+open('input')+', запиши '+quoted(caption)+' і постав '+close('input')+'.',
    'Після **функції** '+b('input()')+' постав **крапку** '+b('.')+' та виклич **метод рядка** '+b('split()')+'. Постав **відкривальну круглу дужку** '+b('(')+' і одразу **закривальну круглу дужку** '+b(')')+' методу '+b('split()')+': аргументів немає. Метод розділить введений рядок за пробільними символами й поверне список фрагментів.',
    'Постав дві **закривальні круглі дужки** '+b(')')+': першою закрий виклик **вбудованого типу ітератора** '+b('map()')+', другою — виклик **вбудованого типу даних «список»** '+b('list()')+'.'
   ];
  }
  if((m=code.match(/^(\w+) = (int|float)\(input\((".*")\)\)$/u))){
   const [,v,type,caption]=m;
   return ['Запиши '+varRef(v,labels)+' і постав '+operator('=')+'.',
    'Напиши назву **вбудованого типу даних** '+b(type)+' і постав '+open(type)+'. Аргументом буде введений текст: тип '+b(type)+' '+calls[type]+'.',
    inputPoint(caption),'Після закривальної дужки **функції** '+b('input()')+' постав ще одну '+close(type)+'.'];
  }
  if((m=code.match(/^(\w+) = input\((".*")\)$/u)))return ['Запиши '+varRef(m[1],labels)+' і постав '+operator('=')+'.',inputPoint(m[2])];
  const spaces=depth+4;
  const headerEnd='Постав **двокрапку** '+b(':')+' в кінці заголовка. Рядок тіла починай з відступом **'+spaces+(spaces===4?' пробіли':' пробілів')+'**: на 4 пробіли більше, ніж у заголовка.';
  if((m=code.match(/^for (\w+) in (.*):$/u)))return [
   'Запиши **ключове слово** '+b('for')+', далі '+varRef(m[1],labels)+' та **ключове слово** '+b('in')+'. Вони задають, куди записувати кожне наступне значення циклу.',
   'Після **ключового слова** '+b('in')+' запиши джерело значень: '+expr(m[2],labels)+'.',headerEnd];
  if((m=code.match(/^(if|elif) (.*):$/u))){
   const parts=['Запиши **ключове слово** '+b(m[1])+': '+(m[1]==='if'?'воно починає перевірку умови.':'воно перевіряє іншу умову, якщо попередня не справдилася.')];
   if(m[2]==='i == 0 or a[i] != a[i - 1]'){
    parts.push('Запиши '+varRef('i',labels)+', '+operator('==')+' і '+lit('0')+'. Це перевірка, чи елемент перший.');
    parts.push('Постав **логічний** '+operator('or')+'. Якщо перша умова істинна, Python не перевіряє сусіда.');
    parts.push('Запиши '+expr('a[i]',labels)+'; постав '+operator('!=')+' та запиши '+expr('a[i - 1]',labels)+'. Для решти елементів це порівнює поточне число з лівим сусідом.');
   }else {
    const comparison=m[2].match(/^(.*) (==|!=|>|<) (.*)$/u);
    if(!comparison)throw Error('Відсутнє пояснення умови: '+code);
    const [,left,symbol,right]=comparison;
    parts.push('Ліворуч у порівнянні запиши '+expr(left,labels)+'.');
    parts.push('Постав '+operator(symbol)+' і праворуч запиши '+expr(right,labels)+'.'+({'==':' Два знаки рівності утворюють порівняння, а не присвоєння.','!=':' Умова істинна, якщо значення різняться.','>':' Рівні значення не підходять.','<':' Рівні значення не підходять.'})[symbol]);
   }
   return [...parts,headerEnd];
  }
  if(code==='else:')return ['На рівні відповідного '+b('if')+' запиши **ключове слово** '+b('else')+'. Тут не додавай умови: гілка виконується, якщо попередні умови не справдилися.',headerEnd];
  if(code==='break')return ['Запиши **ключове слово** '+b('break')+' без аргументів і дужок. Воно припинить найближчий цикл.', 'Залиш команду в тілі цієї умови, щоб зупинка не відбувалася після кожного проходу.'];
  if((m=code.match(/^(\w+) \+= (.*)$/u)))return [
   'Запиши '+varRef(m[1],labels)+'.',
   'Постав '+operator('+=')+' без пробілу між '+b('+')+' та '+b('=')+' і запиши '+expr(m[2],labels)+'. Так збільшиш поточне значення на одиницю.'];
  const pair=split(code,' = ');
  if(pair.length===2){
   const [left,right]=pair;
   const l=split(left,','),r=split(right,',');
   if(l.length===2&&r.length===2)return [
    'Ліворуч запиши дві позиції, у які треба записати значення: '+expr(l[0],labels)+'; постав '+comma+' і запиши '+expr(l[1],labels)+'.',
    'Постав '+operator('=')+'. Праворуч запиши ті самі позиції у зворотному порядку: '+expr(r[0],labels)+'; постав '+comma+' і запиши '+expr(r[1],labels)+'.',
    'Python зчитає обидва значення праворуч до запису. Тому вони поміняються місцями без втрати даних.'
   ];
   const lineStart='Запиши '+expr(left,labels)+' і постав '+operator('=')+'.';
   if(right==='sum(a) / len(a)')return [
    lineStart,'Праворуч запиши '+expr('sum(a)',labels)+'.',
    'Після виклику **функції** '+b('sum()')+' постав '+operator('/')+'.',
    'Після оператора ділення запиши '+expr('len(a)',labels)+'. Ділимо суму на кількість оцінок після завершення циклу введення.'
   ];
   return [lineStart,'Праворуч запиши '+expr(right,labels)+'.'];
  }
  if((m=code.match(/^print\((.*)\)$/u))){
   const args=split(m[1],',');
   return ['Напиши **функцію** '+b('print')+' і постав '+open('print')+'.',
    ...args.map((arg,i)=>(i?'Постав '+comma+' між аргументами. Далі запиши ':'Першим аргументом запиши ')+expr(arg,labels)+'.'),
    'Постав '+close('print')+'. Функція виведе аргументи в заданому порядку.'];
  }
  if((m=code.match(/^(\w+)\.(sort|append)\((.*)\)$/u))){
   return ['Запиши '+varRef(m[1],labels)+', постав **крапку** '+b('.')+' та напиши **метод списку** '+b(m[2])+'. Метод '+calls[m[2]]+'.',
    'Постав '+open(m[2],m[1])+'. '+(m[3]?'У дужках передай '+expr(m[3],labels)+' як аргумент. ':'Між дужками нічого не пиши, бо аргументів немає. ')+'Постав '+close(m[2],m[1])+'.'];
  }
  throw Error('Відсутнє пояснення рядка: '+code);
 }
 // Only the two supported inline markers are interpreted; text is never injected as HTML.
 function render(parent,text){
  for(const part of text.split(/(\*\*[^*]+\*\*)/)){
   const bold=part.startsWith('**')&&part.endsWith('**');
   const target=bold?parent.appendChild(document.createElement('strong')):parent;
   for(const str of (bold?part.slice(2,-2):part).split(/(`[^`]+`)/)){
    if(str.startsWith('`')&&str.endsWith('`'))target.appendChild(document.createElement('code')).textContent=str.slice(1,-1);
    else target.append(str);
   }
  }
 }
 return {points,render};
})();
