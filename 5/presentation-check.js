/* Inspect only slide XML from the student's local Open XML package. */
window.CyfroPresentationCheck=async function(file,activity){
 if(file.size>30*1024*1024)throw Error('size');
 const bytes=new Uint8Array(await file.arrayBuffer()),v=new DataView(bytes.buffer),decoder=new TextDecoder();
 let end=bytes.length-22;
 while(end>=Math.max(0,bytes.length-65557)&&v.getUint32(end,true)!==0x06054b50)end--;
 if(end<0||v.getUint32(end,true)!==0x06054b50)throw Error('zip');
 const count=v.getUint16(end+10,true),entries=new Map();
 let p=v.getUint32(end+16,true);
 for(let i=0;i<count;i++){
  if(v.getUint32(p,true)!==0x02014b50)throw Error('directory');
  const len=v.getUint16(p+28,true),name=decoder.decode(bytes.subarray(p+46,p+46+len));
  entries.set(name,[v.getUint32(p+42,true),v.getUint32(p+20,true),v.getUint16(p+10,true),v.getUint32(p+24,true)]);
  p+=46+len+v.getUint16(p+30,true)+v.getUint16(p+32,true);
 }
 async function xml(name){
  const [at,len,method,size]=entries.get(name)||[];if(size===undefined||size>2e6||v.getUint32(at,true)!==0x04034b50)throw Error('entry');
  const from=at+30+v.getUint16(at+26,true)+v.getUint16(at+28,true);
  let data=bytes.subarray(from,from+len);
  if(method===8){const reader=new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader(),parts=[];let total=0;for(;;){const r=await reader.read();if(r.done)break;total+=r.value.length;if(total>size){await reader.cancel();throw Error('length');}parts.push(r.value);}data=new Uint8Array(await new Blob(parts).arrayBuffer());}else if(method!==0)throw Error('compression');
  const doc=new DOMParser().parseFromString(decoder.decode(data),'application/xml');if(doc.querySelector('parsererror'))throw Error('xml');return doc;
 }
 const deck=await xml('ppt/presentation.xml'),rels=await xml('ppt/_rels/presentation.xml.rels');
 const relMap=new Map([...rels.getElementsByTagNameNS('*','Relationship')].map(el=>[el.getAttribute('Id'),el.getAttribute('Target')]));
 const slideIds=[...deck.getElementsByTagNameNS('*','sldId')];if(!slideIds.length||slideIds.length>40)throw Error('slides');
 const slides=[];
 for(const node of slideIds){const dest=relMap.get(node.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships','id'));const path=dest?.startsWith('/')?dest.slice(1):'ppt/'+dest;if(!/^ppt\/slides\/slide\d+\.xml$/.test(path))throw Error('path');const d=await xml(path);
  slides.push({words:[...d.getElementsByTagNameNS('*','t')].map(t=>t.textContent.trim().toLowerCase()),photo:d.getElementsByTagNameNS('*','pic').length>0});}
 const check=(ok,label)=>({ok:Boolean(ok),label});
 if(activity===0)return [check(slides.length===6,'Шість слайдів'),check(slides[1]?.words.includes('вивчення природи'),'Заголовок другого слайда'),check(['лупа','термометр','лінійка','мірний циліндр'].every(w=>slides.slice(2).some(s=>s.words.includes(w))),'Чотири назви приладів')];
 return [check(slides[0].words.some(w=>w.includes('домашні улюбленці')),'Назва фотовиставки'),check(slides.filter(s=>s.photo).length>=5,'П’ять слайдів із фотографіями'),check(slides.length>=7&&slides.at(-1).words.some(w=>w.includes('?')),'Запитання на завершальному слайді')];
};
