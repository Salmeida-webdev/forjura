export const models=[
 {id:'fixed',name:['Bancada fixa','Fixed workbench'],base:240000,min:[1000,600,750],max:[2500,1000,1000],defaults:[1800,800,900]},
 {id:'mobile',name:['Bancada móvel','Mobile workbench'],base:290000,min:[1000,600,800],max:[1800,900,1000],defaults:[1400,700,900]},
 {id:'station',name:['Estação modular','Modular station'],base:420000,min:[1500,700,750],max:[3000,1200,1100],defaults:[2000,900,900]}
];
export const tops=[
 {name:['Madeira natural','Natural wood'],color:'#a87649',cost:0},
 {name:['Madeira laminada','Laminated wood'],color:'#725037',cost:25000},
 {name:['Aço inoxidável','Stainless steel'],color:'#aebec3',cost:49000},
 {name:['Borracha técnica','Technical rubber'],color:'#34383b',cost:32000},
 {name:['Superfície técnica','Technical surface'],color:'#718480',cost:39000}
];
export const finishes=['#103b46','#303840','#aebec3','#687d42','#a66d4f','#d7f238','#eaf2f2','#466b82'];
export const accessories=[
 {id:'drawer',name:['Gaveteiro simples','Single drawer'],cost:48000},
 {id:'double',name:['Gaveteiro duplo','Double drawer'],cost:78000},
 {id:'triple',name:['Gaveteiro triplo','Triple drawer'],cost:98000},
 {id:'cabinet',name:['Armário lateral','Side cabinet'],cost:110000},
 {id:'shelf',name:['Prateleira inferior','Lower shelf'],cost:18000},
 {id:'upper',name:['Prateleira superior','Upper shelf'],cost:22000,needs:'panel'},
 {id:'panel',name:['Painel perfurado','Pegboard'],cost:36000},
 {id:'hooks',name:['Ganchos','Hooks'],cost:9000,needs:'panel'},
 {id:'tools',name:['Suporte de ferramentas','Tool rack'],cost:14000,needs:'panel'},
 {id:'monitor',name:['Suporte de monitor','Monitor arm'],cost:22000,needs:'panel'},
 {id:'cable',name:['Canaleta de cabos','Cable tray'],cost:11000},
 {id:'light',name:['Iluminação superior','Overhead light'],cost:26000,needs:'panel'},
 {id:'handle',name:['Alça lateral','Side handle'],cost:8000},
 {id:'door',name:['Armário com porta','Door cabinet'],cost:105000},
 {id:'organizer',name:['Compartimento organizador','Organizer compartment'],cost:16000},
 {id:'sideSupport',name:['Suporte lateral','Side support'],cost:12000},
 {id:'dividers',name:['Divisórias','Dividers'],cost:7000},
 {id:'lightBar',name:['Barra de iluminação','Light bar'],cost:18000,needs:'panel'},
 {id:'taskLight',name:['Iluminação direcionada','Task light'],cost:15000,needs:'panel'}
];
export const mobilityOptions=[
 {id:'fixed',name:['Pés fixos','Fixed feet'],cost:0},
 {id:'leveling',name:['Pés niveladores','Leveling feet'],cost:12000},
 {id:'casters',name:['Rodízios','Casters'],cost:26000},
 {id:'braked',name:['Rodízios com trava','Locking casters'],cost:39000}
];
export const repeatable=['hooks','tools','handle','dividers','sideSupport','organizer','taskLight'];
export const mobilityOf=c=>c.mobility??(c.model===1?'casters':'fixed');
export const quantityOf=(c,id)=>c.partOptions?.[id]?.qty??1;
export const sideOf=(c,id)=>c.partOptions?.[id]?.side??c.side;
export function defaults(model=0){return {version:1,model,w:models[model].defaults[0],d:models[model].defaults[1],h:models[model].defaults[2],thick:40,panelHeight:600,top:0,finish:0,parts:model===2?['panel','drawer','upper','tools','cable']:[],partFinishes:{},qty:1,side:'right'}}
export function validate(c){
 if(!c||c.version!==1||!Number.isInteger(c.model)||!models[c.model])return 'model';
 const m=models[c.model];
 for(const [i,k] of ['w','d','h'].entries())if(!Number.isInteger(c[k])||c[k]<m.min[i]||c[k]>m.max[i]||c[k]%10!==0)return k;
 if(![30,40,50,60].includes(c.thick)||!Number.isInteger(c.panelHeight)||c.panelHeight<300||c.panelHeight>900||c.panelHeight%50||!tops[c.top]||!Number.isInteger(c.top)||!Number.isInteger(c.finish)||!finishes[c.finish]||!Number.isInteger(c.qty)||c.qty<1||c.qty>100||!['left','right'].includes(c.side)||!Array.isArray(c.parts)||new Set(c.parts).size!==c.parts.length)return 'options';
 if(!mobilityOptions.some(x=>x.id===mobilityOf(c)))return 'mobility';
 if(c.partOptions!==undefined&&(!c.partOptions||typeof c.partOptions!=='object'||Array.isArray(c.partOptions)||Object.entries(c.partOptions).some(([k,v])=>!c.parts.includes(k)||!repeatable.includes(k)||!v||!Number.isInteger(v.qty)||v.qty<1||v.qty>4||!['left','right'].includes(v.side))))return 'partOptions';
 if(c.partFinishes!==undefined&&(!c.partFinishes||typeof c.partFinishes!=='object'||Array.isArray(c.partFinishes)||Object.entries(c.partFinishes).some(([k,v])=>!['drawer','cabinet','door','panel','shelf','upper','tools','handle','hooks','monitor','cable','light','lightBar','taskLight','sideSupport','organizer','dividers'].includes(k)||!Number.isInteger(v)||!finishes[v])))return 'finishes';
 if(c.parts.some(p=>!accessories.some(a=>a.id===p)))return 'parts';
 if(c.parts.filter(p=>['drawer','double','triple'].includes(p)).length>1)return 'drawer';
 if(c.parts.includes('double')&&c.w<1600||c.parts.includes('triple')&&c.w<1900)return 'width';
 if(c.parts.some(p=>accessories.find(a=>a.id===p)?.needs&&!c.parts.includes('panel')))return 'panel';
 if(c.parts.includes('cabinet')&&c.parts.includes('door'))return 'cabinet';
 if(c.model===1&&c.parts.some(p=>['cabinet','door'].includes(p)))return 'cabinet';
 if(c.parts.some(p=>['cabinet','door'].includes(p))&&c.parts.some(p=>['drawer','double','triple'].includes(p))&&c.w<1400)return 'width';
 if(c.parts.includes('dividers')&&!c.parts.some(p=>['drawer','double','triple','organizer'].includes(p)))return 'dividers';
 return null;
}
export function price(c){
 const m=models[c.model];let lines=[['base',m.base],['width',Math.round((c.w-m.min[0])*60)],['depth',Math.round((c.d-m.min[1])*45)],['height',Math.round((c.h-m.min[2])*80)],['top',tops[c.top].cost],['finish',c.finish>2?18000:0],['thick',Math.max(0,c.thick-40)*450]];
 for(const [k,v] of Object.entries(c.partFinishes||{}))if(v>2&&((k==='drawer'&&c.parts.some(p=>['drawer','double','triple'].includes(p)))||c.parts.includes(k)))lines.push(['finish:'+k,6000]);
 const mob=mobilityOptions.find(x=>x.id===mobilityOf(c));
 const baseMob=c.model===1?'casters':'fixed';
 const baseMobCost=mobilityOptions.find(x=>x.id===baseMob).cost;
 if(mob.cost!==baseMobCost)lines.push(['mobility',mob.cost-baseMobCost]);
 for(const id of c.parts)lines.push([id,accessories.find(a=>a.id===id).cost*quantityOf(c,id)]);
 const unit=lines.reduce((s,x)=>s+x[1],0),subtotal=unit*c.qty,discount=c.qty>=10?Math.round(subtotal*.05):0;
 return {lines,unit,subtotal,discount,total:subtotal-discount};
}
export function decode(s){try{const c=JSON.parse(decodeURIComponent(escape(atob(s))));return validate(c)?null:c}catch{return null}}
export function encode(c){return btoa(unescape(encodeURIComponent(JSON.stringify(c)))).replace(/=+$/,'')}

