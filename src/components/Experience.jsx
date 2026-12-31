import Diagram from './Diagram.jsx';
import Workspace from './Workspace.jsx';
import React,{useEffect,useState,useRef,lazy,Suspense} from 'react';
import {models,tops,finishes,accessories,presets,fromPreset,defaults,validate,price,encode,decode,mobilityOptions,mobilityOf,repeatable,quantityOf,sideOf,applicationModels,fromApplication} from '../engine.js';
import ViewportScene from './ViewportScene.jsx';
const appNames=[['Oficina mecânica','Mechanical workshop'],['Centro automotivo','Automotive center'],['Laboratório','Laboratory'],['Linha de montagem','Assembly line'],['Eletrônica','Electronics'],['Manutenção industrial','Industrial maintenance'],['Garagem profissional','Professional garage'],['Ensino técnico','Technical training'],['Usinagem de precisão','Precision manufacturing'],['Inspeção logística','Logistics inspection'],['Manutenção especializada','Specialist servicing'],['Sala de ferramentas','Tool room']];

const applicationDetails=[
 ['Tampo resistente e gavetas para ferramentas de manutenção.','Durable worktop and drawers for maintenance tools.'],
 ['Mobilidade e acesso rápido aos instrumentos de serviço.','Mobility and quick access to service tools.'],
 ['Superfície técnica com suporte de monitor e iluminação.','Technical surface with monitor support and lighting.'],
 ['Tampo metálico amplo para montagem e organização.','Wide metal worktop for assembly and organization.'],
 ['Painel e iluminação para montagem de pequenos componentes.','Panel and lighting for small component assembly.'],
 ['Armazenamento integrado para manutenção de rotina.','Integrated storage for routine maintenance.'],
 ['Base móvel para reorganizar o espaço de serviço.','Mobile base to rearrange the service area.'],
 ['Configuração para demonstrações e prática supervisionada.','Configuration for demonstrations and supervised practice.'],
 ['Superfície metálica para atividades de precisão.','Metal surface for precision work.'],
 ['Painel iluminado para inspeção de componentes.','Illuminated panel for component inspection.'],
 ['Rodízios e alça para deslocamento entre áreas.','Casters and handle for moving between areas.'],
 ['Painel e prateleira para organizar ferramentas.','Panel and shelf for organizing tools.']
];
const matNames=[['Aço escovado','Brushed steel'],['Madeira natural','Natural wood'],['Laminado','Laminate'],['Borracha','Rubber'],['Pintura eletrostática','Powder coating'],['Painel perfurado','Pegboard']];
const steps=[['Planejamento e projeto','Planning and design'],['Seleção de materiais','Material selection'],['Preparação dos componentes','Component preparation'],['Montagem estrutural','Structural assembly'],['Acabamento','Finishing'],['Conferência','Inspection'],['Instalação de acessórios','Accessory installation'],['Embalagem','Packaging'],['Expedição','Dispatch']];
const scenes=[['Visão geral','Overview'],['Estrutura metálica','Steel frame'],['Superfície de trabalho','Worktop'],['Armazenamento','Storage'],['Acessórios','Accessories'],['Produto final','Final product']];
const colors=['Petróleo / Petrol','Grafite / Graphite','Aço / Steel','Oliva / Olive','Bronze','Ácido / Acid','Gelo / Ice','Azul / Blue'];
const fmt=(n,lang)=>new Intl.NumberFormat(lang?'en-US':'pt-BR',{style:'currency',currency:'BRL'}).format(n/100);
function Mark(){return <img className="brand-image" src="/media/logo.webp" alt="Forjura"/>}
function Picture({file,alt}){return <img loading="lazy" src={'/media/'+file+'.webp'} alt={alt}/>}
export default function Experience({initialLang=0}){
 const [lang,L]=useState(initialLang),t=(a,b)=>lang?b:a, [c,C]=useState(()=>defaults(2)),[unit,U]=useState('mm'),[saved,S]=useState([]),[compare,Q]=useState([]),[notice,N]=useState(''),[mode,M]=useState('3d'),[view,V]=useState('perspective'),[explode,E]=useState(0),[measure,D]=useState(false),[open,O]=useState(false),[motion,A]=useState(true),[story,T]=useState(0),[filter,F]=useState('all'),[gallery,G]=useState(null),[selected,B]=useState(''),[menu,H]=useState(false),[contact,J]=useState(false),[form,Y]=useState({name:'',company:'',email:'',phone:'',city:'',state:'',segment:'',deadline:'',notes:'',preference:'email'}),[review,R]=useState(false),[saveName,Z]=useState(''),[ready,Ready]=useState(false);
 const [resetKey,Reset]=useState(0),[pending,P]=useState(null),[modelViews,ModelViews]=useState(null),[gpu,GPU]=useState(null);
 useEffect(()=>{
  if(gallery===null&&modelViews===null&&!pending)return;
  const dialog=document.querySelector('[role="dialog"]'),previous=document.activeElement;
  const focusable=()=>[...dialog.querySelectorAll('button,a[href],input,select,textarea,[tabindex="0"]')].filter(el=>!el.disabled);
  const key=e=>{if(e.key==='Escape'){G(null);ModelViews(null);P(null)}if(e.key==='Tab'){let a=focusable();if(!a.length)return;if(e.shiftKey&&document.activeElement===a[0]){e.preventDefault();a.at(-1).focus()}else if(!e.shiftKey&&document.activeElement===a.at(-1)){e.preventDefault();a[0].focus()}}};
  if(dialog){focusable()[0]?.focus();document.addEventListener('keydown',key)}
  return()=>{document.removeEventListener('keydown',key);if(previous instanceof HTMLElement&&previous.isConnected)previous.focus()};
 },[gallery!==null,modelViews,pending]);
 const sceneRef=useRef(null),timer=useRef(null),fileRef=useRef(null),workspaceRef=useRef(null);
 const tell=s=>{N(s);clearTimeout(timer.current);timer.current=setTimeout(()=>N(''),4200)};
 useEffect(()=>{try{let url=new URL(location.href),shared=url.searchParams.get('config'),local=JSON.parse(localStorage.getItem('fj-current')||'null'),list=JSON.parse(localStorage.getItem('fj-saved')||'[]');if(shared){let x=decode(shared);if(x)C(x);else tell('Configuração compartilhada inválida.')}else if(url.searchParams.has('modelo')){
 let i=models.findIndex(m=>m.id===url.searchParams.get('modelo'));if(i>=0)C(defaults(i));
 }else if(local&&!validate(local))C(local);if(Array.isArray(list))S(list.filter(x=>!validate(x.config)).slice(0,5));if(matchMedia('(prefers-reduced-motion: reduce)').matches)A(false)}catch{}Ready(true)},[]);
 useEffect(()=>{if(ready)try{localStorage.setItem('fj-current',JSON.stringify(c));localStorage.setItem('fj-saved',JSON.stringify(saved))}catch{}},[c,saved,ready]);
 useEffect(()=>{const mq=matchMedia('(prefers-reduced-motion: reduce)');const update=e=>A(!e.matches);mq.addEventListener('change',update);return()=>mq.removeEventListener('change',update)},[]);
 useEffect(()=>{document.documentElement.lang=lang?'en':'pt-BR';document.documentElement.classList.toggle('reduced',!motion);
 const title=lang?'Forjura — Configurable industrial workbenches':'Forjura — Bancadas industriais configuráveis';
 document.title=title;document.querySelector('meta[property="og:title"]')?.setAttribute('content',title);},[lang,motion]);
 useEffect(()=>{
  if(!motion)return;
  let cleanup=()=>{},cancelled=false;
  Promise.all([import('gsap'),import('gsap/ScrollTrigger')]).then(([g,st])=>{
   if(cancelled)return;const gsap=g.gsap,ScrollTrigger=st.ScrollTrigger;gsap.registerPlugin(ScrollTrigger);
   let ctx=gsap.context(()=>{
    gsap.from('.hero-copy > *',{y:8,duration:.45,stagger:.035,clearProps:'transform'});
    gsap.utils.toArray('.material-grid figure,.product-card').forEach(el=>gsap.from(el,{y:12,duration:.45,scrollTrigger:{trigger:el,start:'top 95%',once:true},clearProps:'all'}));
   });cleanup=()=>ctx.revert();
  }).catch(()=>{});
  return()=>{cancelled=true;cleanup()};
 },[motion]);
 useEffect(()=>{let io=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting)T(Number(e.target.dataset.scene))}),{rootMargin:'-30% 0px -45% 0px'});document.querySelectorAll('[data-scene]').forEach(e=>io.observe(e));return()=>io.disconnect()},[]);
 const log=(event)=>{try{let a=JSON.parse(localStorage.getItem('fj-events')||'[]');a.push({event,at:new Date().toISOString()});localStorage.setItem('fj-events',JSON.stringify(a.slice(-200)))}catch{}};
 const go=()=>{document.getElementById('configurador')?.scrollIntoView({behavior:motion?'smooth':'instant'});H(false)};
 function clean(next){
  let opts=Object.fromEntries(Object.entries(next.partOptions||{}).filter(([id])=>next.parts.includes(id)));
  return {...next,partOptions:opts};
 }
 function change(p){
  let next=clean({...c,...p}),err=validate(next);
  if(err==='width'){
   let limit=next.parts.includes('triple')?1900:next.parts.includes('double')?1600:1400;
   if(next.parts.some(x=>['cabinet','door'].includes(x))&&next.parts.some(x=>['drawer','double','triple'].includes(x)))limit=Math.max(limit,1400);
   let options=[];
   if(limit<=models[next.model].max[0])options.push({label:t('Ajustar largura para ','Adjust width to ')+limit+' mm',config:{...next,w:limit}});
   let reduced=clean({...next,parts:next.parts.filter(x=>!['double','triple','dividers'].includes(x))});
   if(reduced.parts.length!==next.parts.length)options.push({label:t('Usar gaveteiro simples','Use single drawer'),config:{...reduced,parts:[...reduced.parts,'drawer']}});
   options.push({label:t('Remover gaveteiro','Remove drawers'),config:clean({...next,parts:next.parts.filter(x=>!['drawer','double','triple'].includes(x))})});
   options.push({label:t('Remover armário','Remove cabinet'),config:clean({...next,parts:next.parts.filter(x=>!['cabinet','door'].includes(x))})});
   P(options.filter(o=>!validate(o.config)));return false;
  }
  if(err){
   let messages={cabinet:t('Armários são incompatíveis entre si e com a bancada móvel.','Cabinets are mutually exclusive and unavailable on mobile benches.'),dividers:t('Divisórias exigem gaveteiro ou organizador.','Dividers require a drawer or organizer.')};
   tell(messages[err]||t('Opção incompatível. Ajuste as dimensões ou os acessórios.','Incompatible option. Adjust dimensions or accessories.'));return false
  }
  C(next);log('configuration_changed');
  if(p.w!==undefined||p.d!==undefined||p.h!==undefined)log('dimensions_changed');
  if(p.finish!==undefined||p.partFinishes!==undefined)log('finish_changed');
  if(p.parts!==undefined)log('accessory_changed');
  return true
 }
 function applyPreset(i){C(fromPreset(i));B('');E(0);O(false);V('perspective');go();log('preset_selected')}
 function loadApplication(i){C(fromApplication(i));B('');E(0);O(false);V('perspective');log('application_selected')}
 function model(i){
  if(i===c.model)return;
  const m=models[i],next={...c,model:i};
  ['w','d','h'].forEach((key,j)=>next[key]=Math.max(m.min[j],Math.min(m.max[j],c[key])));
  if(validate(next)){
   let parts=c.parts.filter(id=>!(i===1&&['cabinet','door'].includes(id))&&!(id==='double'&&next.w<1600)&&!(id==='triple'&&next.w<1900));
   next.parts=parts.filter(id=>!accessories.find(a=>a.id===id)?.needs||parts.includes('panel'));
   if(next.parts.length!==c.parts.length&&!window.confirm(t('Alguns acessórios não são compatíveis com o modelo. Removê-los e continuar?','Some accessories are incompatible with this model. Remove them and continue?')))return;
   if(validate(next))return;
  }
  C(clean(next));E(0);O(false);B('');V('perspective');log('model_selected')
 }
 function part(id){
  let parts=[...c.parts];
  if(parts.includes(id)){
   if(id==='panel'&&parts.some(p=>accessories.find(a=>a.id===p)?.needs)&&!window.confirm(t('Remover também os acessórios do painel?','Remove panel accessories too?')))return;
   parts=parts.filter(p=>p!==id&&(id!=='panel'||!accessories.find(a=>a.id===p)?.needs));
   if(['drawer','double','triple','organizer'].includes(id)&&parts.includes('dividers')&&!parts.some(p=>['drawer','double','triple','organizer'].includes(p)))parts=parts.filter(p=>p!=='dividers');
  }else{
   let exclusive=['drawer','double','triple'].includes(id)?['drawer','double','triple']:['cabinet','door'].includes(id)?['cabinet','door']:[];
   if(parts.some(p=>exclusive.includes(p))&&!window.confirm(t('Substituir o componente atual?','Replace the current component?')))return;
   parts=parts.filter(p=>!exclusive.includes(p));
   if(accessories.find(a=>a.id===id)?.needs&&!parts.includes('panel'))parts.push('panel');
   parts.push(id)
  }
  change({parts})
 }
 function partOption(id,patch){
  let opts={...c.partOptions,[id]:{qty:quantityOf(c,id),side:sideOf(c,id),...patch}};
  change({partOptions:opts})
 }
 const p=price(c);
 function save(){if(saved.length>=5){tell(t('Limite de cinco configurações. Exclua uma para salvar outra.','Five configurations saved. Delete one first.'));return}let item={id:crypto.randomUUID(),name:saveName.trim()||models[c.model].name[lang],config:structuredClone(c),date:new Date().toISOString()};S([...saved,item]);Z('');log('saved');tell(t('Configuração salva neste navegador.','Saved in this browser.'))}
 function addCompare(){if(compare.length>=3){tell(t('Compare até três alternativas.','Compare up to three alternatives.'));return}Q([...compare,structuredClone(c)]);log('compare')}
 const share=async()=>{let url=new URL(location.href);url.search='';url.hash='configurador';url.searchParams.set('config',encode(c));try{await navigator.clipboard.writeText(url.href);tell(t('Link copiado.','Link copied.'))}catch{window.prompt(t('Copie o link','Copy the link'),url.href)}log('share')};
 function exportConfig(){let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(c,null,2)],{type:'application/json'}));a.download='forjura-config.json';a.click();URL.revokeObjectURL(a.href)}
 async function importConfig(e){let f=e.target.files?.[0];if(!f)return;try{if(f.size>16000)throw 0;let x=JSON.parse(await f.text());if(validate(x))throw 0;C(x);tell(t('Configuração importada.','Configuration imported.'))}catch{tell(t('Arquivo inválido.','Invalid file.'))}e.target.value=''}
 const display=(mm)=>unit==='cm'?+(mm/10).toFixed(1):unit==='in'?+(mm/25.4).toFixed(2):mm;
 function dimension(key,value){let n=Number(value);if(!Number.isFinite(n))return;let mm=Math.round(n*(unit==='cm'?10:unit==='in'?25.4:1)/10)*10;change({[key]:mm})}
 const partsText=()=>c.parts.map(id=>accessories.find(a=>a.id===id).name[lang]).join(', ')||t('Sem adicionais','No extras');
 async function pdf(){
  if(validate(c))return;
  try{let {proposal}=await import('../proposal.jsx');await proposal(c,lang,review?form:null,sceneRef.current?.querySelector('canvas'));log('pdf');tell(t('PDF gerado.','PDF generated.'))}
  catch{tell(t('Não foi possível gerar o PDF. Tente novamente.','PDF generation failed. Please retry.'))}
 }
 function dbSave(){workspaceRef.current?.save()}
 useEffect(()=>{let id=new URL(location.href).searchParams.get('ref');if(id&&/^[a-f0-9-]{36}$/.test(id))workspaceRef.current?.restore(id)},[]);
 const nav=[['produtos','Produtos','Products'],['tecnologia','Tecnologia','Technology'],['materiais','Materiais','Materials'],['configurador','Configurador','Configurator'],['aplicacoes','Aplicações','Applications']];
 const heroConfig=React.useMemo(()=>defaults(2),[]);
 const sceneProps={config:c,lang,explode,measure,open,view,animate:motion,focusPart:selected||'none',onSelect:id=>{B(id);if(id==='top')tell(t('Selecione o material do tampo nos controles.','Choose the worktop material in controls.'));}};
 return <>
 <Workspace ref={workspaceRef} lang={lang} config={c} onLoad={x=>{C(x);go()}} notify={tell}/>
 <header className="header"><a className="brand" href="#inicio"><Mark/></a><nav className={menu?'nav shown':'nav'}>{nav.map(([id,a,b])=><a key={id} href={'#'+id} onClick={()=>H(false)}>{t(a,b)}</a>)}<a href="#empresa" onClick={()=>H(false)}>{t('Empresa','Company')}</a><a href="#contato" onClick={()=>H(false)}>{t('Contato','Contact')}</a></nav><div className="head-actions"><button className="lang" onClick={()=>workspaceRef.current?.open()}>{t('Painel','Workspace')}</button><button className="lang" onClick={()=>{let next=1-lang;L(next);let u=new URL(location.href);u.pathname=next?'/en/':'/';history.replaceState(null,'',u)}}>{lang?'EN':'PT'} / {lang?'PT':'EN'}</button><button className="motion" onClick={()=>A(!motion)} aria-pressed={!motion} title={t('Reduzir movimento','Reduce motion')}>{motion?'◉':'○'}</button><a className="btn acid" href="#contato">{t('Orçamento','Quote')}</a><button className="menu" onClick={()=>H(!menu)} aria-label="Menu">☰</button></div></header>
 <main>
 <section className="hero" id="inicio"><div className="hero-copy"><div className="eyebrow"><i/>{t('SISTEMAS INDUSTRIAIS MODULARES','MODULAR INDUSTRIAL SYSTEMS')}</div><h1>{t('ENGENHARIA','ENGINEERED')}<br/><em>{t('SOB MEDIDA.','TO FIT.')}</em></h1><p>{t('Bancadas industriais configuradas para o seu espaço. Explore a estrutura, escolha materiais e simule seu investimento em tempo real.','Industrial workbenches configured for your space. Explore the structure, select materials and estimate your investment in real time.')}</p><div className="actions"><button className="btn acid" onClick={go}>{t('Configurar equipamento','Configure equipment')} <span>↗</span></button><a className="btn outline" href="#produtos">{t('Conhecer modelos','Explore models')}</a></div></div>
 <div className="hero-visual"><div className="scene-label">FJ / MODULAR SYSTEMS <span>{gpu?t('VISTA 3D','3D VIEW'):t('ESTÚDIO','STUDIO')}</span></div><Suspense fallback={<Picture file="station-studio" alt="Estação industrial"/>}><ViewportScene config={heroConfig} hero lang={lang} onAvailability={GPU}/></Suspense><div className="scene-foot"><span>◉ {gpu?t('Arraste para girar','Drag to rotate'):t('Vista de estúdio','Studio view')}</span><span>FJ–03 / ISO</span></div></div></section>
 <section className="section intro" id="empresa"><div className="section-kicker">01 / {t('A FORJURA','ABOUT FORJURA')}</div><div className="split"><h2>{t('Uma estrutura para cada operação.','A structure for every operation.')}</h2><p>{t('Uma linha de bancadas modulares para oficinas, laboratórios e áreas de montagem. A configuração permite combinar dimensões, superfícies e acessórios de acordo com o ambiente de trabalho.','A range of modular workbenches for workshops, laboratories and assembly areas. Combine dimensions, surfaces and accessories for your workspace.')}</p></div></section>
 <section className="section" id="produtos"><div className="section-kicker">02 / {t('LINHA DE PRODUTOS','PRODUCT LINE')}</div><h2>{t('Escolha sua base.','Choose your foundation.')}</h2><div className="product-grid">{models.map((m,i)=><article className="product-card" key={m.id}><div className="product-photo"><Picture file={'model-0'+i} alt={m.name[lang]}/><span>FJ / 0{i+1}</span></div><div className="product-body"><h3>{m.name[lang]}</h3><p>{m.min[0]}–{m.max[0]} mm · {fmt(m.base,lang)}</p><button className="text-btn" onClick={()=>{model(i);go()}}>{t('Configurar modelo','Configure model')} ↗</button><a className="text-btn" href={(lang?'/en':'')+'/produtos/'+m.id+'/'}>{t('Ficha técnica','Technical details')} ↗</a><button className="text-btn" onClick={()=>ModelViews(i)}>{t('Ver vistas','View angles')}</button></div></article>)}</div></section>
 <section className="story" id="tecnologia"><div className="story-visual"><div className="scene-label">{t('EXPLORAÇÃO TÉCNICA','TECHNICAL EXPLORATION')} / {story+1}</div><Suspense fallback={null}><ViewportScene config={heroConfig} hero story lang={lang} animate={motion} focusPart={['','frame','top','drawer','panel','none'][story]} explode={story===1?.85:0} open={story===3} view={story===2?'side':'perspective'}/></Suspense></div><div className="story-steps">{scenes.map((s,i)=><article data-scene={i} key={i} className={story===i?'active':''}><span className="mono">0{i+1} / 06</span><h3>{s[lang]}</h3><p>{[t('Explore a estação completa e suas proporções.','Explore the complete station and its proportions.'),t('Travessas e apoios compõem a estrutura modular.','Crossbars and supports form the modular frame.'),t('Compare superfícies e espessuras de trabalho.','Compare work surfaces and thicknesses.'),t('Gavetas e armários organizam os componentes.','Drawers and cabinets organize components.'),t('Adicione iluminação, suportes e painel.','Add lighting, supports and a panel.'),t('Revise sua composição e estime o valor.','Review your configuration and estimate its price.')][i]}</p></article>)}</div></section>
 <section className="section" id="materiais"><div className="section-kicker">03 / {t('MATERIAIS','MATERIALS')}</div><h2>{t('Superfícies e acabamentos.','Surfaces and finishes.')}</h2><div className="material-grid">{matNames.map((m,i)=><figure key={i}><Picture file={'mat-0'+i} alt={m[lang]}/><figcaption>{m[lang]}</figcaption></figure>)}</div></section>
 <section className="config-section section" id="configurador"><div className="section-kicker">04 / {t('CONFIGURADOR','CONFIGURATOR')}</div><h2>{t('Monte sua bancada.','Configure your workbench.')}</h2><details className="presets"><summary>{t('Configurações sugeridas','Suggested configurations')}</summary><div className="filters">{presets.map((x,i)=><button key={i} onClick={()=>applyPreset(i)}>{x.name[lang]}</button>)}</div></details><div className="config-layout"><div className="config-preview" ref={sceneRef}><div className="preview-head"><span className="mono">FJ / {models[c.model].id.toUpperCase()}</span><button onClick={()=>M(mode==='3d'?'2d':'3d')}>{mode==='3d'?'3D → 2D':'2D → 3D'}</button></div>
 <p className="mono" role="status">{mode==='3d'?t('Arraste o modelo para girar. Use a roda ou os botões para zoom.','Drag to rotate. Use the wheel or buttons to zoom.'):gpu===false?t('3D indisponível neste dispositivo. A personalização continua em 2D.','3D is unavailable on this device. Customization remains available in 2D.'):t('Vista 2D. Use o botão acima para abrir a vista 3D.','2D view. Use the button above to open the 3D view.')}</p>
 {mode==='3d'?<Suspense fallback={<p>3D…</p>}><ViewportScene key={resetKey} {...sceneProps} onAvailability={GPU} onFail={()=>{GPU(false);M('2d')}}/></Suspense>:<div className="two-d"><Diagram config={c} view={view} open={open} explode={explode}/><div>{c.w} × {c.d} × {c.h} mm</div></div>}
 <div className="preview-tools">{['perspective','front','side','top','back'].map((v,i)=><button key={v} className={view===v?'chosen':''} onClick={()=>V(v)}>{[t('Perspectiva','Perspective'),t('Frente','Front'),t('Lado','Side'),t('Topo','Top'),t('Trás','Back')][i]}</button>)}</div>{measure&&<div className="measurements mono">{c.w} × {c.d} × {c.h} mm · {t('Tampo','Top')} {c.thick} mm {c.parts.includes('panel')&&'· '+c.panelHeight+' mm'}</div>}
 <label className="range">{t('Vista explodida' ,'Exploded view')} <input type="range" min="0" max="1" step=".05" value={explode} onChange={e=>E(+e.target.value)}/></label><div className="preview-tools"><label><input type="checkbox" checked={measure} onChange={e=>D(e.target.checked)}/> {t('Medidas','Dimensions')}</label><label><input type="checkbox" checked={open} onChange={e=>O(e.target.checked)}/> {t('Abrir gavetas','Open drawers')}</label><button onClick={()=>{V('perspective');E(0);O(false);D(false);B('');Reset(k=>k+1)}}>{t('Restaurar vista','Reset view')}</button></div>
 <div className="component-list" aria-label={t('Explorar componentes','Explore components')}>
 {[['frame',t('Estrutura','Frame')],['top',t('Tampo','Worktop')],...(c.parts.includes('panel')?[['panel',t('Painel','Panel')]]:[]),...(c.parts.some(x=>['drawer','double','triple'].includes(x))?[['drawer',t('Gavetas','Drawers')]]:[]),...(c.parts.some(x=>['cabinet','door'].includes(x))?[[c.parts.includes('door')?'door':'cabinet',t('Armário','Cabinet')]]:[]),...c.parts.filter(id=>!['panel','drawer','double','triple','cabinet','door'].includes(id)).map(id=>[id,accessories.find(a=>a.id===id).name[lang]]),['feet',mobilityOptions.find(m=>m.id===mobilityOf(c)).name[lang]]].map(([id,label])=><button key={id} className={selected===id?'chosen':''} onClick={()=>B(selected===id?'':id)}>{label}</button>)}
 <button onClick={()=>B('')}>{t('Visão geral','Overview')}</button></div>
 {selected&&<div className="component-info"><b>{selected==='frame'?t('Estrutura metálica','Steel frame'):selected==='top'?tops[c.top].name[lang]:selected==='feet'?mobilityOptions.find(m=>m.id===mobilityOf(c)).name[lang]:selected==='cabinet'?t('Armário','Cabinet'):selected==='drawer'?t('Gaveteiro','Drawer unit'):accessories.find(a=>a.id===selected)?.name[lang]||selected}</b><p>{selected==='top'?c.w+' × '+c.d+' × '+c.thick+' mm':selected==='panel'?c.w+' × '+c.panelHeight+' mm':t('Componente da configuração atual. Consulte as opções nos controles ao lado.','Component in the current configuration. See available options in the controls.')}</p></div>}
 </div><div className="config-controls"><h3>{t('Personalização','Customization')}</h3><label>{t('Modelo','Model')}<select value={c.model} onChange={e=>model(+e.target.value)}>{models.map((m,i)=><option value={i} key={i}>{m.name[lang]}</option>)}</select></label>
 <label>{t('Unidade','Unit')}<select value={unit} onChange={e=>U(e.target.value)}><option>mm</option><option>cm</option><option>in</option></select></label>
 {['w','d','h'].map((k,i)=><div className="dimension" key={k}><label>{[t('Largura','Width'),t('Profundidade','Depth'),t('Altura','Height')][i]} <span>{display(c[k])} {unit}</span></label><input type="range" min={models[c.model].min[i]} max={models[c.model].max[i]} step="10" value={c[k]} onChange={e=>change({[k]:+e.target.value})}/><div className="number"><button onClick={()=>change({[k]:c[k]-10})}>−</button><input key={k+unit+c[k]} type="number" defaultValue={display(c[k])} onBlur={e=>dimension(k,e.target.value)} onKeyDown={e=>{if(e.key==='Enter')e.target.blur()}}/><button onClick={()=>change({[k]:c[k]+10})}>+</button></div></div>)}
 <label>{t('Tampo','Worktop')}<select value={c.top} onChange={e=>change({top:+e.target.value})}>{tops.map((x,i)=><option key={i} value={i}>{x.name[lang]}</option>)}</select></label>
 <label>{t('Espessura','Thickness')}<select value={c.thick} onChange={e=>change({thick:+e.target.value})}>{[30,40,50,60].map(x=><option key={x} value={x}>{x} mm</option>)}</select></label>
 <label>{t('Altura do painel','Panel height')}<select value={c.panelHeight} onChange={e=>change({panelHeight:+e.target.value})}>{[300,400,500,600,700,800,900].map(x=><option key={x} value={x}>{x} mm</option>)}</select></label>
 <p className="mono">{colors[c.finish]} · FJ-F{String(c.finish+1).padStart(2,'0')}</p><div className="swatches">{finishes.map((x,i)=><button key={x} title={colors[i]} aria-label={colors[i]} aria-pressed={c.finish===i} style={{background:x}} className={c.finish===i?'selected':''} onClick={()=>change({finish:i})}/>)}</div>
 <details><summary>{t('Acabamentos por componente','Component finishes')}</summary>
 {[['drawer',t('Gaveteiro','Drawers')],['cabinet',t('Armário lateral','Side cabinet')],['door',t('Armário com porta','Door cabinet')],['panel',t('Painel','Panel')],['shelf',t('Prateleira','Shelf')],['upper',t('Prateleira superior','Upper shelf')],['tools',t('Suporte de ferramentas','Tool rack')],['handle',t('Alça lateral','Side handle')]].filter(([id])=>c.parts.includes(id)||(id==='drawer'&&c.parts.some(x=>['double','triple'].includes(x)))).map(([id,label])=><label key={id}>{label}<select value={c.partFinishes?.[id]??-1} onChange={e=>{let f={...c.partFinishes};if(+e.target.value<0)delete f[id];else f[id]=+e.target.value;change({partFinishes:f})}}><option value="-1">{t('Herdar estrutura','Match frame')}</option>{colors.map((name,i)=><option key={i} value={i}>{name}</option>)}</select></label>)}</details>
 <label>{t('Lado dos módulos','Module side')}<select value={c.side} onChange={e=>change({side:e.target.value})}><option value="left">{t('Esquerdo','Left')}</option><option value="right">{t('Direito','Right')}</option></select></label>
 <label>{t('Mobilidade','Mobility')}<select value={mobilityOf(c)} onChange={e=>change({mobility:e.target.value})}>{mobilityOptions.map(m=><option key={m.id} value={m.id}>{m.name[lang]}</option>)}</select></label>
 <details><summary>{t('Acessórios','Accessories')} ({c.parts.length})</summary><div className="parts">{accessories.map(a=><label key={a.id}><input type="checkbox" checked={c.parts.includes(a.id)} onChange={()=>part(a.id)}/>{a.name[lang]} <small>+{fmt(a.cost,lang)}</small></label>)}</div>{c.parts.filter(id=>repeatable.includes(id)).map(id=><div className="part-option" key={id}><b>{accessories.find(a=>a.id===id).name[lang]}</b><label>{t('Quantidade','Quantity')}<select value={quantityOf(c,id)} onChange={e=>partOption(id,{qty:+e.target.value})}>{[1,2,3,4].map(n=><option key={n}>{n}</option>)}</select></label><label>{t('Lado','Side')}<select value={sideOf(c,id)} onChange={e=>partOption(id,{side:e.target.value})}><option value="left">{t('Esquerdo','Left')}</option><option value="right">{t('Direito','Right')}</option></select></label></div>)}</details>
 <label>{t('Quantidade','Quantity')}<input type="number" min="1" max="100" value={c.qty} onChange={e=>{let n=+e.target.value;if(n>=1&&n<=100)change({qty:n})}}/></label>
 <div className="price"><span>{t('Investimento estimado','Estimated investment')}</span><strong>{fmt(p.total,lang)}</strong><small>{fmt(p.unit,lang)} / {t('unidade','unit')}</small></div>
 <details><summary>{t('Detalhar valores','Price breakdown')}</summary>{p.lines.map(([k,v],i)=><div className="cost" key={i}><span>{accessories.find(a=>a.id===k)?.name[lang]||(k.startsWith('finish:')?t('Acabamento','Finish')+' · '+k.slice(7):null)||({mobility:t('Mobilidade','Mobility'),base:t('Base','Base'),width:t('Largura','Width'),depth:t('Profundidade','Depth'),height:t('Altura','Height'),top:t('Tampo','Top'),finish:t('Acabamento','Finish'),thick:t('Espessura','Thickness')})[k]}</span><span>{fmt(v,lang)}</span></div>)}<div className="cost">{t('Desconto','Discount')} {fmt(p.discount,lang)}</div></details>
 <button className="text-btn" onClick={()=>{if(window.confirm(t('Restaurar a configuração inicial deste modelo?','Restore this model’s default configuration?'))){C(defaults(c.model));B('');E(0);O(false);V('perspective')}}}>{t('Restaurar configuração inicial','Restore default configuration')}</button>
 <button className="btn dark full" onClick={pdf}>{t('Gerar proposta PDF','Generate PDF')}</button></div></div>
 <div className="save-panel"><h3>{t('Configurações e comparação','Configurations and comparison')}</h3><div className="actions"><input placeholder={t('Nome da configuração','Configuration name')} value={saveName} onChange={e=>Z(e.target.value)}/><button className="btn dark" onClick={save}>{t('Salvar','Save')}</button><button onClick={addCompare}>{t('Comparar','Compare')}</button><button onClick={share}>{t('Copiar link','Copy link')}</button><button onClick={dbSave}>{t('Salvar na nuvem','Save to cloud')}</button><button onClick={exportConfig}>{t('Exportar','Export')}</button><button onClick={()=>fileRef.current.click()}>{t('Importar','Import')}</button><input hidden ref={fileRef} type="file" accept=".json" onChange={importConfig}/></div>
 <div className="saved-grid">{saved.map(x=><article key={x.id}><b>{x.name}</b><p>{fmt(price(x.config).total,lang)}</p><button onClick={()=>C(x.config)}>{t('Restaurar','Restore')}</button><button onClick={()=>{if(saved.length<5)S([...saved,{...x,id:crypto.randomUUID(),name:x.name+' (2)'}]);else tell(t('Limite atingido','Limit reached'))}}>{t('Duplicar','Duplicate')}</button><button onClick={()=>S(saved.filter(y=>y.id!==x.id))}>{t('Excluir','Delete')}</button></article>)}</div>
 <div className="saved-grid">{compare.map((x,i)=><article key={i}><b>{models[x.model].name[lang]}</b><p>{x.w} × {x.d} × {x.h} mm</p><p>{tops[x.top].name[lang]} · {x.parts.length} {t('adicionais','extras')}</p><strong>{fmt(price(x).total,lang)}</strong><div><button onClick={()=>C(x)}>{t('Editar','Edit')}</button><button onClick={()=>Q([...compare,x].slice(0,3))}>{t('Duplicar','Duplicate')}</button><button onClick={()=>Q(compare.filter((_,j)=>i!==j))}>{t('Remover','Remove')}</button><button onClick={()=>{C(x);tell(t('Alternativa selecionada.','Alternative selected.'))}}>{t('Selecionar','Select')}</button></div></article>)}</div>
 {compare.length>0&&<button onClick={async()=>{try{let {comparison}=await import('../proposal.jsx');await comparison(compare,lang)}catch{tell(t('Falha ao gerar comparativo.','Comparison export failed.'))}}}>{t('PDF comparativo','Comparison PDF')}</button>}</div></section>
 <section className="section" id="aplicacoes"><div className="section-kicker">05 / {t('APLICAÇÕES','APPLICATIONS')}</div><div className="split"><h2>{t('Feita para o seu ambiente.','Built for your environment.')}</h2><p>{t('Explore aplicações e carregue uma configuração sugerida.','Explore applications and load a suggested configuration.')}</p></div>
 <div className="filters">{[['all',t('Todos','All')],['0',models[0].name[lang]],['1',models[1].name[lang]],['2',models[2].name[lang]]].map(([v,n])=><button key={v} className={filter===v?'chosen':''} onClick={()=>F(v)}>{n}</button>)}</div>
 <div className="gallery-grid">{appNames.map((n,i)=>{let m=applicationModels[i];return filter==='all'||+filter===m?<article key={i}><button className="image-button" onClick={()=>G(i)}><Picture file={'app-'+String(i).padStart(2,'0')} alt={n[lang]}/></button><h3>{n[lang]}</h3><p>{models[m].name[lang]}</p><p>{applicationDetails[i][lang]}</p><button className="text-btn" onClick={()=>{loadApplication(i);go()}}>{t('Carregar configuração','Load configuration')} ↗</button></article>:null})}</div></section>
 <section className="section process" id="processo"><div className="section-kicker">06 / {t('FABRICAÇÃO','MANUFACTURING')}</div><h2>{t('Do projeto à expedição.','From design to dispatch.')}</h2><div className="process-grid">{steps.map((s,i)=><article key={i}>{i<6&&<Picture file={'process-0'+i} alt={s[lang]}/>}<span className="mono">0{i+1}</span><h3>{s[lang]}</h3></article>)}</div></section>
 <section className="section faq"><div className="section-kicker">07 / FAQ</div><h2>{t('Perguntas frequentes.','Frequently asked questions.')}</h2>{[[t('Posso alterar as medidas?','Can I change dimensions?'),t('Sim. Cada modelo possui limites específicos de largura, profundidade e altura.','Yes. Each model has specific limits for width, depth and height.')],[t('O orçamento é definitivo?','Is the quote final?'),t('Os valores são estimativas e exigem validação comercial e técnica.','Prices are estimates and require commercial and technical validation.')],[t('Posso usar sem 3D?','Can I use it without 3D?'),t('Sim. Ative a visualização 2D e continue configurando e gerando a proposta.','Yes. Switch to 2D to continue configuring and generating proposals.')]].map(([q,a])=><details key={q}><summary>{q}</summary><p>{a}</p></details>)}</section>
 <section className="section contact" id="contato"><div><div className="section-kicker">08 / {t('CONTATO','CONTACT')}</div><h2>{t('Sua próxima bancada.','Your next workbench.')}</h2><p>{t('Revise a configuração e prepare uma solicitação. Nenhum dado é enviado a terceiros.','Review your configuration and prepare a request. No data is sent to third parties.')}</p><button className="btn outline" onClick={go}>{t('Revisar configuração','Review configuration')}</button></div>
 <form onSubmit={e=>{e.preventDefault();J(true);R(true)}}>{[['name','Nome','Name'],['company','Empresa','Company'],['email','E-mail','Email'],['phone','Telefone','Phone'],['city','Cidade','City'],['state','Estado','State'],['segment','Segmento','Industry'],['deadline','Prazo desejado','Desired timeline']].map(([k,a,b])=><label key={k}>{t(a,b)}<input type={k==='email'?'email':k==='phone'?'tel':'text'} required={['name','email'].includes(k)} value={form[k]} onChange={e=>Y({...form,[k]:e.target.value})}/></label>)}
 <label>{t('Preferência de contato','Contact preference')}<select value={form.preference} onChange={e=>Y({...form,preference:e.target.value})}><option value="email">E-mail</option><option value="phone">{t('Telefone','Phone')}</option><option value="whatsapp">WhatsApp</option></select></label>
 <label>{t('Observações','Notes')}<textarea value={form.notes} onChange={e=>Y({...form,notes:e.target.value})}/></label>
 <button className="btn acid" type="submit">{t('Revisar solicitação','Review request')}</button>
 {contact&&<div className="review"><b>{t('Solicitação preparada','Request prepared')}</b><p>{form.name} · {models[c.model].name[lang]} · {c.qty} · {fmt(p.total,lang)}</p><button type="button" onClick={pdf}>{t('Baixar PDF','Download PDF')}</button><button type="button" onClick={async()=>{let msg=[form.name,form.company,form.email,form.phone,models[c.model].name[lang],c.w+' × '+c.d+' × '+c.h+' mm',fmt(p.total,lang),form.notes].join('\n');try{await navigator.clipboard.writeText(msg);tell(t('Resumo copiado.','Summary copied.'))}catch{window.prompt('Resumo',msg)}}}>{t('Copiar mensagem comercial','Copy commercial message')}</button><button type="button" onClick={async()=>{let msg=[form.name,models[c.model].name[lang],fmt(p.total,lang)].join(' · ');try{await navigator.clipboard.writeText(msg);tell(t('Mensagem pronta para colar no WhatsApp.','Message copied for WhatsApp.'))}catch{window.prompt('WhatsApp',msg)}}}>{t('Preparar WhatsApp','Prepare WhatsApp')}</button></div>}
 </form></section>
 </main>
 <footer><a className="brand" href="#inicio"><Mark/></a><span><small>DEMO</small> · <a href={lang?'/en/privacidade/':'/privacidade/'}>{t('Privacidade','Privacy')}</a></span><strong>Desenvolvido por LMX Soluções Digitais/Segundo Almeida</strong></footer>
 {notice&&<div className="toast" role="status">{notice}</div>}
 {modelViews!==null&&<div className="modal" role="dialog" aria-modal="true" aria-label={models[modelViews].name[lang]} onKeyDown={e=>{if(e.key==='Escape')ModelViews(null)}} onClick={()=>ModelViews(null)}><div onClick={e=>e.stopPropagation()}><h3>{models[modelViews].name[lang]}</h3><a href={(lang?'/en':'')+'/produtos/'+models[modelViews].id+'/'}>{t('Ficha técnica','Technical details')} ↗</a><button autoFocus onClick={()=>ModelViews(null)}>{t('Fechar','Close')} ×</button><div className="angle-grid">{[0,1,2,3].map((row)=><figure key={row}><Picture file={'model-'+String(row*3+modelViews).padStart(2,'0')} alt={models[modelViews].name[lang]}/><figcaption>{[t('Perspectiva','Perspective'),t('Frente','Front'),t('Lado','Side'),t('Superior','Top')][row]}</figcaption></figure>)}</div><button onClick={()=>{model(modelViews);ModelViews(null);go()}}>{t('Configurar','Configure')}</button></div></div>}
 {pending&&<div className="modal" role="dialog" aria-modal="true" aria-label={t('Resolver incompatibilidade','Resolve incompatibility')} onKeyDown={e=>{if(e.key==='Escape')P(null)}}><div><h3>{t('Configuração incompatível','Incompatible configuration')}</h3><p>{t('Os módulos selecionados exigem mais largura. Escolha uma alternativa compatível.','The selected modules require more width. Choose a compatible alternative.')}</p>{pending.map((o,i)=><button autoFocus={i===0} key={i} onClick={()=>{C(o.config);P(null)}}>{o.label}</button>)}<button onClick={()=>P(null)}>{t('Cancelar','Cancel')}</button></div></div>}
 {gallery!==null&&<div className="modal"  role="dialog" aria-modal="true" aria-label={appNames[gallery][lang]} onClick={()=>G(null)} onKeyDown={e=>{if(e.key==='Escape')G(null);if(e.key==='ArrowRight')G((gallery+1)%12);if(e.key==='ArrowLeft')G((gallery+11)%12)}}><div onClick={e=>e.stopPropagation()}><button autoFocus onClick={()=>G(null)}>{t('Fechar','Close')} ×</button><Picture file={'app-'+String(gallery).padStart(2,'0')} alt={appNames[gallery][lang]}/><h3>{appNames[gallery][lang]}</h3><p>{applicationDetails[gallery][lang]}</p><p>{models[applicationModels[gallery]].name[lang]}</p><button onClick={()=>G((gallery+11)%12)}>←</button><button onClick={()=>G((gallery+1)%12)}>→</button><button onClick={()=>{loadApplication(gallery);G(null);go()}}>{t('Configurar','Configure')}</button></div></div>}
 </>;
}
