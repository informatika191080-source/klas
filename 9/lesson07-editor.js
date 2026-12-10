'use strict';
window.CyfroTextEditor07=(()=>{
const copy=x=>JSON.parse(JSON.stringify(x));
document.addEventListener('selectionchange',()=>{const e=document.activeElement;if(e?.matches('.word07-paragraph[contenteditable]'))e.dispatchEvent(new Event('word07-selection'));});
const p=(id,text,bold=false,align='left',size=12)=>({id,type:'p',text,bold,align,size});
// Marks are overrides for character ranges; the paragraph retains its base style.
function marks(raw,len){
 if(!Array.isArray(raw))return [];
 return raw.slice(0,400).filter(x=>x&&Number.isInteger(x.from)&&Number.isInteger(x.to)&&x.from>=0&&x.from<x.to&&x.to<=len&&(typeof x.bold==='boolean'||[12,16,22].includes(x.size))).map(x=>({from:x.from,to:x.to,...(typeof x.bold==='boolean'?{bold:x.bold}:{}),...([12,16,22].includes(x.size)?{size:x.size}:{})}));
}
const styleAt=(b,i)=>{let style={bold:b.bold,size:b.size};for(const x of b.marks||[])if(x.from<=i&&i<x.to)style={bold:x.bold??style.bold,size:x.size??style.size};return style;};
function segments(b){
 const boundaries=[...new Set([0,b.text.length,...(b.marks||[]).flatMap(x=>[x.from,x.to])])].sort((a,z)=>a-z);
 return boundaries.slice(0,-1).map((from,i)=>({text:b.text.slice(from,boundaries[i+1]),...styleAt(b,from)}));
}
function changeText(b,text){
 const old=b.text;
 let a=0,end=0;
 while(a<old.length&&a<text.length&&old[a]===text[a])a++;
 while(end<old.length-a&&end<text.length-a&&old[old.length-1-end]===text[text.length-1-end])end++;
 if(old===text)return;
 const delta=text.length-old.length, tail=old.length-end;
 b.marks=(b.marks||[]).flatMap(m=>{
  const ranges=[];
  if(m.from<a)ranges.push({...m,to:Math.min(m.to,a)});
  if(m.to>tail)ranges.push({...m,from:Math.max(m.from,tail)+delta,to:m.to+delta});
  return ranges;
 }).slice(0,400);
 b.text=text;
}
const text1=p('first','Редколегія готує випуск про шкільну майстерню. До п’ятниці зберемо підписи до світлин і звіримо всі імена.');
const text2=p('last','Перед публікацією перевіримо дозволи на фото, прочитаємо матеріал уголос і передамо готову копію вчителю.');
const master=[
 p('title','Шкільна медіамайстерня',true,'center',22),text1,
 p('middle','У випуску є короткі інтерв’ю, добірка робіт і маршрут виставки. Кожен матеріал має свій заголовок та автора.'),
 {id:'schedule',type:'table',rows:[['Що готуємо','Коли'],['Добірка робіт','Середа'],['Підписи до світлин','Четвер']]},
 {id:'picture',type:'image'},
 p('caption','Схема підготовки випуску: від збирання матеріалів до публікації.'),
 p('plan','У середу відповідальні за добірку працюють у бібліотеці. Після перевірки готові матеріали потраплять до редактора випуску.'),text2
];
const second=[
 p('title','План виставки',true,'center',22),
 ...['Реєстрація команд відбувається біля входу.','Стіл із моделями ставимо біля вікна, а ноутбук — на окремій стійці.','Першими свої роботи показують учасники медіагуртка.','На кожен виступ є чотири хвилини й хвилина на запитання.','Гості можуть залишити коментарі на картках біля виходу.','Після перерви зведемо відгуки в одну таблицю.','Підсумки оголосимо у фоє.'].map((t,i)=>p('b'+i,t))
];
const names=['вправа 2.1-1','вправа 2.1-3','вправа 2.1-4'];
const docs=()=>[copy(master),copy(master),copy(second)];
const clean=(raw,base)=>{
 if(!Array.isArray(raw)||raw.length>24)return copy(base);
 const originals=new Map(base.map(x=>[x.id,x]));
 const seen=new Set();
 const rows=raw.map(b=>{
  if(!b||typeof b.id!=='string'||seen.has(b.id))return null;
  seen.add(b.id);
  const o=originals.get(b.id);
  if(o?.type==='table'||o?.type==='image')return copy(o);
  if(b.type!=='p'||(!o&&!/^copy-\d{1,8}$/.test(b.id)))return null;
  const y=p(b.id,String(b.text??'').slice(0,400),b.bold===true,b.align==='center'?'center':'left',[12,16,22].includes(b.size)?b.size:12);
  const m=marks(b.marks,y.text.length);if(m.length)y.marks=m;return y;
 }).filter(Boolean);
 return base.every(b=>rows.some(r=>r.id===b.id))?rows:copy(base);
};
const defaults=()=>({docs:docs(),selected:'',tab:'Головна',mode:'print',modes:[],active:0,split:false,splitAt:50,pair:false,sync:false,zoom:[100,100,100],
 seen:[],saved:[],opened:[],fmt:'',ruler:true,marksShown:false,pageFit:'width',reflections:{},flags:{},seq:0,clip:null,copyStart:false,copyEnd:false});
const formats=['docx','txt','odt','rtf','pdf'];
const strings=(x,list)=>Array.isArray(x)?[...new Set(x.filter(e=>list.includes(e)))]:[];
function restore(raw){
 const d=defaults();
 if(!raw||typeof raw!=='object')return d;
 d.ruler=raw.ruler!==false;d.marksShown=raw.marksShown===true;d.pageFit=raw.pageFit==='paper'?'paper':'width';
 if(Array.isArray(raw.docs))d.docs=d.docs.map((base,i)=>clean(raw.docs[i],base));
 for(const k of ['split','pair','sync','copyStart','copyEnd'])d[k]=raw[k]===true;
 for(const k of ['seq','splitAt'])if(Number.isInteger(raw[k])&&raw[k]>=0&&raw[k]<100000000)d[k]=raw[k];
 d.splitAt=Math.max(30,Math.min(70,d.splitAt));
 if([0,1,2].includes(raw.active))d.active=raw.active;
 if(['Головна','Файл','Подання'].includes(raw.tab))d.tab=raw.tab;
 if(['print','read','web'].includes(raw.mode))d.mode=raw.mode;
 d.modes=strings(raw.modes,['print','read','web']);
 d.seen=strings(raw.seen,['title','middle','schedule','picture']);
 d.saved=strings(raw.saved,formats);d.opened=strings(raw.opened,formats);
 d.fmt=formats.includes(raw.fmt)?raw.fmt:'';
 if(d.docs[d.active].some(x=>x.id===raw.selected))d.selected=raw.selected;
 d.zoom=d.zoom.map((v,i)=>[100,125,150].includes(raw.zoom?.[i])?raw.zoom[i]:v);
 for(const k of ['splitScroll','switched','syncScroll','independent','zoomed','exported','formatted','selection'])d.flags[k]=raw.flags?.[k]===true;
 if(raw.clip?.type==='p'&&typeof raw.clip.text==='string'&&raw.clip.text.length<=400){
  d.clip=p(raw.clip.id,raw.clip.text,raw.clip.bold===true,raw.clip.align==='center'?'center':'left',[12,16,22].includes(raw.clip.size)?raw.clip.size:12);
  const m=marks(raw.clip.marks,d.clip.text.length);if(m.length)d.clip.marks=m;
 }
 for(const k of ['format','size','appearance','mode'])if(typeof raw.reflections?.[k]==='string')d.reflections[k]=raw.reflections[k].slice(0,400);
 return d;
}
const modeNames={print:'Розмітка друку',read:'Режим читання',web:'Вебдокумент'};
function mount(host,{n,btn,d,update,kind,onGuide=()=>{}}){
 const F=window.CyfroTextFormats07, practice=kind.startsWith('work'), canCompare=kind==='work2', canFormats=kind==='work1';
 const sim1=kind==='sim1',sim2=kind==='sim2',sim3=kind==='sim3';
 const root=n('section',null,host,{class:'word07-editor','aria-label':'Навчальний текстовий редактор'});
 const title=n('div',null,root,{class:'word07-title'});
 const appIcon=n('span',null,title,{class:'word07-app-icon','aria-hidden':'true'});
 const fileTitle=n('strong','',title);
 n('span','Навчальний редактор',title,{class:'word07-brand'});
 const ribbon=n('div',null,root,{class:'word07-ribbon',role:'group','aria-label':'Вкладки редактора'});
 const tools=n('div',null,root,{class:'word07-tools',role:'group','aria-label':'Стрічка команд'});
 const workArea=n('div',null,root,{class:'word07-area'});
 const views=n('div',null,workArea,{class:'word07-views'}),inspector=n('section',null,workArea,{class:'word07-inspector','aria-label':'Властивості об’єкта'});
 const shelf=n('section',null,workArea,{class:'word07-files','aria-label':'Керування файлами'});
 const line=n('footer',null,root,{class:'word07-status'}), state=n('span','',line,{role:'status','aria-live':'polite'});
 const statusTools=n('div',null,line,{class:'word07-status-tools'});
 let panes=[],syncing=false,cache=new Map(),splitSeen=new Set(),drawer=false,range=null;
 const docData=i=>d.docs[i];
 const refresh=(which,act)=>{act();update();render();root.querySelector('[data-word="'+which+'"]')?.focus({preventScroll:true});};
 const symbols={
  copy:'M8 8h10a1 1 0 0 1 1 1v11H8V8ZM15 5V3H4v13h2',
  paste:'M8 5H5v16h14V5h-3M8 4h8v4H8zM8 12h8M8 16h6',
  document:'M6 3h8l4 4v14H6zM14 3v5h4M9 12h6m-6 4h6',
  'undo-insert':'M9 6 4 11l5 5M4 11h10a5 5 0 0 1 5 5v2',
  left:'M4 5h16M4 9h10M4 13h16M4 17h10',
  center:'M4 5h16M7 9h10M4 13h16M7 17h10',
 };
 function iconFor(id){
  if(!symbols[id])return null;
  const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),path=document.createElementNS(ns,'path');
  for(const [name,value] of Object.entries({viewBox:'0 0 24 24',fill:'none',stroke:'currentColor','stroke-width':'1.7','stroke-linejoin':'round','stroke-linecap':'round','aria-hidden':'true',focusable:'false'}))svg.setAttribute(name,value);
  path.setAttribute('d',symbols[id]);svg.append(path);return svg;
 }
 appIcon.append(iconFor('document'));
 const button=(area,id,label,fn,on,face)=>{
  const b=btn(area,face||label,fn);b.dataset.word=id;
  if(face){b.setAttribute('aria-label',label);b.title=label;const svg=iconFor(id);if(svg)b.replaceChildren(svg);}
  if(on!==undefined)b.setAttribute('aria-pressed',String(on));return b;
 };
 const group=(label)=>{const g=n('section',null,tools,{class:'word07-group','aria-label':label});const controls=n('div',null,g,{class:'word07-controls'});n('small',label,g);return controls;};
 const invalidate=()=>{cache.clear();d.saved=[];d.opened=[];d.flags.exported=false;};
 const current=()=>docData(d.active).find(b=>b.id===d.selected);
 function paintSelected(){
  for(const el of views.querySelectorAll('[data-word-object]')){
   const selected=el.dataset.wordObject===d.selected&&Number(el.dataset.wordDoc)===d.active;
   el.dataset.selected=String(selected);
  }
  const b=current();
  root.dataset.selection=b?.type==='p'&&range?.id===b.id&&range.from===0&&range.to===b.text.length&&range.to>0?'full':'partial';
  const font=root.querySelector('[data-word="size"]');
  const print=root.querySelector('[data-word="bold"]');
  const center=root.querySelector('[data-word="center"]');
  const left=root.querySelector('[data-word="left"]');
  const copyButton=root.querySelector('[data-word="copy"]');
  const bold=b?.type==='p'&&Boolean(styleAt(b,range?.id===b.id?range.from:0).bold);
  if(print){print.disabled=b?.type!=='p'||d.mode==='read'||!!d.fmt;print.setAttribute('aria-pressed',String(bold));}
  if(center){center.disabled=b?.type!=='p'||d.mode==='read'||!!d.fmt;center.setAttribute('aria-pressed',String(b?.align==='center'));}
  if(left)left.disabled=b?.type!=='p'||d.mode==='read'||!!d.fmt;
  if(copyButton)copyButton.disabled=b?.type!=='p'||d.mode==='read'||!!d.fmt;
  if(font){font.disabled=b?.type!=='p'||d.mode==='read'||!!d.fmt;font.value=b?.type==='p'?styleAt(b,range?.id===b.id?range.from:0).size:12;}
 }
 const objectLabel=b=>b.type==='table'?'Таблиця розкладу':b.type==='image'?'Ілюстрація':b.id==='title'?'Заголовок':b.id==='first'?'Перший абзац':b.id==='last'?'Останній абзац':b.id==='middle'?'Основний абзац':b.id.startsWith('copy-')?'Копія абзацу':'Абзац';
 function updateLine(message){
  const b=current(),words=F.plain(docData(d.active)).trim().split(/\s+/).filter(Boolean).length;
  state.textContent=message||'Слів: '+words+' · '+(b?objectLabel(b):modeNames[d.mode]);
 }
 function selected(b,i,snapshot=null){
  const changed=d.active!==i||d.selected!==b.id;
  d.active=i;d.selected=b.id;range=snapshot;
  if(changed){if(canFormats||b.type!=='p')drawer=true;drawInspector();update();}
  paintSelected();updateLine();onGuide();
 }
 function domRange(e){
  const sel=window.getSelection();
  if(!sel?.rangeCount||!e.contains(sel.anchorNode)||!e.contains(sel.focusNode))return null;
  const r=sel.getRangeAt(0), prefix=document.createRange();
  prefix.selectNodeContents(e);prefix.setEnd(r.startContainer,r.startOffset);
  const from=prefix.toString().length;
  return {from,to:from+r.toString().length};
 }
 function caret(e,pos,end=pos){
  if(!e)return;
  const find=k=>{const walk=document.createTreeWalker(e,NodeFilter.SHOW_TEXT);for(let node=walk.nextNode();node;node=walk.nextNode()){if(k<=node.length)return [node,k];k-=node.length;}return [e,e.childNodes.length];};
  e.focus({preventScroll:true});
  const r=document.createRange();r.setStart(...find(pos));r.setEnd(...find(end));
  const selection=window.getSelection();selection.removeAllRanges();selection.addRange(r);
 }
 function showBlock(b,i,parent,interactive=true){
  const section=n('section',null,parent,{class:'word07-obj','data-kind':b.type});
  if(interactive){section.dataset.wordObject=b.id;section.dataset.wordDoc=i;section.dataset.selected=String(d.active===i&&d.selected===b.id);}
  if(b.type==='table'){
   const table=n('table',null,section), tbody=n('tbody',null,table);
   b.rows.forEach((row,j)=>{const tr=n('tr',null,tbody);row.forEach(t=>n(j===0?'th':'td',t,tr,j===0?{scope:'col'}:{}));});
  }else if(b.type==='image'){
   const pic=n('canvas',null,section,{width:'270',height:'100',role:'img','aria-label':'Навчальна схема з трьох блоків'});
   F.drawDiagram(pic.getContext('2d'),0,0,270,100);
  }else{
   const e=n(b.id==='title'?'h5':'p',null,section,{class:'word07-paragraph'});
   const zoom=d.zoom[i]/100;
   e.style.setProperty('--word07-font-size',((b.size||12)*zoom*1.333)+'px');e.style.fontWeight=b.bold?'700':'400';e.style.textAlign=b.align||'left';
   if(b.marks?.length){
    segments(b).forEach(x=>{const span=n('span',x.text,e);span.style.fontWeight=x.bold?'700':'400';span.style.setProperty('--word07-font-size',(x.size*zoom*1.333)+'px');});
   }else e.textContent=b.text;
   if(interactive){
    // Editing is text-only: pupil HTML is never inserted or stored.
    e.setAttribute('contenteditable','plaintext-only');e.setAttribute('role','textbox');e.setAttribute('aria-label',objectLabel(b));e.setAttribute('aria-multiline','true');
    e.dataset.word='obj-'+b.id;
    const snapshot=()=>{const r=domRange(e);if(r)selected(b,i,{id:b.id,...r});};
    e.addEventListener('focus',()=>selected(b,i,{id:b.id,...(domRange(e)||{from:0,to:0})}));
    e.addEventListener('pointerup',snapshot);e.addEventListener('keyup',snapshot);e.addEventListener('word07-selection',snapshot);
    e.addEventListener('beforeinput',event=>{
     if(event.inputType==='insertParagraph'||event.inputType==='insertLineBreak'){event.preventDefault();return;}
    });
    e.addEventListener('input',()=>{
     const nextText=e.textContent.slice(0,400);
     if(e.textContent!==nextText){e.textContent=nextText;caret(e,nextText.length);}
     changeText(b,nextText);invalidate();update();updateLine();drawFiles();snapshot();
    });
    e.addEventListener('keydown',event=>{
     if(!(event.ctrlKey||event.metaKey)||event.altKey)return;
     const k=event.key.toLowerCase();
     if(k==='a'){event.preventDefault();caret(e,0,b.text.length);selected(b,i,{id:b.id,from:0,to:b.text.length});}
     if(k==='b'){event.preventDefault();applyBold();}
    });
    if(canCompare){
     e.addEventListener('copy',()=>copyText(false));
     e.addEventListener('paste',event=>{
      const plain=event.clipboardData?.getData('text/plain');
      // Only the editor's copied text is handled as a document block.
      if(d.clip&&plain===d.clip.text){event.preventDefault();insertClip();}
     });
    }
   }
  }
  if(interactive&&b.type!=='p'){
   section.tabIndex=0;section.dataset.word='obj-'+b.id;section.setAttribute('role','group');section.setAttribute('aria-label',objectLabel(b)+' · вибрати клавішею Enter');
   section.onclick=()=>selected(b,i);section.onkeydown=event=>{if(['Enter',' '].includes(event.key)){event.preventDefault();selected(b,i);}};
  }
 }
 function edit(id,fn){
  const b=current();
  if(b?.type!=='p'||d.mode==='read'||d.fmt)return;
  const snapshot=range?.id===b.id?{...range}:null,i=d.active;
  fn(b,snapshot);invalidate();update();render();
  if(snapshot){const pane=panes.find(z=>z.index===i&&z.area.querySelector('[data-word="obj-'+b.id+'"]'));caret(pane?.area.querySelector('[data-word="obj-'+b.id+'"]'),snapshot.from,snapshot.to);range=snapshot;paintSelected();}
  else root.querySelector('[data-word="'+id+'"]')?.focus({preventScroll:true});
 }
 function applyBold(){
  if(!range||range.from===range.to){updateLine('Виділи текст на аркуші, щоб застосувати напівжирне накреслення.');return;}
  edit('bold',(b,r)=>{
   if(r&&r.to>r.from&&(r.from>0||r.to<b.text.length)){
    b.marks=[...(b.marks||[]),{from:r.from,to:r.to,bold:!styleAt(b,r.from).bold}].slice(-400);
   }else{
    b.bold=!b.bold;b.marks=(b.marks||[]).map(({bold,...m})=>m).filter(m=>m.size);
    if(!b.marks.length)delete b.marks;
   }
   if(b.id==='middle'&&b.bold)d.flags.formatted=true;
  });
 }
 function copyText(refreshToolbar=true){
  const b=current();if(b?.type!=='p'||d.fmt||d.mode==='read')return;
  const r=range?.id===b.id?range:null;
  if(r&&r.to>r.from){
   d.clip={...copy(b),text:b.text.slice(r.from,r.to)};
   d.clip.marks=(b.marks||[]).map(m=>({...m,from:Math.max(0,m.from-r.from),to:Math.min(r.to-r.from,m.to-r.from)})).filter(m=>m.from<m.to);
  }else d.clip=copy(b);
  update();
  const paste=root.querySelector('[data-word="paste"]');if(paste)paste.disabled=false;
  updateLine('Скопійовано: '+d.clip.text.slice(0,50));
  if(refreshToolbar)root.querySelector('[data-word="copy"]')?.focus({preventScroll:true});
 }
 function insertClip(){
  if(!d.clip||!canCompare||d.active!==0||d.fmt||d.mode==='read')return;
  const b=current(),r=range?.id===b?.id?range:null;
  if(!b||b.type!=='p'||!r){updateLine('Спочатку постав курсор на аркуші в місце вставлення.');return;}
  const blocks=d.docs[0],idx=blocks.indexOf(b);
  const edge=r.from===r.to&&(r.from===0||r.to===b.text.length);
  if(edge){
   if(blocks.length>=22){updateLine('Забагато вставлених абзаців. Скористайся скасуванням.');return;}
   const next={...copy(d.clip),id:'copy-'+(++d.seq)};
   blocks.splice(idx+(r.from===0?0:1),0,next);
   d.copyStart=blocks[0].text===blocks.find(x=>x.id==='last').text;
   d.copyEnd=blocks.at(-1).text===blocks.find(x=>x.id==='first').text;
   d.selected=next.id;range={id:next.id,from:next.text.length,to:next.text.length};
  }else{
   const pasted=d.clip.text.slice(0,Math.max(0,400-(b.text.length-(r.to-r.from))));
   changeText(b,b.text.slice(0,r.from)+pasted+b.text.slice(r.to));
   range={id:b.id,from:r.from+pasted.length,to:r.from+pasted.length};
  }
  invalidate();update();render();
  const e=views.querySelector('[data-word="obj-'+range.id+'"]');caret(e,range.from);updateLine('Вставлено в документ.');
 }
 function drawInspector(){
  inspector.replaceChildren();
  if(d.mode==='read'||d.fmt||!drawer){inspector.hidden=true;return;}
  inspector.hidden=false;
  n('h4','Властивості об’єкта',inspector);
  button(inspector,'close-inspector','Закрити властивості',()=>{drawer=false;drawInspector();},undefined,'×');
  const b=docData(d.active).find(x=>x.id===d.selected);
  if(!b){n('p','Скористайся кнопкою «Вибрати» біля потрібного об’єкта.',inspector);return;}
  let description=b.type==='table'?'Таблиця · '+b.rows.length+' рядки × '+b.rows[0].length+' стовпці':b.type==='image'?'Ілюстрація · 270 × 100 пікселів у вихідному зразку · у тексті':(b.id==='title'?'Заголовок':'Абзац')+' · Arial · '+b.size+' пт · '+(b.bold?'напівжирне':'звичайне')+' · '+(b.align==='center'?'по центру':'ліворуч');
  n('p',description,inspector,{class:'word07-properties'});
  if(canFormats&&['title','middle','schedule','picture'].includes(b.id)){
   const recorded=d.seen.includes(b.id);
   const capture=button(inspector,'record','Зафіксувати властивості',()=>refresh('record',()=>{if(!recorded)d.seen.push(b.id);}));
   if(recorded){capture.disabled=true;n('small','Зафіксовано.',inspector);}
  }

 }
 function panel(index,name){
  const wrap=n('section',null,views,{class:'word07-pane'});n('h5',name,wrap);
  const area=n('div',null,wrap,{class:'word07-scroll',tabindex:'0','aria-label':name+', область прокручування','data-word-pane':String(panes.length)});
  if(d.ruler&&d.mode==='print'){
   const ruler=n('div',null,area,{class:'word07-ruler','aria-hidden':'true'});
   const ticks=n('div',null,ruler);
   for(let i=0;i<=8;i++)n('span',String(i*2),ticks);
  }
  const paper=n('article',null,area,{class:'word07-paper','aria-label':'Аркуш документа'});
  docData(index).forEach(b=>showBlock(b,index,paper,d.mode!=='read'));
  panes.push({index,area});
  const paneNav=n('div',null,wrap,{class:'word07-pane-nav','aria-label':'Навігація аркушем'});
  for(const [label,to] of [['На початок',0],['У кінець',1]]){
   button(paneNav,(to?'bottom-':'top-')+(panes.length-1),label,()=>{
    const max=area.scrollHeight-area.clientHeight;
    area.scrollTop=to?max:0;
    if(d.split){splitSeen.add(area.dataset.wordPane);if(splitSeen.size===2)d.flags.splitScroll=true;}
    if(d.pair){
     if(d.sync){const other=panes.find(x=>x.area!==area)?.area;if(other)other.scrollTop=to?other.scrollHeight-other.clientHeight:0;d.flags.syncScroll=true;}
     else if(d.flags.syncScroll)d.flags.independent=true;
    }
    if(canCompare&&index===0&&d.mode!=='read'&&d.tab!=='Файл'){
     const blocks=docData(0).filter(b=>b.type==='p'),b=to?blocks.at(-1):blocks[0],e=area.querySelector('[data-word="obj-'+b.id+'"]');
     if(e){const at=to?b.text.length:0;caret(e,at);selected(b,index,{id:b.id,from:at,to:at});area.scrollTop=to?max:0;}
    }
    update();onGuide();
   },undefined,to?'↓':'↑');
  }
  area.addEventListener('scroll',()=>{
   onGuide();
   if(d.split&&area.scrollTop>0){splitSeen.add(area.dataset.wordPane);if(splitSeen.size===2){d.flags.splitScroll=true;update();}}
   if(!d.pair)return;
   if(!d.sync){if(d.flags.syncScroll&&!syncing){d.flags.independent=true;update();}return;}
   if(syncing)return;
   const other=panes.find(x=>x.area!==area)?.area;
   if(!other||area.scrollHeight<=area.clientHeight)return;
   syncing=true;other.scrollTop=area.scrollTop/(area.scrollHeight-area.clientHeight)*(other.scrollHeight-other.clientHeight);
   requestAnimationFrame(()=>{syncing=false;});d.flags.syncScroll=true;update();
  });
  if(d.pair){
   const label=n('label','Масштаб',paneNav,{class:'practice-field'});
   const z=n('select',null,label,{'data-word':'zoom-'+index,'aria-label':'Масштаб · '+name});
   [100,125,150].forEach(v=>n('option',v+'%',z,{value:v}));z.value=d.zoom[index];
   z.onchange=()=>refresh('zoom-'+index,()=>{d.zoom[index]=Number(z.value);d.flags.zoomed=[1,2].some(i=>d.zoom[i]!==100);});
  }
 }
 function blob(fmt){
  if(!cache.has(fmt))cache.set(fmt,F.writers[fmt](d.docs[0]));
  return cache.get(fmt);
 }
 function drawFiles(){
  shelf.replaceChildren();shelf.hidden=d.tab!=='Файл'||!canFormats||!d.saved.length;
  if(shelf.hidden)return;
  n('h4','Збережені копії',shelf);
  n('p','Це розміри створених файлів у байтах. У Microsoft Word вони можуть відрізнятися. PDF у тренажері є знімком сторінки.',shelf,{class:'word07-subtle'});
  const list=n('ul',null,shelf);
  d.saved.forEach(fmt=>{
   const row=n('li',null,list);
   n('span','вправа 2.1-1.'+fmt+' · '+blob(fmt).size+' Б',row);
   button(row,'preview-'+fmt,'Переглянути '+fmt.toUpperCase(),()=>refresh('preview-'+fmt,()=>{d.fmt=fmt;if(!d.opened.includes(fmt))d.opened.push(fmt);}));
   button(row,'download-'+fmt,'Завантажити '+fmt.toUpperCase(),()=>F.download(blob(fmt),'вправа 2.1-1.'+fmt));
  });
 }
 function render(){
  const offsets=panes.map(i=>i.area.scrollTop),oldCount=panes.length;
  ribbon.replaceChildren();tools.replaceChildren();statusTools.replaceChildren();views.replaceChildren();panes=[];
  fileTitle.textContent=(d.fmt?names[0]+'.'+d.fmt:names[d.active]+'.docx')+' · Документи';
  for(const [tab,label] of [['Файл','Файл'],['Головна','Основне'],['Подання','Подання']])button(ribbon,'tab-'+tab,label,()=>refresh('tab-'+tab,()=>{d.tab=tab;if(tab!=='Файл')d.fmt='';}),d.tab===tab);
  root.dataset.mode=d.mode;root.dataset.tab=d.tab;root.dataset.marks=String(d.marksShown);root.dataset.pageFit=d.pageFit;
  if(d.tab==='Файл'){
   const file=group(canCompare?'Зберегти як':'Зберегти копію');
   if(canFormats){
    const label=n('label','Формат ',file,{class:'word07-inline'});
    const fmtSel=n('select',null,label,{'data-word':'format-select','aria-label':'Формат файла'});
    formats.forEach(f=>n('option',f.toUpperCase(),fmtSel,{value:f}));
    fmtSel.value=d.saveFormat||'docx';fmtSel.onchange=()=>{d.saveFormat=fmtSel.value;update();};
    button(file,'create-format','Зберегти як',()=>refresh('create-format',()=>{
     const fmt=fmtSel.value;blob(fmt);if(!d.saved.includes(fmt))d.saved.push(fmt);d.fmt='';
    }));
   }
   if(canCompare)button(file,'export','Завантажити вправу 2.1-2 (DOCX)',()=>{
    F.download(F.writers.docx(d.docs[0]),'вправа 2.1-2.docx');d.flags.exported=true;update();updateLine('Документ завантажено у форматі DOCX.');
   });
   if(!practice)n('p','Збереження в різних форматах доступне у практиці.',file);
   button(file,'file-back','Повернутися до аркуша',()=>refresh('tab-Головна',()=>{d.tab='Головна';d.fmt='';}));
  }else if(d.tab==='Головна'){
   if(canCompare){
    const clip=group('Буфер обміну');
    button(clip,'copy','Копіювати',()=>copyText(),undefined,'▣');
    const paste=button(clip,'paste','Вставити',insertClip,undefined,'▤');
    paste.disabled=!d.clip||d.active!==0||d.mode==='read'||Boolean(d.fmt);
    if(d.docs[0].some(x=>x.id.startsWith('copy-'))&&d.active===0)button(clip,'undo-insert','Скасувати останнє вставлення',()=>refresh('undo-insert',()=>{
     const copies=d.docs[0].filter(b=>b.id.startsWith('copy-'));
     const last=copies.reduce((a,b)=>Number(a.id.slice(5))>Number(b.id.slice(5))?a:b);
     d.docs[0]=d.docs[0].filter(b=>b!==last);d.flags.exported=false;
     d.copyStart=d.docs[0][0].id.startsWith('copy-');d.copyEnd=d.docs[0].at(-1).id.startsWith('copy-');
     if(d.selected===last.id){d.selected='';range=null;}
    }),undefined,'↶');
   }
   const font=group('Шрифт');n('span','Arial',font,{class:'word07-fontname'});
   const size=n('select',null,font,{'data-word':'size','aria-label':'Розмір шрифту, пункти'});
   [12,16,22].forEach(v=>n('option',String(v),size,{value:v}));
   size.onchange=()=>edit('size',(b,r)=>{
    const value=Number(size.value);
    if(r&&r.to>r.from&&(r.from>0||r.to<b.text.length))b.marks=[...(b.marks||[]),{from:r.from,to:r.to,size:value}].slice(-400);
    else{b.size=value;b.marks=(b.marks||[]).map(({size,...m})=>m).filter(m=>typeof m.bold==='boolean');if(!b.marks.length)delete b.marks;}
   });
   button(font,'bold','Напівжирний',applyBold,false,'Ж');
   const paragraph=group('Абзац');
   button(paragraph,'left','Вирівняти ліворуч',()=>edit('left',b=>{b.align='left';}),undefined,'☰');
   button(paragraph,'center','По центру',()=>edit('center',b=>{b.align='center';}),false,'≡');
   button(paragraph,'marks','Показати знаки абзаців',()=>{d.marksShown=!d.marksShown;root.dataset.marks=String(d.marksShown);root.querySelector('[data-word=marks]').setAttribute('aria-pressed',String(d.marksShown));update();},d.marksShown,'¶');
   const review=group('Об’єкти');
   button(review,'properties','Властивості',()=>{drawer=!drawer;drawInspector();});
  }else{
   const modes=group('Подання документа');
   for(const [mode,title] of Object.entries(modeNames))button(modes,'mode-'+mode,title,()=>refresh('mode-'+mode,()=>{d.mode=mode;d.fmt='';if(!d.modes.includes(mode))d.modes.push(mode);}),d.mode===mode);
   const show=group('Показати');
   button(show,'ruler','Лінійка',()=>refresh('ruler',()=>{d.ruler=!d.ruler;}),d.ruler&&d.mode==='print');
   show.querySelector('button').disabled=d.mode!=='print';
   if(canCompare||sim3){
    const windows=group('Вікно');
    button(windows,'split',d.split?'Зняти розділення':'Розділити',()=>refresh('split',()=>{d.split=!d.split;d.pair=false;d.sync=false;d.fmt='';}),d.split);
    if(canCompare){
     const switcher=n('select',null,windows,{'data-word':'switch','aria-label':'Перехід між вікнами'});
     names.forEach((name,i)=>n('option',name+'.docx',switcher,{value:i}));switcher.value=d.active;
     switcher.onchange=()=>refresh('switch',()=>{d.active=Number(switcher.value);d.selected='';range=null;d.fmt='';d.pair=d.split=false;if(d.active===1||d.active===2)d.flags.switched=true;});
     button(windows,'pair',d.pair?'Закрити перегляд поруч':'Переглянути поруч',()=>refresh('pair',()=>{d.pair=!d.pair;d.split=false;d.fmt='';d.sync=d.pair;}),d.pair);
     if(d.pair)button(windows,'sync','Синхронне прокручування',()=>refresh('sync',()=>{d.sync=!d.sync;}),d.sync);
    }
    if(d.split){
     const label=n('label','Межа поділу · '+d.splitAt+'%',windows,{class:'word07-inline'});
     const slider=n('input',null,label,{type:'range',min:'30',max:'70',step:'5',value:d.splitAt,'data-word':'split-at','aria-label':'Межа поділу'});
     slider.oninput=()=>{d.splitAt=Number(slider.value);label.firstChild.textContent='Межа поділу · '+d.splitAt+'%';views.style.setProperty('--word07-split',d.splitAt/100);update();};
    }
   }
  }
  views.dataset.mode=d.mode;views.dataset.arrange=d.fmt?'preview':d.pair?'pair':d.split?'split':'single';
  views.style.setProperty('--word07-split',d.splitAt/100);
  views.hidden=d.tab==='Файл'&&!d.fmt;
  if(d.fmt){
   const preview=n('article',null,views,{class:'word07-preview word07-paper'});
   n('h5','Порівняльний перегляд: '+d.fmt.toUpperCase(),preview);
   button(preview,'close-preview','До списку копій',()=>refresh('file-back',()=>{d.fmt='';}));
   if(d.fmt==='txt')n('pre',F.plain(docData(0)),preview);
   else{
    n('p',d.fmt==='pdf'?'Вигляд сторінки зафіксовано. Редагувати тут не можна.':'У цьому зразку збережено оформлення, таблицю та ілюстрацію. Щоб перевірити у своєму застосунку, завантаж файл.',preview);
    docData(0).forEach(b=>showBlock(b,0,preview,false));
   }
  }else if(d.tab!=='Файл'){
   if(d.split){panel(d.active,'Верхня область · '+names[d.active]);panel(d.active,'Нижня область · '+names[d.active]);}
   else if(d.pair){panel(1,names[1]);panel(2,names[2]);}
   else panel(d.active,names[d.active]);
  }
  if(oldCount===panes.length)panes.forEach((pane,i)=>{pane.area.scrollTop=offsets[i];});
  if(d.tab!=='Файл'){
   button(statusTools,'page-fit',d.pageFit==='paper'?'За шириною вікна':'Аркуш А4',()=>refresh('page-fit',()=>{d.pageFit=d.pageFit==='paper'?'width':'paper';}));
  }
  if(d.tab!=='Файл'&&!d.pair){
   const zoom=n('select',null,statusTools,{'data-word':'status-zoom','aria-label':'Масштаб аркуша'});
   [100,125,150].forEach(v=>n('option',v+' %',zoom,{value:v}));zoom.value=d.zoom[d.active];zoom.onchange=()=>refresh('status-zoom',()=>{d.zoom[d.active]=Number(zoom.value);});
  }
  updateLine();drawInspector();drawFiles();paintSelected();onGuide();
 }
 render();
 return root;
}
return {mount,restore,defaults,formats,names,master,text1,text2,segments};
})();
