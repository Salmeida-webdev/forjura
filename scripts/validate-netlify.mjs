import assert from 'node:assert/strict';
import {readFile,access} from 'node:fs/promises';
import {createHash} from 'node:crypto';
let headers=await readFile('build-web/_headers','utf8');
assert.match(headers,/'strict-dynamic'/);assert.ok(!headers.includes("script-src 'unsafe-inline'"));
assert.match(headers,/workers\.dev/);
for(let file of ['index.html','en/index.html','privacidade/index.html','produtos/fixed/index.html','models/fixed.glb','models/mobile.glb','models/station.glb'])await access('build-web/'+file);
let html=await readFile('build-web/index.html','utf8');
for(let m of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)){
 if(/application\/ld\+json/.test(m[1])||!m[2])continue;
 let hash='sha256-'+createHash('sha256').update(m[2]).digest('base64');assert.ok(headers.includes(hash),'Missing script hash');
}
console.log('Netlify artifacts and CSP validated');
