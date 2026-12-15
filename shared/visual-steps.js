/* Lesson orientation only. No answers, grade, dialogue or draft state is read
   or changed. Registry keys are public lesson routes. */
(() => {
'use strict';
const registry=window.CyfroVisualStepsContent,root=document.getElementById('root'),script=document.currentScript;
if(!root||!registry||!script)return;
const assets=new URL('../assets/visual-steps/',script.src);
const grade=document.body.dataset.grade;
const shapes={
 doc:'M5 3h9l4 4v14H5zM14 3v5h4M8 11h7m-7 4h7m-7 3h4',
 folder:'M3 7h8l2 2h8l-2 11H3zm0 0V4h7l2 3h6v2',
 system:'M3 4h18v12H3zm5 16h8m-4-4v4m-5-8h2l2-3 2 5 2-2h2',
 slide:'M3 5h4v3H3zm0 6h4v3H3zm0 6h4v3H3zm7-12h11v15H10zm2 11 3-4 4 4m-2-6h0',
 web:'M3 4h18v16H3zm0 5h18m-15-3h0m3 0h0m3 8a3 3 0 1 0 6 0 3 3 0 1 0-6 0m5 2 2 2',
 code:'M3 5h18v14H3zm6 5-3 2 3 2m6-4 3 2-3 2m-2-5-2 6',
 chart:'M4 4v16h16M8 16v-4m4 4V8m4 8v-6m4 6v-9',
 mail:'M3 6h18v13H3zm0 1 9 7 9-7'
};
const node=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt)e.textContent=txt;return e;};
function icon(kind){
 const ns='http://www.w3.org/2000/svg',s=document.createElementNS(ns,'svg'),p=document.createElementNS(ns,'path');
 s.setAttribute('viewBox','0 0 24 24');s.setAttribute('aria-hidden','true');p.setAttribute('d',shapes[kind]||shapes.doc);s.append(p);return s;
}
function frames(info,theory,kind){
 const list=node('ol','visual-steps-frames');
 const labels=theory&&kind==='media'?['Перше оголошення','Друге оголошення','Першоджерело']:['З чого почати','Що зробити','Що має змінитися'];
 info.frames.forEach(([surface,caption],i)=>{
  const li=node('li','visual-step'),figure=node('figure','visual-step-figure');
  const label=node('div','visual-step-label');label.append(node('span','visual-step-number',String(i+1)),node('strong','',labels[i]));
  const face=node('div','visual-step-scene');
  if(info.images&&i===2){
   const sheets=node('div','visual-step-word-pages');
   sheets.setAttribute('role','group');sheets.setAttribute('aria-label','Дві сторінки одного документа');
   for(const [page,title] of [['Сторінка 1','1. Преамбула'],['Сторінка 2','2. Мандат']]){
    const sheet=node('div','visual-step-word-page');
    sheet.append(node('span','',page),node('strong','',title));sheets.append(sheet);
   }
   face.append(sheets);
  }else if(info.images){
   const img=node('img','visual-step-image');img.decoding='async';img.loading='lazy';
   img.width=[143,384][i];img.height=[53,483][i];
   img.src=new URL('word10-0'+(i+1)+'.png',assets).href;
   img.alt=['Вибрано заголовок саме у навчальному редакторі Word','Меню розривів із двома окремими групами команд'][i];
   face.append(img);
  }else{
   const badge=node('span','visual-step-icon');badge.append(icon(info.kind));face.append(badge);
  }
  const headline=node('b','visual-step-surface');
  if(kind==='media'&&i<2){
   const [before,year,rest]=surface.split(/(20[0-9]{2})/u);
   headline.append(document.createTextNode(before),node('mark','visual-step-year',year),document.createTextNode(rest));
  } else headline.textContent=surface;
  if(!(info.images&&i===2))face.append(headline);
  figure.append(face,node('figcaption','visual-step-caption',caption));
  li.append(label,figure);list.append(li);
 });return list;
}
function block(info,theory,kind){
 const el=node('aside','visual-steps');el.setAttribute('aria-label',theory?'Наочний приклад':'Наочні кроки до завдання');
 const exp=node('p','visual-steps-product');
 exp.append(node('strong','',theory?'На що звернути увагу: ':'Що має вийти: '),document.createTextNode(info.result));
 const d=node('details','visual-steps-disclosure');
 d.append(node('summary','',theory?'Наочний приклад':'Наочні кроки'),frames(info,theory,kind));
 el.append(exp,d);return el;
}
const visible=e=>e&&e.getClientRects().length&&!e.closest('[hidden]');
let mounted=null,frame=0;
function target(){
 const hash=location.hash.slice(1).split('/'),path=location.pathname;
 if(grade==='5'){
  const route=hash[0]==='city'&&/^[1-8]$/.test(hash[1])?'city/'+hash[1]:hash[0];
  const key='5/'+route,items=registry.sequence[key];
  if(!items)return;
  const main=root.querySelector('main'),nav=main?.querySelector('.lw-tabs'),tab=nav?.querySelector('[aria-current="page"][data-lw^="tab"]')?.dataset.lw;
  if(!visible(nav))return;
  if(key==='5/media-detective'&&tab==='tab0'){
   const heading=main.querySelector('.lw-card article > h2');
   if(heading?.textContent.trim()==='Актуальність')return {key:key+'/theory',after:heading,info:registry.theory.media,theory:true,kind:'media'};
  }
  const stage=tab==='tab1'?'sim':tab==='tab2'?'practice':null;
  const scope=key+'/'+stage;
  const button=main.querySelector('button[data-sp^="work-"][aria-pressed="true"]');
  const variation=key==='5/slide-studio'&&stage==='practice'?button?.dataset.sp.split('-')[1]:undefined;
  const info=registry.variants[scope]?.[variation]||(stage==='sim'?items[0]:stage==='practice'?items[1]:null);
  if(info){const top=nav.closest('.lw-header')||nav;return {key:scope,variation,after:top,info};}
  return;
 }
 if(grade!=='9')return;
 const id=path.endsWith('/practice01.html')?'voice':path.endsWith('/practice04.html')?'pr4':path.endsWith('/game.html')?(document.documentElement.dataset.grade9Lesson||'01'):'';
 const key='9/'+id, items=registry.sequence[key];
 if(!items)return;
 const theory=root.querySelector('#theory');
 if(id==='10'&&visible(theory)&&theory.querySelector('#theory-title')?.textContent.trim()===registry.theory.word.when){
  return {key:key+'/theory',after:theory.querySelector('#theory-content'),info:registry.theory.word,theory:true,kind:'word'};
 }
 const p=root.querySelector(id==='voice'?'#voice-work':id==='pr4'?'#pr4-work':'#practice'),s=root.querySelector('#sim');
 const w=visible(p)?p:visible(s)?s:null;
 const scope=key+'/'+(w===p?'practice':'sim');
 const variation=w===s?s?.dataset.exercise:id==='10'?p?.querySelector('.word10-step[data-current]')?.dataset.word10Guide:undefined;
 const info=registry.variants[scope]?.[variation]||(w===p?items[1]:items[0]);
 const heading=w?.querySelector(':scope > h2,:scope > div > h2,:scope > section > h2');
 if(visible(heading)&&info)return {key:scope,variation,after:heading,info};
}
function draw(){
 frame=0;const hit=target();
 const keepOpen=hit?.key===mounted?.key&&mounted?.el.querySelector('details').open;
 if(mounted&&(!hit||hit.key!==mounted.key||hit.variation!==mounted.variation||hit.after!==mounted.after||!mounted.el.isConnected)){
  mounted.el.remove();mounted=null;
 }
 if(hit&&!mounted){const el=block(hit.info,hit.theory,hit.kind);el.dataset.visualSteps=hit.key;if(keepOpen)el.querySelector('details').open=true;hit.after.after(el);mounted={...hit,el};}
}
function queue(){if(!frame)frame=requestAnimationFrame(draw);}
new MutationObserver(queue).observe(root,{subtree:true,childList:true,attributes:true,attributeFilter:['hidden','aria-current','data-current','data-exercise','aria-pressed']});
window.addEventListener('hashchange',queue);
queue();
})();
