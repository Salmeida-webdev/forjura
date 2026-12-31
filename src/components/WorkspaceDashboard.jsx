import React,{useMemo,useState} from 'react';
import Diagram from './Diagram.jsx';
import {models,price} from '../engine.js';

export default function WorkspaceDashboard({lang,user,rows,config,busy,loading,error,onSave,onRestore,onRemove,onClose,onLogout,onRetry,onEditCurrent}){
 const t=(a,b)=>lang?b:a;
 const [query,Q]=useState(''),[filter,F]=useState('all'),[selected,S]=useState(null);
 const money=n=>new Intl.NumberFormat(lang?'en-US':'pt-BR',{style:'currency',currency:'BRL'}).format(n/100);
 const totals=useMemo(()=>rows.reduce((a,r)=>{a[0]+=price(r.config).total;a[1][r.config.model]++;return a},[0,[0,0,0]]),[rows]);
 const visible=rows.filter(r=>(filter==='all'||r.config.model===Number(filter))&&
  (models[r.config.model].name.join(' ')+' '+r.id+' '+r.config.w+' '+r.config.d).toLowerCase().includes(query.trim().toLowerCase()));
 const current=visible.find(r=>r.id===selected);
 const date=n=>new Intl.DateTimeFormat(lang?'en-US':'pt-BR',{dateStyle:'short',timeStyle:'short'}).format(new Date(n*1000));
 return <div className="workbench-dashboard">
  <header className="dash-header">
   <div><span className="mono">FORJURA / {t('ÁREA DE TRABALHO','WORKSPACE')}</span><h2>{t('Painel de configurações','Configuration dashboard')}</h2>
    <p>{user.email} · {user.role==='admin'?t('Administrador','Administrator'):t('Comercial','Sales')}</p></div>
   <button onClick={onClose} aria-label={t('Fechar painel','Close dashboard')}>×</button>
  </header>
  <div className="dash-stats" aria-label={t('Resumo','Summary')}>
   <article><span>{t('Configurações salvas','Saved configurations')}</span><strong>{loading?'…':rows.length}</strong></article>
   <article><span>{t('Modelos utilizados','Models used')}</span><strong>{loading?'…':totals[1].filter(Boolean).length}<small> / {models.length}</small></strong></article>
   <article><span>{t('Valor estimado acumulado','Total estimated value')}</span><strong>{loading?'…':money(totals[0])}</strong></article>
  </div>
  <div className="dash-current">
   <div className="dash-current-image"><Diagram config={config}/></div>
   <div><span className="mono">{t('CONFIGURAÇÃO ATUAL','CURRENT CONFIGURATION')}</span>
    <h3>{models[config.model].name[lang]}</h3><p>{config.w} × {config.d} × {config.h} mm · {money(price(config).total)}</p>
    <div className="actions"><button className="dash-primary" disabled={busy} onClick={onSave}>{busy?t('Salvando…','Saving…'):t('Salvar configuração atual','Save current configuration')}</button>
    <button onClick={onEditCurrent}>{t('Voltar ao configurador','Open configurator')}</button></div></div>
  </div>
  <div className="dash-content">
   <aside className="dash-distribution"><h3>{t('Por modelo','By model')}</h3>
    {models.map((m,i)=><button key={m.id} className={filter===String(i)?'dash-active':''} onClick={()=>{F(filter===String(i)?'all':String(i));S(null)}}>
     <span>{m.name[lang]} <b>{totals[1][i]}</b></span><i><em style={{width:(rows.length?totals[1][i]/rows.length*100:0)+'%'}}/></i>
    </button>)}
    <button onClick={()=>{F('all');Q('');S(null)}}>{t('Limpar filtros','Clear filters')}</button>
   </aside>
   <section className="dash-records"><div className="dash-record-head"><h3>{t('Configurações na nuvem','Cloud configurations')}</h3>
    <button onClick={onRetry} disabled={loading}>{t('Atualizar','Refresh')}</button></div>
    <label>{t('Buscar configuração','Search configurations')}<input value={query} onChange={e=>{Q(e.target.value);S(null)}} placeholder={t('Modelo, medida ou código','Model, dimension or ID')}/></label>
    <label>{t('Filtrar por modelo','Filter by model')}<select value={filter} onChange={e=>{F(e.target.value);S(null)}}>
     <option value="all">{t('Todos os modelos','All models')}</option>{models.map((m,i)=><option key={m.id} value={i}>{m.name[lang]}</option>)}
    </select></label>
    {loading?<p role="status">{t('Carregando configurações…','Loading configurations…')}</p>:
     !rows.length?<p className="dash-empty">{t('Nenhuma configuração salva. Salve a configuração atual para começar.','No saved configurations. Save the current configuration to get started.')}</p>:
     !visible.length?<p className="dash-empty">{t('Nenhum resultado para estes filtros.','No results for these filters.')}</p>:
     <div className="dash-cards">{visible.map(r=><article key={r.id} className={selected===r.id?'dash-selected':''}>
      <button className="dash-card-select" onClick={()=>S(selected===r.id?null:r.id)} aria-expanded={selected===r.id}>
       <b>{models[r.config.model].name[lang]}</b><span>{r.config.w} × {r.config.d} × {r.config.h} mm</span><strong>{money(price(r.config).total)}</strong><small>{date(r.createdAt)}</small>
      </button>
     </article>)}</div>}
    {current&&<div className="dash-detail"><Diagram config={current.config}/><div className="actions">
     <button className="dash-primary" disabled={busy} onClick={()=>onRestore(current.id)}>{t('Restaurar no configurador','Restore in configurator')}</button>
     <button disabled={busy} onClick={()=>onRemove(current.id)}>{t('Excluir','Delete')}</button>
    </div></div>}
   </section>
  </div>
  {error&&<p className="dash-error" role="alert">{error}</p>}
  <footer className="dash-footer"><span className="mono">DEMO · {t('Espaço isolado','Isolated workspace')}</span>
   <button onClick={onLogout}>{t('Trocar perfil / sair','Switch profile / sign out')}</button></footer>
 </div>;
}
