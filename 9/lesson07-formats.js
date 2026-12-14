'use strict';
// Small, dependency-free writers for the bounded teaching document model.
window.CyfroTextFormats07=(()=>{
const utf=new TextEncoder(), enc=x=>typeof x==='string'?utf.encode(x):x;
const xml=x=>String(x).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[ch]||''));
const lead='<?xml version="1.0" encoding="UTF-8"?>';
const pkg='http://schemas.openxmlformats.org/package/2006', rel='http://schemas.openxmlformats.org/officeDocument/2006/relationships';
const raw=s=>Uint8Array.from(atob(s.split(',')[1]),c=>c.charCodeAt(0));
const crcTable=Array.from({length:256},(_,n)=>{for(let i=0;i<8;i++)n=n&1?0xedb88320^(n>>>1):n>>>1;return n;});
const crc=a=>{let x=-1;for(const b of a)x=crcTable[(x^b)&255]^(x>>>8);return (x^-1)>>>0;};
const u16=n=>[n&255,n>>>8&255],u32=n=>[...u16(n),...u16(n>>>16)];
function zip(files,type){
 const local=[],catalog=[];let offset=0,count=0,total=0;
 for(const [path,value] of files){
  const name=enc(path),bytes=enc(value),size=u32(bytes.length),head=[...u16(20),...u16(2048),0,0,0,0,33,0,...u32(crc(bytes)),...size,...size,...u16(name.length),0,0];
  const a=Uint8Array.from([80,75,3,4,...head,...name]);local.push(a,bytes);
  const b=Uint8Array.from([80,75,1,2,20,0,...head,0,0,0,0,0,0,0,0,0,0,...u32(offset),...name]);
  catalog.push(b);total+=b.length;offset+=a.length+bytes.length;count++;
 }
 return new Blob([...local,...catalog,Uint8Array.from([80,75,5,6,0,0,0,0,...u16(count),...u16(count),...u32(total),...u32(offset),0,0])],{type});
}
function drawDiagram(ctx,x,y,w,h){
 ctx.save();ctx.translate(x,y);ctx.scale(w/270,h/100);
 ctx.fillStyle='#e0effe';ctx.fillRect(0,0,270,100);
 ['#1f5c93','#325a9d','#217e76'].forEach((c,i)=>{ctx.fillStyle=c;ctx.fillRect(18+86*i,25,62,47);ctx.fillStyle='white';for(let j=0;j<3;j++)ctx.fillRect(29+86*i,37+8*j,39-j*5,3);});
 ctx.strokeStyle='#2c4b68';ctx.lineWidth=3;[84,170].forEach(a=>{ctx.beginPath();ctx.moveTo(a,48);ctx.lineTo(a+15,48);ctx.stroke();});
 ctx.restore();
}
let pngBytes;
function bitmap(){
 if(pngBytes)return pngBytes;
 const c=document.createElement('canvas');c.width=270;c.height=100;drawDiagram(c.getContext('2d'),0,0,270,100);
 return pngBytes=raw(c.toDataURL('image/png'));
}
const plain=blocks=>blocks.map(b=>b.type==='table'?b.rows.map(row=>row.join('\t')).join('\n'):b.type==='image'?'':b.text).filter(Boolean).join('\n\n');
const runs=b=>b.marks?.length?window.CyfroTextEditor07.segments(b):[{text:b.text,bold:b.bold,size:b.size}];
const pDoc=(text,b={})=>'<w:p><w:pPr><w:jc w:val="'+(b.align==='center'?'center':'left')+'"/></w:pPr>'+runs({...b,text}).map(x=>'<w:r><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial"/><w:sz w:val="'+(x.size||12)*2+'"/>'+(x.bold?'<w:b/>':'')+'</w:rPr>'+String(x.text).split('\n').map((t,i)=>(i?'<w:br/>':'')+'<w:t xml:space="preserve">'+xml(t)+'</w:t>').join('')+'</w:r>').join('')+'</w:p>';
function docx(blocks){
 const w='http://schemas.openxmlformats.org/wordprocessingml/2006/main';
 const img=blocks.find(b=>b.type==='image');
 const width=img?.width||2571750,height=img?.height||952500;
 const body=blocks.map(b=>{
  if(b.type==='table')return '<w:tbl><w:tblPr><w:tblW w:w="0" w:type="auto"/><w:tblBorders>'+['top','left','bottom','right','insideH','insideV'].map(k=>'<w:'+k+' w:val="single" w:sz="4" w:color="829BBC"/>').join('')+'</w:tblBorders></w:tblPr><w:tblGrid>'+b.rows[0].map(()=>'<w:gridCol w:w="2600"/>').join('')+'</w:tblGrid>'+b.rows.map(row=>'<w:tr>'+row.map(t=>'<w:tc><w:tcPr><w:tcW w:w="2600" w:type="dxa"/></w:tcPr>'+pDoc(t)+'</w:tc>').join('')+'</w:tr>').join('')+'</w:tbl>';
  if(b.type==='image')return '<w:p><w:r><w:drawing><wp:inline xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing"><wp:extent cx="'+width+'" cy="'+height+'"/><wp:docPr id="1" name="Навчальна схема" descr="'+xml(img?.alt||'Схема з трьох блоків')+'"/><a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:nvPicPr><pic:cNvPr id="0" name="diagram.png"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="rId1"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="'+width+'" cy="'+height+'"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r></w:p>';
  return pDoc(b.text,b);
 }).join('');
 return zip([
  ['[Content_Types].xml',lead+'<Types xmlns="'+pkg+'/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>'],
  ['_rels/.rels',lead+'<Relationships xmlns="'+pkg+'/relationships"><Relationship Id="rId1" Type="'+rel+'/officeDocument" Target="word/document.xml"/></Relationships>'],
  ['word/document.xml',lead+'<w:document xmlns:w="'+w+'" xmlns:r="'+rel+'"><w:body>'+body+'<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440"/></w:sectPr></w:body></w:document>'],
  ['word/_rels/document.xml.rels',lead+'<Relationships xmlns="'+pkg+'/relationships"><Relationship Id="rId1" Type="'+rel+'/image" Target="media/diagram.png"/></Relationships>'],
  ['word/media/diagram.png',img?.data||bitmap()]
 ],'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
}
function odt(blocks){
 const ns=n=>'urn:oasis:names:tc:opendocument:xmlns:'+n+':1.0',mime='application/vnd.oasis.opendocument.text';
 const textStyles=[12,16,22].flatMap(size=>[false,true].map(bold=>'<style:style style:name="C'+size+'_'+Number(bold)+'" style:family="text"><style:text-properties fo:font-size="'+size+'pt" fo:font-weight="'+(bold?'bold':'normal')+'"/></style:style>')).join('');
 const styles=blocks.map((b,i)=>b.text===undefined?'':'<style:style style:name="P'+i+'" style:family="paragraph"><style:paragraph-properties fo:text-align="'+(b.align==='center'?'center':'start')+'"/><style:text-properties fo:font-size="'+(b.size||12)+'pt" fo:font-weight="'+(b.bold?'bold':'normal')+'"/></style:style>').join('');
 const body=blocks.map((b,i)=>{
  if(b.type==='table')return '<table:table table:name="Дані">'+b.rows[0].map(()=>'<table:table-column/>').join('')+b.rows.map(row=>'<table:table-row>'+row.map(t=>'<table:table-cell office:value-type="string"><text:p>'+xml(t)+'</text:p></table:table-cell>').join('')+'</table:table-row>').join('')+'</table:table>';
  if(b.type==='image')return '<text:p><draw:frame text:anchor-type="as-char" svg:width="7.14cm" svg:height="2.64cm"><draw:image xlink:href="Pictures/diagram.png" xlink:type="simple" xlink:show="embed" xlink:actuate="onLoad"/></draw:frame></text:p>';
  return '<text:p text:style-name="P'+i+'">'+runs(b).map(x=>'<text:span text:style-name="C'+(x.size||12)+'_'+Number(!!x.bold)+'">'+xml(x.text).replaceAll('\n','<text:line-break/>')+'</text:span>').join('')+'</text:p>';
 }).join('');
 return zip([
  ['mimetype',mime],
  ['content.xml',lead+'<office:document-content xmlns:office="'+ns('office')+'" xmlns:text="'+ns('text')+'" xmlns:style="'+ns('style')+'" xmlns:table="'+ns('table')+'" xmlns:draw="'+ns('drawing')+'" xmlns:fo="'+ns('xsl-fo-compatible')+'" xmlns:svg="'+ns('svg-compatible')+'" xmlns:xlink="http://www.w3.org/1999/xlink" office:version="1.2"><office:automatic-styles>'+styles+textStyles+'</office:automatic-styles><office:body><office:text>'+body+'</office:text></office:body></office:document-content>'],
  ['META-INF/manifest.xml',lead+'<manifest:manifest xmlns:manifest="'+ns('manifest')+'" manifest:version="1.2"><manifest:file-entry manifest:full-path="/" manifest:media-type="'+mime+'"/><manifest:file-entry manifest:full-path="content.xml" manifest:media-type="text/xml"/><manifest:file-entry manifest:full-path="Pictures/diagram.png" manifest:media-type="image/png"/></manifest:manifest>'],
  ['Pictures/diagram.png',bitmap()]
 ],mime);
}
function rtf(blocks){
 const escape=s=>String(s).split('').map(c=>{const n=c.charCodeAt(0);return c==='\n'?'\\line ':n>127?'\\u'+(n>32767?n-65536:n)+'?':/[\\{}]/.test(c)?'\\'+c:n<32?' ':c;}).join('');
 const hex=()=>Array.from(bitmap(),v=>v.toString(16).padStart(2,'0')).join('');
 return new Blob(['{\\rtf1\\ansi\\uc1{\\fonttbl{\\f0 Arial;}}\\f0 '+blocks.map(b=>
 b.type==='table'?b.rows.map(row=>'\\trowd'+row.map((x,i)=>'\\cellx'+(i+1)*2600).join('')+' '+row.map(t=>'\\intbl '+escape(t)+'\\cell ').join('')+'\\row ').join(''):
 b.type==='image'?'{\\pict\\pngblip\\picw270\\pich100\\picwgoal4050\\pichgoal1500 '+hex()+'}\\par ':
 '\\pard'+(b.align==='center'?'\\qc':'\\ql')+' '+runs(b).map(x=>'\\fs'+(x.size||12)*2+(x.bold?'\\b ':'\\b0 ')+escape(x.text)).join('')+'\\b0\\par ').join('')+'}'],{type:'application/rtf'});
}
// Raster PDF represents the rendered page; it does not claim searchable text.
function pdf(blocks){
 const pages=[];let ctx,y;
 function page(){const c=document.createElement('canvas');c.width=794;c.height=1123;pages.push(c);ctx=c.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,c.width,c.height);ctx.fillStyle='#192d49';y=58;}
 function space(h){if(y+h>1066)page();}
 page();
 for(const b of blocks){
  if(b.type==='image'){space(110);drawDiagram(ctx,58,y,270,100);y+=116;continue;}
  if(b.type==='table'){
   for(const row of b.rows){
    space(32);ctx.strokeStyle='#7b93a9';ctx.font='16px sans-serif';
    row.forEach((t,i)=>{ctx.strokeRect(58+i*300,y,300,30);ctx.fillText(t,68+i*300,y+20,276);});y+=30;
   }
   y+=14;continue;
  }
  let fragments=[],w=0,high=16;
  const set=x=>{ctx.font=(x.bold?'bold ':'')+x.size+'px sans-serif';};
  const flush=()=>{
   space(high+7);
   let left=b.align==='center'?397-w/2:58;
   for(const x of fragments){set(x);ctx.fillText(x.text,left,y+high,x.width||1);left+=x.width;}
   y+=high+7;fragments=[];w=0;high=16;
  };
  for(const r of runs(b)){
   const style={size:Math.round((r.size||12)*1.33),bold:r.bold};
   for(const token of r.text.split(/(\n| +)/u).filter(Boolean)){
    if(token==='\n'){flush();continue;}
    set(style);const tokenWidth=ctx.measureText(token).width;
    if(w&&w+tokenWidth>678)flush();
    // A very long unbroken word is scaled, never drawn past the page margin.
    const width=Math.min(678,tokenWidth);
    fragments.push({...style,text:token,width});w+=width;high=Math.max(high,style.size);
   }
  }
  flush();
  y+=10;
 }
 const chunks=[enc('%PDF-1.4\n')],offsets=[0];let at=chunks[0].length;
 const push=x=>{const a=enc(x);chunks.push(a);at+=a.length;};
 const obj=(i,...data)=>{offsets[i]=at;push(i+' 0 obj\n');data.forEach(push);push('\nendobj\n');};
 obj(1,'<< /Type /Catalog /Pages 2 0 R >>');
 obj(2,'<< /Type /Pages /Count '+pages.length+' /Kids ['+pages.map((_,i)=>(3+i*3)+' 0 R').join(' ')+'] >>');
 pages.forEach((canvas,i)=>{const n=3+i*3,jpg=raw(canvas.toDataURL('image/jpeg',.84)),paint='q 595 0 0 842 0 0 cm /Photo Do Q\n';
  obj(n,'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /XObject << /Photo '+(n+1)+' 0 R >> >> /Contents '+(n+2)+' 0 R >>');
  obj(n+1,'<< /Type /XObject /Subtype /Image /Width 794 /Height 1123 /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+jpg.length+' >>\nstream\n',jpg,'\nendstream');
  obj(n+2,'<< /Length '+paint.length+' >>\nstream\n'+paint+'endstream');
 });
 const cross=at;
 push('xref\n0 '+offsets.length+'\n0000000000 65535 f \n'+offsets.slice(1).map(a=>String(a).padStart(10,'0')+' 00000 n \n').join('')+'trailer\n<< /Size '+offsets.length+' /Root 1 0 R >>\nstartxref\n'+cross+'\n%%EOF\n');
 return new Blob(chunks,{type:'application/pdf'});
}
const writers={docx,odt,rtf,pdf,txt:b=>new Blob([plain(b)],{type:'text/plain;charset=utf-8'})};
function download(blob,name){
 const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);
}
return {writers,plain,download,drawDiagram,zip};
})();
