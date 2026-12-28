# cupula-catalogo

Catálogo novo de funis. Backend próprio, banco próprio. Do visual antigo entram só CSS e layout. As páginas, o JavaScript e as APIs foram reescritos.

## O que já está no MVP

- WhatsApp EN e Instagram EN
- Peles LoveTrack Gram e Zap
- Vireon EN e Cash Club EN, com área de membros
- Um pixel e um domínio por funil, iguais para afiliado e produtor
- Área do afiliado: e-mail + senha; primeiro acesso com PPA + e-mail
- Painel admin em `/admin`: funis, pixel, token CAPI, afiliados, vendas e métricas
- Persistência de `ref`, `src`, UTMs e `fbclid` na jornada
- Checkout PerfectPay com `ref` e `src`
- `InitiateCheckout` no clique
- `Purchase` só depois do webhook aprovado

Domínio, pixel e token CAPI entram depois, nas variáveis de ambiente.

## Subir local

```
copy .env.example .env
npm install
npm start
```

Sem `DATABASE_URL`, o catálogo sobe em memória. Com banco:

```
npm run migrate
```

Área do afiliado: `http://localhost:3080/afiliados`
Admin: `http://localhost:3080/admin`
WhatsApp EN: `http://localhost:3080/whatsapp-en/light/phone.html`
Instagram EN: `http://localhost:3080/instagram-en/index.html`
Gram: `http://localhost:3080/instagram-en/gram/index.html`
Zap: `http://localhost:3080/whatsapp-en/zap/index.html`
Vireon: `http://localhost:3080/vireon-en/index.html`
Cash Club: `http://localhost:3080/cash-club-en/pv11/index.html`
Webhook: `POST /api/postback/perfectpay`
