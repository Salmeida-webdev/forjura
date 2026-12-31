import assert from 'node:assert/strict';
import {readFile,access,readdir} from 'node:fs/promises';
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
let map=html.match(/<script type="importmap">([\s\S]*?)<\/script>/);
assert.ok(map,'Missing module integrity map');
for(let [url,integrity] of Object.entries(JSON.parse(map[1]).integrity)){
 let bytes=await readFile('build-web'+url);
 let digest='sha256-'+createHash('sha256').update(bytes).digest('base64');
 assert.equal(digest,integrity,'Invalid integrity: '+url);
 assert.ok(headers.includes(digest),'Missing module CSP hash: '+url);
}
for(let file of await readdir('build-web/_astro')){
 if(!file.endsWith('.js'))continue;
 let digest='sha256-'+createHash('sha256').update(await readFile('build-web/_astro/'+file)).digest('base64');
 assert.ok(headers.includes(digest),'Missing chunk CSP hash: '+file);
}
console.log('Netlify artifacts and CSP validated');
