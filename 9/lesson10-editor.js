'use strict';
window.CyfroWordLayout10=(()=>{
const C=window.CyfroWord10;
const data={
 breaks:{title:'Пам’ятка для екскурсії',parts:[['Маршрут',['Зустрічаємося біля входу до музею.']],['План відвідування',['Ця частина має початися на новій сторінці.']]]},
 page:{title:'Звіт про подорож',parts:[['Текст звіту',['Підсумуй основні спостереження.']],['Маршрут на мапі',['На цьому аркуші потрібна ширша робоча область.']]]},
 pub:{title:'Шкільний вісник',parts:[['Оголошення',['У п’ятницю відкриється виставка учнівських робіт.','На першому поверсі будуть роботи з фізики.','На другому поверсі розмістять цифрові проєкти.','О 14:30 відбудеться обговорення найцікавіших робіт.']]]},
 full:{title:C.docTitle,parts:C.article}
};
const margin=()=>[2,1.75,2,1.75], layout=()=>({wide:false,mar:margin(),cols:null,head:null,foot:null}), fresh=kind=>({
 active:0,tab:'layout',mark:false,selected:'',splits:data[kind].parts.map((_,i)=>i&&kind==='page'?'next':''),
 labs:data[kind].parts.map(layout),fragment:null,align:'left',editing:''
});
const types=['','page','next','continuous'];
const alignments=['left','center','right'];
const cols=c=>c&&[1,2,3].includes(c.count)&&[c.a,c.b].every(n=>Number.isFinite(n)&&n>=1&&n<=24)?{count:c.count,a:c.a,b:c.b,line:c.line===true}:null;
const band=b=>b&&typeof b.text==='string'?{text:b.text.slice(0,120),align:alignments.includes(b.align)?b.align:'left',date:b.date===true}:null;
function restore(kind,x){
 const d=fresh(kind); if(!x||typeof x!=='object')return d;
 d.active=Number.isInteger(x.active)&&x.active>=0&&x.active<d.splits.length?x.active:0;
 d.tab=['layout','home','insert','bands','file'].includes(x.tab)?x.tab:'layout';
 d.mark=x.mark===true;
 d.selected=['body','all'].includes(x.selected)?x.selected:'';
 d.splits=d.splits.map((v,i)=>i&&types.includes(x.splits?.[i])?x.splits[i]:v);
 d.labs=d.labs.map((v,i)=>{
  const o=x.labs?.[i];if(!o)return v;
  return {wide:o.wide===true,mar:Array.isArray(o.mar)&&o.mar.length===4&&o.mar.every(n=>Number.isFinite(n)&&n>=.5&&n<=5)?o.mar:margin(),cols:cols(o.cols),head:band(o.head),foot:band(o.foot)};
 });
 d.fragment=cols(x.fragment);
 d.editing=['head','foot'].includes(x.editing)?x.editing:'';
 if(d.tab==='bands'&&!d.editing)d.tab='insert';
 return d;
}
function section(d,i=d.active){for(let k=i;k>0;k--)if(['next','continuous'].includes(d.splits[k]))return k;return 0;}
function bandOwner(d,name,i){
 let k=section(d,i);
 while(k>0&&!d.labs[k][name])k=section(d,k-1);
 return k;
}
function inherited(d,name,i){return d.labs[bandOwner(d,name,i)][name];}
const date=()=>new Intl.DateTimeFormat('uk-UA',{day:'2-digit',month:'2-digit',year:'numeric',timeZone:'Europe/Kyiv'}).format();
const titleMatch=(x,y)=>window.CyfroAnswer.compare(String(x??'').replace(/[«»„“”]/g,'"'),y.replace(/[«»„“”]/g,'"'));
const bandsOK=(d,name,title)=>{const x=inherited(d,name,0);return x&&(name==='head'?x.align==='center'&&titleMatch(x.text,title).ok:x.align==='left'&&x.date);};
function criteria(kind,d){
 const out=[],add=(ok,label,fix,control)=>out.push({ok:Boolean(ok),label,fix,control});
 if(kind==='breaks'||kind==='full'){
  for(let i=1;i<d.splits.length;i++)add(d.splits[i]==='next','Розділ '+(i+1)+' починається з нової сторінки.',
   'Перед «'+data[kind].parts[i][0]+'» потрібен розрив розділу «Наступна сторінка», не звичайний розрив сторінки.','break');
  add(d.mark,'Службові позначки видно.','На вкладці «Основне» увімкни ¶, щоб перевірити межі розділів.','marks');
 }
 if(kind==='page'||kind==='full'){
  add(section(d,1)===1&&d.labs[1].wide,'Другий розділ альбомний.','Постав курсор у другий розділ. На вкладці «Макет» вибери альбомну орієнтацію.','orientation');
  add(section(d,1)===1&&d.labs[1].mar.every(n=>n===1),'Усі поля другого розділу по 1 см.','У другому розділі відкрий «Макет» → «Поля». Задай по 1 см для кожного з чотирьох полів.','margins');
  add(d.labs.every((v,i)=>i===1||!v.wide&&v.mar.every((x,k)=>x===margin()[k])),'Інші розділи не змінилися.','Решта має лишатися книжковою з початковими полями: 2 см згори й знизу та 1,75 см з боків. Виправ кожен зачеплений розділ.','orientation');
 }
 if(kind==='pub'||kind==='full'){
  const a=kind==='full'?3:5,b=kind==='full'?14:11;
  add(d.fragment?.count===2&&d.fragment.a===a&&d.fragment.b===b,'Стовпці мають ширину '+a+' см і '+b+' см.',
   'У першій частині виділи тільки текст під назвою. У «Більше стовпців» задай два різні стовпці: '+a+' см і '+b+' см.','columns');
  add(d.fragment?.line,'Між стовпцями є роздільник.','Познач «Роздільник» у параметрах стовпців.','columns');
  add(d.labs.every(v=>!v.cols),'Назва документа й решта тексту поза стовпцями.','Стовпці застосовано до цілого розділу. Поверни йому один стовпець, тоді застосуй два лише до виділеного тексту.','columns');
  add(bandsOK(d,'head',data[kind].title),'Угорі по центру — назва документа.','Відкрий «Вставлення» → «Верхній колонтитул», обери шаблон. Введи назву документа та вирівняй її по центру.','head');
  add(bandsOK(d,'foot'),'Унизу ліворуч — коротка дата.','Відкрий нижній колонтитул, натисни «Дата й час», обери коротку дату та вирівнювання ліворуч.','foot');
 }
 return out;
}
function mount(host,{kind,d,change,n,btn,download}){
 const D=data[kind],isPractice=kind==='full',root=n('section',null,host,{class:'word07-editor word10-editor','aria-label':'Навчальний редактор документа'});
 const tabs=[['file','Файл'],['home','Основне'],['insert','Вставлення'],['layout','Макет'],['bands','Колонтитули']];
 const Shell=window.CyfroWordShell;
 const {ribbon:nav,tools:ribbon,group,markPage}=Shell.mount(root,n,kind==='full'?'вправа 2.3.docx':D.title+'.docx');
 const form=n('div',null,root,{class:'word10-settings',hidden:''});
 const area=n('div',null,root,{class:'word07-area word10-area'});
 const row=isPractice?null:n('nav',null,area,{class:'word10-parts','aria-label':'Перейти до частини документа'});
 const pageStatus=n('p','',area,{class:'word10-paper-status'});
 const canvas=n('div',null,area,{class:'word10-canvas'+(isPractice?' word10-document':''),...(isPractice?{tabindex:'0',role:'region','aria-label':'Єдиний документ. Усі частини по порядку'}:{})});
 const msg=n('p','',root,{class:'word07-status word10-message',role:'status'});
 if(isPractice){
  const bar=root.querySelector('.word07-title');
  const dialog=n('dialog',null,host,{class:'word10-desk','aria-label':'Робоче вікно документа'});
  const expand=n('button','Розгорнути редактор',bar,{type:'button',class:'word10-expand'});
  expand.onclick=()=>{
   if(dialog.open){dialog.close();return;}
   dialog.append(root);
   dialog.showModal();
   expand.textContent='Згорнути редактор';
   expand.focus();
  };
  dialog.addEventListener('close',()=>{
   host.insertBefore(root,dialog);
   expand.textContent='Розгорнути редактор';
   expand.focus({preventScroll:true});
  });
 }
 let menu='',inputs=[];
 const note=t=>{msg.textContent=t;};
 const announce=t=>{change();draw();note(t);};
 const norm=v=>String(v).replace(',','.');
 const open=k=>{menu=menu===k?'':k;draw();if(menu)form.querySelector('button,input,select')?.focus();else focusCommand(k);};
 const b=(p,t,cmd,f,pressed)=>{const el=btn(p,t,f,false,{'data-word10':cmd,...(pressed===undefined?{}:{'aria-pressed':String(pressed)})});return p.closest('.word07-tools')?Shell.adorn(el,({'break':'breaks','align-left':'left','align-center':'center','align-right':'right','close-band':'close'})[cmd]||cmd):el;};
 const menuBtn=(p,t,k)=>b(p,t+' ▾',k,()=>open(k),menu===k);
 const current=()=>d.labs[section(d)];
 function switchBand(k){
  d.editing=k;d.tab='bands';menu='';announce(k==='head'?'Редагуєш верхній колонтитул.':'Редагуєш нижній колонтитул.');
  root.querySelector('[data-word10-band]')?.focus();
 }
 function bandEdit(k){
  const owner=bandOwner(d,k,d.active);
  return d.labs[owner][k]||(d.labs[owner][k]={text:'',align:k==='head'?'left':'center',date:false});
 }
 const marks=i=>['','Розрив сторінки','Розрив розділу (Наступна сторінка)','Розрив розділу (Неперервний)'][types.indexOf(d.splits[i])];
 function renderBand(page,k,i){
  const x=inherited(d,k,i),t=x?.date?x.text||date():x?.text;
  if(d.editing===k&&i===d.active){
   const label=n('label',k==='head'?'Текст верхнього колонтитула':'Текст нижнього колонтитула',page,{class:'word10-band-input'});
   const idx=section(d,i);
   label.textContent+=' · розділ '+(idx+1);
   if(idx>0&&!d.labs[idx][k])n('small','Як у попередньому розділі',label,{class:'word10-band-linked'});
   const e=n('input',null,label,{'data-word10-band':k,maxlength:'120','aria-label':label.textContent});
   e.value=t||'';e.oninput=()=>{const a=bandEdit(k);a.text=e.value;a.date=false;change();};
   e.style.textAlign=x?.align||'left';
  }else{
   const name=k==='head'?'Верхній колонтитул':'Нижній колонтитул';
   const e=n('p',t||'',page,{class:'word10-band '+k+(t?'':' empty'),'data-word10-band-zone':k,tabindex:'0','aria-label':name+' — редагувати',title:name});
   if(x)e.style.textAlign=x.align;
   const edit=()=>{d.active=i;d.selected='';switchBand(k);};
   e.addEventListener('dblclick',edit);
   e.addEventListener('keydown',ev=>{if(ev.key==='Enter'||ev.key===' '){ev.preventDefault();edit();}});
  }
 }
 function scrollToControl(el,focus=false){
  if(!el)return;
  if(isPractice){
   const a=el.getBoundingClientRect(),v=canvas.getBoundingClientRect();
   if(a.top<v.top+8||a.bottom>v.bottom-8)canvas.scrollTop+=a.top-v.top-16;
  }
  if(focus)el.focus({preventScroll:true});
 }
 function heading(i=d.active){return canvas.querySelector('[data-word10-cursor="'+i+'"]');}
 function selectPart(i,fromGuide=false){
  d.active=i;d.selected='';d.editing='';menu='';
  if(d.tab==='bands')d.tab='insert';
  announce('Курсор перед «'+D.parts[i][0]+'». Розділ '+(section(d)+1)+'.');
  if(fromGuide)root.scrollIntoView({block:'nearest'});
  scrollToControl(heading(),true);
 }
 const selectBody=()=>{
  d.selected='body';d.editing='';change();pageModel();
  note(isPractice?'Виділено преамбулу без назви документа.':'Виділено текст першої частини без назви документа.');
 };
 // A heading is only a position inside the same document. Only an explicit page
 // break or a next-page section break starts a new paper sheet.
 function sheets(){
  if(!isPractice)return [[d.active]];
  const all=[[0]];
  for(let i=1;i<D.parts.length;i++){
   if(['next','page'].includes(d.splits[i]))all.push([]);
   all[all.length-1].push(i);
  }
  return all;
 }
 function addPart(page,i){
  const s=d.labs[section(d,i)],fragment=i===0&&d.fragment,c=fragment||s.cols;
  if(d.mark&&marks(i))n('p',marks(i),page,{class:'word10-break'});
  if(i===0&&(!s.cols||s.cols.count===1))n('h4',D.title,page);
  const box=n('section',null,page,{class:'word10-text '+(i===0&&d.selected?'selected':''),'data-word10-block':i});
  if(i===0&&s.cols&&s.cols.count>1)n('h4',D.title,box);
  const title=isPractice?n('h5',null,box,{class:'word10-part-title'}):box;
  const h=b(title,D.parts[i][0],isPractice?'part-'+i:'cursor',()=>selectPart(i),isPractice?d.active===i:undefined);
  h.setAttribute('data-word10-cursor',i);h.classList.add('word10-doc-heading');
  if(isPractice&&d.active===i)n('span','Курсор тут',title,{class:'word10-caret','aria-hidden':'true'});
  const part=D.parts[i][1];
  const columns=c?.count>1?c.count:1;
  const grid=n('div',null,box,{class:'word10-columns '+(c?.line?'divided':'')});
  grid.style.gridTemplateColumns=columns===2?(isPractice?'minmax(min(30%,5rem),':'minmax(0,')+c.a+'fr) minmax(0,'+c.b+'fr)':'repeat('+columns+',minmax(0,1fr))';
  for(let k=0;k<columns;k++){
   const col=n('div',null,grid);
   const from=Math.ceil(k*part.length/columns),to=Math.ceil((k+1)*part.length/columns);
   part.slice(from,to).forEach(t=>n('p',t+(d.mark?' ¶':''),col));
  }
  if(i===0&&(kind==='pub'||isPractice)){
   grid.addEventListener('pointerup',()=>{const sel=window.getSelection();if(sel&&!sel.isCollapsed&&grid.contains(sel.anchorNode)&&grid.contains(sel.focusNode)){
    d.active=0;d.editing='';selectBody();
   }});
   const label=isPractice?'Виділити преамбулу без назви':'Виділити текст під назвою';
   const assist=b(box,label,d.tab==='home'?'select-body-on-page':'select-body',()=>{
    d.active=0;selectBody();scrollToControl(canvas.querySelector('.word10-select-body'),true);
   },d.selected==='body');assist.classList.add('word10-select-body');
  }
  if(fragment&&d.mark)n('p','Межа стовпців · неперервне форматування виділеного фрагмента',page,{class:'word10-break'});
 }
 function pageModel(){
  const scroll=canvas.scrollTop,all=sheets(),where=all.findIndex(ids=>ids.includes(d.active)),s=current();
  const set='Розділ '+(section(d)+1)+' · '+(s.wide?'Альбомна':'Книжкова')+' · поля '+s.mar.map(x=>String(x).replace('.',',')).join(' / ')+' см';
  pageStatus.textContent=isPractice?'Сторінка '+(where+1)+' із '+all.length+' · '+set:
   ((d.active===0||['next','page'].includes(d.splits[d.active]))?'Початок сторінки':'Продовження сторінки')+' · '+set;
  canvas.replaceChildren();
  all.forEach((ids,idx)=>{
   const active=idx===where,first=ids[0],format=d.labs[section(d,first)];
   const page=n('article',null,canvas,{class:'word10-paper '+(format.wide?'wide':''),'aria-label':isPractice?'Сторінка '+(idx+1):'Аркуш документа'});markPage(page);
   if(isPractice){page.dataset.word10Sheet=idx+1;if(active)page.dataset.current='true';}
   for(const [p,k] of [['padding',1],['left',3],['top',0],['bottom',2]])page.style.setProperty('--word10-'+p,format.mar[k]*12+'px');
   const bandIndex=active&&d.editing?d.active:first;
   renderBand(page,'head',bandIndex);ids.forEach(i=>addPart(page,i));renderBand(page,'foot',bandIndex);
  });
  canvas.scrollTop=scroll;
 }
 function closeBand(){
  d.editing='';d.tab='insert';menu='';announce('Редагування колонтитулів закрито.');
  nav.querySelector('[data-word10="tab-insert"]')?.focus();
 }
 const parentCommand=k=>({'margins-custom':'margins','columns-custom':'columns','header-gallery':'head','footer-gallery':'foot'})[k]||k;
 const focusCommand=k=>ribbon.querySelector('[data-word10="'+parentCommand(k)+'"]')?.focus();
 function field(p,title,value,id){
  const label=n('label',title,p),x=n('input',null,label,{inputmode:'decimal','data-word10-value':id});x.value=value;return x;
 }
 function draw(){
  nav.replaceChildren();ribbon.replaceChildren();form.replaceChildren();row?.replaceChildren();form.hidden=!menu;
  if(menu==='margins-custom'){form.setAttribute('role','dialog');form.setAttribute('aria-label','Параметри сторінки · Поля');}
  else {form.removeAttribute('role');form.removeAttribute('aria-label');}
  for(const [key,label] of tabs){if(key==='bands'&&!d.editing)continue;b(nav,label,'tab-'+key,()=>{d.tab=key;menu='';change();draw();nav.querySelector('[data-word10="tab-'+key+'"]')?.focus();},d.tab===key);}
  if(d.tab==='layout'){
   const g=group('Параметри сторінки');
   menuBtn(g,'Поля','margins');menuBtn(g,'Орієнтація','orientation');menuBtn(g,'Стовпці','columns');menuBtn(g,'Розриви','break');
  }else if(d.tab==='home'){
   const g=group('Абзац');
   b(g,'Недруковані знаки','marks',()=>{d.mark=!d.mark;announce(d.mark?'Службові позначки видно.':'Службові позначки сховано.');ribbon.querySelector('[data-word10=marks]')?.focus();},d.mark);
   if(!d.active&&(kind==='pub'||kind==='full'))b(group('Редагування'),'Виділити текст під назвою','select-body',()=>selectBody());
  }else if(d.tab==='insert'){
   const g=group('Колонтитули');
   b(g,'Верхній колонтитул ▾','head',()=>open('header-gallery'),menu==='header-gallery');
   b(g,'Нижній колонтитул ▾','foot',()=>open('footer-gallery'),menu==='footer-gallery');
  }else if(d.tab==='bands'&&d.editing){
   const k=d.editing,g=group('Вирівнювання');
   for(const [a,t] of [['left','Ліворуч'],['center','По центру'],['right','Праворуч']]){
    b(g,t,'align-'+a,()=>{bandEdit(k).align=a;announce('Вирівнювання змінено.');ribbon.querySelector('[data-word10=align-'+a+']')?.focus();},inherited(d,k,d.active)?.align===a);
   }
   if(k==='foot')menuBtn(group('Вставлення'),'Дата й час','date');
   const navGroup=group('Навігація');
   b(navGroup,k==='head'?'До нижнього колонтитула':'До верхнього колонтитула','switch-band',()=>switchBand(k==='head'?'foot':'head'));
   const index=section(d),linked=index>0&&!d.labs[index][k];
   const link=b(navGroup,'Як у попередньому розділі','link-previous',()=>{
    if(linked){
     d.labs[index][k]={...(inherited(d,k,d.active)||{text:'',align:'left',date:false})};
    }else{
     if(!window.confirm('Замінити цей колонтитул колонтитулом із попереднього розділу?'))return;
     d.labs[index][k]=null;
    }
    announce(linked?'Цей колонтитул тепер незалежний.':'Колонтитул зв’язано з попереднім розділом.');
    focusCommand('link-previous');
   },linked);
   link.disabled=index===0;
   b(group('Закриття'),'Закрити колонтитули','close-band',closeBand);
  }else if(d.tab==='file'){
   const g=group('Файл');if(download)b(g,'Завантажити DOCX','download',()=>download(d));else n('span','Тренувальний документ. Завантаження доступне в практиці.',g);
  }
  if(menu){
   const apply=(t,f)=>b(form,t,'apply',()=>{if(f()!==false){const last=menu;menu='';draw();focusCommand(last);}});
   if(menu==='header-gallery'||menu==='footer-gallery'){
    const k=menu==='header-gallery'?'head':'foot',header=k==='head';
    n('strong',header?'Верхній колонтитул':'Нижній колонтитул',form);
    for(const [key,label,align] of header?[['blank','Порожній','left'],['centered','Заголовок по центру','center']]:[['blank','Порожній','left']]){
     b(form,label,(header?'header-':'footer-')+key,()=>{
      switchBand(k);bandEdit(k).align=align;announce('Вибрано шаблон «'+label+'».');root.querySelector('[data-word10-band]')?.focus();
     });
    }
    b(form,header?'Редагувати верхній колонтитул':'Редагувати нижній колонтитул','edit-band',()=>switchBand(k));
   }else if(menu==='break'){
    n('p','Місце розриву: перед заголовком «'+D.parts[d.active][0]+'».',form);
    n('small','Розриви сторінок',form);
    for(const [key,label] of [['page','Розрив сторінки'],['next','Наступна сторінка'],['continuous','Неперервний'],['','Прибрати розрив']]){
     if(key==='next')n('small','Розриви розділів',form);
     b(form,label,'split-'+(key||'none'),()=>{if(!d.active){note('Обери заголовок наступної частини: на початку документа не треба додавати розрив.');return;}d.splits[d.active]=key;menu='';announce(key?marks(d.active)+'.':'Розрив прибрано.');scrollToControl(heading());ribbon.querySelector('[data-word10="break"]')?.focus();});
    }
   }else if(menu==='orientation'){
    for(const [key,label] of [['portrait','Книжкова'],['landscape','Альбомна']])b(form,label,key,()=>{current().wide=key==='landscape';menu='';announce('Змінено орієнтацію розділу '+(section(d)+1)+'.');ribbon.querySelector('[data-word10=orientation]')?.focus();},current().wide===(key==='landscape'));
   }else if(menu==='margins'){
    n('strong','Поля',form);
    for(const [id,label,values] of [['normal','Звичайні',[2.54,2.54,2.54,2.54]],['narrow','Вузькі',[1.27,1.27,1.27,1.27]],['moderate','Помірні',[2.54,1.91,2.54,1.91]]]){
     b(form,label,'margin-'+id,()=>{current().mar=[...values];menu='';announce('Поля змінено в розділі '+(section(d)+1)+'.');focusCommand('margins');},current().mar.every((x,i)=>x===values[i]));
    }
    b(form,'Настроювані поля…','custom-margins',()=>{menu='margins-custom';draw();form.querySelector('input')?.focus();});
   }else if(menu==='margins-custom'){
    n('strong','Параметри сторінки · Поля',form);n('p','Значення в сантиметрах · розділ '+(section(d)+1),form);
    const g=n('div',null,form,{class:'word10-fields'});
    inputs=['Верхнє','Праве','Нижнє','Ліве'].map((v,i)=>field(g,v,current().mar[i],i));
    apply('OK',()=>{const a=inputs.map(e=>Number(norm(e.value)));if(a.some(x=>!Number.isFinite(x)||x<.5||x>5)){note('Введи чотири числа від 0,5 до 5 см.');return false;}current().mar=a;change();note('Поля змінено в розділі '+(section(d)+1)+'.');});
    b(form,'Скасувати','cancel-margins',()=>{menu='';draw();focusCommand('margins');});
   }else if(menu==='columns'&&isPractice){
    b(form,'Інші стовпці…','more-columns',()=>{menu='columns-custom';draw();form.querySelector('input')?.focus();});
   }else if(menu==='columns'||menu==='columns-custom'){
    n('strong',isPractice?'Інші стовпці':'Більше стовпців',form);
    const g=n('div',null,form,{class:'word10-fields'}), c=(d.selected==='body'?d.fragment:current().cols)||{count:1,a:8,b:8,line:false};
    const count=field(g,'Кількість',c.count,'count'),a=field(g,'Ширина першого, см',c.a,'a'),z=field(g,'Ширина другого, см',c.b,'b');
    const equal=n('label','Однакова ширина ',form),eq=n('input',null,equal,{type:'checkbox','data-word10-equal':''});eq.checked=c.a===c.b;z.readOnly=eq.checked;eq.onchange=()=>{z.readOnly=eq.checked;if(eq.checked)z.value=a.value;};a.oninput=()=>{if(eq.checked)z.value=a.value;};
    const label=n('label','Роздільник ',form),line=n('input',null,label,{type:'checkbox','data-word10-line':''});line.checked=c.line;
    n('p',d.selected==='body'?'Застосувати до виділеного тексту без назви.':'Застосувати до поточного розділу.',form);
    apply('Застосувати стовпці',()=>{const v=cols({count:Number(count.value),a:Number(norm(a.value)),b:Number(norm(z.value)),line:line.checked});
     const width=(current().wide?29.7:21)-current().mar[1]-current().mar[3];
     if(!v||v.count===2&&v.a+v.b+.5>width+.01){note('Ширини разом із проміжком 0,5 см мають поміститися між полями аркуша ('+width.toFixed(1).replace('.',',')+' см).');return false;}
     const saved=v.count===1?null:v;
     if(d.selected==='body')d.fragment=saved;else current().cols=saved;
     d.selected='';change();note('Макет стовпців змінено. Звір назву і текст на аркуші.');
    });
   }else if(menu==='date'){
    n('p','Короткий формат: '+date(),form);
    apply('Вставити коротку дату',()=>{const x=bandEdit('foot');x.text=date();x.date=true;change();note('Коротку дату вставлено в нижній колонтитул.');});
   }
  }
  if(row)D.parts.forEach(([t],i)=>b(row,t,'part-'+i,()=>selectPart(i),d.active===i));
  pageModel();
 }
 root.addEventListener('keydown',e=>{
  if(e.key!=='Escape')return;
  if(menu){const last=menu;menu='';draw();focusCommand(last);}
  else if(d.editing)closeBand();
  else return;
  e.preventDefault();e.stopPropagation();
 });
 draw();if(isPractice)scrollToControl(d.editing?canvas.querySelector('[data-word10-band]'):heading());
 return {root,goTo:i=>selectPart(i,true)};
}
return {data,fresh,restore,criteria,mount,inherited,section,titleMatch};
})();
