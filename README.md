# Forjura

Catálogo industrial demonstrativo da LMX Soluções Digitais. Inclui configurador 3D e 2D, propostas PDF, comparação, aplicações e interface em português e inglês.

## Desenvolvimento

Use Node.js 24. Execute `npm ci`, `npm test`, `npm run build` e `npm run validate`. Para desenvolvimento visual, use `npm run dev`.

A publicação usa Netlify. A API em `cloudflare/api.js` roda no Cloudflare Worker e utiliza o D1 `forjura-production` da conta indicada. O esquema e os perfis demonstrativos estão em `cloudflare/schema.sql`. O frontend acessa o Worker com CORS limitado aos domínios de produção. O build gera hashes CSP em `_headers`.

## Acesso demonstrativo

Selecione Administrador ou Comercial no painel para preencher os dados de acesso. Cada navegador recebe um espaço isolado. O administrador vê os registros do próprio espaço e o comercial vê os próprios registros. As credenciais demonstrativas são públicas e não devem ser usadas para dados reais. A sessão expira em uma hora e o espaço fica disponível por sete dias. Links de configuração codificados funcionam sem login. Referências de nuvem exigem sessão no espaço de origem.

## Modelos e dados

Os GLBs de referência estão em `public/models/`. A cena interativa é paramétrica. Para regenerar os modelos com Blender 4.x, execute `blender -b -t 2 -P modeling/export.py -- public/models`.

Os dados de contato do formulário são processados localmente. A API guarda configurações e sessões no D1. Tokens de sessão e de espaço são armazenados como hashes no banco. Os preços são demonstrativos e recalculados pelo catálogo. Os arquivos legados do Sites permanecem para histórico e não participam do build Netlify.
