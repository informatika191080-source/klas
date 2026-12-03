/* One source for all character artwork and the BIP interface. */
(function(){
"use strict";
const safe=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'": "&#39;"}[c]));
const characterBase=new URL('assets/characters/',document.currentScript.src).href;
function mascotArt(kind,mood="neutral"){
 const id=['bayt','pixel','kiber'].includes(kind)?kind:'bayt';
 const label={bayt:'Байт',pixel:'Піксель',kiber:'Кібер'}[id];
 return '<img class="city-character-3d" src="'+characterBase+id+'.png" alt="'+label+'" data-emotion="'+safe(mood)+'" decoding="async">';
}
function bipMarkup({context:c,open:bipPanelOpen=false,reply:bipReply="",branches:branchHTML="",locate=false,mode='mission'}){
 const role=(id,name,action,label)=>'<button type="button" class="live-bip-role" data-bip-action="'+action+'"><span aria-hidden="true">'+mascotArt(id,'explain')+'</span><span><strong>'+name+'</strong><small>'+label+'</small></span></button>';
 const actions=mode==='mission'?role('bayt','Байт','context','Мій наступний крок')+role('pixel','Піксель','hint','Підказка до завдання')+role('kiber','Кібер','risk','На що звернути увагу'):'<button type="button" data-bip-action="context">Що робити на цій сторінці?</button>';
 return `<section aria-label="БІП — допомога"><div class="live-bip-panel" id="bip-dialog" role="dialog" aria-label="Допомога БІПа" ${bipPanelOpen?'':'hidden'}><div class="live-bip-bar"><div class="live-bip-face" aria-hidden="true"><span class="live-bip-head"><b class="live-bip-eye"></b><b class="live-bip-eye"></b><i></i></span></div><div><strong>БІП · команда поруч</strong><small>${safe(c.title)}</small></div><button type="button" class="live-bip-close" data-bip-close aria-label="Закрити помічника">×</button></div><div class="live-bip-chat"><div class="live-bip-message" aria-live="polite">${safe(bipReply||c.text)}</div><div class="live-bip-actions">${actions}${locate?'<button type="button" data-bip-action="locate">🎯 Покажи, де діяти</button>':''}</div>${mode==='mission'?'<details class="bip-more"><summary>Пояснення та досліди</summary><div class="live-bip-actions"><button type="button" data-bip-action="steps">Як виконувати місію?</button><button type="button" data-bip-action="consequences">Що буде, якщо…?</button></div></details>':''}${branchHTML}<p class="live-bip-caption">Підказки допомагають навчатися й не знижують результат.</p></div></div><button type="button" class="live-bip-launch" data-bip-open aria-controls="bip-dialog" aria-expanded="${bipPanelOpen}"><span class="live-bip-face" aria-hidden="true"><span class="live-bip-head"><b class="live-bip-eye"></b><b class="live-bip-eye"></b><i></i></span></span><span class="live-bip-title">БІП <span class="live-bip-status">Допомога</span></span></button></section>`;
}

let serial=0;
window.CyfroVisual={character:(kind,mood)=>mascotArt(kind,mood).replaceAll("baytMetal","portalMetal"+(++serial)),bipMarkup};
})();
