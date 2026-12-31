import React,{useId} from 'react';
import {finishes,tops,mobilityOf,quantityOf,sideOf} from '../engine.js';

export default function Diagram({config:c,view='perspective',open=false,explode=0}){
 const uid=useId().replace(/[^a-zA-Z0-9]/g,'')||'diagram';
 const w=c.w/1000,d=c.d/1000,h=c.h/1000,t=c.thick/1000,ph=c.parts.includes('panel')?c.panelHeight/1000:0;
 const raw=([x,y,z])=>view==='front'?[x,-y]:view==='back'?[-x,-y]:view==='side'?[-z,-y]:view==='top'?[x,z]:[x+z*.48,-y+z*.28];
 const bounds=[];
 for(let x of [-w/2-.25,w/2+.25])for(let y of [0,h+ph+explode*.4+.05])for(let z of [-d/2-.3,d/2+.3])bounds.push(raw([x,y,z]));
 let minX=Math.min(...bounds.map(p=>p[0])),maxX=Math.max(...bounds.map(p=>p[0])),minY=Math.min(...bounds.map(p=>p[1])),maxY=Math.max(...bounds.map(p=>p[1]));
 const scale=Math.min(500/(maxX-minX),285/(maxY-minY)),project=p=>{let [x,y]=raw(p);return [280+(x-(minX+maxX)/2)*scale,157+(y-(minY+maxY)/2)*scale]};
 const shade=(hex,f)=>{let n=parseInt(hex.slice(1),16);return '#'+[n>>16,(n>>8)&255,n&255].map(v=>Math.min(255,Math.max(0,Math.round(v*f))).toString(16).padStart(2,'0')).join('')};
 const blocks=[],steel=id=>finishes[c.partFinishes?.[id]??c.finish];
 function block(x,y,z,a,b,e,color,id,extra=0){
  blocks.push({x,y,z,a,b,e,color,id,depth:x*.55+z*.85+y*.10+extra});
 }
 const legColor=steel('frame'),dark='#34484e',chrome='#aebec3',acid='#d7f238';
 for(let x of [-w/2+.06,w/2-.12])for(let z of [-d/2+.06,d/2-.12]){
  block(x,.07,z,.06,h-t-.07,.06,legColor,'leg');
  block(x-.02,0,z-.02,.10,.06,.10,dark,'feet');
  if(['casters','braked'].includes(mobilityOf(c))){
   block(x-.01,.04,z-.025,.08,.09,.11,dark,'wheel');
   block(x+.005,.065,z-.035,.055,.025,.13,chrome,'hub');
   if(mobilityOf(c)==='braked')block(x,.12,z+.05,.06,.02,.07,acid,'brake');
  }else if(mobilityOf(c)==='leveling')block(x+.01,.04,z+.01,.04,.07,.04,chrome,'level');
 }
 for(let z of [-d/2+.06,d/2-.12]){
  block(-w/2+.06,h-t-.085,z,w-.12,.08,.06,legColor,'beam');
  block(-w/2+.06,.21,z,w-.12,.05,.05,legColor,'rail');
 }
 if(c.model===1||c.parts.includes('shelf'))block(-w/2+.07,.26,-d/2+.07,w-.14,.035,d-.14,steel('shelf'),'shelf');
 let n=c.parts.includes('triple')?3:c.parts.includes('double')?2:c.parts.includes('drawer')?1:0;
 if(n){
  let x=c.side==='right'?w/2-.55:-w/2+.07,z=d/2-.06+(open?.24:0);
  block(x,h-t-.53,-d/2+.08,.48,.46,d-.16,steel('drawer'),'drawer-body');
  for(let i=0;i<n;i++){
   let y=h-t-.08-(i+1)*.42/n;
   block(x+.015,y,z,.45,.39/n,.035,steel('drawer'),'drawer');
   block(x+.12,y+.08/n,z+.035,.23,.02,.035,chrome,'pull');
  }
 }
 if(c.parts.some(p=>['cabinet','door'].includes(p))){
  let x=c.side==='right'?-w/2+.07:w/2-.55,z=d/2-.06+(open?.20:0);
  block(x,h-t-.72,-d/2+.07,.48,.64,d-.15,steel('cabinet'),'cabinet');
  block(x,h-t-.72,z,.46,.64,.035,steel('cabinet'),'door');
  block(x+.34,h-t-.40,z+.035,.02,.15,.03,chrome,'door-pull');
 }
 block(-w/2,h-t+explode*.35,-d/2,w,t,d,tops[c.top].color,'worktop',3);
 if(ph){
  let z=-d/2-.025-explode*.2;
  block(-w/2+.05,h,z,w-.10,ph,.035,steel('panel'),'panel',-1);
  for(let id of ['upper','light','lightBar','monitor']){
   if(!c.parts.includes(id))continue;
   if(id==='upper')block(-w/2+.06,h+ph-.035,z,w-.12,.035,.30,steel('upper'),id,1);
   else if(id==='monitor')block(-.21,h+ph*.43,z+.15,.42,.27,.04,dark,id,2);
   else block(-w/2+.12,h+ph-.08,z+.07,w-.24,.025,.07,acid,id,2);
  }
  for(let id of ['tools','hooks','taskLight'])if(c.parts.includes(id))for(let i=0;i<quantityOf(c,id);i++){
   let x=(sideOf(c,id)==='right'?1:-1)*(w*.10+i*w*.075);
   block(x-.025,h+ph*.5,z+.04,.05,.11,.10,id==='taskLight'?acid:chrome,id,2);
  }
 }
 if(c.parts.includes('cable'))block(-w/2+.10,h-t-.15,-d/2,w-.20,.05,.10,dark,'cable');
 for(let id of ['handle','sideSupport','organizer','dividers'])if(c.parts.includes(id))for(let i=0;i<quantityOf(c,id);i++){
  let sign=sideOf(c,id)==='right'?1:-1;
  if(id==='handle'||id==='sideSupport')block(sign>0?w/2:-w/2-.10,h-t-.10-i*.04,-d*.3+i*d*.15,.10,.035,.18,chrome,id);
  else block(sign*(w/2-.25)-.12,h+(id==='organizer'?.02:-t-.30),-d*.3+i*d*.15,.24,.06,.025,steel(id),id);
 }
 const face=(pts,color,key)=> <polygon key={key} points={pts.map(p=>project(p).join(',')).join(' ')} fill={color} stroke="#172f36" strokeWidth=".85" strokeLinejoin="round"/>;
 function renderBlock(b,i){
  let {x,y,z,a,b:height,e,color,id}=b,X=x+a,Y=y+height,Z=z+e;
  let front=[[x,y,Z],[X,y,Z],[X,Y,Z],[x,Y,Z]],back=[[X,y,z],[x,y,z],[x,Y,z],[X,Y,z]],side=[[X,y,Z],[X,y,z],[X,Y,z],[X,Y,Z]],top=[[x,Y,z],[X,Y,z],[X,Y,Z],[x,Y,Z]];
  let faces=view==='front'?[face(front,color,'f')]:view==='back'?[face(back,color,'b')]:view==='side'?[face(side,color,'s')]:view==='top'?[face(top,color,'t')]:[face(front,shade(color,.85),'f'),face(side,shade(color,.65),'s'),face(top,id==='worktop'?'url(#'+uid+'top)':shade(color,1.12),'t')];
  return <g key={i}>{faces}</g>;
 }
 const sorted=blocks.sort((a,b)=>view==='top'?a.y-b.y:view==='front'?a.z-b.z:view==='back'?b.z-a.z:view==='side'?a.x-b.x:a.depth-b.depth);
 return <svg className="diagram" viewBox="0 0 560 370" role="img" aria-label={c.w+' × '+c.d+' × '+c.h+' mm'}>
 <defs><linearGradient id={uid+'top'} x1="0" y1="0" x2="1" y2="1"><stop stopColor={tops[c.top].color}/><stop offset="1" stopColor={shade(tops[c.top].color,1.18)}/></linearGradient></defs>
 <g stroke="#72939b" strokeWidth=".7" opacity=".24">{Array.from({length:15},(_,i)=><path key={i} d={'M'+i*40+' 0 V310'}/>)}{Array.from({length:8},(_,i)=><path key={i} d={'M0 '+i*40+' H560'}/>)}</g>
 {sorted.map(renderBlock)}
 <g stroke="#d7f238" fill="#d7f238" strokeWidth="1"><path d="M55 329 H505 M55 323 v12 M505 323 v12"/><text x="280" y="351" textAnchor="middle" stroke="none" fontSize="13">{view==='side'?c.d:c.w} mm</text></g>
 </svg>
}
