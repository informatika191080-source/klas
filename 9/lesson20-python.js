'use strict';
// Browser-only Python runner, using the same isolation as practical work 4.
(() => {
 const fetchText=async url=>{const r=await fetch(url);if(!r.ok)throw Error('Середовище Python не завантажилось. Онови сторінку й спробуй ще раз.');return r.text();};
 const srcdoc='<!doctype html><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src \'none\'; script-src \'unsafe-inline\' \'unsafe-eval\'; worker-src blob:; connect-src \'none\'; base-uri \'none\'; form-action \'none\'"><script>'+String.raw`
 onmessage=e=>{
  if(e.source!==parent||e.ports.length!==1)return;
  const p=e.ports[0],u=URL.createObjectURL(new Blob([e.data.engine,'\n',e.data.runner],{type:'text/javascript'}));
  let worker;
  const finish=(message)=>{if(worker)worker.terminate();URL.revokeObjectURL(u);p.postMessage(message);p.close();};
  try{
   worker=new Worker(u);
   worker.onmessage=ev=>finish({runs:ev.data});
   worker.onerror=()=>finish({error:'Не вдалося запустити Python. Онови сторінку й спробуй ще раз.'});
   worker.postMessage({code:e.data.code,inputs:e.data.inputs,syntaxOnly:e.data.syntaxOnly});
   p.onmessage=()=>finish({error:'Запуск зупинено.'});
  }catch(_){finish({error:'У цьому браузері не вдалося відкрити середовище Python.'});}
 };
 `+'</script>';
 // Each run has a fresh opaque frame, no network and one message port. Code stays in this browser.
 function runSandbox(task,engine,runner,code,inputs,syntaxOnly=false) {
  return new Promise((resolve,reject)=>{
   const frame=document.createElement('iframe'), {port1,port2}=new MessageChannel();
   frame.hidden=true;frame.title='Ізольоване середовище Python';frame.setAttribute('sandbox','allow-scripts');
   const cleanup=()=>{clearTimeout(timer);port1.close();frame.remove();};
   const fail=error=>{try{port1.postMessage('stop');}catch{}cleanup();reject(Error(error));};
   const timer=setTimeout(()=>fail('Програма працює занадто довго. Перевір умову циклу.'),10000);
   task.cancel=()=>fail('Запуск зупинено.');
   port1.onmessage=e=>{cleanup();if(e.data.error)reject(Error(e.data.error));else resolve(e.data.runs);};
   frame.addEventListener('load',()=>{try{frame.contentWindow.postMessage({engine,runner,code,inputs,syntaxOnly},'*',[port2]);}catch{fail('Не вдалося запустити середовище Python.');}},{once:true});
   frame.srcdoc=srcdoc;document.body.append(frame);
  });
 }

 let assets;
 window.CyfroSortingPython=async (task,code,inputs,syntaxOnly=false)=>{
  assets??=Promise.all([fetchText(document.body.dataset.pythonEngine),fetchText(document.body.dataset.pythonRunner)]).catch(e=>{assets=null;throw e;});
  const [engine,runner]=await assets;
  if(task.stopped)throw Error('Запуск зупинено.');
  return runSandbox(task,engine,runner,code,inputs,syntaxOnly);
 };
})();
