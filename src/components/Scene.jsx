import React,{useEffect,useRef,useState} from 'react';
import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {finishes,tops,mobilityOf,quantityOf,sideOf} from '../engine.js';

export default function Scene({config,lang=0,hero=false,fallback=null,focusPart='none',animate=true,explode=0,measure=false,open=false,view='perspective',onSelect,onFail}){
 const host=useRef(null),api=useRef(null),[failed,setFailed]=useState(false);
 useEffect(()=>{
  const el=host.current;let renderer,scene,controls,observer,frame,env,transition=0;
  try{
   renderer=new THREE.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});
   renderer.setPixelRatio(Math.min(devicePixelRatio,window.innerWidth<768?1.25:1.6));renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
   renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.35;
   el.appendChild(renderer.domElement);scene=new THREE.Scene();
   const pmrem=new THREE.PMREMGenerator(renderer);env=pmrem.fromScene(new RoomEnvironment(),.04);scene.environment=env.texture;pmrem.dispose();
   const camera=new THREE.PerspectiveCamera(37,1,.05,100);
   camera.position.set(3.4,2.5,4.1);
   controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=false;controls.maxPolarAngle=Math.PI*.49;controls.minDistance=1.2;controls.maxDistance=12;controls.target.set(0,.8,0);controls.update();
   renderer.domElement.style.touchAction=hero?'pan-y':'none';
   const contextLost=e=>{e.preventDefault();setFailed(true);onFail?.()};
   renderer.domElement.addEventListener('webglcontextlost',contextLost);
   const sun=new THREE.DirectionalLight(0xe6faff,3.2);sun.position.set(3,6,4);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);sun.shadow.camera.left=-4;sun.shadow.camera.right=4;sun.shadow.camera.top=4;sun.shadow.camera.bottom=-4;sun.shadow.bias=-.0004;scene.add(sun);
   const rim=new THREE.DirectionalLight(0xd7f238,1.5);rim.position.set(-4,3,-3);scene.add(rim);
   const floor=new THREE.Mesh(new THREE.PlaneGeometry(200,200),new THREE.ShadowMaterial({opacity:.30}));floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;scene.add(floor);
   const product=new THREE.Group();scene.add(product);
   const draw=()=>{renderer.render(scene,camera)};
   const resize=()=>{let w=el.clientWidth,h=el.clientHeight;if(!w||!h)return;renderer.setSize(w,h);camera.aspect=w/h;camera.updateProjectionMatrix();draw()};
   observer=new ResizeObserver(resize);observer.observe(el);controls.addEventListener('change',draw);
   let lastSize='';
   function rebuild(c,ex,dim,isOpen){
    product.traverse(o=>{if(o.geometry)o.geometry.dispose();if(o.material){for(const m of Array.isArray(o.material)?o.material:[o.material]){if(m.map)m.map.dispose();m.dispose()}}});product.clear();
    let w=c.w/1000,d=c.d/1000,h=c.h/1000,t=c.thick/1000;
    const steel=new THREE.MeshStandardMaterial({color:finishes[c.finish],metalness:.75,roughness:.34});
    const variants=new Map();
    const materialFor=(id,original)=>{let idx=c.partFinishes?.[id];if(idx===undefined)return original;if(!variants.has(idx))variants.set(idx,new THREE.MeshStandardMaterial({color:finishes[idx],metalness:.75,roughness:.34}));return variants.get(idx)};
    const dark=new THREE.MeshStandardMaterial({color:0x253138,metalness:.75,roughness:.38});
    const chrome=new THREE.MeshStandardMaterial({color:0xb8c5c8,metalness:.9,roughness:.22});
    const yellow=new THREE.MeshStandardMaterial({color:0xd7f238,metalness:.4,roughness:.3});
    const topMat=new THREE.MeshStandardMaterial({color:tops[c.top].color,metalness:c.top===2?.9:.12,roughness:c.top===2?.26:.58});
    if(c.top<2){
     let canvas=document.createElement('canvas');canvas.width=512;canvas.height=256;let ctx=canvas.getContext('2d');ctx.fillStyle=tops[c.top].color;ctx.fillRect(0,0,512,256);
     for(let i=0;i<700;i++){let y=(i*73)%256;ctx.strokeStyle='rgba(48,23,9,'+(.03+(i%7)*.012)+')';ctx.beginPath();ctx.moveTo(0,y);ctx.bezierCurveTo(150,y+Math.sin(i)*7,350,y-3,512,y+2);ctx.stroke()}
     topMat.map=new THREE.CanvasTexture(canvas);topMat.map.colorSpace=THREE.SRGBColorSpace;topMat.color.set(0xffffff);
    }
    function box(x,y,z,a,b,e,mat,id,r=.009){let mesh=new THREE.Mesh(new RoundedBoxGeometry(a,b,e,2,Math.min(r,a/3,b/3,e/3)),materialFor(id,mat));let shiftY=id==='top'?sep:id==='panel'?sep*.25:id==='upper'||id==='light'?sep*.35:0;
     let shiftZ=id==='panel'||id==='upper'||id==='light'?-sep*.6:id==='drawer'||id==='cabinet'||id==='door'?sep*.55:0;
     let shiftX=id==='drawer'?-sep*.18:id==='cabinet'||id==='door'?sep*.18:0;
     mesh.position.set(x+shiftX,y+shiftY,z+shiftZ);mesh.castShadow=true;mesh.receiveShadow=true;mesh.userData.part=id;product.add(mesh);return mesh}
    const sep=ex*0.45;
    box(0,h-t/2,0,w,t,d,topMat,'top');
    for(let z of [-d/2+.06,d/2-.06]){
     box(0,h-t-.045,z,w-.10,.09,.06,steel,'frame');
     box(0,.22,z,w-.14,.05,.05,steel,'frame');
     for(let x of [-w/2+.065,w/2-.065]){
      box(x,(h-t+.08)/2,z,.065,h-t-.08,.065,steel,'frame');
      if(['casters','braked'].includes(mobilityOf(c))){
       let wheel=new THREE.Mesh(new THREE.CylinderGeometry(.065,.065,.045,20),dark);wheel.rotation.z=Math.PI/2;wheel.position.set(x,.065,z);wheel.castShadow=true;wheel.userData.part='wheel';product.add(wheel);
       box(x,.13,z,.055,.08,.055,chrome,'feet');
       wheel.userData.part='feet';
       if(mobilityOf(c)==='braked')box(x,.095,z+.06,.04,.018,.09,yellow,'feet');
      }else {
       box(x,.04,z,.10,.06,.10,dark,'feet');
       if(mobilityOf(c)==='leveling'){box(x,.095,z,.026,.08,.026,chrome,'feet');box(x,.022,z,.13,.025,.13,dark,'feet')}
      }
     }
    }
    for(let x of [-w/2+.065,w/2-.065])box(x,h-t-.05,0,.06,.07,d-.1,steel,'frame');
    if(c.model===1)box(0,.23,0,w-.16,.04,d-.12,steel,'shelf');
    const parts=c.parts;
    if(parts.includes('shelf'))box(0,.26,0,w-.18,.035,d-.15,steel,'shelf');
    let count=parts.includes('triple')?3:parts.includes('double')?2:parts.includes('drawer')?1:0;
    if(count){
     let x=(c.side==='right'?1:-1)*(w/2-.30);
     box(x,h-t-.25,-.01,.48,.48,d-.12,steel,'drawer');
     for(let i=0;i<count;i++){
      let y=h-t-.08-(i+.5)*.40/count;
      box(x,y,d/2-.048+(isOpen?.23:0), .445,.37/count,.035,c.partFinishes?.drawer!==undefined?steel:dark,'drawer');
      if(isOpen){
       box(x,y-.16/count,d/2-.13,.42,.018,.42,steel,'drawer');
       for(let dx of [-.205,.205])box(x+dx,y-.035/count,d/2-.13,.015,.23/count,.42,steel,'drawer');
      }
      box(x,y+.015,d/2-.018+(isOpen?.23:0),.23,.022,.035,chrome,'drawer');
     }
    }
    if(parts.includes('cabinet')||parts.includes('door')){
     let id=parts.includes('cabinet')?'cabinet':'door',x=(c.side==='right'?-1:1)*(w/2-.30),y=h-t-.37;
     box(x,y,-d/2+.07,.48,.68,.025,steel,id);
     for(let dx of [-.23,.23])box(x+dx,y,0,.025,.68,d-.13,steel,id);
     for(let dy of [-.33,.33])box(x,y+dy,0,.48,.025,d-.13,steel,id);
     const frontZ=d/2-.055;
     const doorParts=[
      box(x,y,frontZ,.44,.64,.035,steel,id),
      box(x+.14,y+.07,frontZ+.03,.02,.16,.035,chrome,id)
     ];
     for(let dy of [-.22,.22])box(x-.21,y+dy,frontZ+.015,.025,.06,.04,chrome,id);
     if(isOpen){
      const pivot=new THREE.Vector3(x-.22,y,frontZ),axis=new THREE.Vector3(0,1,0);
      for(const mesh of doorParts){
       mesh.position.sub(pivot).applyAxisAngle(axis,-Math.PI*.43).add(pivot);
       mesh.rotation.y=-Math.PI*.43;
      }
     }
    }
    if(parts.includes('organizer')){
     let x=(sideOf(c,'organizer')==='right'?1:-1)*(w/2-.24);
     for(let i=0;i<quantityOf(c,'organizer');i++){
      let z=-d*.32+i*d*.18;
      box(x,h+.045,z,.30,.025,.12,steel,'organizer');
      box(x,h+.09,z-.055,.30,.09,.018,steel,'organizer');
     }
    }
    if(parts.includes('dividers')){
     let x=(sideOf(c,'dividers')==='right'?1:-1)*(w/2-.30);
     for(let i=0;i<quantityOf(c,'dividers');i++)box(x-.15+i*.09,h-t-.22,0,.012,.25,d-.18,steel,'dividers');
    }
    if(parts.includes('panel')){
     let ph=c.panelHeight/1000,z=-d/2-.025-sep*.4;
     for(let x of [-w/2+.06,w/2-.06])box(x,h+ph/2,z,.045,ph,.045,steel,'panel');
     box(0,h+ph/2,z,w-.10,ph,.035,steel,'panel');
     const holeGeo=new THREE.CircleGeometry(.009,8),holeMat=new THREE.MeshBasicMaterial({color:0x14292e});
     let positions=[];for(let x=-w/2+.10;x<w/2-.08;x+=.065)for(let y=h+.055;y<h+ph-.035;y+=.065)positions.push([x,y,z+.019]);
     const holes=new THREE.InstancedMesh(holeGeo,holeMat,positions.length);let matrix=new THREE.Matrix4();positions.forEach((p,i)=>{matrix.makeTranslation(...p);holes.setMatrixAt(i,matrix)});holes.position.z=-sep*.6;holes.position.y=sep*.25;holes.userData.part='panel';product.add(holes);
     if(parts.includes('upper'))box(0,h+ph,z+.12,w-.12,.035,.30,steel,'upper');
     if(parts.includes('light'))box(0,h+ph-.04,z+.08,w-.22,.025,.06,yellow,'light');
     for(const id of ['tools','hooks']){
      if(!parts.includes(id))continue;
      for(let i=0;i<quantityOf(c,id);i++){
       let x=(sideOf(c,id)==='right'?1:-1)*(w*.12+i*w*.075),y=h+ph*.52;
       if(id==='tools'){
        box(x,y,z+.065,.12,.045,.065,dark,id);
        for(let dx of [-.04,.04])box(x+dx,y-.045,z+.085,.018,.08,.055,chrome,id);
       }else{
        box(x,y,z+.07,.018,.02,.12,chrome,id);
        box(x,y+.035,z+.125,.018,.075,.018,chrome,id);
       }
      }
     }
     if(parts.includes('lightBar'))box(0,h+ph-.10,z+.15,w-.23,.045,.08,yellow,'lightBar');
     if(parts.includes('taskLight'))for(let i=0;i<quantityOf(c,'taskLight');i++){
      let x=(sideOf(c,'taskLight')==='right'?1:-1)*(w*.12+i*w*.075);
      box(x,h+ph*.72,z+.12,.025,.08,.22,chrome,'taskLight');
      box(x,h+ph*.72-.04,z+.22,.10,.035,.08,yellow,'taskLight');
     }
     if(parts.includes('monitor')){box(0,h+ph*.5,z+.13,.05,.2,.22,chrome,'monitor');box(0,h+ph*.60,z+.25,.42,.27,.035,dark,'monitor')}
    }
    if(parts.includes('handle'))for(let i=0;i<quantityOf(c,'handle');i++){
     let sign=sideOf(c,'handle')==='right'?1:-1,z=-d*.3+i*d*.18;
     box(sign*(w/2+.05),h-.12,z,.08,.04,.20,chrome,'handle');
    }
    if(parts.includes('sideSupport')){
     let sign=sideOf(c,'sideSupport')==='right'?1:-1;
     for(let i=0;i<quantityOf(c,'sideSupport');i++)box(sign*(w/2+.06),h-t-.12-i*.07,0,.15,.035,.22,steel,'sideSupport');
    }
    if(parts.includes('cable'))box(0,h-t-.12,-d/2,w-.20,.05,.10,dark,'cable');
    if(dim){
     const pts=[[-w/2,.015,d/2+.25],[w/2,.015,d/2+.25],[-w/2,.015,d/2+.25],[-w/2,h,d/2+.25],[w/2+.20,.015,-d/2],[w/2+.20,.015,d/2]];
     const geo=new THREE.BufferGeometry().setFromPoints(pts.map(p=>new THREE.Vector3(...p)));product.add(new THREE.LineSegments(geo,new THREE.LineBasicMaterial({color:0xd7f238})));
    }
    let size=[w,d,h,c.model,parts.includes('panel')].join(',');
    if(size!==lastSize){let dist=Math.max(2.6,w*1.85);controls.target.set(0,h*.66+(parts.includes('panel')?.15:0),0);camera.position.copy(controls.target).add(new THREE.Vector3(dist*.66,dist*.43,dist*.83));camera.lookAt(controls.target);controls.update();lastSize=size}
    draw();
   }
   const ray=new THREE.Raycaster(),pointer=new THREE.Vector2();let down;
   const pd=e=>{down=[e.clientX,e.clientY]};
   const pu=e=>{if(!down||Math.hypot(e.clientX-down[0],e.clientY-down[1])>5)return;let r=el.getBoundingClientRect();pointer.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);ray.setFromCamera(pointer,camera);let hit=ray.intersectObjects(product.children,false).find(x=>x.object.userData.part);if(hit)el.dispatchEvent(new CustomEvent('partselect',{detail:hit.object.userData.part}))};
   renderer.domElement.addEventListener('pointerdown',pd);renderer.domElement.addEventListener('pointerup',pu);
   function focus(part,animate){
    cancelAnimationFrame(transition);
    let objects=product.children.filter(o=>o.userData.part===part);
    let target=new THREE.Vector3(0,.95,0),distance=Math.max(2.6,product.children.length?new THREE.Box3().setFromObject(product).getSize(new THREE.Vector3()).x*1.8:3);
    if(part&&objects.length){let box=new THREE.Box3();objects.forEach(o=>box.expandByObject(o));if(!box.isEmpty()){box.getCenter(target);distance=Math.max(1.1,box.getSize(new THREE.Vector3()).length()*1.9)}}
    let start=performance.now(),from=controls.target.clone(),pos=camera.position.clone(),dest=target.clone().add(new THREE.Vector3(.70,.45,.95).normalize().multiplyScalar(distance));
    function tick(now){let t=animate?Math.min(1,(now-start)/650):1;let e=1-Math.pow(1-t,3);controls.target.lerpVectors(from,target,e);camera.position.lerpVectors(pos,dest,e);controls.update();draw();if(t<1)transition=requestAnimationFrame(tick)}
    tick(start);
   }
   api.current={rebuild,focus,view:(v)=>{let t=controls.target,dist=camera.position.distanceTo(t);let dirs={front:[0,.15,1],side:[1,.15,0],top:[0,1,.001],back:[0,.15,-1],perspective:[.75,.5,1]};camera.position.copy(t).add(new THREE.Vector3(...(dirs[v]||dirs.perspective)).normalize().multiplyScalar(dist));controls.update();draw()},zoom:(n)=>{camera.position.sub(controls.target).multiplyScalar(n).add(controls.target);controls.update();draw()},capture:()=>{draw();return renderer.domElement.toDataURL('image/png')},fullscreen:()=>el.requestFullscreen?.()};
   resize();
  }catch(e){setFailed(true);onFail?.()}
  return()=>{cancelAnimationFrame(transition);observer?.disconnect();controls?.dispose();scene?.traverse(o=>{o.geometry?.dispose();if(o.material){for(const m of Array.isArray(o.material)?o.material:[o.material]){m.map?.dispose();m.dispose()}}});env?.dispose();renderer?.dispose();renderer?.domElement.remove();api.current=null;cancelAnimationFrame(frame)};
 },[]);
 useEffect(()=>{api.current?.rebuild(config,explode,measure,open)},[config,explode,measure,open]);
 useEffect(()=>{api.current?.view(view)},[view]);
 useEffect(()=>{if(focusPart!==undefined)api.current?.focus(focusPart==='none'?'':focusPart,animate)},[focusPart,animate]);
 useEffect(()=>{const el=host.current;const fn=e=>onSelect?.(e.detail);el.addEventListener('partselect',fn);return()=>el.removeEventListener('partselect',fn)},[onSelect]);
 return <div className={'scene-wrap '+(hero?'hero-scene':'')}><div className="scene" ref={host} role="img" aria-label={lang?'Interactive industrial workbench':'Bancada industrial interativa'}>{failed&&<div className="fallback">{fallback||<img src="/media/station-studio.webp" alt={lang?'Industrial station':'Estação industrial'}/>}</div>}</div>{!hero&&!failed&&<div className="scene-actions"><button onClick={()=>api.current?.zoom(.8)} aria-label="Zoom +">+</button><button onClick={()=>api.current?.zoom(1.25)} aria-label="Zoom −">−</button><button onClick={()=>api.current?.fullscreen()}>{lang?'Full screen':'Tela cheia'}</button></div>}<button className="capture" onClick={()=>{let data=api.current?.capture();if(data){let a=document.createElement('a');a.href=data;a.download='forjura-configuracao.png';a.click()}}}>{lang?'Capture':'Capturar'}</button></div>
}
