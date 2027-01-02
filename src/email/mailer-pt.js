'use strict';

// Templates em pt-BR do funil Cash Club PT.
const { shortHash } = require('./uid');

function esc(s) {
  return String(s || '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function sitePublicoPt() {
  const dominio = String(process.env.DOMINIO_CASH_CLUB_PT || process.env.PUBLIC_SITE_URL || process.env.DOMINIO_CASH_CLUB_EN || 'cashclubai.com')
    .replace(/^https?:\/\//, '')
    .replace(/\/+$/, '');
  return 'https://' + dominio;
}

function loginUrlPt() {
  return sitePublicoPt() + '/cash-club-pt/app/login';
}

function unsubUrlPt(email) {
  return sitePublicoPt() + '/u?e=' + encodeURIComponent(email || '') + '&k=' + shortHash(String(email || '').toLowerCase());
}

function hi(n) {
  const s = esc(String(n || '').split(/\s+/)[0].slice(0, 40));
  return s ? `Olá ${s},` : 'Olá,';
}

function layout({ title, intro, bullets, cta, ctaUrl, foot, badge, unsub }) {
  const SITE = sitePublicoPt();
  const li = (bullets || []).map((b) => `<li style="margin:0 0 8px;color:#c8c8c8;font-size:14px;line-height:1.55">${b}</li>`).join('');
  return `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body style="margin:0;background:#090909;font-family:Arial,Helvetica,sans-serif;color:#eaeaea">
  <div style="max-width:520px;margin:0 auto;padding:32px 22px">
    <div style="text-align:center;margin-bottom:22px"><span style="display:inline-block;background:#a8ff16;color:#090909;font-weight:900;font-size:18px;padding:10px 16px;border-radius:12px">Cash Club</span></div>
    <div style="background:#111;border:1px solid #262626;border-radius:18px;padding:26px 22px">
      ${badge ? `<p style="margin:0 0 10px;font-size:11px;letter-spacing:.14em;text-transform:uppercase;color:#a8ff16;font-weight:800">${badge}</p>` : ''}
      <h1 style="color:#fff;font-size:21px;margin:0 0 10px;line-height:1.3">${title}</h1>
      <p style="color:#b8b8b8;font-size:14px;line-height:1.6;margin:0 0 ${li ? '14px' : '18px'}">${intro}</p>
      ${li ? `<ul style="margin:0 0 18px;padding-left:18px">${li}</ul>` : ''}
      ${cta ? `<a href="${ctaUrl}" style="display:block;text-align:center;background:#a8ff16;color:#090909;font-weight:800;font-size:16px;text-decoration:none;padding:15px;border-radius:14px;margin:0 0 16px">${cta}</a>` : ''}
      ${foot ? `<p style="color:#888;font-size:13px;line-height:1.6;margin:0">${foot}</p>` : ''}
    </div>
    <p style="color:#555;font-size:11px;text-align:center;margin:18px 0 0">Cash Club AI · <a href="${SITE}/cash-club-pt/app/perfil.html" style="color:#777">Gerenciar preferências</a>${unsub ? ` · <a href="${unsubUrlPt(unsub)}" style="color:#777">Cancelar inscrição</a>` : ''}</p>
  </div></body></html>`;
}

function accessEmailHtml(firstName, site) {
  const safe = esc(String(firstName || '').slice(0, 40));
  const ola = safe ? `Olá ${safe},` : 'Olá,';
  const APP_LOGIN = (site || sitePublicoPt()) + '/cash-club-pt/app/login';
  return `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body style="margin:0;background:#090909;font-family:Arial,Helvetica,sans-serif;color:#eaeaea">
  <div style="max-width:520px;margin:0 auto;padding:32px 22px">
    <div style="text-align:center;margin-bottom:22px">
      <span style="display:inline-block;background:#a8ff16;color:#090909;font-weight:900;font-size:18px;padding:10px 16px;border-radius:12px">Cash Club</span>
    </div>
    <div style="background:#111;border:1px solid #262626;border-radius:18px;padding:26px 22px">
      <h1 style="color:#fff;font-size:21px;margin:0 0 10px">✅ Seu acesso está liberado</h1>
      <p style="color:#b8b8b8;font-size:14px;line-height:1.6;margin:0 0 18px">${ola}<br>Sua compra foi confirmada e sua conta Cash Club está ativa. Toque abaixo para abrir seu app e começar a usar a IA.</p>
      <a href="${APP_LOGIN}" style="display:block;text-align:center;background:#a8ff16;color:#090909;font-weight:800;font-size:16px;text-decoration:none;padding:15px;border-radius:14px;margin:0 0 16px">Acessar minha conta →</a>
      <p style="color:#b8b8b8;font-size:14px;line-height:1.6;margin:0 0 14px">Para começar a operar com os sinais da IA, conclua estas 3 etapas no app:</p>
      <ol style="margin:0 0 16px;padding-left:18px;color:#b8b8b8;font-size:14px;line-height:1.65">
        <li>Assista às 5 aulas (22 min)</li>
        <li>Defina seu plano de metas (1 min)</li>
        <li>Abra sua conta na <b style="color:#eaeaea">Pocket Option</b> e deposite com o cupom <b style="color:#a8ff16">50START</b></li>
      </ol>
      <p style="color:#888;font-size:13px;line-height:1.6;margin:0">Entre com <b style="color:#eaeaea">o mesmo e-mail que você usou na compra</b>. Sem senha.</p>
      <div style="border-top:1px solid #262626;margin:20px 0 0;padding-top:16px">
        <p style="color:#666;font-size:12px;line-height:1.6;margin:0">Ou copie este link:<br><span style="color:#a8ff16;word-break:break-all">${APP_LOGIN}</span></p>
      </div>
    </div>
    <p style="color:#555;font-size:11px;text-align:center;margin:18px 0 0">Você recebeu isto porque comprou o Cash Club AI.</p>
  </div></body></html>`;
}

function onboardingEmail(kind, name, ctx) {
  const SITE = sitePublicoPt();
  const c = ctx || {};
  const L = c.lessons || 0;
  const S = c.signals || 0;
  const wr = (c.wins + c.losses) ? Math.round((c.wins / (c.wins + c.losses)) * 100) : null;
  if (kind === 'D1') {
    if (L === 0) return { subject: 'Sua primeira aula leva 3 minutos', html: layout({ badge: 'Dia 1', title: 'Comece pela Aula 01 — são 3 minutos', intro: `${hi(name)}<br>Membros que assistem à primeira aula no primeiro dia têm 3× mais chances de gerar o primeiro sinal nesta semana. A Aula 01 é curta e mostra exatamente como a IA funciona.`, cta: 'Assistir à Aula 01 →', ctaUrl: `${SITE}/cash-club-pt/app/inicio.html#lessons`, foot: 'Entre com o mesmo e-mail que você usou na compra.' }) };
    return { subject: 'Bom começo — veja o próximo passo', html: layout({ badge: 'Dia 1', title: `Você assistiu a ${L} de 5 aulas`, intro: `${hi(name)}<br>Bom ritmo. O próximo passo é seu plano de metas: leva 1 minuto e diz exatamente com quanto começar e o que esperar por mês.`, cta: 'Montar meu plano →', ctaUrl: `${SITE}/cash-club-pt/app/accelerator.html` }) };
  }
  if (kind === 'D3') {
    if (!c.hasPlan) return { subject: 'Falta seu plano (1 minuto)', html: layout({ badge: 'Dia 3', title: 'Defina sua meta antes da primeira operação', intro: `${hi(name)}<br>Operar sem plano é como a maioria das pessoas perde dinheiro. A ferramenta de Metas faz 3 perguntas e devolve um capital inicial sugerido e uma meta mensal realista.`, cta: 'Definir minha meta →', ctaUrl: `${SITE}/cash-club-pt/app/accelerator.html` }) };
    if (S === 0) return { subject: 'Seu primeiro sinal da IA está esperando', html: layout({ badge: 'Dia 3', title: 'Gere seu primeiro sinal hoje', intro: `${hi(name)}<br>Seu plano está definido. Agora toque em <b>Gerar sinal</b>: 3 motores vasculham 9 mercados ao vivo e mostram a melhor entrada com uma janela de 60 segundos. Comece na conta demo se preferir.`, cta: 'Gerar um sinal →', ctaUrl: `${SITE}/cash-club-pt/app/trade.html` }) };
    return { subject: 'Sua checklist da semana 1', html: layout({ badge: 'Dia 3', title: 'Você está à frente de 80% dos membros', intro: `${hi(name)}<br>Aulas, plano e sinais — você já tocou nos três. Veja o que os melhores membros fazem agora:`, bullets: ['Opere só sinais com <b>consenso 3/3</b> quando estiver começando', 'Use a <b>entrada sugerida</b> de cada sinal (2% do seu capital)', 'Marque Vitória/Derrota após cada operação para suas estatísticas ficarem reais'], cta: 'Abrir o app →', ctaUrl: `${SITE}/cash-club-pt/app/trade.html` }) };
  }
  if (kind === 'D7') {
    if (S > 0) return { subject: 'Sua primeira semana em números', html: layout({ badge: 'Semana 1', title: `${S} sinais${wr != null ? ` · ${wr}% de acerto` : ''}`, intro: `${hi(name)}<br>Essa é sua primeira semana. ${wr != null && wr >= 60 ? 'Começo forte — mantenha a mesma disciplina.' : 'Constância vence intensidade: 2–3 sinais com alto consenso por dia é o ritmo que funciona.'} Veja o ranking da comunidade para saber sua posição.`, cta: 'Ver meu ranking →', ctaUrl: `${SITE}/cash-club-pt/app/ranking.html` }) };
    return { subject: 'Ainda sem sinal? Veja a versão de 2 minutos', html: layout({ badge: 'Semana 1', title: 'Gere um sinal — só para ver', intro: `${hi(name)}<br>Você não precisa operar. Abra Trade, toque em Gerar e veja os 3 motores votarem. A maioria entende na hora depois de ver um sinal real.`, cta: 'Testar agora →', ctaUrl: `${SITE}/cash-club-pt/app/trade.html` }) };
  }
  if (kind === 'D14') {
    return { subject: 'Ganhe 7 dias de Pro grátis', html: layout({ badge: 'Dia 14', title: 'Convide um amigo e desbloqueie o Pro', intro: `${hi(name)}<br>Cada amigo que entrar pelo seu link te dá <b>7 dias de Pro</b>: sem cooldown entre sinais, 3 mercados extras e alertas prioritários. Seu link fica no Perfil.`, bullets: ['Instale o app na tela inicial (Perfil → Instalar)', 'Ative as notificações para receber alertas de consenso 3/3', 'Compartilhe seu link em Perfil → Convidar amigos'], cta: 'Pegar meu link de convite →', ctaUrl: `${SITE}/cash-club-pt/app/perfil.html` }) };
  }
  return null;
}

function pocketReminderEmail(kind, name, ctx) {
  const SITE = sitePublicoPt();
  const c = ctx || {};
  if (c.deposit) {
    return { subject: '✅ Sua conta Pocket está ativa — comece a operar', html: layout({ badge: 'Etapa 3 concluída', title: 'Você está totalmente ativado', intro: `${hi(name)}<br>Sua conta Pocket Option e seu depósito estão confirmados. Abra Trade e gere seu primeiro sinal com a IA.`, bullets: ['Use sinais com consenso 3/3 quando estiver começando', 'Use a entrada sugerida (2% do seu capital)', 'Marque Vitória/Derrota após cada operação para suas estatísticas ficarem reais'], cta: 'Abrir Trade →', ctaUrl: `${SITE}/cash-club-pt/app/trade.html` }) };
  }
  if (c.clicked) {
    return { subject: 'Falta uma etapa: confirme seu depósito na Pocket', html: layout({ badge: 'Quase lá', title: 'Você criou a conta — agora o depósito', intro: `${hi(name)}<br>Sua conta Pocket Option está criada. Para operar os sinais da IA você precisa depositar pelo menos <b>US$ 50</b> e tocar em <b>"Já criei minha conta e depositei"</b> no app.`, bullets: ['Use o cupom <b style="color:#a8ff16">50START</b> no primeiro depósito', 'Comece pequeno: mínimo US$ 50', 'Confirme o depósito no app para chegar a 100%'], cta: 'Confirmar meu depósito →', ctaUrl: `${SITE}/cash-club-pt/app/inicio.html#pocket` }) };
  }
  return { subject: 'Sua IA está pronta — ative sua conta Pocket', html: layout({ badge: 'Etapa 3', title: 'Última etapa: abra sua conta na Pocket Option', intro: `${hi(name)}<br>Você assistiu às aulas e definiu seu plano. Os sinais só fazem sentido se você puder operá-los: abra sua conta de corretora com o <b>mesmo e-mail</b> que usou na compra e deposite pelo menos <b>US$ 50</b>.`, bullets: ['Crie sua conta em 2 minutos', 'Use o cupom <b style="color:#a8ff16">50START</b> no primeiro depósito', 'Confirme o depósito no app'], cta: 'Ativar minha conta Pocket →', ctaUrl: `${SITE}/cash-club-pt/app/inicio.html#pocket` }) };
}

function accessReminderEmail(step, name) {
  const APP_LOGIN = loginUrlPt();
  if (step === 1) return { subject: 'Seu app Cash Club está esperando — você ainda não abriu', html: layout({ badge: 'Acesso liberado', title: 'Você pagou, mas seu app ainda está fechado', intro: `${hi(name)}<br>Sua conta Cash Club está ativa e a IA já está varrendo os mercados — mas você ainda não entrou. Leva 10 segundos: use o mesmo e-mail da compra, sem senha.`, bullets: ['Motor de sinais de IA — 3 motores, 9 mercados ao vivo', '5 aulas curtas — do zero à primeira operação', 'Seu saldo inicial de US$ 200 está esperando lá dentro'], cta: 'Abrir meu app →', ctaUrl: APP_LOGIN, foot: 'Entre com o mesmo e-mail que você usou na compra.' }) };
  return { subject: 'Sua IA está parada — ligue agora', html: layout({ badge: 'Lembrete', title: 'A IA está pronta. Você só ainda não a ligou.', intro: `${hi(name)}<br>Você comprou o Cash Club, mas ainda não abriu o app. Cada dia de espera é um dia em que a IA não trabalha para você. Abra agora — 1 minuto para ativar.`, cta: 'Ativar meu app →', ctaUrl: APP_LOGIN, foot: 'Mesmo e-mail da compra · sem senha.' }) };
}

const CHECKOUTS = {
  PPU38CQIEA9: { name: 'Hub AI', url: 'https://go.centerpag.com/PPU38CQIEA9?upsell=true', front: true },
  PPU38CQIEAL: { name: 'Hub AI Plans', url: 'https://go.centerpag.com/PPU38CQIEAL?upsell=true' },
  PPU38CQIEAP: { name: 'Hub AI Income', url: 'https://go.centerpag.com/PPU38CQIEAP?upsell=true' },
  PPU38CQIEAS: { name: 'Hub AI Eternal', url: 'https://go.centerpag.com/PPU38CQIEAS?upsell=true' },
  PPPBFSJS: { name: 'Hub AI', url: 'https://go.centerpag.com/PPU38CQIEA9?upsell=true', front: true },
  PPPBFSJT: { name: 'Hub AI Plans', url: 'https://go.centerpag.com/PPU38CQIEAL?upsell=true' },
  PPPBFSK0: { name: 'Hub AI Income', url: 'https://go.centerpag.com/PPU38CQIEAP?upsell=true' },
  PPPBFSK1: { name: 'Hub AI Eternal', url: 'https://go.centerpag.com/PPU38CQIEAS?upsell=true' },
  PPLQQR8K0: { name: 'Hub AI', url: 'https://go.centerpag.com/PPU38CQIEA9?upsell=true', front: true },
  PPLQQR8KB: { name: 'Hub AI Plans', url: 'https://go.centerpag.com/PPU38CQIEAL?upsell=true' },
  PPLQQR8KE: { name: 'Hub AI Income', url: 'https://go.centerpag.com/PPU38CQIEAP?upsell=true' },
  PPLQQR8KG: { name: 'Hub AI Eternal', url: 'https://go.centerpag.com/PPU38CQIEAS?upsell=true' },
};

function recoveryEmail(step, name, productCode, status, email) {
  const SITE = sitePublicoPt();
  const p = CHECKOUTS[String(productCode || '').toUpperCase()] || CHECKOUTS.PPU38CQIEA9;
  const declined = String(status) === '5';
  const payUrl = p.url + '&email=' + encodeURIComponent(email || '') + '&src=recovery' + step;
  const pageUrl = SITE + '/cash-club-pt/r?src=recovery' + step + '&email=' + encodeURIComponent(email || '');
  const coupon = process.env.RECOVERY_COUPON || '';
  if (step === 1) {
    if (declined) return { subject: 'Seu pagamento não passou', html: layout({ title: 'Seu cartão foi recusado — nada foi cobrado', intro: `${hi(name)}<br>O banco bloqueou o pagamento do <b>${p.name}</b>. Normalmente é limite diário ou bloqueio de compra internacional. Tente de novo com outro cartão, ou com o mesmo depois de liberar no app do banco.`, cta: 'Tentar novamente →', ctaUrl: payUrl, foot: 'Sua vaga e o preço ficam guardados por 24 horas.', unsub: email }) };
    return { subject: 'Você saiu antes de terminar', html: layout({ title: `Seu acesso ao ${p.name} está a um passo`, intro: `${hi(name)}<br>Seu pedido não foi concluído. Tudo continua aqui: os sinais da IA, as 5 aulas e seu plano de ativação. Veja o que está esperando:`, bullets: ['3 motores de IA varrendo 9 mercados ao vivo', '5 aulas curtas (22 min no total)', 'O e-mail de acesso chega na hora após o pagamento'], cta: 'Ver o que está esperando →', ctaUrl: pageUrl, foot: 'Seu preço está travado pelas próximas 24 horas.', unsub: email }) };
  }
  const url2 = declined ? payUrl : pageUrl;
  const bullets = coupon ? [`Use o cupom <b style="color:#a8ff16">${esc(coupon)}</b> no checkout`, 'Válido só nas próximas 24 horas'] : ['Acesso imediato após o pagamento', 'Garantia de 7 dias — risco zero'];
  return { subject: coupon ? `Última chamada — cupom ${coupon}` : 'Última chance para seu acesso', html: layout({ badge: 'Expira em 24h', title: coupon ? 'Um desconto para fechar hoje' : 'Seu preço travado acaba hoje', intro: `${hi(name)}<br>Este é o último lembrete sobre seu pedido <b>${p.name}</b>. ${coupon ? 'Adicionamos um cupom de desconto para você:' : 'Depois de hoje, o preço atual vai embora.'}`, bullets, cta: 'Finalizar agora →', ctaUrl: url2, unsub: email }) };
}

function leadRecoveryEmail(step, name, email) {
  const url = sitePublicoPt() + '/cash-club-pt/r?src=leadrec' + step + '&email=' + encodeURIComponent(email || '');
  if (step === 1) return { subject: 'A IA está guardando sua licença grátis', html: layout({ badge: 'Sua licença grátis', title: 'Você começou — a IA está guardando sua vaga', intro: `${hi(name)}<br>Você pediu acesso à IA do Cash Club mas não terminou. Sua licença grátis e o saldo inicial de US$ 200 continuam reservados. Veja o que a IA encontrou enquanto você esteve fora:`, bullets: ['3 motores de IA (GPT, Gemini, Copilot) varrendo 9 mercados ao vivo', '~83% de precisão histórica — e ela avisa quando NÃO operar', 'Comece com no mínimo US$ 50'], cta: 'Ver meu acesso reservado →', ctaUrl: url, foot: 'Garantia de 7 dias — risco zero.', unsub: email }) };
  if (step === 2) return { subject: 'A IA vale a pena? (membros respondem)', html: layout({ badge: 'Ainda decidindo?', title: 'As 3 perguntas que todo mundo faz antes de começar', intro: `${hi(name)}<br>A maioria hesita pelos mesmos motivos — "é golpe?", "preciso de experiência?", "e se eu perder?". Respondemos todas as três, com resultados de membros reais. Assista à apresentação curta e decida você mesmo.`, cta: 'Assistir à apresentação →', ctaUrl: url, foot: 'Sem experiência · cancele quando quiser · garantia de 7 dias.', unsub: email }) };
  return { subject: 'Última chamada — sua licença grátis vai ser liberada', html: layout({ badge: 'Expira já', title: 'Sua licença reservada está prestes a ir para outra pessoa', intro: `${hi(name)}<br>Guardamos sua licença grátis do Cash Club AI e o saldo de US$ 200 o máximo que pudemos, mas não conseguimos reservar para sempre. Este é o último lembrete antes de liberar.`, bullets: ['Acesso imediato no instante em que ativar', 'Pagamento único de US$ 27 — sem assinatura', 'Garantia de 7 dias'], cta: 'Garantir minha licença agora →', ctaUrl: url, unsub: email }) };
}

module.exports = {
  sitePublicoPt,
  loginUrlPt,
  unsubUrlPt,
  accessEmailHtml,
  onboardingEmail,
  pocketReminderEmail,
  accessReminderEmail,
  recoveryEmail,
  leadRecoveryEmail,
  CHECKOUTS,
};
