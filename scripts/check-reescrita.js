'use strict';

async function main() {
  const wa = await fetch('http://localhost:3080/api/consulta/whatsapp?phone=15551234567').then((r) => r.json());
  const ig = await fetch('http://localhost:3080/api/consulta/instagram?username=teste.user').then((r) => r.json());
  const phone = await fetch('http://localhost:3080/whatsapp-en/light/phone.html').then((r) => r.text());
  const index = await fetch('http://localhost:3080/instagram-en/index.html').then((r) => r.text());
  const gram = await fetch('http://localhost:3080/instagram-en/gram/index.html').then((r) => r.text());
  const zap = await fetch('http://localhost:3080/whatsapp-en/zap/index.html').then((r) => r.text());
  const vireon = await fetch('http://localhost:3080/vireon-en/index.html').then((r) => r.text());
  const cash = await fetch('http://localhost:3080/cash-club-en/pv11/index.html').then((r) => r.text());
  const old = /instagram-api|utmify|TrackingUtils|\/api\/t\/event|\/api\/capi\/event|funnel-config|nv\.js|aff-capture/;
  const oldCash = /instagram-api|utmify|TrackingUtils|\/api\/t\/event|\/api\/capi\/event|funnel-config|nv\.js|aff-capture|\/csc\//;
  console.log(JSON.stringify({
    wa: { ok: wa.ok, name: wa.name, conversas: (wa.conversas || []).length },
    ig: { ok: ig.ok, username: ig.username, followers: ig.followers },
    phone: { old: old.test(phone), novo: phone.includes('/js/funil.js') && phone.includes('data-page="phone"') },
    instagram: { old: old.test(index), novo: index.includes('/instagram-en/js/app.js') },
    gram: { old: old.test(gram), novo: gram.includes('/instagram-en/gram/js/app.js') },
    zap: { old: old.test(zap), novo: zap.includes('/whatsapp-en/zap/js/app.js') },
    vireon: { old: old.test(vireon) || /\/dfc\/|aff-capture/.test(vireon), novo: vireon.includes('dr-thompson') && vireon.includes('/vireon-en/js/app.js') && vireon.includes('/vireon-en/_next/static/css/') },
    cash: { old: oldCash.test(cash), novo: cash.includes('Congratulations') && cash.includes('/cash-club-en/js/app.js') && cash.includes('/cash-club-en/_next/static/chunks/') },
  }, null, 2));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
