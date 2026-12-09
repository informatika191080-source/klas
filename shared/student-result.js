'use strict';
// Optional screenshot label. Keep names in this page's memory, apart from all
// grades, browser storage, backups, URLs and network requests.
(() => {
 const records=new Map(),mounters=new WeakMap(),resets=new WeakMap();
 const clean=value=>value.replace(/[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/g,'').trim().replace(/\s+/g,' ');
 const record=key=>{
  if(!records.has(key))records.set(key,{first:'',last:'',published:false,editing:false});
  return records.get(key);
 };
 const element=(tag,text,owner)=>{
  const node=document.createElement(tag);
  if(text)node.textContent=text;
  if(owner)owner.append(node);
  return node;
 };
 const button=(label,action,owner,primary=false)=>{
  const el=element('button',label,owner);el.className=primary?'btn':'navbtn';el.type='button';el.dataset.studentAction=action;return el;
 };
 function mount(anchor,{key,title,score}){
  if(!anchor||!key||!title)return;
  const old=mounters.get(anchor);
  if(old?.block.isConnected&&old.key===key){old.title.textContent=title;old.score.textContent=score;return;}
  old?.block.remove();
  const entry=record(key),block=element('section');
  block.className='student-result';block.setAttribute('aria-label','Підпис результату для скриншота');
  const introduction=element('div',null,block);introduction.className='student-result-intro no-print';
  const add=button('Додати ім’я та прізвище','open',introduction);
  const editor=element('div',null,block);editor.className='student-result-editor no-print';
  element('p','Ім’я та прізвище видно лише на цьому екрані. Сайт не зберігає й не надсилає їх. Скриншот надішли лише вчителю.',editor);
  const fields=element('div',null,editor);fields.className='student-result-fields';
  const makeInput=label=>{
   const l=element('label',label,fields),input=element('input',null,l);
   input.type='text';input.autocomplete='off';input.spellcheck=false;input.maxLength=60;
   input.setAttribute('autocapitalize','words');
   return input;
  };
  const first=makeInput('Ім’я'),last=makeInput('Прізвище');
  first.dataset.studentField='first';last.dataset.studentField='last';
  first.value=entry.first;last.value=entry.last;
  const actions=element('div',null,editor);actions.className='student-result-actions';
  const apply=button('Показати в результаті','apply',actions,true);
  const cancel=button('Прибрати ім’я та прізвище','clear',actions);
  const error=element('p',null,editor);error.className='student-result-error';error.setAttribute('role','alert');
  const card=element('div',null,block);card.className='student-result-card';
  element('p','ЦифроПоміч · Результат',card).className='student-result-kicker';
  const cardTitle=element('h3',title,card),who=element('p',null,card),result=element('p',score,card);
  who.className='student-result-who';who.dir='auto';result.className='student-result-score';
  const cardActions=element('div',null,block);cardActions.className='student-result-actions no-print';
  const edit=button('Змінити підпис','edit',cardActions);
  const remove=button('Прибрати підпис','remove',cardActions);
  const show=()=>{
   introduction.hidden=entry.editing||entry.published;
   editor.hidden=!entry.editing;card.hidden=!entry.published||entry.editing;cardActions.hidden=card.hidden;
   who.textContent=entry.published?entry.first+' '+entry.last:'';
   error.hidden=!error.textContent;
  };
  const open=()=>{records.set(key,entry);entry.editing=true;show();first.focus();};
  const hide=(focus=false)=>{
   entry.first='';entry.last='';entry.editing=false;entry.published=false;first.value='';last.value='';error.textContent='';
   show();if(focus)add.focus();
  };
  const applyNames=()=>{
   entry.first=clean(first.value);entry.last=clean(last.value);
   if(!entry.first||!entry.last){error.textContent='Введи ім’я та прізвище, щоб додати підпис.';show();(!entry.first?first:last).focus();return;}
   first.value=entry.first;last.value=entry.last;entry.published=true;entry.editing=false;error.textContent='';
   show();card.tabIndex=-1;card.focus({preventScroll:true});
  };
  add.onclick=edit.onclick=open;
  cancel.onclick=remove.onclick=()=>hide(true);
  apply.onclick=applyNames;
  for(const [field,name] of [[first,'first'],[last,'last']]){
   field.addEventListener('input',()=>{entry[name]=field.value;error.textContent='';show();});
   field.addEventListener('keydown',event=>{if(event.key==='Enter'&&!event.isComposing){event.preventDefault();applyNames();}});
  }
  // A static view can hide/reveal this result without replacing its DOM; a
  // rendered view can replace it, and the same adventure keeps its label.
  anchor.after(block);mounters.set(anchor,{block,key,title:cardTitle,score:result});resets.set(block,hide);
  show();
 }
 function clear(key){records.delete(key);}
 // Clear upon leaving the document, including when it enters back/forward cache.
 window.addEventListener('pagehide',()=>{
  records.clear();
  document.querySelectorAll('.student-result').forEach(block=>resets.get(block)?.());
 });
 window.CyfroStudentResult={mount,clear};
})();
