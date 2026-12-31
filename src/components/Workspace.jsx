import React,{useEffect,useImperativeHandle,useRef,useState} from 'react';
import {models,price,validate} from '../engine.js';
export const API='https://forjura-api.treinador-jhonysmariani-941.workers.dev';
const profiles=[
 {role:'admin',label:['Administrador','Administrator'],email:'admin@forjura.demo'},
 {role:'commercial',label:['Comercial','Sales'],email:'comercial@forjura.demo'}
];
const password='ForjuraDemo2026!';
function read(k){try{return sessionStorage.getItem(k)||''}catch{return ''}}
function write(k,v){try{v?sessionStorage.setItem(k,v):sessionStorage.removeItem(k)}catch{}}
async function request(path,{token,workspace,method='GET',data}={}){
 const headers={};if(token)headers.Authorization='Bearer '+token;if(workspace)headers['X-Workspace']=workspace;
 if(data!==undefined)headers['Content-Type']='application/json';
 const r=await fetch(API+path,{method,headers,body:data===undefined?undefined:JSON.stringify(data),credentials:'omit'});
 const result=await r.json();if(!r.ok)throw Error(r.status===401?'auth':r.status===429?'rate':'request');return result;
}
export default function Workspace({ref,lang,config,onLoad,notify}){
 const t=(a,b)=>lang?b:a,dialog=useRef(null),pending=useRef(''),[open,setOpen]=useState(false),[user,setUser]=useState(null),[profile,P]=useState(0),[email,E]=useState(''),[pass,S]=useState(''),[rows,R]=useState([]),[busy,B]=useState(false),[error,F]=useState('');
 const token=()=>read('fj-session');
 async function call(path,opts={}){return request(path,{token:token(),...opts})}
 async function list(){let r=await call('/api/snapshots');R(r)}
 function choose(i){P(i);E(profiles[i].email);S(password);F('')}
 function show(action=''){pending.current=action;F('');setOpen(true)}
 useImperativeHandle(ref,()=>({open:()=>show(),save:()=>save(),restore:id=>restore(id)}));
 useEffect(()=>{if(!open)return;let el=dialog.current;if(el&&!el.open)el.showModal();return()=>{if(el?.open)el.close()}},[open]);
 useEffect(()=>{if(!token())return;call('/api/me').then(setUser).catch(()=>{write('fj-session','');setUser(null)})},[]);
 useEffect(()=>{if(open&&user)list().catch(()=>F(t('Sessão indisponível. Entre novamente.','Session unavailable. Sign in again.')))},[open,user]);
 async function save(){
  if(!token()){show('save');return}
  B(true);try{await call('/api/snapshots',{method:'POST',data:config});notify(t('Configuração salva no D1.','Configuration saved to D1.'));show();await list()}
  catch{show('save');F(t('Não foi possível salvar. Entre novamente.','Could not save. Sign in again.'))}finally{B(false)}
 }
 async function restore(id){
  if(!token()){show('ref:'+id);return}
  try{let c=await call('/api/snapshots/'+id);if(validate(c))throw 0;onLoad(c);setOpen(false);notify(t('Configuração recuperada.','Configuration restored.'))}
  catch{show();F(t('Referência indisponível neste espaço.','Reference unavailable in this workspace.'))}
 }
 async function login(e){
  e.preventDefault();B(true);F('');
  try{
   let r=await request('/api/login',{method:'POST',workspace:read('fj-workspace'),data:{email,password:pass}});
   write('fj-session',r.token);write('fj-workspace',r.workspaceToken);setUser(r.user);
   let action=pending.current;pending.current='';R(await call('/api/snapshots'));
   if(action.startsWith('ref:'))await restore(action.slice(4));
   else if(action==='save'){await call('/api/snapshots',{method:'POST',data:config});R(await call('/api/snapshots'));notify(t('Configuração salva no D1.','Configuration saved to D1.'))}
  }catch(err){F(err.message==='rate'?t('Muitas tentativas. Aguarde um minuto.','Too many attempts. Wait one minute.'):t('Acesso indisponível ou credenciais inválidas.','Access unavailable or invalid credentials.'))}finally{B(false)}
 }
 async function logout(){try{await call('/api/logout',{method:'POST'})}catch{}write('fj-session','');setUser(null);R([]);E('');S('');F('')}
 async function remove(id){if(!confirm(t('Excluir esta configuração do espaço demonstrativo?','Delete this demo configuration?')))return;
  try{await call('/api/snapshots/'+id,{method:'DELETE'});await list()}catch{F(t('Falha ao excluir.','Delete failed.'))}}
 if(!open)return null;
 return <dialog ref={dialog} className="workspace-dialog" onClose={()=>setOpen(false)} onClick={e=>{if(e.target===dialog.current)setOpen(false)}}>
  <div className="workspace-head"><div><span className="mono">FORJURA / {t('ACESSO','ACCESS')}</span><h2>{user?t('Área de trabalho','Workspace'):t('Entrar no painel','Sign in')}</h2></div><button aria-label={t('Fechar','Close')} onClick={()=>setOpen(false)}>×</button></div>
  {!user?<form onSubmit={login}>
   <p>{t('Selecione um perfil para preencher os dados de demonstração.','Select a profile to fill the demo credentials.')}</p>
   <div className="filters">{profiles.map((p,i)=><button type="button" key={p.role} className={profile===i?'chosen':''} onClick={()=>choose(i)}>{p.label[lang]}</button>)}</div>
   <label>{t('E-mail','Email')}<input type="email" required autoComplete="username" value={email} onChange={e=>E(e.target.value)}/></label>
   <label>{t('Senha','Password')}<input type="password" required autoComplete="current-password" value={pass} onChange={e=>S(e.target.value)}/></label>
   <button className="btn acid" disabled={busy}>{busy?t('Entrando…','Signing in…'):t('Entrar','Sign in')}</button>
   <small>{t('Acesso demonstrativo. Cada navegador recebe um espaço isolado.','Demo access. Each browser receives an isolated workspace.')}</small>
  </form>:<>
   <p>{user.email} · {user.role==='admin'?t('Administrador','Administrator'):t('Comercial','Sales')}</p>
   <div className="actions"><button onClick={()=>save()} disabled={busy}>{t('Salvar configuração atual','Save current configuration')}</button><button onClick={logout}>{t('Trocar perfil / sair','Switch profile / sign out')}</button></div>
   <h3>{t('Configurações na Cloudflare','Cloudflare configurations')}</h3>
   {!rows.length&&<p>{t('Nenhuma configuração salva neste espaço.','No saved configurations in this workspace.')}</p>}
   <div className="workspace-list">{rows.map(r=><article key={r.id}><b>{models[r.config.model].name[lang]}</b><span>{r.config.w} × {r.config.d} × {r.config.h} mm</span>
    <strong>{new Intl.NumberFormat(lang?'en-US':'pt-BR',{style:'currency',currency:'BRL'}).format(price(r.config).total/100)}</strong>
    <div className="actions"><button onClick={()=>{onLoad(r.config);setOpen(false)}}>{t('Restaurar','Restore')}</button><button onClick={()=>remove(r.id)}>{t('Excluir','Delete')}</button></div></article>)}</div>
  </>}
  {error&&<p role="alert">{error}</p>}
  <small className="mono">DEMO</small>
 </dialog>
}
