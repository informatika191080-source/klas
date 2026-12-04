/* Restore older preview-only records on the same browser. Existing live data
   always takes precedence. Nothing is sent off the device or deleted. */
(() => {
 'use strict';
 const prefix='cyfro-preview-2026/';
 const marker='cyfropomich5_preview_migrated_v1';
 try{if(localStorage.getItem(marker)==='1')return;}catch{return;}
 const keys=[
  'cyfropomich_v3','cyfropomich5_completed_attempts_v1','cyfropomich5_lesson01_v1',
  'cyfropomich5_lesson02_v1','cyfropomich5_lesson03_v1','cyfropomich5_lesson04_v1',
  'cyfropomich5_web_search_v1','cyfropomich5_media_detective_v1','cyfropomich5_download_rescue_v1',
  'cyfropomich5_lesson14_v1','cyfropomich5_lesson15_16_v1','cyfropomich5_slides_v1',
  ...['digital-class','objects','messages','data-processes','web-search','media-detective',
  'download-rescue','communication-hub','learning-resources','slide-studio',
  ...Array.from({length:8},(_,i)=>'city/'+(i+1))].map(id=>'cyfropomich5_workbook_v1/'+id)
 ];
 for(const key of keys){
  try{
   if(localStorage.getItem(key)!==null)continue;
   const saved=localStorage.getItem(prefix+key);
   if(saved===null||saved.length>1000000)continue;
   const record=JSON.parse(saved);
   if(record&&typeof record==='object'&&!Array.isArray(record))localStorage.setItem(key,saved);
  }catch{}
 }
 try{localStorage.setItem(marker,'1');}catch{}
})();
