'use strict';
window.CyfroTextEditor07=(()=>{
const copy=x=>JSON.parse(JSON.stringify(x));
const p=(id,text,bold=false,align='left',size=12)=>({id,type:'p',text,bold,align,size});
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
  return p(b.id,String(b.text??'').slice(0,400),b.bold===true,b.align==='center'?'center':'left',[12,16,22].includes(b.size)?b.size:12);
 }).filter(Boolean);
 return base.every(b=>rows.some(r=>r.id===b.id))?rows:copy(base);
};
const defaults=()=>({docs:docs(),selected:'',tab:'Головна',mode:'print',modes:[],active:0,split:false,splitAt:50,pair:false,sync:false,zoom:[100,100,100],
 seen:[],saved:[],opened:[],fmt:'',reflections:{},flags:{},seq:0,clip:null,copyStart:false,copyEnd:false});
const formats=['docx','txt','odt','rtf','pdf'];
const strings=(x,list)=>Array.isArray(x)?[...new Set(x.filter(e=>list.includes(e)))]:[];
function restore(raw){
 const d=defaults();
 if(!raw||typeof raw!=='object')return d;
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
 if(raw.clip?.type==='p'&&typeof raw.clip.text==='string'&&raw.clip.text.length<=400)d.clip=p(raw.clip.id,raw.clip.text,raw.clip.bold===true,raw.clip.align==='center'?'center':'left',[12,16,22].includes(raw.clip.size)?raw.clip.size:12);
 for(const k of ['format','size','appearance','mode'])if(typeof raw.reflections?.[k]==='string')d.reflections[k]=raw.reflections[k].slice(0,400);
 return d;
}
const modeNames={print:'Розмітка друку',read:'Режим читання',web:'Вебдокумент'};
function mount(host,{n,btn,d,update,kind}){
 const F=window.CyfroTextFormats07, practice=kind.startsWith('work'), canCompare=kind==='work2', canFormats=kind==='work1';
 const sim1=kind==='sim1',sim2=kind==='sim2',sim3=kind==='sim3';
 const root=n('section',null,host,{class:'word07-editor','aria-label':'Навчальний текстовий редактор'});
 n('h4','Документи · навчальний редактор',root);
 n('p','Це навчальна модель, а не Microsoft Word. Команди діють на документ тут, у браузері.',root,{class:'word07-subtle'});
 const ribbon=n('div',null,root,{class:'word07-ribbon'}),tools=n('div',null,root,{class:'word07-tools',role:'group','aria-label':'Команди вкладки'});
 const state=n('p','',root,{class:'word07-state',role:'status'});
 const views=n('div',null,root,{class:'word07-views'}), inspector=n('section',null,root,{class:'word07-inspector','aria-label':'Властивості об’єкта'});
 const shelf=n('section',null,root,{class:'word07-files','aria-label':'Збережені формати'});
 let panes=[],busy=false,syncing=false,cache=new Map(),splitSeen=new Set();
 const docData=i=>d.docs[i];
 const refresh=(which,act)=>{act();update();render();root.querySelector('[data-word="'+which+'"]')?.focus({preventScroll:true});};
 const button=(area,id,label,fn,on)=>{const b=btn(area,label,fn);b.dataset.word=id;if(on!==undefined)b.setAttribute('aria-pressed',String(on));return b;};
 const select=(id,caption,index)=>{d.active=index;d.selected=id;update();drawInspector();paintSelected();};
 function paintSelected(){
  views.querySelectorAll('[data-word-object]').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.wordObject===d.selected&&Number(el.dataset.wordDoc)===d.active)));
 }
 const showBlock=(b,i,parent,interactive=true,limited=false)=>{
  const section=n('section',null,parent,{class:'word07-obj','data-kind':b.type});
  if(interactive){
   const label=b.type==='table'?'Таблиця розкладу':b.type==='image'?'Ілюстрація':b.id==='title'?'Заголовок':b.id==='first'?'Перший абзац':b.id==='last'?'Останній абзац':b.id==='middle'?'Основний абзац':b.id.startsWith('copy-')?'Копія абзацу':'Абзац';
   const buttonNode=button(section,'obj-'+b.id,'Вибрати: '+label,()=>select(b.id,label,i),d.active===i&&d.selected===b.id);
   buttonNode.dataset.wordObject=b.id;buttonNode.dataset.wordDoc=i;
  }
  if(b.type==='table'){
   const table=n('table',null,section), tbody=n('tbody',null,table);
   b.rows.forEach((row,j)=>{const tr=n('tr',null,tbody);row.forEach(t=>n(j===0?'th':'td',t,tr,j===0?{scope:'col'}:{}));});
  }else if(b.type==='image'){
   const pic=n('canvas',null,section,{width:'270',height:'100',role:'img','aria-label':'Навчальна схема з трьох блоків'});
   F.drawDiagram(pic.getContext('2d'),0,0,270,100);
  }else{
   const e=n(b.id==='title'?'h5':'p',b.text,section);
   e.style.fontSize=((b.size||12)*d.zoom[i]/100*1.333)+'px';e.style.fontWeight=b.bold?'700':'400';e.style.textAlign=b.align||'left';
   e.style.whiteSpace='pre-wrap';
  }
 };
 function drawInspector(){
  inspector.replaceChildren();
  if(d.mode==='read'||d.fmt){inspector.hidden=true;return;}
  inspector.hidden=false;
  n('h4','Властивості об’єкта',inspector);
  const b=docData(d.active).find(x=>x.id===d.selected);
  if(!b){n('p','Скористайся кнопкою «Вибрати» біля потрібного об’єкта.',inspector);return;}
  let description=b.type==='table'?'Таблиця · '+b.rows.length+' рядки × '+b.rows[0].length+' стовпці':b.type==='image'?'Ілюстрація · 270 × 100 пікселів у вихідному зразку · у тексті':(b.id==='title'?'Заголовок':'Абзац')+' · Arial · '+b.size+' пт · '+(b.bold?'напівжирне':'звичайне')+' · '+(b.align==='center'?'по центру':'ліворуч');
  n('p',description,inspector,{class:'word07-properties'});
  if(canFormats&&['title','middle','schedule','picture'].includes(b.id)){
   const recorded=d.seen.includes(b.id);
   const capture=button(inspector,'record','Зафіксувати властивості',()=>refresh('record',()=>{if(!recorded)d.seen.push(b.id);}));
   if(recorded){capture.disabled=true;n('small','Зафіксовано.',inspector);}
  }
  if(b.type==='p'&&(practice||sim1)){
   if(d.mode==='read')return;
   const label=n('label','Текст вибраного абзацу',inspector,{class:'practice-field'});
   const input=n('textarea',null,label,{maxlength:'400',rows:'2'});input.value=b.text;
   input.addEventListener('input',()=>{b.text=input.value;d.flags.exported=false;cache.clear();d.saved=[];d.opened=[];update();});
   button(inspector,'apply','Застосувати редагування',()=>refresh('apply',()=>{}));
  }
 }
 function panel(index,name){
  const wrap=n('section',null,views,{class:'word07-pane'});n('h5',name,wrap);
  const area=n('div',null,wrap,{class:'word07-scroll',tabindex:'0','aria-label':name+', область прокручування','data-word-pane':String(panes.length)});
  docData(index).forEach(b=>showBlock(b,index,area,d.mode!=='read'));
  panes.push({index,area});
  for(const [label,to] of [['На початок',0],['У кінець',1]]){
   button(wrap,(to?'bottom-':'top-')+(panes.length-1),label,()=>{
    const max=area.scrollHeight-area.clientHeight;
    area.scrollTop=to?max:0;
    if(d.split){splitSeen.add(area.dataset.wordPane);if(splitSeen.size===2)d.flags.splitScroll=true;}
    if(d.pair){
     if(d.sync){const other=panes.find(x=>x.area!==area)?.area;if(other)other.scrollTop=to?other.scrollHeight-other.clientHeight:0;d.flags.syncScroll=true;}
     else if(d.flags.syncScroll)d.flags.independent=true;
    }
    update();
   });
  }
  area.addEventListener('scroll',()=>{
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
   const label=n('label','Масштаб · '+name,wrap,{class:'practice-field'});
   const z=n('select',null,label,{'data-word':'zoom-'+index});
   [100,125,150].forEach(v=>n('option',v+'%',z,{value:v}));z.value=d.zoom[index];
   z.onchange=()=>refresh('zoom-'+index,()=>{d.zoom[index]=Number(z.value);d.flags.zoomed=[1,2].some(i=>d.zoom[i]!==100);});
  }
 }
 function blob(fmt){
  if(!cache.has(fmt))cache.set(fmt,F.writers[fmt](d.docs[0]));
  return cache.get(fmt);
 }
 function drawFiles(){
  shelf.replaceChildren();shelf.hidden=!canFormats||!d.saved.length;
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
  const offsets=panes.map(i=>i.area.scrollTop);
  const oldCount=panes.length;
  ribbon.replaceChildren();tools.replaceChildren();views.replaceChildren();panes=[];
  for(const tab of ['Файл','Головна','Подання'])button(ribbon,'tab-'+tab,tab,()=>refresh('tab-'+tab,()=>{d.tab=tab;}),d.tab===tab);
  state.textContent='Документ: '+(d.fmt?names[0]+'.'+d.fmt:names[d.active]+'.docx')+' · '+modeNames[d.mode]+(d.pair?' · два файли поруч':d.split?' · два подання одного файла':'');
  if(d.tab==='Файл'){
   if(canFormats)for(const fmt of formats)button(tools,'save-'+fmt,'Створити '+fmt.toUpperCase(),()=>refresh('save-'+fmt,()=>{blob(fmt);if(!d.saved.includes(fmt))d.saved.push(fmt);}));
   if(canCompare)button(tools,'export','Завантажити вправу 2.1-2 (DOCX)',()=>{
    F.download(F.writers.docx(d.docs[0]),'вправа 2.1-2.docx');d.flags.exported=true;update();
   });
   if(!practice)n('p','У лабораторії формати можна створити в розділі «Практика».',tools);
  }else if(d.tab==='Головна'){
   const edit=(id,fn)=>refresh(id,()=>{
    const b=docData(d.active).find(x=>x.id===d.selected&&x.type==='p');
    if(!b||d.mode==='read'||d.fmt)return;
    fn(b);cache.clear();d.saved=[];d.opened=[];
   });
   button(tools,'bold','Напівжирний',()=>edit('bold',b=>{b.bold=!b.bold;if(b.id==='middle'&&b.bold)d.flags.formatted=true;}));
   button(tools,'center','По центру',()=>edit('center',b=>{b.align=b.align==='center'?'left':'center';}));
   if(canCompare){
    button(tools,'copy','Копіювати вибраний абзац',()=>refresh('copy',()=>{
     const b=docData(d.active).find(x=>x.id===d.selected&&x.type==='p');if(b&&!d.fmt&&d.mode!=='read')d.clip=copy(b);
    }));
    for(const where of ['start','end']){
     const action=button(tools,'paste-'+where,where==='start'?'Вставити на початок':'Вставити в кінець',()=>refresh('paste-'+where,()=>{
      if(!d.clip||d.active!==0||d.fmt||d.mode==='read'||d.docs[0].length>=22)return;
      const next={...d.clip,id:'copy-'+(++d.seq)};d.flags.exported=false;
      if(where==='start'){d.docs[0].unshift(next);d.copyStart=next.text===d.docs[0].find(b=>b.id==='last').text;}
      else{d.docs[0].push(next);d.copyEnd=next.text===d.docs[0].find(b=>b.id==='first').text;}
     }));
     action.disabled=!d.clip||d.active!==0||d.mode==='read'||Boolean(d.fmt);
    }
    if(d.docs[0].some(x=>x.id.startsWith('copy-'))&&d.active===0){
     button(tools,'undo-insert','Скасувати останнє вставлення',()=>refresh('undo-insert',()=>{
      const copies=d.docs[0].filter(b=>b.id.startsWith('copy-'));
      const last=copies.reduce((a,b)=>Number(a.id.slice(5))>Number(b.id.slice(5))?a:b);
      d.docs[0]=d.docs[0].filter(b=>b!==last);d.flags.exported=false;
      d.copyStart=d.docs[0][0].id.startsWith('copy-');d.copyEnd=d.docs[0].at(-1).id.startsWith('copy-');
      if(d.selected===last.id)d.selected='';
     }));
    }
    if(d.clip)n('small','У буфері: «'+d.clip.text.slice(0,62)+'…»',tools);
   }
  }else{
   for(const [mode,title] of Object.entries(modeNames))button(tools,'mode-'+mode,title,()=>refresh('mode-'+mode,()=>{d.mode=mode;d.fmt='';if(!d.modes.includes(mode))d.modes.push(mode);}),d.mode===mode);
   if(canCompare||sim3)button(tools,'split',d.split?'Зняти розділення':'Розділити',()=>refresh('split',()=>{d.split=!d.split;d.pair=false;d.sync=false;d.fmt='';}),d.split);
   if(canCompare){
    const label=n('label','Перехід між вікнами',tools,{class:'practice-field'});
    const switcher=n('select',null,label,{'data-word':'switch'});
    names.forEach((name,i)=>n('option',name+'.docx',switcher,{value:i}));switcher.value=d.active;
    switcher.onchange=()=>refresh('switch',()=>{d.active=Number(switcher.value);d.selected='';d.fmt='';d.pair=d.split=false;if(d.active===1||d.active===2)d.flags.switched=true;});
    button(tools,'pair',d.pair?'Закрити перегляд поруч':'Переглянути поруч',()=>refresh('pair',()=>{d.pair=!d.pair;d.split=false;d.fmt='';d.sync=d.pair;}),d.pair);
    if(d.pair)button(tools,'sync','Синхронне прокручування',()=>refresh('sync',()=>{d.sync=!d.sync;}),d.sync);
   }
   if(d.split){
    const label=n('label','Межа поділу · '+d.splitAt+'%',tools,{class:'practice-field'});
    const slider=n('input',null,label,{type:'range',min:'30',max:'70',step:'5',value:d.splitAt,'data-word':'split-at','aria-label':'Межа поділу'});
    slider.oninput=()=>{d.splitAt=Number(slider.value);label.firstChild.textContent='Межа поділу · '+d.splitAt+'%';views.style.setProperty('--word07-split',d.splitAt/100);update();};
   }
  }
  views.dataset.mode=d.mode;views.dataset.arrange=d.fmt?'preview':d.pair?'pair':d.split?'split':'single';
  views.style.setProperty('--word07-split',d.splitAt/100);
  if(d.fmt){
   const preview=n('section',null,views,{class:'word07-preview'});
   n('h5','Порівняльний перегляд: '+d.fmt.toUpperCase(),preview);
   button(preview,'close-preview','До вихідного документа',()=>refresh('close-preview',()=>{d.fmt='';}));
   if(d.fmt==='txt')n('pre',F.plain(docData(0)),preview);
   else{
    n('p',d.fmt==='pdf'?'Вигляд сторінки зафіксовано. Редагувати тут не можна.':'У цьому зразку збережено оформлення, таблицю та ілюстрацію. Щоб перевірити у своєму застосунку, завантаж файл.',preview);
    docData(0).forEach(b=>showBlock(b,0,preview,false,true));
   }
  }else if(d.split){panel(d.active,'Верхня область · '+names[d.active]);panel(d.active,'Нижня область · '+names[d.active]);}
  else if(d.pair){panel(1,names[1]);panel(2,names[2]);}
  else panel(d.active,names[d.active]);
  if(oldCount===panes.length)panes.forEach((pane,i)=>{pane.area.scrollTop=offsets[i];});
  drawInspector();drawFiles();
 }
 render();
 return root;
}
return {mount,restore,defaults,formats,names,master,text1,text2};
})();
