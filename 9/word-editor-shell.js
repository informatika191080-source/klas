'use strict';
// The document window from Lesson 07. Topics supply commands, not another UI.
window.CyfroWordShell=(()=>{
 const paths={
  document:'M6 3h8l4 4v14H6zM14 3v5h4M9 12h6m-6 4h6',
  list:'M9 5h11M9 10h11M9 15h11M9 20h11M4 5h1M4 10h1M5 15h1M5 20h1',
  indent:'M9 5h11M9 10h11M9 15h11M4 20h16M3 9l4 3-4 3',
  outdent:'M9 5h11M9 10h11M9 15h11M4 20h16M7 9l-4 3 4 3',
  breaks:'M4 3h16v6H4zM4 14h16v7H4zM2 11.5h20',
  orientation:'M3 6h18v12H3zM10 9h5m-5 3h5m-5 3h5',
  margins:'M4 3h16v18H4zM8 7h8v10H8z',
  columns:'M4 3h16v18H4zM8 7v10m4-10v10m4-10v10',
  head:'M5 3h14v18H5zM5 8h14M8 5.5h8',
  foot:'M5 3h14v18H5zM5 16h14M8 18.5h8',
  left:'M4 5h16M4 9h10M4 13h16M4 17h10',
  center:'M4 5h16M7 9h10M4 13h16M7 17h10',
  right:'M4 5h16M10 9h10M4 13h16M10 17h10',
  fraction:'M4 12h16M10 5h4m-4 14h4',
  download:'M12 3v12m-5-5 5 5 5-5M4 16v4h16v-4',
  date:'M4 6h16v14H4zM4 10h16M8 3v5m8-5v5',
  close:'M6 6l12 12M18 6 6 18',
 };
 function icon(id){
  const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),p=document.createElementNS(ns,'path');
  Object.entries({viewBox:'0 0 24 24',fill:'none',stroke:'currentColor','stroke-width':'1.65','stroke-linejoin':'round','stroke-linecap':'round','aria-hidden':'true',focusable:'false'}).forEach(([k,v])=>svg.setAttribute(k,v));
  p.setAttribute('d',paths[id]);svg.append(p);return svg;
 }
 function adorn(el,id){
  if(paths[id])el.prepend(icon(id));
  else if(['symbols','equation','marks'].includes(id)){
   const glyph=document.createElement('span');glyph.className='word-command-glyph';glyph.setAttribute('aria-hidden','true');
   glyph.textContent={symbols:'Ω',equation:'π',marks:'¶'}[id];el.prepend(glyph);
  }
  return el;
 }
 function mount(root,n,title=''){
  root.classList.add('word-window');
  const bar=n('div',null,root,{class:'word07-title'});
  const app=n('span',null,bar,{class:'word07-app-icon','aria-hidden':'true'});app.append(icon('document'));
  const fileTitle=n('strong',title,bar);
  n('span','Навчальний редактор',bar,{class:'word07-brand'});
  const ribbon=n('div',null,root,{class:'word07-ribbon',role:'group','aria-label':'Вкладки редактора'});
  const tools=n('div',null,root,{class:'word07-tools',role:'group','aria-label':'Стрічка команд'});
  function group(label){
   const g=n('section',null,tools,{class:'word07-group','aria-label':label});
   const controls=n('div',null,g,{class:'word07-controls'});n('small',label,g);return controls;
  }
  const markPage=(page)=>page.classList.add('word-paper');
  return {fileTitle,ribbon,tools,group,markPage};
 }
 return {mount,adorn};
})();
