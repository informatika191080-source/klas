'use strict';
// Shared line-by-line guide. The lesson owns the editor, isolated runner and grades.
window.CyfroPythonGuided=(()=>{
const token=/[ \t]+|#[^\n]*|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|[A-Za-z_]\w*|\d+(?:\.\d+)?|[^\s]/g;
function tokens(text){
 return (text.match(token)||[]).filter(x=>!/^\s|^#/.test(x)).map(x=>/^['"]/.test(x)&&x.at(-1)===x[0]?'STRING':x);
}
function lines(source){
 let offset=0;
 return source.split('\n').map((value,i)=>{
  const line={value,number:i+1,start:offset,end:offset+value.length};offset=line.end+1;return line;
 }).filter(({value})=>value.trim()&&!value.trimStart().startsWith('#'));
}
function validate(value,step){
 const [,indent,model]=step, leading=value.match(/^[ \t]*/)[0];
 if(leading!==(' '.repeat(indent)))return indent?'На початку цього рядка потрібно '+indent+' пробілів.':'Цей рядок має починатися без відступу.';
 const got=tokens(value),want=tokens(model);
 if(JSON.stringify(got)!==JSON.stringify(want)){
  if(model.trimEnd().endsWith(':')&&got.at(-1)!==':')return model.trimStart().startsWith('else')?'Після ключового слова else постав двокрапку.':'Після заголовка for або умови if постав двокрапку.';
  if(want.includes('STRING')&&!got.includes('STRING'))return 'Візьми текст підпису або підказки в однакові лапки. Перевір, чи лапки закриті.';
  if(want.filter(x=>x===')').length!==got.filter(x=>x===')').length)return 'Звір круглі дужки: кожна відкрита дужка має мати відповідну закриту.';
  if(want.filter(x=>x===']').length!==got.filter(x=>x===']').length)return 'Звір квадратні дужки навколо індексу або зрізу списку.';
  return 'Рядок не виконує дію цього кроку. Звір назви, оператори й аргументи з поясненням.';
 }
 return '';
}
function keep(source,saved,count){
 const rows=lines(source);let i=0;while(i<count&&typeof saved[i]==='string'&&rows[i]?.value===saved[i])i++;
 return saved.slice(0,i);
}
function prefix(source,line){
 const part=source.slice(0,line.end);
 if(tokens(line.value).at(-1)!==':')return part;
 const leading=line.value.match(/^ */)[0];
 return part+'\n'+leading+'    pass';
}
function nextEdit(editor,line,nextIndent){
 const rest=editor.value.slice(line.end),extra=' '.repeat(nextIndent);
 if(!rest){editor.setRangeText('\n'+extra,line.end,line.end,'end');}
 else {
  const next=rest.split('\n')[1]||'';
  if(!next.trim()){editor.setRangeText(extra,line.end+1,line.end+1+next.length,'end');}
  else editor.setSelectionRange(line.end+1,line.end+1);
 }
}
return {lines,validate,keep,prefix,nextEdit};
})();
