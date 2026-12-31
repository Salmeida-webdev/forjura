import React from 'react';
import {createRoot} from 'react-dom/client';
import {flushSync} from 'react-dom';
import {jsPDF} from 'jspdf';
import QRCode from 'qrcode';
import Diagram from './components/Diagram.jsx';
import {models,tops,accessories,validate,price,encode,mobilityOptions,mobilityOf,quantityOf,sideOf,repeatable} from './engine.js';
const money=(n,l)=>new Intl.NumberFormat(l?'en-US':'pt-BR',{style:'currency',currency:'BRL'}).format(n/100);
const tr=(l,a,b)=>l?b:a;
async function svgImage(svg){
 const copy=svg.cloneNode(true);copy.setAttribute('xmlns','http://www.w3.org/2000/svg');copy.setAttribute('width','1120');copy.setAttribute('height','740');
 let blob=new Blob([new XMLSerializer().serializeToString(copy)],{type:'image/svg+xml'}),url=URL.createObjectURL(blob);
 try{let img=new Image();await new Promise((resolve,reject)=>{img.onload=resolve;img.onerror=reject;img.src=url});
 let canvas=document.createElement('canvas');canvas.width=1120;canvas.height=740;let ctx=canvas.getContext('2d');ctx.fillStyle='#183840';ctx.fillRect(0,0,1120,740);ctx.drawImage(img,0,0);return canvas.toDataURL('image/png')
 }finally{URL.revokeObjectURL(url)}
}
async function views(c){
 let el=document.createElement('div');el.style.cssText='position:fixed;left:-10000px;top:0;width:560px;pointer-events:none';el.setAttribute('aria-hidden','true');document.body.append(el);let root=createRoot(el);
 try{flushSync(()=>root.render(<>{['perspective','front','side'].map(v=><Diagram key={v} config={c} view={v}/>)}</>));return await Promise.all([...el.querySelectorAll('svg')].map(svgImage))}
 finally{root.unmount();el.remove()}
}
function header(d,l,title){d.setFillColor('#103b46');d.rect(0,0,210,30,'F');d.setTextColor('#d7f238');d.setFont('helvetica','bold');d.setFontSize(21);d.text('FORJURA',15,14);d.setFont('helvetica','normal');d.setFontSize(10);d.text(title,15,23);d.setTextColor('#10292f')}
function footers(d,l){let n=d.getNumberOfPages();for(let i=1;i<=n;i++){d.setPage(i);d.setDrawColor('#cbd9dc');d.line(15,279,195,279);d.setFontSize(8);d.setTextColor('#516972');d.text('DEMO',15,285);d.text('Desenvolvido por LMX Soluções Digitais/Segundo Almeida',32,285);d.text(i+' / '+n,195,285,{align:'right'})}}
function paragraph(d,text,y){let lines=d.splitTextToSize(String(text),180);for(let line of lines){if(y>270){d.addPage();y=42}d.text(line,15,y);y+=5}return y+3}
export async function proposal(c,l,form,canvas){
 if(validate(c))throw Error('Invalid configuration');
 let d=new jsPDF(),p=price(c),id='FJ-'+Date.now().toString(36).toUpperCase();
 header(d,l,tr(l,'Proposta estimativa','Estimated proposal'));
 let y=43;d.setFontSize(10);
 y=paragraph(d,id+'  |  '+new Date().toLocaleDateString(l?'en-US':'pt-BR')+'  |  '+tr(l,'Validade 15 dias','Valid for 15 days'),y);
 y=paragraph(d,models[c.model].name[l]+' · '+c.w+' × '+c.d+' × '+c.h+' mm',y);
 y=paragraph(d,mobilityOptions.find(m=>m.id===mobilityOf(c)).name[l]+' · '+tr(l,'Acabamento','Finish')+' '+(c.finish+1),y);
 y=paragraph(d,tops[c.top].name[l]+' · '+tr(l,'Espessura','Thickness')+' '+c.thick+' mm',y);
 if(form)for(let k of ['name','company','email','phone','city','state','segment','deadline','notes'])if(form[k])y=paragraph(d,form[k],y);
 y=paragraph(d,tr(l,'Acessórios','Accessories')+' · '+(c.parts.map(id=>accessories.find(a=>a.id===id).name[l]+(repeatable.includes(id)?' × '+quantityOf(c,id)+' ('+tr(l,sideOf(c,id)==='right'?'direita':'esquerda',sideOf(c,id)==='right'?'right':'left')+')':'')).join(', ')||'—'),y);
 if(y>185){d.addPage();y=42}
 let pictures=await views(c);
 if(canvas){try{let tmp=document.createElement('canvas');tmp.width=canvas.width;tmp.height=canvas.height;let ctx=tmp.getContext('2d');ctx.fillStyle='#183840';ctx.fillRect(0,0,tmp.width,tmp.height);ctx.drawImage(canvas,0,0);pictures[0]=tmp.toDataURL('image/png')}catch{}}
 d.addImage(pictures[0],'PNG',15,y,105,58);d.addImage(pictures[1],'PNG',125,y,70,46);d.addImage(pictures[2],'PNG',125,y+47,70,46);y+=100;
 d.addPage();header(d,l,tr(l,'Composição do investimento','Investment breakdown'));y=43;d.setFontSize(10);
 for(let [k,v] of p.lines){let name=accessories.find(a=>a.id===k)?.name[l]||(k.startsWith('finish:')?tr(l,'Acabamento','Finish')+' · '+k.slice(7):null)||({base:tr(l,'Produto base','Base product'),width:tr(l,'Largura','Width'),depth:tr(l,'Profundidade','Depth'),height:tr(l,'Altura','Height'),top:tr(l,'Tampo','Worktop'),finish:tr(l,'Acabamento','Finish'),mobility:tr(l,'Mobilidade','Mobility'),thick:tr(l,'Espessura','Thickness')})[k];y=paragraph(d,name+'   '+money(v,l),y)}
 for(let [label,value] of [[tr(l,'Quantidade','Quantity'),String(c.qty)],[tr(l,'Unitário','Unit price'),money(p.unit,l)],[tr(l,'Subtotal','Subtotal'),money(p.subtotal,l)],[tr(l,'Desconto','Discount'),money(p.discount,l)],[tr(l,'Total estimado','Estimated total'),money(p.total,l)]])y=paragraph(d,label+'   '+value,y);
 let url=new URL(location.href);url.search='';url.searchParams.set('config',encode(c));url.hash='configurador';let qr=await QRCode.toDataURL(url.href,{width:200,margin:2});if(y>210){d.addPage();y=42}d.addImage(qr,'PNG',15,y,42,42);d.setFontSize(9);d.text(tr(l,'Recuperar configuração','Restore configuration'),62,y+12);
 footers(d,l);d.save('Forjura-'+id+'.pdf')
}
export async function comparison(list,l){
 let d=new jsPDF();header(d,l,tr(l,'Comparativo de configurações','Configuration comparison'));
 for(let i=0;i<list.length;i++){
  let c=list[i];if(validate(c))continue;if(i>0){d.addPage();header(d,l,tr(l,'Comparativo de configurações','Configuration comparison'))}
  let y=43;d.setFontSize(12);y=paragraph(d,(i+1)+' · '+models[c.model].name[l],y);let v=await views(c);d.addImage(v[0],'PNG',15,y,110,65);y+=74;d.setFontSize(10);
  for(let line of [c.w+' × '+c.d+' × '+c.h+' mm',tops[c.top].name[l],c.parts.map(id=>accessories.find(a=>a.id===id).name[l]+(repeatable.includes(id)?' × '+quantityOf(c,id)+' ('+tr(l,sideOf(c,id)==='right'?'direita':'esquerda',sideOf(c,id)==='right'?'right':'left')+')':'')).join(', '),tr(l,'Quantidade','Quantity')+': '+c.qty,money(price(c).total,l)])y=paragraph(d,line,y)
 }
 footers(d,l);d.save('Forjura-comparativo.pdf')
}
