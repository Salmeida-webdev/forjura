import test from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import api from '../cloudflare/api.js';
import {defaults} from '../src/engine.js';
function database(){
 const db=new DatabaseSync(':memory:');db.exec(readFileSync(new URL('../cloudflare/schema.sql',import.meta.url),'utf8'));
 function wrap(sql,args){return {async run(){return db.prepare(sql).run(...args)},async first(){return db.prepare(sql).get(...args)??null},async all(){return {results:db.prepare(sql).all(...args)}}}}
 return {prepare(sql){return {bind(...args){return wrap(sql,args)},...wrap(sql,[])}}};
}
test('isolated workspaces, role permissions, session revocation and origin validation',async()=>{
 const env={DB:database()},origin='https://forjura.netlify.app';
 async function req(path,{method='GET',token,workspace,data,orig=origin}={}){
  let h={origin:orig};if(token)h.Authorization='Bearer '+token;if(workspace)h['X-Workspace']=workspace;
  if(data!==undefined)h['content-type']='application/json';
  return api.fetch(new Request('https://api.test'+path,{method,headers:h,body:data===undefined?undefined:JSON.stringify(data)}),env);
 }
 async function login(email,workspace){let r=await req('/api/login',{method:'POST',workspace,data:{email,password:'ForjuraDemo2026!'}});assert.equal(r.status,200);return r.json()}
 assert.equal((await req('/api/snapshots')).status,401);
 assert.equal((await req('/api/login',{method:'POST',orig:'https://evil.test',data:{}})).status,403);
 let admin=await login('admin@forjura.demo'),sales=await login('comercial@forjura.demo',admin.workspaceToken),other=await login('admin@forjura.demo');
 let c=defaults(2),saved=await req('/api/snapshots',{method:'POST',token:sales.token,data:c});assert.equal(saved.status,201);
 let {id}=await saved.json();
 assert.equal((await req('/api/snapshots/'+id,{token:other.token})).status,404);
 assert.equal((await req('/api/snapshots/'+id,{token:admin.token})).status,200);
 assert.equal((await req('/api/snapshots/'+id,{token:sales.token})).status,200);
 assert.equal((await req('/api/snapshots',{method:'POST',token:sales.token,data:{...c,w:-1}})).status,400);
 assert.equal((await req('/api/logout',{method:'POST',token:sales.token})).status,200);
 assert.equal((await req('/api/snapshots',{token:sales.token})).status,401);
 assert.equal((await req('/api/snapshots/'+id,{method:'DELETE',token:admin.token})).status,200);
 assert.equal((await req('/api/snapshots/'+id,{token:admin.token})).status,404);
});
