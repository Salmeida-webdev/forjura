import {validate} from '../src/engine.js';
const origins=new Set(['https://forjura.netlify.app','https://forjuralmx.netlify.app']);
const enc=new TextEncoder();
const hex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');
const random=()=>hex(crypto.getRandomValues(new Uint8Array(32)));
const digest=async s=>hex(await crypto.subtle.digest('SHA-256',enc.encode(s)));
async function passwordHash(password,salt){
 const key=await crypto.subtle.importKey('raw',enc.encode(password),'PBKDF2',false,['deriveBits']);
 return hex(await crypto.subtle.deriveBits({name:'PBKDF2',salt:enc.encode(salt),iterations:100000,hash:'SHA-256'},key,256));
}
function equal(a,b){if(typeof a!=='string'||typeof b!=='string'||a.length!==b.length)return false;let v=0;for(let i=0;i<a.length;i++)v|=a.charCodeAt(i)^b.charCodeAt(i);return v===0}
async function body(req){
 if(!req.headers.get('content-type')?.includes('application/json'))throw Error('type');
 const reader=req.body?.getReader();if(!reader)throw Error('body');let chunks=[],n=0;
 for(;;){let {done,value}=await reader.read();if(done)break;n+=value.length;if(n>16000){await reader.cancel();throw Error('size')}chunks.push(value)}
 let bytes=new Uint8Array(n),i=0;for(let c of chunks){bytes.set(c,i);i+=c.length}return JSON.parse(new TextDecoder().decode(bytes));
}
export default {
 async fetch(req,env){
  let origin=req.headers.get('origin'),url=new URL(req.url),path=url.pathname;
  const headers={'Content-Type':'application/json','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Vary':'Origin'};
  if(origin&&origins.has(origin)){headers['Access-Control-Allow-Origin']=origin;headers['Access-Control-Allow-Headers']='Authorization, Content-Type, X-Workspace';headers['Access-Control-Allow-Methods']='GET, POST, DELETE, OPTIONS'}
  const json=(x,status=200)=>new Response(JSON.stringify(x),{status,headers});
  if(origin&&!origins.has(origin))return json({error:'Origin denied'},403);
  if(req.method==='OPTIONS')return new Response(null,{status:204,headers});
  if(path==='/api/health'&&req.method==='GET'){
   try{await env.DB.prepare('SELECT 1 AS ok').first();return json({ok:true,database:'D1'})}catch{return json({ok:false},503)}
  }
  if(!origin||!origins.has(origin))return json({error:'Origin required'},403);
  if(!env.DB)return json({error:'Database unavailable'},503);
  const db=env.DB,now=Math.floor(Date.now()/1000);
  try{
   if(path==='/api/login'&&req.method==='POST'){
    let b;try{b=await body(req)}catch{return json({error:'Invalid request'},400)}
    if(typeof b.email!=='string'||typeof b.password!=='string'||b.email.length>150||b.password.length>128)return json({error:'Invalid credentials'},401);
    let ip=req.headers.get('CF-Connecting-IP')||'unknown',key=await digest(ip+':login'),until=now+60;
    await db.prepare('INSERT INTO login_limits(key,attempts,expires_at) VALUES(?,1,?) ON CONFLICT(key) DO UPDATE SET attempts=CASE WHEN expires_at<=? THEN 1 ELSE attempts+1 END, expires_at=CASE WHEN expires_at<=? THEN excluded.expires_at ELSE expires_at END').bind(key,until,now,now).run();
    let lim=await db.prepare('SELECT attempts FROM login_limits WHERE key=?').bind(key).first();
    if(lim.attempts>30)return json({error:'Too many attempts'},429);
    let user=await db.prepare('SELECT * FROM demo_users WHERE email=?').bind(b.email.trim().toLowerCase()).first();
    let hash=await passwordHash(b.password,user?.salt||'00000000000000000000000000000000');
    if(!user||!equal(hash,user.password_hash))return json({error:'Invalid credentials'},401);
    let workspaceToken=req.headers.get('X-Workspace'),workspace;
    if(workspaceToken&&/^[a-f0-9]{64}$/.test(workspaceToken)){
     workspace=await db.prepare('SELECT id FROM workspaces WHERE token_hash=? AND created_at>?').bind(await digest(workspaceToken),now-604800).first();
    }
    if(!workspace){
     workspaceToken=random();workspace={id:crypto.randomUUID()};
     await db.prepare('INSERT INTO workspaces(id,token_hash,created_at) VALUES(?,?,?)').bind(workspace.id,await digest(workspaceToken),now).run();
    }
    let token=random();
    await db.prepare('INSERT INTO sessions(token_hash,workspace_id,user_id,expires_at) VALUES(?,?,?,?)').bind(await digest(token),workspace.id,user.id,now+3600).run();
    return json({token,workspaceToken,user:{email:user.email,role:user.role}});
   }
   let token=req.headers.get('Authorization')?.match(/^Bearer ([a-f0-9]{64})$/)?.[1];
   if(!token)return json({error:'Authentication required'},401);
   let tokenHash=await digest(token);
   let session=await db.prepare('SELECT s.workspace_id,s.user_id,u.email,u.role FROM sessions s JOIN demo_users u ON u.id=s.user_id JOIN workspaces w ON w.id=s.workspace_id WHERE s.token_hash=? AND s.expires_at>? AND w.created_at>?').bind(tokenHash,now,now-604800).first();
   if(!session)return json({error:'Session expired'},401);
   if(path==='/api/me'&&req.method==='GET')return json({email:session.email,role:session.role});
   if(path==='/api/logout'&&req.method==='POST'){await db.prepare('DELETE FROM sessions WHERE token_hash=?').bind(tokenHash).run();return json({ok:true})}
   const admin=session.role==='admin',wid=session.workspace_id,uid=session.user_id;
   if(path==='/api/snapshots'&&req.method==='GET'){
    let rows=await db.prepare('SELECT id,config,created_at,user_id FROM snapshots WHERE workspace_id=? AND (?=1 OR user_id=?) ORDER BY created_at DESC LIMIT 100').bind(wid,admin?1:0,uid).all();
    return json(rows.results.map(r=>({id:r.id,config:JSON.parse(r.config),createdAt:r.created_at,owner:r.user_id})));
   }
   if(path==='/api/snapshots'&&req.method==='POST'){
    let c;try{c=await body(req)}catch{return json({error:'Invalid request'},400)}
    if(validate(c))return json({error:'Invalid configuration'},400);
    let clean=Object.fromEntries(['version','model','w','d','h','thick','panelHeight','top','finish','parts','qty','side','partFinishes','mobility','partOptions'].map(k=>[k,c[k]]));
    let id=crypto.randomUUID();
    await db.prepare('INSERT INTO snapshots(id,workspace_id,user_id,config,created_at) VALUES(?,?,?,?,?)').bind(id,wid,uid,JSON.stringify(clean),now).run();
    return json({id},201);
   }
   let id=path.match(/^\/api\/snapshots\/([a-f0-9-]{36})$/)?.[1];
   if(id&&['GET','DELETE'].includes(req.method)){
    let row=await db.prepare('SELECT config FROM snapshots WHERE id=? AND workspace_id=? AND (?=1 OR user_id=?)').bind(id,wid,admin?1:0,uid).first();
    if(!row)return json({error:'Not found'},404);
    if(req.method==='GET')return json(JSON.parse(row.config));
    await db.prepare('DELETE FROM snapshots WHERE id=? AND workspace_id=? AND (?=1 OR user_id=?)').bind(id,wid,admin?1:0,uid).run();return json({ok:true});
   }
   return json({error:'Not found'},404);
  }catch{return json({error:'Service unavailable'},503)}
 }
};
