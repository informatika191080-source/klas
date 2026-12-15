/* One source for all character artwork and the BIP interface. */
(function(){
"use strict";
const safe=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'": "&#39;"}[c]));
// A mobile menu is a disclosure, not a modal. Leaving it by pointer or
// keyboard closes it without stealing focus from the next control.
function openClassMenu(){
 const header=document.querySelector('.student-header[data-menu-open="true"]');
 const toggle=header?.querySelector('.city-menu-toggle[aria-controls="city-main-menu"]');
 return toggle?.getClientRects().length?{header,toggle}:null;
}
document.addEventListener('pointerdown',e=>{
 const menu=openClassMenu();
 if(menu&&!menu.header.contains(e.target))menu.toggle.click();
});
document.addEventListener('focusin',e=>{
 const menu=openClassMenu();
 if(menu&&!menu.header.contains(e.target))menu.toggle.click();
});
const characterBase=new URL('assets/characters/',document.currentScript.src).href;
function mascotArt(kind,mood="neutral"){
 const id=['bayt','pixel','kiber'].includes(kind)?kind:'bayt';
 const label={bayt:'Байт',pixel:'Піксель',kiber:'Кібер'}[id];
 return '<img class="city-character-3d" src="'+characterBase+id+'.png" alt="'+label+'" data-emotion="'+safe(mood)+'" decoding="async">';
}
const marks={
 book:'<path d="M3 4h7l2 2 2-2h7v15h-7l-2 2-2-2H3zM12 6v15"/>',
 play:'<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m10 8 5 4-5 4z"/>',
 work:'<path d="M3 8h18v12H3zM8 8V4h8v4M3 12a18 18 0 0 0 18 0M12 12v3"/>',
 note:'<path d="M6 3h9l3 3v15H6zM9 10h6m-6 4h6m-6 4h4"/>',
 trophy:'<path d="M7 3h10v7a5 5 0 0 1-10 0zM7 5H3v2a4 4 0 0 0 4 4m10-6h4v2a4 4 0 0 1-4 4m-5 4v6m-5 0h10"/>',
 search:'<circle cx="10.5" cy="10.5" r="5.5"/><path d="m15 15 5 5"/>',
 art:'<path d="m4 20 4-1 12-12-3-3L5 16zM14 7l3 3"/>',
 screen:'<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M12 16v4m-5 0h10"/>',
 shield:'<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10zM9 12l2 2 4-4"/>',
 city:'<path d="M3 21V11h5v10m0 0V3h7v18m0 0V8h6v13zM11 7h1m-1 4h1m-1 4h1"/>',
 mail:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/>',
 download:'<path d="M12 3v12m-4-4 4 4 4-4M4 16v4h16v-4"/>',
 map:'<path d="m3 5 6-2 6 2 6-2v15l-6 2-6-2-6 2zM9 3v15m6-13v15"/>',

 spark:'<path d="M12 2l2.6 7.4L22 12l-7.4 2.6L12 22l-2.6-7.4L2 12l7.4-2.6z"/>',
 check:'<path d="m5 12 4 4L19 6"/>',
 progress:'<circle cx="12" cy="12" r="9"/><path d="M12 3v9h9"/>',
 down:'<path d="m5 9 7 7 7-7"/>',
 menu:'<path d="M4 6h16M4 12h16M4 18h16"/>',
 locate:'<circle cx="12" cy="12" r="8"/><path d="M12 2v5m0 10v5M2 12h5m10 0h5"/>'
};
const icon=name=>marks[name]?'<svg class="portal-svg-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" focusable="false" aria-hidden="true">'+marks[name]+'</svg>':'';
const statusMarkup=state=>state==='complete'?icon('check')+' Пригоду завершено':state==='active'?icon('progress')+' Пригода триває':icon('spark')+' Нова пригода';
function bipMarkup({context:c,open:bipPanelOpen=false,reply:bipReply="",branches:branchHTML="",locate=false,mode='mission'}){
 const role=(id,name,action,label)=>'<button type="button" class="live-bip-role" data-bip-action="'+action+'"><span aria-hidden="true">'+mascotArt(id,'explain')+'</span><span><strong>'+name+'</strong><small>'+label+'</small></span></button>';
 const actions=mode==='mission'?role('bayt','Байт','context','Мій наступний крок')+role('pixel','Піксель','hint','Підказка до завдання')+role('kiber','Кібер','risk','На що звернути увагу'):'<button type="button" data-bip-action="context">Що робити на цій сторінці?</button>';
 return `<section aria-label="БІП — допомога"><div class="live-bip-panel" id="bip-dialog" role="dialog" aria-label="Допомога БІПа" ${bipPanelOpen?'':'hidden'}><div class="live-bip-bar"><div class="live-bip-face" aria-hidden="true"><span class="live-bip-head"><b class="live-bip-eye"></b><b class="live-bip-eye"></b><i></i></span></div><div><strong>БІП · команда поруч</strong><small>${safe(c.title)}</small></div><button type="button" class="live-bip-close" data-bip-close aria-label="Закрити помічника">×</button></div><div class="live-bip-chat"><div class="live-bip-message" aria-live="polite">${safe(bipReply||c.text)}</div><div class="live-bip-actions">${actions}${locate?'<button type="button" data-bip-action="locate">' + icon('locate') + ' Покажи, де діяти</button>':''}</div>${mode==='mission'?'<details class="bip-more"><summary>Пояснення та досліди</summary><div class="live-bip-actions"><button type="button" data-bip-action="steps">Як виконувати місію?</button><button type="button" data-bip-action="consequences">Що буде, якщо…?</button></div></details>':''}${branchHTML}<p class="live-bip-caption">Підказки допомагають розібратися. Позначена оцінювана підказка в практичній роботі зменшує її результат на 10 відсоткових пунктів.</p></div></div><button type="button" class="live-bip-launch" data-bip-open aria-controls="bip-dialog" aria-expanded="${bipPanelOpen}"><span class="live-bip-face" aria-hidden="true"><span class="live-bip-head"><b class="live-bip-eye"></b><b class="live-bip-eye"></b><i></i></span></span><span class="live-bip-title">БІП <span class="live-bip-status">Допомога</span></span></button></section>`;
}

// Presentation only: the two lesson engines remain the source of scores.
function scoreBreakdown({g,parts,pending}){
 const fmt=new Intl.NumberFormat('uk-UA',{maximumFractionDigits:2});
 const des=[['sim','s','Симулятор',20,'play'],['quiz','t','Тест',30,'note'],['practice','p','Практика',50,'work']];
 let total=0;
 const rows=des.map(([id,key,label,max,pic])=>{
  const value=Number.isFinite(g[key])?g[key]:null,pts=value===null?0:value*max/100;
  total+=pts;
  const {done,started,detail}=parts[id];
  return '<div class="pupil-breakdown-part" data-part="'+id+'"><dt>'+icon(pic)+' '+label+' · '+max+'%</dt>'+
   '<dd><strong class="pupil-part-state" data-done="'+done+'">'+(done?'Зараховано':started?'У процесі':'Не розпочато')+'</strong>'+
   '<span>'+safe(detail)+'</span>'+
   '<span>'+(value===null?'Ще не додав балів':'До загального результату: '+fmt.format(pts)+' із '+max)+'</span></dd></div>';
 }).join('');
 return '<div class="pupil-breakdown"><dl aria-label="Звідки взявся бал">'+rows+'</dl>'+
  '<p class="pupil-breakdown-total">'+(des.some(([,key])=>Number.isFinite(g[key]))?'Разом: <strong>'+fmt.format(total)+'%</strong> → '+(g.final?'підсумковий':'поточний')+' бал <strong>'+g.mark+' із 12</strong>.':'Поточний бал з’явиться після першого зарахованого результату.')+'</p>'+
  '<p>'+(pending.length?'<strong>Ще потрібно:</strong> '+safe(pending.join(', '))+'.':'<strong>Готово:</strong> усі три частини зараховано.')+'</p></div>';
}
let serial=0;
window.CyfroVisual={character:(kind,mood)=>mascotArt(kind,mood).replaceAll("baytMetal","portalMetal"+(++serial)),bipMarkup,icon,statusMarkup,scoreBreakdown,sectionIcon:glyph=>icon(({"📘":"book","🎮":"play","🛠":"work","📝":"note","🏆":"trophy","⭐":"spark","★":"spark","✦":"spark","🔎":"search","🎨":"art","💻":"screen","🛡":"shield","🛡️":"shield","🏅":"trophy","🏙":"city","📨":"mail","📄":"note","⇩":"download","🗺":"map"})[glyph]||'spark')};
})();
