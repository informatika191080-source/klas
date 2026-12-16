'use strict';
window.CyfroWordExport10=(()=>{
const W='http://schemas.openxmlformats.org/wordprocessingml/2006/main',
 R='http://schemas.openxmlformats.org/officeDocument/2006/relationships',
 P='http://schemas.openxmlformats.org/package/2006',m='application/vnd.openxmlformats-officedocument.wordprocessingml.';
const xml=s=>String(s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f<>&"']/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&apos;'}[c]||''));
const par=(s,title=false)=>'<w:p>'+(title?'<w:pPr><w:keepNext/><w:spacing w:before="160" w:after="120"/></w:pPr>':'')+
 '<w:r>'+(title?'<w:rPr><w:b/><w:sz w:val="28"/></w:rPr>':'')+'<w:t xml:space="preserve">'+xml(s)+'</w:t></w:r></w:p>';
const tw=n=>Math.round(n*1440/2.54);
function build(d){
 const E=window.CyfroWordLayout10, D=E.data.full, parts=[],rels=[],overrides=[];
 const rel=(id,type,target)=>'<Relationship Id="'+id+'" Type="'+R+'/'+type+'" Target="'+target+'"/>';
 function addPart(i,k,s){
  // An absent reference inherits the previous section in Word. An explicit empty part unlinks it.
  const b=d.labs[i][k];if(!b)return '';
  const isHead=k==='head',tag=isHead?'header':'footer',local=isHead?'hdr':'ftr',id='rId'+(i+1)+(isHead?'H':'F'),name=tag+(i+1)+'.xml';
  if(s){
   parts.push(['word/'+name,'<w:'+local+' xmlns:w="'+W+'"><w:p><w:pPr><w:jc w:val="'+b.align+'"/></w:pPr><w:r><w:t xml:space="preserve">'+xml(b.text)+'</w:t></w:r></w:p></w:'+local+'>']);
   rels.push(rel(id,tag,name));overrides.push('<Override PartName="/word/'+name+'" ContentType="'+m+tag+'+xml"/>');
  }
  return '<w:'+tag+'Reference w:type="default" r:id="'+id+'"/>';
 }
 function props(i,type,c,register=false){
  const {wide,mar}=d.labs[i], [top,right,bottom,left]=mar.map(tw),space=tw(.5);
  const col=c?.count===2?'<w:cols w:num="2" w:sep="'+(c.line?1:0)+'" w:equalWidth="0"><w:col w:w="'+tw(c.a)+'" w:space="'+space+'"/><w:col w:w="'+tw(c.b)+'" w:space="0"/></w:cols>':
    '<w:cols w:num="'+(c?.count||1)+'" w:space="'+space+'"/>';
  return '<w:sectPr>'+addPart(i,'head',register)+addPart(i,'foot',register)+'<w:type w:val="'+type+'"/><w:pgSz w:w="'+(wide?16838:11906)+'" w:h="'+(wide?11906:16838)+'"'+(wide?' w:orient="landscape"':'')+
   '/><w:pgMar w:top="'+top+'" w:right="'+right+'" w:bottom="'+bottom+'" w:left="'+left+'" w:header="567" w:footer="567" w:gutter="0"/>'+col+'</w:sectPr>';
 }
 const boundary=s=>'<w:p><w:pPr>'+s+'</w:pPr></w:p>';
 let body='', group=0,type='nextPage',col=d.labs[0].cols,registered=false;
 for(const [i,[h,lines]] of D.parts.entries()){
  if(i>0&&E.section(d,i)===i){body+=boundary(props(group,type,col,!registered));group=i;type=d.splits[i]==='continuous'?'continuous':'nextPage';col=d.labs[i].cols;registered=false;}
  else if(i&&d.splits[i]==='page')body+='<w:p><w:r><w:br w:type="page"/></w:r></w:p>';
  if(i===0){
   body+=par(D.title,true);
   if(d.fragment){body+=boundary(props(0,type,col,true));registered=true;type='continuous';col=d.fragment;}
  }else if(i===1&&group===0&&d.fragment){body+=boundary(props(0,type,col,false));col=d.labs[0].cols;}
  const split=i===0&&d.fragment?.count===2?Math.ceil(lines.length/2):-1;
  body+=par(h,true)+lines.map((text,j)=>(j===split?'<w:p><w:r><w:br w:type="column"/></w:r></w:p>':'')+par(text)).join('');
 }
 body+=props(group,type,col,!registered);
 const files=[
  ['[Content_Types].xml','<Types xmlns="'+P+'/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="'+m+'document.main+xml"/>'+overrides.join('')+'</Types>'],
  ['_rels/.rels','<Relationships xmlns="'+P+'/relationships">'+rel('rId1','officeDocument','word/document.xml')+'</Relationships>'],
  ['word/document.xml','<w:document xmlns:w="'+W+'" xmlns:r="'+R+'"><w:body>'+body+'</w:body></w:document>'],
  ['word/_rels/document.xml.rels','<Relationships xmlns="'+P+'/relationships">'+rels.join('')+'</Relationships>'],...parts];
 return window.CyfroTextFormats07.zip(files,m+'document');
}
return {build,download:d=>window.CyfroTextFormats07.download(build(d),'вправа 2.3.docx')};
})();
