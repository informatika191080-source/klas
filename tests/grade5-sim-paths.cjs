'use strict';
// Test fixtures only. Solver reaches each end screen using learner controls,
// not by altering the simulator's storage or checking functions directly.
module.exports=async function finishSimulation(p,id,click){
 const l=s=>p.locator(s).first();
 const next=()=>click('[data-success-next]:visible');
 const pass=async(s='#check')=>{
  await click(s);
  try{await next();}catch(err){
   const notes=await p.locator('main [role=alert]:visible,#net-feedback:visible,#dp-feedback:visible,.ss-feedback:visible').allTextContents();
   throw Error(id+' did not advance: '+notes.join(' | '),{cause:err});
  }
 };
 const seq=async (...xs)=>{for(const s of xs)await click(s);};
 const on=(kind,k)=>click('[data-'+kind+'="'+k+'"]');
 const ops=async(kind,...keys)=>{for(const k of keys)await on(kind,k);};
 const fields=async(kind,map)=>{
  for(const [k,v] of Object.entries(map)){
   const sel=l('[data-'+kind+'="'+k+'"]');
   const tag=await sel.evaluate(e=>e.tagName+(e.type==='range'?':range':''));
   if(tag==='SELECT')await sel.selectOption(v);
   else if(tag==='INPUT:range'){await sel.evaluate((e,n)=>{e.value=n;e.dispatchEvent(new Event('input',{bubbles:true}));e.dispatchEvent(new Event('change',{bubbles:true}));},v);}
   else await sel.fill(v);
  }
 };
 switch(id){
 case 'digital-class':
  for(let i=0;i<3;i++)await click('[data-safe="'+i+'"][data-value=yes]');
  await pass('[data-class-check]');
  for(const [i,k] of ['Явище','Предмет','Явище','Предмет'].entries()){await on('object-card',i);await on('bin',k);}
  await pass('[data-class-check]');
  await seq('[data-material="Гума"]','[data-ball-color="Синій"]');await pass('[data-class-check]');
  await seq('#roll','[data-observed=position]');await pass('[data-class-check]');break;
 case 'objects':{
  const act=async(k)=>{await click('#context-toggle');await on('command',k);};
  await seq('[data-object=ribbon]','[data-color=mint]');
  // Keyboard End/Home follow the native range constraints; set exact test value and emit the normal input event.
  await l('#width').evaluate(e=>{e.value='240';e.dispatchEvent(new Event('input',{bubbles:true}));});
  await pass();await on('object','title');await l('#title-input').fill('Цифрова майстерня');await l('#font-size').selectOption('24');await l('#title-place').selectOption('top');await pass();
  await on('object','star');await act('duplicate');await on('object','copy');await act('right');await on('object','triangle');await act('delete');await pass();break;
 }
 case 'messages':
  for(const [i,k] of ['vision','hearing','smell','taste','touch'].entries()){await on('msg-sample',i);await on('msg-answer',k);}
  await pass('[data-msg-check]');await seq('[data-msg-legend]','[data-msg-meaning=pavilion]');await pass('[data-msg-check]');
  await ops('msg-channel','visual','audio');await ops('msg-combined-sense','vision','hearing');
  await l('#msg-combined-type').selectOption('Комбіноване');await pass('[data-msg-check]');
  for(const [i,scene,caption,type,senses] of [[0,'door','Повідомлення на дверях','Візуальне',['vision']],[1,'weather','Прогноз на екрані і в звуці','Комбіноване',['vision','hearing']]]){
   await on('msg-slide',i);await l('#msg-slide-title').fill(caption);await l('#msg-slide-scene').selectOption(scene);
   await ops('msg-slide-sense',...senses);await l('#msg-slide-type').selectOption(type);
  }
  await pass('[data-msg-check]');break;
 case 'data-processes':
  await fields('dp-field',{'record.time':'14:30','record.place':'museum','record.duration':'45'});await pass();
  await fields('dp-field',{'route.sender':'olya','route.channel':'mobile','route.receiver':'marta'});await on('dp-action','send-route');await pass();
  await fields('dp-field',{end:'15:15'});await on('dp-action','process');await pass();
  await ops('dp-action','inspect','save','publish');await pass();
  for(const key of ['clay','paper','flash']){await on('dp-view',key);await on('dp-pick',key);}
  await fields('dp-field',{'periods.clay':'ancient','periods.paper':'continuing','periods.flash':'digital'});await pass();
  await fields('dp-field',{'draft.mode':'solo'});
  await l('[data-dp-member="0"]').fill('Дослідник');
  await fields('dp-caption',{clay:'На табличці записували відомості про господарство.',paper:'На папері записую оголошення для класу.',flash:'На накопичувачі зберігаю свою презентацію.'});
  await pass();break;
 case 'web-search':
  await fields('net-choice',{browser:'program',engine:'service',web:'service'});await pass();
  await l('#net-address').fill('https://biblioteka.example');await seq('[data-net-go]','[data-net-catalog]');await pass();
  await l('#net-query').fill('біографії українських природознавців');await seq('[data-net-search]');await pass();
  await ops('net-view','catalog','references');await fields('net-choice',{result:'catalog',resultWhy:'fit'});await pass();
  await on('net-mode','images');await ops('net-view','image','image-source');
  for(const v of ['author','terms','source'])await click('[data-net-pick=imageDetails][data-net-value='+v+']');
  await fields('net-choice',{imageWhy:'credit'});await pass();
  await fields('net-choice',{plan1:'query',plan2:'compare',plan3:'conclude'});await pass();break;
 case 'media-detective':
  await fields('net-choice',{claim0:'fact',claim1:'opinion',claim2:'unverified'});await pass();
  await ops('net-view','author','date','evidence');
  for(const v of ['author','date','evidence'])await click('[data-net-pick=flags][data-net-value='+v+']');
  await pass();
  await ops('net-view','official','calendar');
  for(const v of ['official','calendar'])await click('[data-net-pick=sources][data-net-value='+v+']');
  await fields('net-choice',{verdict:'closed'});await pass();
  await fields('net-choice',{date:'current',ad:'evidence',wiki:'sources'});await pass();
  await ops('net-view','reverse','origin');await fields('net-choice',{reverse:'origin'});await pass();
  await fields('net-draft',{query:'Дажбог слов’янська міфологія',source1:'https://litopys.org.ua/encycl/euii038.htm',source2:'https://visnyk.nmiu.org/index.php/nv/article/view/361',conclusion:'У слов’янській міфології Дажбог пов’язаний із сонцем; це уявлення з міфології, а не історія про реальну подію.',note:'Перша публікація — енциклопедична стаття, друга окремо досліджує імена й розрізняє міфологічний образ та історичні згадки.'});
  for(const v of ['read','compared','myth'])await click('[data-net-pick=research][data-net-value='+v+']');
  await pass();break;
 case 'download-rescue':{
  await on('dl-theme','space');await ops('dl-inspect','author','license','file');await on('dl-file','image');await seq('[data-dl-save]');await pass();
  await seq('[data-dl-show]','[data-dl-locate]','[data-dl-move]');await l('#dl-filename').fill('Місяць.svg');await seq('[data-dl-rename]','[data-dl-select]','[data-dl-copy]','[data-dl-paste]');await pass();
  const m=await p.evaluate(()=>window.CyfroDownloads.materials.find(v=>v.id==='space'));
  await fields('dl-field',{title:'Зустріч із Місяцем',intro:'Розглянь освітлену Сонцем частину Місяця та порівняй її вигляд у різні ночі.',credit:m.author,source:m.url,license:'CC BY 4.0',changes:'Без змін'});await pass();break;
 }
 case 'communication-hub':{
  const action=(...v)=>ops('com-action',...v),fill=m=>fields('com-field',m);
  const checks=async(path,...values)=>{for(const v of values)await l('[data-com-toggle="'+path+'"][value="'+v+'"]').check();};
  await fill({'routes.drawing':'mail','routes.club':'messenger','routes.live':'video','routes.gallery':'social','routes.notes':'board','routes.task':'learning'});await pass();
  await fill({'chat.hello':'hello','chat.request':'clear','chat.end':'thanks'});await action('send-chat');await pass();
  for(const v of ['spam','phishing','bullying','trolling']){await on('com-inspect',v);await fill({['triage.'+v]:v});}
  await pass();
  await fill({'privacy.audience':'class','privacy.photo':'crop'});await checks('privacy.details','time','topic');await action('preview-post');await fill({'privacy.followup':'ask'});await pass();
  await ops('com-support','evidence','adult','kind','report');await pass();
  await action('read-teacher');await fill({'post.title':'Ідеї для класу','post.alias':'Дослідник','post.reason':'На дошці зберемо ідеї, а в груповому чаті обговоримо, хто і що підготує.'});await checks('post.services','board','messenger');
  await action('publish-board','move-post');await ops('com-peer','max','sofia');await fill({'reply.peer':'max','reply.text':'Максиме, узгодьмо час зустрічі у груповому чаті.'});await action('send-reply');await pass();
  await action('inspect-invite');await fill({'meeting.invite':'teacher','meeting.code':'482610','meeting.passcode':'Сонце','meeting.alias':'Дослідник'});await action('mic','camera','join-meeting');
  await fill({'meeting.to':'group','meeting.chat':'Вітаю, команда! Я готовий почати.'});await action('send-meeting','leave-meeting');await pass();
  await fill({'report.alias':'Дослідник','report.body':'Вітаю! Для швидких уточнень обираю груповий чат, а готову роботу передаю через електронний клас.'});await checks('report.rules','respect','privacy','trusted');await action('send-report');await pass();break;
 }
 case 'learning-resources':{
  const action=(...v)=>ops('lr-action',...v),fill=m=>fields('lr-field',m);
  const checks=async(path,...values)=>{for(const v of values)await l('[data-lr-toggle="'+path+'"][value="'+v+'"]').check();};
  for(const [i,v] of ['dictionary','library','museum','lab','encyclopedia','media'].entries()){await on('lr-goal',i);await on('lr-resource',v);}
  await pass();await fill({'challenge.room':'archive'});await ops('lr-cargo','book','compass','lens');await pass();
  await action('run-lab-0','run-lab-1');await fill({'lab.conclusion':'different'});await pass();
  await fill({'library.query':'переробка відходів'});await action('search','open-article');await ops('lr-note','intro','benefits','materials');await action('read-sources');await pass();
  await ops('lr-fact','surface','fresh','care');await fill({'water.percent':'71','water.meaning':'surface'});await checks('water.actions','protect','check');await pass();
  await fill({'draft.alias':'Дослідник','draft.article':'Переробка відходів','draft.benefits':'Вторинна переробка дозволяє використати відходи, щоб виготовити нові речі й зберегти сировину.','draft.water':'Вода вкриває значну частину поверхні Землі, але не вся вона прісна і придатна до пиття.','draft.nextResource':'lab','draft.question':'Як змінюється периметр, якщо площа фігури залишається сталою?'});await checks('draft.materials','paper','glass','metal');await pass();break;
 }
 case 'slide-studio':{
  const action=(...keys)=>ops('slide-action',...keys);
  await action('goal','title','picture');await pass('[data-slide-action=check]');
  await action('theme','pair','dark','remove','add','up1','up2');await fields('field',{heading:'Вивчення природи'});await pass('[data-slide-action=check]');
  await fields('field',{author:'Дослідник'});await action('pet0','pet1','pet2','pet3','pet4');await fields('field',{question:'Що допомагає доглядати домашнього улюбленця?'});
  await action('show','next','next','next','next','next','next');await pass('[data-slide-action=check]');break;
 }
 default:return false;
 }
 return true;
};
