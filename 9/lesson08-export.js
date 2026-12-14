'use strict';
window.CyfroWordExport08=(()=>{
const ns='http://schemas.openxmlformats.org/wordprocessingml/2006/main';
const math='http://schemas.openxmlformats.org/officeDocument/2006/math';
const rel='http://schemas.openxmlformats.org/officeDocument/2006/relationships';
const pack='http://schemas.openxmlformats.org/package/2006';
const xml=s=>String(s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f<>&"']/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&apos;'}[c]||''));
const p=(s,level)=>'<w:p>'+(level==null?'':'<w:pPr><w:numPr><w:ilvl w:val="'+level+'"/><w:numId w:val="1"/></w:numPr></w:pPr>')+'<w:r><w:t xml:space="preserve">'+xml(s)+'</w:t></w:r></w:p>';
const nums=d=>'<w:numbering xmlns:w="'+ns+'"><w:abstractNum w:abstractNumId="0"><w:multiLevelType w:val="multilevel"/>'+[0,1].map((i)=>'<w:lvl w:ilvl="'+i+'"><w:start w:val="1"/><w:numFmt w:val="decimal"/><w:lvlText w:val="'+(i?'%1.%2.':'%1.')+'"/><w:lvlJc w:val="left"/><w:pPr><w:tabs><w:tab w:val="num" w:pos="'+(i+1)*480+'"/></w:tabs><w:ind w:left="'+(i+1)*480+'" w:hanging="380"/></w:pPr><w:rPr><w:rFonts w:ascii="'+d.markers[i].font+'" w:hAnsi="'+d.markers[i].font+'"/><w:color w:val="'+d.markers[i].color+'"/><w:sz w:val="'+d.markers[i].size*2+'"/></w:rPr></w:lvl>').join('')+'</w:abstractNum><w:num w:numId="1"><w:abstractNumId w:val="0"/></w:num></w:numbering>';
function build(kind,d){
 const listed=kind==='list'&&d.levels!==null;
 const mathText=t=>'<m:r><m:rPr><m:sty m:val="'+(d.bold?'b':'p')+'"/></m:rPr><w:rPr><w:rFonts w:ascii="Cambria Math" w:hAnsi="Cambria Math"/>'+(d.bold?'<w:b/>':'')+'<w:color w:val="'+d.color+'"/><w:sz w:val="'+d.size*2+'"/></w:rPr><m:t xml:space="preserve">'+xml(t)+'</m:t></m:r>';
 const body=kind==='list'?p('Види надзвичайних ситуацій та їх приклади')+window.CyfroWordEditor08.inputs(kind).map(({text},i)=>p(text,d.levels?.[i])).join(''):
 (kind==='symbols'?p('Спеціальні символи')+p(d.symbols):p('Рівняння'))+(kind==='equation'&&d.equation?'<w:p><m:oMath>'+d.tokens.map(t=>t.type==='eq'?mathText('='):t.type==='pow'?'<m:sSup><m:e>'+mathText(t.top)+'</m:e><m:sup>'+mathText(t.bottom)+'</m:sup></m:sSup>':'<m:f><m:num>'+mathText(t.top)+'</m:num><m:den>'+mathText(t.bottom)+'</m:den></m:f>').join('')+'</m:oMath></w:p>':'');
 const files=[
  ['[Content_Types].xml','<Types xmlns="'+pack+'/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>'+(listed?'<Override PartName="/word/numbering.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.numbering+xml"/>':'')+'</Types>'],
  ['_rels/.rels','<Relationships xmlns="'+pack+'/relationships"><Relationship Id="rId1" Type="'+rel+'/officeDocument" Target="word/document.xml"/></Relationships>'],
  ['word/document.xml','<w:document xmlns:w="'+ns+'" xmlns:m="'+math+'"><w:body>'+body+'<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1134" w:header="708" w:footer="708" w:gutter="0"/></w:sectPr></w:body></w:document>']
 ];
 if(listed)files.push(['word/numbering.xml',nums(d)],['word/_rels/document.xml.rels','<Relationships xmlns="'+pack+'/relationships"><Relationship Id="rId1" Type="'+rel+'/numbering" Target="numbering.xml"/></Relationships>']);
 return window.CyfroTextFormats07.zip(files,'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
}
return {build,download:(kind,d)=>window.CyfroTextFormats07.download(build(kind,d),kind==='list'?'вправа 2.2 — список.docx':kind==='symbols'?'Спеціальні символи.docx':'Рівняння.docx')};
})();
