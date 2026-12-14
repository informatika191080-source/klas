/* Editable presentation export. No network requests. */
(function(){
'use strict';
const P='http://schemas.openxmlformats.org/presentationml/2006/main',A='http://schemas.openxmlformats.org/drawingml/2006/main',R='http://schemas.openxmlformats.org/officeDocument/2006/relationships',REL='http://schemas.openxmlformats.org/package/2006/relationships';
const mime='application/vnd.openxmlformats-officedocument.presentationml.presentation',cx=12192000,cy=6858000;
const xml=s=>String(s??'').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g,'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));
const hex=(s,d)=>/^[a-f0-9]{6}$/i.test(String(s??'').replace(/^#/,''))?String(s).replace(/^#/,''):d;
const xfrm=(x,y,w,h)=>'<a:xfrm><a:off x="'+Math.round(x*cx)+'" y="'+Math.round(y*cy)+'"/><a:ext cx="'+Math.round(w*cx)+'" cy="'+Math.round(h*cy)+'"/></a:xfrm>';
const fill=c=>'<a:solidFill><a:srgbClr val="'+c+'"/></a:solidFill>';
function shape(id,name,txt,x,y,w,h,sz,c,bold=false){
 if(!txt)return '';
 return '<p:sp><p:nvSpPr><p:cNvPr id="'+id+'" name="'+xml(name)+'"/><p:cNvSpPr txBox="1"/><p:nvPr/></p:nvSpPr><p:spPr>'+xfrm(x,y,w,h)+'<a:prstGeom prst="rect"><a:avLst/></a:prstGeom><a:noFill/><a:ln><a:noFill/></a:ln></p:spPr><p:txBody><a:bodyPr wrap="square"/><a:lstStyle/>'+String(txt).split('\n').map(line=>'<a:p><a:r><a:rPr lang="uk-UA" sz="'+sz+'" b="'+Number(bold)+'">'+fill(c)+'<a:latin typeface="Arial"/></a:rPr><a:t xml:space="preserve">'+xml(line)+'</a:t></a:r></a:p>').join('')+'</p:txBody></p:sp>';
}
const picture=(id,ref,label,x,y,w,h)=>'<p:pic><p:nvPicPr><p:cNvPr id="'+id+'" name="'+xml(label)+'" descr="'+xml(label)+'"/><p:cNvPicPr><a:picLocks noChangeAspect="1"/></p:cNvPicPr><p:nvPr/></p:nvPicPr><p:blipFill><a:blip r:embed="'+ref+'"/><a:stretch><a:fillRect/></a:stretch></p:blipFill><p:spPr>'+xfrm(x,y,w,h)+'<a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr></p:pic>';
function build({slides,palette={}}){
 if(!Array.isArray(slides)||!slides.length)throw new Error('Потрібен хоча б один слайд');
 const files={...window.CyfroPresentationBase},bg=hex(palette.bg,'F3F8FF'),fg=hex(palette.fg,'193E5C'),accent=hex(palette.accent,'245D8B');
 files['_rels/.rels']=files['_rels/.rels'].replace(/<Relationship[^>]*Target="docProps\/thumbnail\.jpeg"[^>]*\/>/,'');
 files['ppt/_rels/presentation.xml.rels']=files['ppt/_rels/presentation.xml.rels'].replace(/<Relationship[^>]*Target="printerSettings\/printerSettings1\.bin"[^>]*\/>/,'');
 const rel=(id,kind,to)=>'<Relationship Id="'+id+'" Type="'+R+'/'+kind+'" Target="'+to+'"/>';
 const rels=items=>'<Relationships xmlns="'+REL+'">'+items.join('')+'</Relationships>';
 const content=files['[Content_Types].xml'];
 const overrides=[],sldIds=[],slideRels=[];
 for(let i=0;i<slides.length;i++){
  const s=slides[i],n=i+1,k='rIdSlide'+n,imgs=[],irs=[rel('rId1','slideLayout','../slideLayouts/slideLayout7.xml')];
  sldIds.push('<p:sldId id="'+(256+i)+'" r:id="'+k+'"/>');
  slideRels.push(rel(k,'slide','slides/slide'+n+'.xml'));
  if(i)overrides.push('<Override PartName="/ppt/slides/slide'+n+'.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slide+xml"/>');
  for(const [j,img] of (s.images||[]).entries()){
   const match=/^data:image\/(png|jpeg|jpg);base64,([a-z0-9+/=]+)$/i.exec(img.dataURL||'');
   if(!match)continue;
   const ext=match[1]==='png'?'png':'jpeg',rid='rIdImg'+j,name='slide-'+n+'-'+j+'.'+ext;
   files['ppt/media/'+name]=Uint8Array.from(atob(match[2]), c=>c.charCodeAt(0));
   imgs.push(picture(j+20,rid,img.alt||'Зображення',img.x??.53,img.y??.29,img.w??.40,img.h??.60));
   irs.push(rel(rid,'image','../media/'+name));
  }
  const group='<p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr><p:grpSpPr/>';
  const textX=s.layout===1&&imgs.length?.51:.07;
  const shapes=shape(2,'Заголовок',s.title,.07,.09,.86,.18,3400,accent,true)+shape(3,'Підзаголовок',s.subtitle,textX,.30,imgs.length?.42:.84,.17,2100,fg)+shape(4,'Основний текст',Array.isArray(s.body)?s.body.join('\n'):s.body,textX,s.subtitle?.47:.33,imgs.length?.41:.84,.58,2100,fg)+imgs.join('');
  files['ppt/slides/slide'+n+'.xml']='<p:sld xmlns:p="'+P+'" xmlns:a="'+A+'" xmlns:r="'+R+'"><p:cSld><p:bg><p:bgPr>'+fill(bg)+'<a:effectLst/></p:bgPr></p:bg><p:spTree>'+group+shapes+'</p:spTree></p:cSld><p:clrMapOvr><a:masterClrMapping/></p:clrMapOvr></p:sld>';
  files['ppt/slides/_rels/slide'+n+'.xml.rels']=rels(irs);
 }
 files['[Content_Types].xml']=content.replace('</Types>', '<Default Extension="png" ContentType="image/png"/>'+overrides.join('')+'</Types>');
 files['ppt/presentation.xml']=files['ppt/presentation.xml'].replace(/<p:sldIdLst>.*?<\/p:sldIdLst>/,'<p:sldIdLst>'+sldIds.join('')+'</p:sldIdLst>');
 files['ppt/_rels/presentation.xml.rels']=files['ppt/_rels/presentation.xml.rels'].replace(/<Relationship[^>]*Target="slides\/slide1\.xml"[^>]*\/>/,'').replace('</Relationships>',slideRels.join('')+'</Relationships>');
 return window.CyfroTextFormats07.zip(Object.entries(files),mime);
}
function download({filename,...spec}){
 const b=new Blob([build(spec)],{type:mime}),u=URL.createObjectURL(b),a=document.createElement('a');a.href=u;a.download=filename||'Презентація.pptx';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),2000);
}
window.CyfroPresentation={build,download};
})();
