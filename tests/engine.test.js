import test from 'node:test';
import assert from 'node:assert/strict';
import {defaults,validate,price,encode,decode} from '../src/engine.js';
test('all models valid and round trip',()=>{for(let i=0;i<3;i++){let c=defaults(i);assert.equal(validate(c),null);assert.deepEqual(decode(encode(c)),c)}});
test('reject incompatible and invalid values',()=>{let c=defaults();assert.equal(validate({...c,w:1200,parts:['double']}),'width');assert.equal(validate({...c,parts:['light']}),'panel');assert.ok(validate({...c,w:-10}));assert.ok(validate({...c,qty:0}));assert.equal(decode('garbage'),null)});
test('pricing in cents and discount',()=>{let c=defaults();let p=price({...c,qty:3});assert.equal(p.total,p.unit*3);assert.ok(price({...c,qty:10}).discount>0)});
