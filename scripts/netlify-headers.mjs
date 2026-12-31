import {readdir,readFile,writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import {createHash} from 'node:crypto';
const root='build-web',hashes=new Set();
const hash=s=>'sha256-'+createHash('sha256').update(s).digest('base64');
async function walk(dir){
 for(let e of await readdir(dir,{withFileTypes:true})){
  let p=join(dir,e.name);if(e.isDirectory()){await walk(p);continue}
  if(p.endsWith('.js')||p.endsWith('.mjs')){hashes.add(hash(await readFile(p)));continue}
  if(!p.endsWith('.html'))continue;
  let html=await readFile(p,'utf8');
  let next=await Promise.all([...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)].map(async m=>{
   if(/type=["']application\/ld\+json["']/i.test(m[1]))return m[0];
   let src=m[1].match(/\bsrc=["']([^"']+)["']/i);
   if(src){let path=src[1].split('?')[0];if(!path.startsWith('/'))return m[0];let digest=hash(await readFile(join(root,path)));hashes.add(digest);return '<script'+m[1]+' integrity="'+digest+'" crossorigin="anonymous">'+m[2]+'</script>'}
   if(m[2])hashes.add(hash(m[2]));return m[0];
  }));
  let i=0;await writeFile(p,html.replace(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi,()=>next[i++]));
 }
}
await walk(root);
const policy="default-src 'self'; script-src 'strict-dynamic' "+[...hashes].map(x=>"'"+x+"'").join(' ')+"; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; connect-src 'self' https://forjura-api.treinador-jhonysmariani-941.workers.dev; worker-src 'self' blob:; object-src 'none'; base-uri 'self'; frame-ancestors 'none'";
await writeFile(join(root,'_headers'),'/*\n  Content-Security-Policy: '+policy+'\n  X-Content-Type-Options: nosniff\n  X-Frame-Options: DENY\n  Referrer-Policy: strict-origin-when-cross-origin\n  Permissions-Policy: camera=(), microphone=(), geolocation=()\n');
