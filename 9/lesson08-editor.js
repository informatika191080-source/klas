'use strict';
window.CyfroWordEditor08=(()=>{
const W=window.CyfroWord08;
const example=[['Підготовка',['Карта','Квитки']],['Екскурсії',['Музей','Вежа']]];
const flatten=groups=>groups.flatMap(([title,items])=>[{text:title,level:0},...items.map(text=>({text,level:1}))]);
const inputs=kind=>kind==='example'?flatten(example):flatten(W.master);
const suggested=kind=>kind==='train-math'?['a+1','3']:['3x+7','4','x-3','2'];
const needed=kind=>kind==='train-symbols'?'°≈':'πΣ€∫≈∞§¼±';
const markerDefaults=()=>[0,1].map(()=>({font:'Arial',size:12,color:'202020'}));
const markerTargets=[{font:'Verdana',size:14,color:'FF0000'},{font:'Arial',size:12,color:'0000FF'}];
const fresh=()=>({doc:'symbols',markers:markerDefaults(),paragraphs:false,bold:false,tab:'home',levels:null,symbols:'',equation:false,tokens:[],size:12,color:'202020'});
const safeString=(x,n)=>typeof x==='string'?x.slice(0,n):'';
function restore(kind,raw){
 const d=fresh();
 if(!raw||typeof raw!=='object')return d;
 d.doc=raw.doc==='equation'?'equation':'symbols';
 d.bold=raw.bold===true;d.paragraphs=raw.paragraphs===true;
 d.markers=d.markers.map((def,i)=>{
  const f=raw.markers?.[i];
  return {font:['Arial','Verdana','Calibri'].includes(f?.font)?f.font:def.font,size:[10,12,14,16].includes(f?.size)?f.size:def.size,color:['202020','FF0000','0000FF'].includes(f?.color)?f.color:def.color};
 });
 d.tab=['home','insert','equation','file'].includes(raw.tab)?raw.tab:'home';
 d.levels=raw.levels?.length===inputs(kind).length&&Array.isArray(raw.levels)?raw.levels.map(x=>x===1?1:0):null;
 d.symbols=safeString(raw.symbols,100);d.equation=raw.equation===true;
 d.tokens=Array.isArray(raw.tokens)?raw.tokens.slice(0,6).flatMap(x=>x?.type==='eq'?[{type:'eq'}]:['frac','pow'].includes(x?.type)?[{type:x.type,top:safeString(x.top,24),bottom:safeString(x.bottom,24)}]:[]):[];
 d.size=[12,16,20].includes(raw.size)?raw.size:12;
 d.color=['202020','7030A0','134F9D'].includes(raw.color)?raw.color:'202020';
 return d;
}
const noSpaces=x=>x.replace(/\s+/gu,'');
// Normalize keyboard variants only in the equation fields; e.g. Σ and σ stay distinct.
const formulaKey=x=>noSpaces(x)
 .replace(/[−‐‑–—]/gu,'-')
 .replace(/[ах]/gu,letter=>letter==='а'?'a':'x')
 .replace(/^\(([^()]*)\)$/u,'$1');
function layoutMatch(kind,d){
 if(!d.equation||!['symbols-math','train-math'].includes(kind))return false;
 const fields=d.tokens.filter(t=>t.type!=='eq').flatMap(t=>[t.top,t.bottom]),want=suggested(kind);
 return fields.some((value,i)=>/[ах]/u.test(value)&&formulaKey(value)===want[i]);
}
function problems(kind,d){
 if(kind==='example'||kind==='list'){
  if(!d.levels)return ['Застосуй шаблон «1 → 1.1» до всіх абзаців під заголовком.'];
  const lines=inputs(kind);
  const incorrect=lines.map((x,i)=>x.level!==d.levels[i]?i:-1).filter(i=>i>=0);
  if(!incorrect.length){
   if(kind==='example')return [];
   const level=d.markers.findIndex((f,i)=>Object.keys(f).some(k=>f[k]!==markerTargets[i][k]));
   if(level!==-1)return ['Вибери номер '+(level+1)+'-го рівня (не текст абзацу) і задай у групі «Шрифт»: '+markerTargets[level].font+', '+markerTargets[level].size+' пт, '+(level?'синій':'червоний')+' колір.'];
   return d.paragraphs?[]:['На вкладці «Основне», у групі «Абзац», увімкни відображення знаків абзацу кнопкою ¶.'];
  }
  const first=incorrect[0],t=lines[first];
  return [t.level?'Зроби «'+t.text+'» підпунктом. Виділи абзац і натисни «Збільшити відступ».':'Поверни «'+t.text+'» на перший рівень командою «Зменшити відступ».'];
 }
 const a=[];
 if(kind!=='train-math'){
  const actual=noSpaces(d.symbols),want=needed(kind);
  if(actual!==want){
   const first=[...want].findIndex((v,i)=>actual[i]!==v);
   a.push(first<0?'Після останнього символу є зайві знаки. Прибери їх.':'Звір рядок символів. На позиції '+(first+1)+' має бути «'+want[first]+'».');
  }
 }
 if(kind==='train-symbols')return a;
 if(!d.equation)return [...a,'Відкрий «Вставлення» → «Рівняння», щоб створити поле формули.'];
 const single=kind==='train-math';
 const types=d.tokens.map(t=>t.type).join(',');
 if(types!==(single?'frac':'frac,eq,pow'))return [...a,single?'Встав один вертикальний дріб.':'Розташуй у полі рівняння дріб, знак рівності й верхній індекс (степінь), саме в такому порядку.'];
 const fractions=d.tokens.filter(t=>t.type!=='eq'),exp=suggested(kind);
 for(const [i,t] of fractions.entries()){
  const pos=single?'':i===0?'лівому ':'правому ';
  const top=exp[i*2],bottom=exp[i*2+1];
  const shown=top.replace('+',' + ').replace('-',' − ');
  if(t.type==='pow'){
   if(formulaKey(t.top)!==top||!/^\(.+\)$/u.test(noSpaces(t.top)))a.push('В основі степеня запиши (x − 3) із круглими дужками.');
   if(formulaKey(t.bottom)!==bottom)a.push('У верхньому індексі запиши показник 2.');
   continue;
  }
  if(formulaKey(t.top)!==top)a.push('У '+pos+'чисельнику має бути «'+shown+'».');
  if(formulaKey(t.bottom)!==bottom)a.push('У '+pos+'знаменнику має бути «'+bottom+'».');
 }
 if(!single&&(d.size!==16||d.color!=='7030A0'||!d.bold))a.push('Виділи все рівняння. На вкладці «Основне» встанови 16 пт, фіолетовий колір і напівжирне накреслення.');
 return a;
}
function numbering(levels){
 let main=0,sub=0;
 return levels?.map(l=>l&&main?main+'.'+(++sub)+'.':((sub=0),++main+'.'))||[];
}
function mount(where,{kind,d,change,n,btn,download}){
 const editor=n('section',null,where,{class:'word07-editor word08-editor','aria-label':'Навчальний редактор у стилі Word'});
 const isList=kind==='list'||kind==='example',onlySymbols=kind==='train-symbols'||(kind==='symbols-math'&&d.doc==='symbols'),onlyMath=kind==='train-math'||(kind==='symbols-math'&&d.doc==='equation');
 const lines=isList?inputs(kind):[];
 if(isList&&!['home','file'].includes(d.tab))d.tab='home';
 if(onlySymbols&&d.tab==='equation')d.tab='insert';
 if(!d.equation&&d.tab==='equation')d.tab='insert';
 let markerLevel=null, selected=new Set(),anchor=-1,selectedEquation=false,category=0,selectedSymbol='',start=0,end=0;
 const Shell=window.CyfroWordShell;
 const {ribbon:tabs,tools:ribbon,group,markPage}=Shell.mount(editor,n,isList?'Багаторівневий список.docx':onlySymbols?'Спеціальні символи.docx':'Рівняння.docx');
 const pop=n('div',null,editor,{class:'word08-pop',hidden:''});
 const area=n('div',null,editor,{class:'word07-area word08-area'});
 const page=n('article',null,area,{class:'word08-paper','aria-label':'Аркуш документа'});markPage(page);
 const message=n('p','Аркуш 1 із 1',editor,{role:'status',class:'word07-status word08-status'});
 function say(t){message.textContent=t;}
 const command=(p,t,id,fn)=>{const b=btn(p,t,fn);b.dataset.word08=id;return p.closest('.word07-tools')?Shell.adorn(b,({'list-menu':'list','new-equation':'equation'})[id]||id):b;};
 function select(p,label,id,options,value,onChange){
  const l=n('label',label,p);const s=n('select',null,l,{'aria-label':label,'data-word08':id});
  for(const [v,t] of options)n('option',t,s,{value:v});s.value=value;
  s.onchange=()=>onChange(s.value);
  return s;
 }
 function close(){pop.hidden=true;pop.replaceChildren();}
 function tab(key,focus=false){d.tab=key;close();drawRibbon();change();if(focus)tabs.querySelector('[data-word08="tab-'+key+'"]')?.focus();}
 function choose(nth,shift,toggle){
  if(shift&&anchor>=0){selected=new Set(Array.from({length:Math.abs(nth-anchor)+1},(_,k)=>Math.min(nth,anchor)+k));}
  else {if(!toggle)selected.clear();if(selected.has(nth))selected.delete(nth);else selected.add(nth);anchor=nth;}
  updateList();say('Виділено абзаців: '+selected.size+'.');
 }
 let rowButtons=[],numberButtons=[],symbolInput=null,equationHost=null;
 function updateList(){
  const nums=numbering(d.levels);
  rowButtons.forEach((b,i)=>{
   b.setAttribute('aria-pressed',String(selected.has(i)));
   b.dataset.level=d.levels?.[i]||0;
   const mark=numberButtons[i],f=d.markers[d.levels?.[i]||0];
   mark.hidden=!d.levels;
   mark.textContent=nums[i]||'';
   mark.setAttribute('aria-label','Виділити номери рівня '+((d.levels?.[i]||0)+1)+': '+(nums[i]||''));
   mark.setAttribute('aria-pressed',String(markerLevel!==null&&markerLevel===d.levels?.[i]));
   mark.style.fontFamily=f.font;mark.style.fontSize=f.size+'pt';mark.style.color='#'+f.color;
   b.parentElement.dataset.level=d.levels?.[i]||0;
   b.querySelector('.word08-paragraph-sign').hidden=!d.paragraphs;
  });
 }
 function applyList(){
  if(selected.size!==lines.length){say('Спочатку виділи всі абзаци під заголовком. Заголовок не нумеруємо.');return;}
  if(!d.levels){d.levels=lines.map(()=>0);change();}close();updateList();say('Шаблон застосовано. Тепер зміни рівень лише підпунктів.');
 }
 function shiftLevel(dir){
  if(!d.levels||!selected.size){say('Спочатку створи список і виділи потрібні пункти.');return;}
  if(dir===1&&selected.has(0)){say('Перший пункт не може бути підпунктом без попереднього головного пункту.');return;}
  selected.forEach(i=>d.levels[i]=dir===1?1:0);
  updateList();change();say(dir===1?'Виділені пункти опущено на другий рівень.':'Виділені пункти піднято на перший рівень.');
 }
 function showList(){
  close();pop.hidden=false;n('strong','Бібліотека списків',pop);const b=command(pop,'1 → 1.1 → 1.1.1','list-template',()=>{applyList();if(pop.hidden)ribbon.querySelector('[data-word08="list-menu"]')?.focus();});b.focus();
 }
 function symbolMenu(){
  close();pop.hidden=false;command(pop,'Інші символи…','more-symbols',symbolDialog).focus();
 }
 function symbolDialog(){
  close();pop.hidden=false;
  n('strong','Інші символи…',pop);
  const grid=n('div',null,pop,{class:'word08-symbols','aria-label':'Таблиця символів'});
  const note=n('p','Вибери знак. Його назва й код з’являться тут.',pop,{role:'status'});
  const add=command(pop,'Вставити','symbol-apply',()=>{
   if(!selectedSymbol||!symbolInput)return;
   const val=d.symbols.slice(0,start)+selectedSymbol+d.symbols.slice(end);
   if(val.length<=100){d.symbols=val;start=end=Math.min(start+selectedSymbol.length,val.length);symbolInput.value=val;change();say('Вставлено знак '+selectedSymbol+'.');}
  });add.disabled=true;
  function fill(){
   grid.replaceChildren();selectedSymbol='';add.disabled=true;note.textContent='Вибери знак. Його назва й код з’являться тут.';
   for(const [char,label,id] of W.palette[category][1]){
    const b=command(grid,char,'symbol-'+id,()=>{
     selectedSymbol=char;add.disabled=false;note.textContent=char+' · '+label+' · U+'+id;
     for(const el of grid.children)el.setAttribute('aria-pressed',String(el===b));
    });b.setAttribute('aria-label',char+' · '+label);b.setAttribute('aria-pressed','false');
   }
  }
  const picker=select(pop,'Набір символів','symbol-group',W.palette.map(([t],i)=>[i,t]),category,k=>{category=Number(k);fill();});pop.prepend(picker.parentElement);fill();
  command(pop,'Закрити','symbol-close',()=>{close();ribbon.querySelector('[data-word08="symbols"]')?.focus();});picker.focus();
 }
 function structure(type){
  if(!d.equation)return;
  if(d.tokens.length>=6){say('Прибери зайву структуру перед додаванням нової.');return;}
  d.tokens.push(type==='eq'?{type}:{type,top:'',bottom:''});change();drawEquation();say(type==='frac'?'Додано дріб. Заповни чисельник і знаменник.':type==='pow'?'Додано верхній індекс. Заповни основу і показник степеня.':'Додано знак рівності після останньої структури.');
 }
 function drawRibbon(){
  tabs.replaceChildren();ribbon.replaceChildren();
  const items=[['file','Файл'],['home','Основне'],...(!isList?[['insert','Вставлення']]:[]),...(d.equation&&!isList&&!onlySymbols?[['equation','Конструктор формул']]:[])];
  for(const [key,label] of items){const b=command(tabs,label,'tab-'+key,()=>tab(key,true));b.setAttribute('aria-pressed',String(d.tab===key));}
  if(d.tab==='home'&&isList){
   if(kind==='list'){
    const f=group('Шрифт'),cur=d.markers[markerLevel??0];
    const apply=(k,v)=>{if(markerLevel===null){say('Спочатку виділи номер відповідного рівня.');drawRibbon();return;}d.markers[markerLevel][k]=v;updateList();change();say('Змінено лише формат номерів рівня '+(markerLevel+1)+'.');};
    select(f,'Шрифт номерів','marker-font',[['Arial','Arial'],['Verdana','Verdana'],['Calibri','Calibri']],cur.font,v=>apply('font',v));
    select(f,'Розмір номерів','marker-size',[[10,'10 пт'],[12,'12 пт'],[14,'14 пт'],[16,'16 пт']],cur.size,v=>apply('size',Number(v)));
    select(f,'Колір номерів','marker-color',[['202020','Чорний'],['FF0000','Червоний'],['0000FF','Синій']],cur.color,v=>apply('color',v));
   }
   const g=group('Абзац');if(kind==='list'){
    const b=command(g,'¶','paragraphs',()=>{d.paragraphs=!d.paragraphs;updateList();change();b.setAttribute('aria-pressed',String(d.paragraphs));say(d.paragraphs?'Знаки абзацу показано.':'Знаки абзацу приховано.');});
    b.setAttribute('aria-label','Показати або приховати знаки абзацу');b.setAttribute('aria-pressed',String(d.paragraphs));
   }
   command(g,'Багаторівневий список ▾','list-menu',showList);
   command(g,'Зменшити відступ','outdent',()=>shiftLevel(-1));command(g,'Збільшити відступ','indent',()=>shiftLevel(1));
   const selection=group('Редагування');command(selection,'Виділити всі пункти','select-all',()=>{selected=new Set(lines.map((_,i)=>i));updateList();say('Виділено всі пункти без заголовка.');});
   command(selection,'Зняти виділення','clear',()=>{selected.clear();anchor=-1;updateList();say('Виділення знято.');});return;
  }
  if(d.tab==='home'){
   if(onlySymbols){group('Шрифт');return;}
   const g=group('Шрифт');
   const format=(key,val)=>{if(!selectedEquation){say('Спочатку натисни «Виділити рівняння» під формулою.');drawRibbon();return;}
    d[key]=val;change();drawEquation();say('Формат застосовано до всього рівняння.');};
   select(g,'Розмір шрифту','size',[[12,'12 пт'],[16,'16 пт'],[20,'20 пт']],d.size,v=>format('size',Number(v)));
   select(g,'Колір шрифту','color',[['202020','Чорний'],['7030A0','Фіолетовий'],['134F9D','Синій']],d.color,v=>format('color',v));
   const b=command(g,'Напівжирний','bold',()=>{format('bold',!d.bold);b.setAttribute('aria-pressed',String(d.bold));});b.setAttribute('aria-pressed',String(d.bold));return;
  }
  if(d.tab==='insert'){
   const g=group('Символи');if(!onlyMath)command(g,'Символ ▾','symbols',symbolMenu);
   if(!onlySymbols)command(g,'Рівняння','new-equation',()=>{d.equation=true;tab('equation',true);drawEquation();say('Поле рівняння відкрите.');});return;
  }
  if(d.tab==='equation'){
   const g=group('Структури');command(g,'Дріб','fraction',()=>structure('frac'));if(kind==='symbols-math')command(g,'Індекс ▾','index-menu',()=>{close();pop.hidden=false;n('strong','Індекси',pop);command(pop,'Верхній індекс','power',()=>{close();structure('pow');equationHost.querySelector('.word08-power:last-child input')?.focus();}).focus();});
   command(g,'Знак рівності =','equals',()=>structure('eq'));
   command(g,'Вилучити останню структуру','delete',()=>{d.tokens.pop();drawEquation();change();say('Останню структуру вилучено.');});return;
  }
  const g=group('Файл');
  if(download)command(g,'Завантажити DOCX','download',()=>{download(kind==='symbols-math'?d.doc:kind,d);say('Запит на завантаження DOCX надіслано браузеру.');});
  else n('p','Це тренувальний аркуш. Завантаження доступне в практиці.',g);
 }
 function drawEquation(){
  if(!equationHost)return;
  equationHost.replaceChildren();
  if(!d.equation){n('p','Поля рівняння ще немає. Відкрий «Вставлення» → «Рівняння».',equationHost);return;}
  const row=n('div',null,equationHost,{class:'word08-equation',role:'group','aria-label':'Поле рівняння','data-selected':String(selectedEquation)});
  row.style.fontWeight=d.bold?'700':'400';row.style.color='#'+d.color;row.style.fontSize=d.size+'pt';
  let count=0;
  for(const t of d.tokens){
   if(t.type==='eq'){n('span','=',row,{class:'word08-equals'});continue;}
   count++;
   const power=t.type==='pow';
   const b=n('div',null,row,{class:power?'word08-power':'word08-fraction'});
   for(const [key,label] of (power?[['top','Основа степеня'],['bottom','Показник степеня']]:[['top','Чисельник'],['bottom','Знаменник']])){

    const input=n('input',null,b,{type:'text',maxlength:'24','aria-label':power?label:label+' дробу '+count,'data-word08-part':key+count,placeholder:label});
    input.value=t[key];input.oninput=()=>{t[key]=input.value;change();};
   }
  }
  if(!d.tokens.length)n('span','Обери структуру на вкладці «Конструктор формул».',row);
  const selectEquation=command(equationHost,'Виділити рівняння','select-equation',()=>{
   selectedEquation=!selectedEquation;row.dataset.selected=String(selectedEquation);selectEquation.setAttribute('aria-pressed',String(selectedEquation));say(selectedEquation?'Виділено все рівняння.':'Виділення рівняння знято.');
  });selectEquation.setAttribute('aria-pressed',String(selectedEquation));
 }
 if(isList){
  n('h3',kind==='list'?'Види надзвичайних ситуацій та їх приклади':'План екскурсії',page);
  n('p','Торкнися рядка, щоб додати або зняти виділення. Shift + клік виділяє діапазон. На виділеному пункті Tab і Shift+Tab змінюють рівень; Esc знімає виділення.',page,{class:'word08-keyboard'});
  const list=n('div',null,page,{'aria-label':'Абзаци документа'});
  rowButtons=lines.map(({text},i)=>{
   const row=n('div',null,list,{class:'word08-list-row'});
   const mark=command(row,'','marker-'+i,()=>{
    if(!d.levels)return;
    markerLevel=markerLevel===d.levels[i]?null:d.levels[i];selected.clear();updateList();drawRibbon();
    say(markerLevel===null?'Виділення номерів знято.':'Виділено всі номери рівня '+(markerLevel+1)+'. Зміни їх у групі «Шрифт».');
   });mark.className='word08-num';numberButtons.push(mark);
   const b=n('button',null,row,{type:'button','data-word08-row':i,class:'word08-line'});
   n('span',text,b);n('span',' ¶',b,{class:'word08-paragraph-sign','aria-hidden':'true',hidden:''});
   b.onclick=e=>{markerLevel=null;choose(i,e.shiftKey,!e.shiftKey);};
   b.onkeydown=e=>{
    if(e.key==='Escape'){selected.clear();anchor=-1;updateList();say('Виділення знято. Наступний Tab вийде з цього пункту.');return;}
    if(e.key==='Tab'&&d.levels&&selected.has(i)){e.preventDefault();shiftLevel(e.shiftKey?-1:1);}
   };
   return b;
  });updateList();
 }else{
  n('h3',onlyMath?(kind==='train-math'?'Чернетка дробу':'Рівняння'):onlySymbols?'Знаки в тексті':'Символи та рівняння',page);
  if(!onlyMath){
   const label=n('label',onlySymbols?'Рядок символів':'Рядок спеціальних символів',page,{class:'word08-symbol-input'});
   symbolInput=n('input',null,label,{type:'text',maxlength:'100','data-word08':'symbol-input',spellcheck:'false',autocomplete:'off'});
   symbolInput.value=d.symbols;start=end=d.symbols.length;
   const capture=()=>{start=symbolInput.selectionStart??0;end=symbolInput.selectionEnd??start;};
   for(const ev of ['select','keyup','click','blur'])symbolInput.addEventListener(ev,capture);
   symbolInput.oninput=()=>{d.symbols=symbolInput.value;capture();change();};
  }
  if(!onlySymbols){equationHost=n('div',null,page,{class:'word08-equation-area'});drawEquation();}
 }
 editor.addEventListener('keydown',e=>{if(e.key==='Escape'&&!pop.hidden){close();ribbon.querySelector('button')?.focus();}});
 drawRibbon();
}
return {fresh,restore,inputs,numbering,problems,layoutMatch,mount,needed};
})();
