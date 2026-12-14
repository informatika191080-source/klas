/* Exact teaching models; HTML text remains readable and selectable. */
(function(){
const kinds={"digital-class":["desk","bike","clock","ball","ball","move"],"objects":["objects","font","select","context","ribbon","clipboard"],"messages":["sign","traffic","bell","braille","apple","language"],"data-processes":["temperature","radio","sensor","mail","recorder","average"],"networks":["network","network","globe","pc","explorer","permissions"],"web-search":["story","museum","address","link","search","image-search"],"media-detective":["news","date","opinion","date","source","compare"],"download-rescue":["select","clipboard","save","download","credit","license"],"communication-hub":["mail","chat","video","board","etiquette","phishing"],"learning-resources":["encyclopedia","library","dictionary","museum","area","contest"],"slide-studio":["presentation","editor","slide","title","layout","theme","duplicate","contrast","plan","show"]};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const box=(s,cls='')=>'<span class="cm-object '+cls+'">'+s+'</span>';
const arrow='<span class="cm-arrow" aria-hidden="true">→</span>';
const flow=(...s)=>'<div class="cm-flow">'+s.join(arrow)+'</div>';
const windowBox=(title,toolbar,body)=>'<div class="cm-win"><div class="cm-title">'+esc(title)+'<span aria-hidden="true">−　□　×</span></div><div class="cm-toolbar">'+toolbar+'</div><div class="cm-body">'+body+'</div></div>';
const icon=(kind)=>'<svg class="cm-icon" viewBox="0 0 100 80" aria-hidden="true"><defs></defs>'+({
pc:'<rect x="9" y="5" width="82" height="52" rx="5" fill="#154783"/><rect x="14" y="10" width="72" height="42" rx="2" fill="#42b9ef"/><path d="M50 14V48M29 31H72" stroke="#fff" stroke-width="3"/><path d="M44 57H56V68H74V74H26V68H44Z" fill="#7297b9"/>',
folder:'<path d="M7 22V12H42L51 23H93V67H7Z" fill="#e5a622"/><path d="M7 27H96L88 70H7Z" fill="#ffd15a"/><path d="M10 30H91" stroke="#fff1b1" stroke-width="3"/>',
file:'<path d="M22 5H61L80 24V75H22Z" fill="#f7fbff" stroke="#73a9dc" stroke-width="3"/><path d="M61 5V24H80" fill="#badcff"/><path d="M33 38H67M33 49H67M33 60H60" stroke="#4783bb" stroke-width="4"/>',
ball:'<circle cx="50" cy="40" r="32" fill="#167ed7"/><ellipse cx="38" cy="25" rx="13" ry="9" fill="#8ce5ff"/><path d="M26 59Q62 68 80 34" fill="none" stroke="#094a9d" stroke-width="5"/>',
bike:'<g fill="none" stroke-width="5"><circle cx="22" cy="56" r="18" stroke="#233c5a"/><circle cx="79" cy="56" r="18" stroke="#233c5a"/><path d="M22 56L41 23L55 56H22L66 28L79 56M38 23H50M66 28L62 15H76" stroke="#168fdb" stroke-linejoin="round"/></g>',
clock:'<circle cx="50" cy="40" r="34" fill="#fff" stroke="#1467c9" stroke-width="5"/><path d="M50 13V40L73 40" stroke="#153a66" stroke-width="5" fill="none" stroke-linecap="round"/>',
apple:'<path d="M50 24C13 3 9 44 25 66Q37 83 50 69Q64 83 77 66C94 44 85 4 50 24" fill="#ec454a"/><path d="M50 23Q47 8 58 4" stroke="#654027" stroke-width="5" fill="none"/><path d="M55 15Q71 0 83 9Q72 25 55 15" fill="#37ae57"/>',
bell:'<path d="M19 58Q30 44 30 27A20 20 0 0 1 70 27Q70 44 81 58Z" fill="#ffca43"/><circle cx="50" cy="66" r="8" fill="#d78b18"/><path d="M13 19L4 10M87 19L96 10" stroke="#1888dd" stroke-width="4"/>',
mail:'<rect x="7" y="16" width="86" height="53" rx="7" fill="#f2f9ff" stroke="#2179d5" stroke-width="4"/><path d="M9 20L50 49L91 20" stroke="#2179d5" stroke-width="4" fill="none"/>',
radio:'<rect x="9" y="29" width="82" height="43" rx="7" fill="#2b80c9"/><path d="M20 29L75 4" stroke="#46617c" stroke-width="4"/><circle cx="30" cy="50" r="13" fill="#d9ebfc"/><path d="M52 41H80M52 50H80" stroke="#fff" stroke-width="4"/>',
recorder:'<rect x="28" y="5" width="44" height="70" rx="9" fill="#244d7b"/><rect x="35" y="14" width="30" height="22" rx="3" fill="#9ce8ef"/><circle cx="50" cy="54" r="9" fill="#ff5050"/>',
globe:'<circle cx="50" cy="40" r="34" fill="#30a9ee"/><ellipse cx="50" cy="40" rx="16" ry="34" fill="none" stroke="#ddf9ff" stroke-width="2"/><path d="M16 40H84M23 22H77M23 58H77M50 6V74" stroke="#ddf9ff" stroke-width="2" fill="none"/>',
book:'<path d="M6 15Q28 7 50 23Q72 7 94 15V68Q72 60 50 76Q28 60 6 68Z" fill="#fefeff" stroke="#5078d4" stroke-width="4"/><path d="M50 23V76M15 27L41 34M59 34L85 27M15 40L41 47M59 47L85 40" stroke="#80a5d8" stroke-width="3"/>',
image:'<rect x="6" y="7" width="88" height="66" rx="6" fill="#bdeaff" stroke="#3789cf" stroke-width="3"/><circle cx="73" cy="23" r="9" fill="#ffcd43"/><path d="M8 70L37 31L54 53L68 40L92 70Z" fill="#36a66b"/>',
printer:'<rect x="24" y="3" width="52" height="25" fill="#fff" stroke="#91b6d8"/><rect x="8" y="24" width="84" height="42" rx="6" fill="#5c86b3"/><rect x="24" y="48" width="52" height="29" fill="#fff" stroke="#91b6d8"/><circle cx="79" cy="36" r="4" fill="#6ee68a"/>',
camera:'<rect x="8" y="19" width="84" height="52" rx="8" fill="#317ec5"/><rect x="24" y="10" width="23" height="12" rx="3" fill="#317ec5"/><circle cx="50" cy="45" r="20" fill="#153963"/><circle cx="50" cy="45" r="13" fill="#82d7fa"/>',
shield:'<path d="M50 4L86 17V43Q81 65 50 77Q19 65 14 43V17Z" fill="#267dd8"/><path d="M31 40L44 53L70 26" fill="none" stroke="white" stroke-width="8"/>'
}[kind]||'<rect x="12" y="8" width="76" height="64" rx="9" fill="#d7eaff" stroke="#478acb" stroke-width="3"/><path d="M25 27H75M25 40H75M25 53H65" stroke="#478acb" stroke-width="4"/>')+'</svg>';
const obj=(k,t)=>box(icon(k)+'<b>'+esc(t)+'</b>');
const text=t=>box('<b>'+esc(t)+'</b>');
const selection='<span class="cm-selection">виставка</span>';
const ribbon='<b>Основне</b>　Вставлення　Вигляд';
function mainModel(route,index){
 const p=s=>'<p>'+s+'</p>';
 switch(route+':'+index){
 case 'digital-class:3':return flow(obj('ball','М’яч'),text('Назви ознак: матеріал · діаметр · колір'));
 case 'digital-class:4':return '<div class="cm-table"><div>Матеріал <b>гума</b></div><div>Діаметр <b>20 см</b></div><div>Колір <b>синій</b></div></div>';
 case 'messages:3':return box('<div class="cm-braille"><span aria-hidden="true">▲</span></div><b>Опукла стрілка на кнопці ліфта · відчуваємо пальцем</b>');
 case 'data-processes:3':return flow(obj('mail','Електронний лист'),text('Учениця читає лист · приймач'));
 case 'download-rescue:0':return windowBox('Навчальна модель текстового редактора','Основне　Вставлення　Вигляд',p('Заголовок статті')+p('<mark>Потрібний абзац для експоната.</mark>')+p('Наступний абзац не виділено.'));
 case 'communication-hub:0':return windowBox('Електронна пошта','Новий лист','<div class="cm-table"><div>Кому: <b>адреса отримувача</b></div><div>Тема: <b>Виставка</b></div><div>Текст: <b>Запрошуємо на виставку!</b></div><div>Вкладення: <b>афіша.pdf (за потреби)</b></div></div>');
 case 'learning-resources:3':return windowBox('Віртуальний музей','Зали　Експонати　Екскурсія',flow(obj('image','Експонат'),text('Переглянути опис'),text('Перейти до наступного залу')));
 case 'media-detective:3':return flow(text('Оголошення: 15 вересня 2024 року'),text('Відкрий чинний розклад'),text('Звір дату та рік'));
 default:return '';
 }
}
function model(key,index,nodes,route){const k=kinds[key]?.[index];let h='';
 const exact=route===key?mainModel(route,index):'';if(exact)return '<div class="city-model" aria-label="Навчальна схема, не справжня програма">'+exact+'</div>';
switch(k){
case'desk':h=flow(obj('pc','Клавіатура'),text('Склянка'),text('Інший стіл'));break;
case'bike':h=obj('bike','Рама · колеса · кермо');break;
case'clock':h=flow(obj('bike','Початок'),obj('clock','15 хв'),obj('bike','Кінець'));break;
case'ball':h=flow(obj('ball','Синій м’яч'),text('Гума · 20 см'));break;
case'move':h=flow(obj('ball','Було'),obj('ball','Стало'));break;
case'objects':h=windowBox('Навчальний редактор',ribbon,flow(obj('file','Текст'),obj('folder','Папка'),obj('ball','Фігура')));break;
case'font':h=windowBox('Текстовий редактор',ribbon,'<div class="cm-tools">Calibri <span>24 ▾</span> <b>Ж</b> <i>К</i></div><p style="font-size:24pt">Зразок</p>');break;
case'select':h=windowBox('Редактор документа',ribbon,'<p>Моя '+selection+'</p><p>Моя <span style="color:#0065c8">виставка</span></p>');break;
case'context':h=windowBox('Провідник', 'Файл　Основне　Спільний доступ　Вигляд','<div class="cm-flow">'+obj('file','Документ')+'<div class="cm-context"><b>Відкрити</b><span>Копіювати</span><span>Властивості</span></div></div>');break;
case'ribbon':h=windowBox('Текстовий редактор',ribbon,'<div class="cm-tools">Шрифт　24　<b>Ж</b>　<i>К</i>　<span style="border-bottom:4px solid #0065c8">А ▾</span></div><p style="color:#0065c8">Колір шрифту</p>');break;
case'clipboard':h=flow(text('Ctrl+C'),obj('file','Буфер обміну'),text('Ctrl+V'));break;
case'sign':h=text('Каса →');break;
case'traffic':h=flow(text('✋ Жест регулювальниці'),obj('pc','Візуальний сигнал'));break;
case'bell':h=flow(obj('bell','Дзвінок'),text('Початок перерви'));break;
case'braille':h=box('<div class="cm-braille">⠿ ⠃</div><b>Рельєфні крапки · дотик</b>');break;
case'apple':h=flow(obj('apple','Колір'),text('Запах'),text('Смак'));break;
case'language':h=flow(text('Hello'),text('«Привіт»'),text('Невідоме слово'));break;
case'temperature':case'average':h='<div class="cm-table"><div>Понеділок <b>+8 °C</b></div><div>Вівторок <b>+10 °C</b></div>'+(k==='average'?'<div>Середнє <b>+9 °C</b></div>':'')+'</div>';break;
case'radio':h=flow(text('Диктор'),obj('radio','Радіосигнал'),text('Слухач'));break;
case'sensor':h=flow(text('Датчик · +8 °C'),obj('pc','Комп’ютер'));break;
case'mail':h=windowBox('Електронна пошта','Нове повідомлення','<div class="cm-table"><div>Кому: <b>учениця</b></div><div>Тема: <b>Навчання</b></div><div>Текст повідомлення</div></div>');break;
case'recorder':h=flow(text('Голос'),obj('recorder','Запис'),text('Прослуховування'));break;
case'network':h=flow(obj('pc','ПК'),obj('printer','Спільний ресурс'));break;
case'globe':h=flow(obj('pc','Учні'),obj('globe','Інтернет'),obj('pc','Учні'));break;
case'pc':h=obj('pc','ПК-05');break;
case'explorer':h=windowBox('Провідник','Файл　Основне　Спільний доступ　Вигляд',flow(obj('folder','Мережа'),obj('pc','ПК-02')));break;
case'permissions':h=flow(obj('file','Перегляд'),obj('folder','Власна копія'));break;
case'story':case'museum':case'address':case'link':case'search':case'image-search':case'news':case'date':case'opinion':case'source':case'compare':case'encyclopedia':case'library':case'dictionary':case'contest':{
const content={
story:obj('book','Казка'),museum:obj('image','Експонат')+text('Колекція · Новини · Контакти'),address:'<div class="cm-address">https://biblioteka.example</div>'+text('Enter'),link:'<u style="color:#005dbb">Назва експоната</u>'+arrow+text('Опис експоната'),search:text('Дажбог')+arrow+text('Дажбог давньослов’янський міф'), 'image-search':flow(obj('image','Фото предмета'),text('Пошук за зображенням')),news:obj('image','Фото')+text('Новина · підпис'),date:flow(text('12 травня'),text('Календар музею')),opinion:text('«Найзахопливіша виставка» · оцінка'),source:flow(text('Новина'),text('Організатор')),compare:flow(text('Повідомлення музею'),text('Програма події')),encyclopedia:obj('book','Вторинна сировина · стаття'),library:obj('book','Каталог книжок'),dictionary:text('Слово · значення · контекст'),contest:text('Бобер · інформатика')
}[k];h=windowBox('Навчальна модель браузера','←　→　⟳　 <span class="cm-address">Вебсторінка</span>',content);break;}
case'save':h=windowBox('Збереження зображення','Моя виставка',obj('folder','Моя виставка')+'<div class="cm-table"><div>Ім’я файла: <b>експонат.jpg</b></div></div>');break;
case'download':h=flow(obj('file','PDF'),obj('folder','Власна папка'),obj('file','Відкрити'));break;
case'credit':case'license':h=obj('image','Фотографія')+'<div class="cm-table">'+nodes.map(n=>'<div>'+esc(n)+'</div>').join('')+'</div>';break;
case'chat':case'etiquette':case'phishing':h=windowBox('Повідомлення','Навчальний чат','<div class="cm-chat">'+nodes.map(n=>'<p>'+esc(n)+'</p>').join('')+'</div>');break;
case'video':h=windowBox('Відеозустріч','Камера　Мікрофон',flow(obj('camera','Камера'),obj('pc','Учасники')));break;
case'board':h='<div class="cm-sticky">'+nodes.map(n=>'<span>'+esc(n)+'</span>').join('')+'</div>';break;
case'area':h='<div class="cm-shapes"><div><div class="cm-cells four">'+ '<i></i>'.repeat(4)+'</div>1 × 4 · P = 10</div><div><div class="cm-cells two">'+ '<i></i>'.repeat(4)+'</div>2 × 2 · P = 8</div></div>';break;
case'layout':case'theme':{
 const slide=(label,two,newTheme)=>'<div class="cm-node" style="display:block;background:'+(newTheme?'#DDEEF9':'#EDF6DE')+';color:'+(newTheme?'#153C62':'#213523')+'"><small>'+label+'</small><h4>Методи вивчення природи</h4><div style="display:grid;grid-template-columns:'+(two?'repeat(2,minmax(0,1fr))':'1fr')+';gap:.4rem"><div style="padding:.35rem;border:1px solid currentColor;border-radius:.3rem;overflow-wrap:anywhere">'+(two?'Спостереження':'Спостереження й експеримент')+'</div>'+(two?'<div style="padding:.35rem;border:1px solid currentColor;border-radius:.3rem;overflow-wrap:anywhere">Експеримент</div>':'')+'</div></div>';
 h=windowBox('Методи вивчення природи',k==='layout'?'Основне → Макет':'Конструктор → Теми',flow(slide('Було',k==='theme',false),slide('Стало',true,k==='theme')));break;
}
case'presentation':case'editor':case'slide':case'title':case'duplicate':case'contrast':case'plan':case'show':h=windowBox('Навчальна модель редактора презентацій','Файл　Основне　Вставлення　Конструктор　Показ слайдів','<div class="cm-ppt"><div class="cm-thumbs"><i>1</i><i>2</i><i>3</i></div><div class="cm-slide">'+(k==='title'?'<b>Методи вивчення природи</b><small>Оля · 5 клас</small>':k==='layout'?'<b>Заголовок</b><div class="cm-flow">'+text('Область 1')+text('Область 2')+'</div>':k==='slide'?obj('image','Фото лупи · підпис'):nodes.map(n=>'<b>'+esc(n)+'</b>').join(''))+'</div></div>');break;
default:h=flow(...nodes.map(text));
}
return '<div class="city-model" aria-label="Навчальна схема, не справжня програма">'+h+'</div>';
}
window.CyfroCityModels={model,kinds};
})();