export const presets=[
 {name:['Oficina de manutenção','Maintenance workshop'],model:0,options:{w:2000,top:0,parts:['drawer','shelf']}},
 {name:['Centro automotivo','Automotive center'],model:1,options:{top:2,parts:['drawer','handle']}},
 {name:['Laboratório de eletrônica','Electronics laboratory'],model:2,options:{top:4,parts:['panel','drawer','monitor','light','cable']}},
 {name:['Montagem industrial','Industrial assembly'],model:0,options:{w:2300,top:2,parts:['double','shelf']}},
 {name:['Estação de inspeção','Inspection station'],model:2,options:{top:2,parts:['panel','upper','light','cabinet']}},
 {name:['Manutenção móvel','Mobile maintenance'],model:1,options:{top:1,parts:['drawer','handle','shelf']}}
];
export function fromPreset(i){let p=presets[i];return {...defaults(p.model),...p.options,parts:[...p.options.parts]}}

// Each gallery scene loads its own reproducible configuration.
export const applicationModels=[0,1,2,0,2,0,1,0,0,2,1,2];
const applicationOptions=[
 {w:2000,top:0,parts:['drawer','shelf']},
 {top:2,parts:['drawer','handle']},
 {top:4,parts:['panel','drawer','monitor','light','cable']},
 {w:2300,top:2,parts:['double','shelf']},
 {top:4,parts:['panel','tools','lightBar','drawer']},
 {w:1800,top:1,parts:['drawer','shelf','cable']},
 {top:2,parts:['drawer','handle'],mobility:'braked'},
 {w:2000,top:1,parts:['panel','hooks','shelf']},
 {w:2000,top:2,parts:['double','shelf']},
 {top:4,parts:['panel','upper','light','cabinet']},
 {top:1,parts:['drawer','handle','shelf'],mobility:'braked'},
 {parts:['panel','upper','tools','hooks']}
];
export function fromApplication(i){
 const opts=applicationOptions[i];return {...defaults(applicationModels[i]),...opts,parts:[...opts.parts]};
}
