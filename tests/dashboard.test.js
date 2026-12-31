import test from 'node:test';
import assert from 'node:assert/strict';
import {buildSync} from 'esbuild';
import {createRequire} from 'node:module';
import React from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {defaults} from '../src/engine.js';

const require=createRequire(import.meta.url);
const bundle=buildSync({entryPoints:[new URL('../src/components/WorkspaceDashboard.jsx',import.meta.url).pathname],
 bundle:true,platform:'node',format:'cjs',external:['react'],write:false}).outputFiles[0].text;
const moduleBox={exports:{}};
new Function('require','module','exports',bundle)(require,moduleBox,moduleBox.exports);
const Dashboard=moduleBox.exports.default;
const base={lang:0,user:{email:'comercial@forjura.demo',role:'commercial'},config:defaults(2),rows:[]};
const render=props=>renderToStaticMarkup(React.createElement(Dashboard,{...base,...props}));

test('workspace explains the empty state and offers saving the current configuration',()=>{
 const html=render({});
 assert.match(html,/Painel de configurações/);
 assert.match(html,/Nenhuma configuração salva/);
 assert.match(html,/Salvar configuração atual/);
 assert.match(html,/Voltar ao configurador/);
 assert.match(html,/<svg/);
});
test('workspace shows saved models and their available actions',()=>{
 const rows=[{id:'a',config:defaults(0),createdAt:1798675200},{id:'b',config:defaults(1),createdAt:1798675300}];
 const html=render({rows});
 assert.match(html,/dash-cards/);
 assert.match(html,/Bancada fixa/);
 assert.match(html,/Bancada móvel/);
 assert.match(html,/Buscar configuração/);
 assert.doesNotMatch(html,/Nenhuma configuração salva/);
});
test('loading and errors are exposed to assistive technology',()=>{
 const html=render({loading:true,error:'Falha de conexão'});
 assert.match(html,/role="status"/);
 assert.match(html,/role="alert"/);
});
