'use strict';
(() => {
 const key='cyfropomich.catalog-layout.v1', initial='compact';
 const layouts=[
  ['list','Список','M4 5h2m3 0h11M4 12h2m3 0h11M4 19h2m3 0h11'],
  ['compact','Компактні','M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z'],
  ['large','Великі','M4 4h16v16H4zM4 13h16']
 ];
 const allowed=value=>layouts.some(([id])=>id===value);
 const read=()=>{try{const value=localStorage.getItem(key);return allowed(value)?value:initial;}catch{return initial;}};
 let current=read();
 const gridSelector='.learning-cards.curriculum-grid', mounted=new WeakMap();
 const svgNs='http://www.w3.org/2000/svg';
 function refresh(grid,toolbar){
  grid.dataset.catalogLayout=current;
  toolbar.querySelectorAll('button').forEach(btn=>btn.setAttribute('aria-pressed',String(btn.dataset.layoutChoice===current)));
 }
 function apply(){
  for(const grid of document.querySelectorAll(gridSelector)){
   const toolbar=mounted.get(grid);
   if(toolbar)refresh(grid,toolbar);
  }
 }
 function mount(grid){
  if(mounted.has(grid)||!grid.isConnected||!grid.querySelector(':scope > .curriculum-card'))return;
  const toolbar=document.createElement('div');
  toolbar.className='catalog-layout-toolbar';
  toolbar.setAttribute('role','group');
  toolbar.setAttribute('aria-label','Вигляд пригод');
  const label=document.createElement('span');
  label.className='catalog-layout-label';
  label.textContent='Вигляд:';
  toolbar.append(label);
  for(const [id,name,path] of layouts){
   const btn=document.createElement('button');
   btn.type='button';btn.className='navbtn catalog-layout-choice';btn.dataset.layoutChoice=id;
   const svg=document.createElementNS(svgNs,'svg');
   for(const [attr,value] of Object.entries({viewBox:'0 0 24 24',fill:'none',stroke:'currentColor','stroke-width':'2','stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':'true',focusable:'false'}))svg.setAttribute(attr,value);
   const shape=document.createElementNS(svgNs,'path');
   shape.setAttribute('d',path);svg.append(shape);
   btn.append(svg,document.createTextNode(name));
   btn.addEventListener('click',()=>{
    current=id;
    try{localStorage.setItem(key,id);}catch{}
    apply();
   });
   toolbar.append(btn);
  }
  mounted.set(grid,toolbar);
  grid.before(toolbar);
  refresh(grid,toolbar);
 }
 document.querySelectorAll(gridSelector).forEach(mount);
 // Grade 5 replaces its main area when pupils leave or reopen a catalog.
 new MutationObserver(records=>{
  for(const record of records)for(const node of record.addedNodes){
   if(node.nodeType!==1)continue;
   const grid=node.closest(gridSelector);
   if(grid)mount(grid);
   node.querySelectorAll(gridSelector).forEach(mount);
  }
 }).observe(document.querySelector('main')?.parentElement||document.body,{childList:true,subtree:true});
 window.addEventListener('storage',event=>{
  if(event.key!==key&&event.key!==null)return;
  current=read();apply();
 });
 window.addEventListener('pageshow',event=>{
  if(event.persisted){current=read();apply();}
 });
})();
