import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {defaults,validate,price,encode,decode,fromApplication,applicationModels,mobilityOf,quantityOf,sideOf} from '../src/engine.js';

test('1 · complete fixed workbench, exact example and quantity',()=>{
 const c={...defaults(0),top:1,finish:3,parts:['drawer'],qty:3};
 assert.equal(validate(c),null);
 assert.equal(price(c).unit,400000);assert.equal(price(c).total,1200000);
 assert.deepEqual(decode(encode(c)),c);
});
test('2 · compare and restore three independent models',()=>{
 let saved=[defaults(1),defaults(2),defaults(0)].map(c=>structuredClone(c));
 saved[1].parts.push('light');assert.equal(validate(saved[1]),null);
 for(let c of saved){let restored=decode(encode(c));assert.deepEqual(restored,c);assert.equal(price(restored).total,price(c).total)}
});
test('3 · incompatible dimensions are blocked until resolved',()=>{
 let c={...defaults(0),parts:['double']};
 assert.equal(validate(c),null);
 assert.equal(validate({...c,w:1200}),'width');
 let resolved={...c,w:1200,parts:['drawer']};assert.equal(validate(resolved),null);
 assert.equal(validate({...c,parts:['light']}),'panel');
 assert.equal(validate({...c,parts:['dividers']}),'dividers');
 assert.equal(validate({...defaults(1),parts:['cabinet']}),'cabinet');
});
test('4 · saved and shared configurations preserve all options',()=>{
 let c={...defaults(2),mobility:'braked',parts:['panel','hooks','drawer'],partOptions:{hooks:{qty:3,side:'left'}},partFinishes:{panel:4}};
 assert.equal(validate(c),null);
 let restored=decode(encode(JSON.parse(JSON.stringify(c))));
 assert.deepEqual(restored,c);assert.equal(quantityOf(restored,'hooks'),3);assert.equal(sideOf(restored,'hooks'),'left');
 assert.equal(price(restored).total,price(c).total);
 assert.equal(decode('eyJ2ZXJzaW9uIjo5OX0'),null);
});
test('5 · 2D-compatible configuration retains commercial options',()=>{
 for(let model=0;model<3;model++){
  let c={...defaults(model),top:3,finish:5,parts:['drawer','shelf'],qty:2,mobility:'leveling'};
  assert.equal(validate(c),null);assert.ok(price(c).total>0);assert.equal(mobilityOf(c),'leveling');
 }
});
test('6 · invalid inputs and boundary values never produce an accepted configuration',()=>{
 for(let model=0;model<3;model++){
  let c=defaults(model);
  for(let patch of [{w:-10},{d:0},{h:99999},{w:''},{qty:0},{qty:101},{top:99},{parts:['unknown']},{parts:['drawer','double']},{mobility:'unknown'},{partOptions:{hooks:{qty:5,side:'left'}}}]){
   assert.ok(validate({...c,...patch}),JSON.stringify(patch));
  }
 }
});
test('7 · language and unit presentation leave physical configuration unchanged',()=>{
 let c={...defaults(2),w:2130,d:910,h:930,top:2,qty:3},before=structuredClone(c);
 for(let locale of ['pt-BR','en-US']){
  let formatted=new Intl.NumberFormat(locale,{style:'currency',currency:'BRL'}).format(price(c).total/100);
  assert.ok(formatted.length);assert.ok((c.w/25.4).toFixed(2));assert.deepEqual(c,before);
 }
 assert.deepEqual(decode(encode(c)),c);
});
test('all twelve application configurations validate and retain their own model',()=>{
 for(let i=0;i<applicationModels.length;i++){let c=fromApplication(i);assert.equal(validate(c),null,'application '+i);assert.equal(c.model,applicationModels[i]);assert.ok(price(c).total>0)}
});
test('Blender reference GLB assets have valid binary glTF headers and meshes',async()=>{
 for(let id of ['fixed','mobile','station']){
  let b=await readFile(new URL('../public/models/'+id+'.glb',import.meta.url));
  assert.equal(b.toString('ascii',0,4),'glTF');assert.equal(b.readUInt32LE(4),2);assert.equal(b.readUInt32LE(8),b.length);
  let len=b.readUInt32LE(12),json=JSON.parse(b.toString('utf8',20,20+len));assert.ok(json.meshes.length>0);
 }
});
