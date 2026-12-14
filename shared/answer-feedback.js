'use strict';
// Only use equivalence for human-readable labels and exercise text.
// URLs, credentials, file extensions and Python source must not be rewritten.
window.CyfroAnswer=(()=>{
 const pairs=[
  ['A','А'],['B','В'],['C','С'],['E','Е'],['H','Н'],['I','І'],['K','К'],['M','М'],['O','О'],['P','Р'],['T','Т'],['X','Х'],['Y','У'],
  ['a','а'],['c','с'],['e','е'],['i','і'],['o','о'],['p','р'],['x','х'],['y','у']
 ];
 const uk=new Map(pairs),latin=new Map(pairs.map(([a,b])=>[b,a]));
 const base=s=>String(s??'').normalize('NFC').replace(/[’ʼ‘`]/gu,"'").replace(/[‐‑–—−]/gu,'-').replace(/\s+/gu,' ').trim();
 const human=(v,{caseSensitive=false}={})=>caseSensitive?base(v):base(v).toLocaleLowerCase('uk');
 const visual=s=>Array.from(s,c=>latin.get(c)||c).join('');
 function compare(actual,expected,options){
  const a=human(actual,options),b=human(expected,options),same=a===b;
  const layout=!same&&human(visual(base(actual)),options)===human(visual(base(expected)),options);
  return {ok:same||layout,layout};
 }
 // Use for Ukrainian keyword matching, not to rewrite a saved search query.
 const ukrainian=s=>Array.from(human(s),c=>uk.get(c)||c).join('');
 function technicalIssue(entered,expected){
  const a=String(entered||''),b=String(expected||'');
  const first=Array.from(a).find((c,i)=>c!==b[i]&&latin.get(c)===b[i]);
  if(!first||a===b||visual(a)!==b)return '';
  const where=b.startsWith('.')?'У розширенні файла':'В адресі';
  return where+' використано кириличну «'+first+'» замість латинської «'+latin.get(first)+'». Перемкни розкладку або скопіюй «'+b+'» зі зразка. Тут це різні символи.';
 }
 const fancy={'“':'"','”':'"','„':'"','«':'"','»':'"','‘':"'",'’':"'",'−':'-','–':'-','—':'-','：':':','，':',','（':'(','）':')','［':'[','］':']','＝':'=','＋':'+','＜':'<','＞':'>'};
 // Scan Python spelling, not strings/comments. Candidates are diagnostic only:
 // call matches() on the suggested spelling only to establish the cause,
 // never pass it to a checker, editor or execution environment.
 function pythonIssue(source,expected,match){
  let candidate='',quote='',escaped=false,first=null,line=1,col=0,comment=false;
  const code=String(source||'');
  for(let i=0;i<code.length;i++){
   const c=code[i];col++;
   if(c==='\n'){candidate+=c;line++;col=0;comment=false;if(quote.length===1)quote='';escaped=false;continue;}
   if(comment){candidate+=c;continue;}
   if(quote){
    candidate+=c;
    if(escaped){escaped=false;continue;}
    if(c==='\\'){escaped=true;continue;}
    if(quote.length===3&&code.startsWith(quote,i)){candidate+=code.slice(i+1,i+3);i+=2;col+=2;quote='';}
    else if(c===quote)quote='';
    continue;
   }
   if(c==='#'){comment=true;candidate+=c;continue;}
   if(c==='"'||c==="'"){
    quote=code.startsWith(c.repeat(3),i)?c.repeat(3):c;
    candidate+=quote;if(quote.length===3){i+=2;col+=2;}continue;
   }
   const replacement=latin.get(c)||fancy[c];
   if(replacement){
    if(!first)first={c,replacement,line,col,layout:latin.has(c)};
    candidate+=replacement;
    if(fancy[c]==='"'||fancy[c]==="'"){
     // Skip the contents of a decorative-quote pair while making the diagnostic candidate.
     const closing=({'«':'»','“':'”','„':'”','‘':'’'})[c];
     const end=closing?code.indexOf(closing,i+1):-1;
     if(end>i&&!code.slice(i+1,end).includes('\n')){candidate+=code.slice(i+1,end)+replacement;col+=end-i;i=end;}
    }
   }else candidate+=c;
  }
  if(!first)return '';
  if(typeof match==='function'&&!match(candidate))return '';
  if(typeof match!=='function'&&expected&&human(candidate,{caseSensitive:true})!==human(expected,{caseSensitive:true}))return '';
  const pos=(code.includes('\n')?'У рядку '+first.line+', символ ':'У цьому рядку, символ ')+first.col;
  return pos+' — «'+first.c+'». '+(first.layout?
   'Тут потрібна латинська «'+first.replacement+'», а введено кириличну «'+first.c+'». Перемкни розкладку й заміни літеру.':
   'Тут потрібен знак «'+first.replacement+'» із клавіатури Python. Заміни схожий на вигляд знак.');
 }
 function pythonError(error){
  const raw=String(error||'').trim();
  const position=raw.match(/(?:on line|line) (\d+)/u);
  const where=position?'Рядок '+position[1]+'. ':'';
  const clarify=[
   [/NameError|UnboundLocalError/u,'Змінна або функція не має значення під час виконання. Звір написання імені й перевір, чи його визначено раніше.'],
   [/TypeError/u,'Операція отримала значення не того типу. Звір, де потрібне число, а де рядок або список.'],
   [/ValueError/u,'Значення не підходить для цієї операції. Перевір вхідні дані й перетворення типу.'],
   [/IndexError/u,'Індекс вийшов за межі списку або рядка. Перший індекс — 0, останній додатний індекс — довжина мінус 1.'],
   [/ZeroDivisionError/u,'Ділити на нуль не можна. Перевір дільник. Якщо обчислюєш середнє, переконайся, що список не порожній.'],
   [/IndentationError|TabError/u,'Python не розпізнав відступ. Використай пробіли, не змішуй їх із табуляцією.'],
   [/SyntaxError|ParseError|TokenError/u,'Перевір синтаксис цього рядка: дужки, лапки, двокрапку та оператори.'],
   [/TimeLimitError|TimeoutError/u,'Виконання зупинено. Перевір, чи змінюється умова завершення циклу.'],
   [/EOFError/u,'Програма просить ще одне значення, але дані закінчилися. Звір кількість викликів input() і вхідних значень.']
  ].find(([type])=>type.test(raw));
  if(!clarify)return raw||'Не вдалося виконати програму. Перевір вхідні дані й спробуй ще раз.';
  return where+clarify[1]+' Python: '+raw;
 }
 const notice=(message,options={})=>{
  if(!message)return;
  document.dispatchEvent(new CustomEvent('cyfro:answer-feedback',{detail:{message,auto:options.auto===true,target:options.target||null,clear:false}}));
 };
 const clear=()=>document.dispatchEvent(new CustomEvent('cyfro:answer-feedback',{detail:{clear:true}}));
 const accepted='Збіг за змістом зараховано. У відповіді була схожа літера з іншої розкладки. У звичайному тексті це не зупиняє перевірку; у коді, паролі, адресі чи розширенні файла символи потрібно вводити точно.';
 return {compare,human,ukrainian,technicalIssue,pythonIssue,pythonError,notice,clear,accepted};
})();
