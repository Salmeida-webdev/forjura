import test from 'node:test';
import assert from 'node:assert/strict';
import {defaults,validate,price,presets,fromPreset,encode,decode} from '../src/engine.js';

test('all suggested configurations are valid and shareable',()=>{
 for(let i=0;i<presets.length;i++){let c=fromPreset(i);assert.equal(validate(c),null);assert.deepEqual(decode(encode(c)),c);assert.ok(Number.isSafeInteger(price(c).total))}
});
test('component finishes are validated and priced',()=>{
 let c=defaults(2);let changed={...c,partFinishes:{panel:4}};
 assert.equal(validate(changed),null);assert.equal(price(changed).unit-price(c).unit,6000);
 assert.equal(validate({...c,partFinishes:{panel:99}}),'finishes')
});
