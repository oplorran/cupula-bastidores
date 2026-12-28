'use strict';

const fs = require('fs');
const path = require('path');

const ORIG = path.resolve(__dirname, '../../guardnest-app/dfc/out');
const DEST = path.resolve(__dirname, '../public/funis/vireon-en');

const PAGINAS = [
  { src: 'index.html', dest: 'index.html', page: 'index', checkout: false },
  { src: 'quiz/index.html', dest: 'quiz.html', page: 'quiz', checkout: false, vsl: 'quiz' },
  { src: 'offer/index.html', dest: 'offer.html', page: 'offer', checkout: true, vsl: 'offer' },
  { src: 'backredirect/index.html', dest: 'backredirect.html', page: 'backredirect', checkout: true },
  { src: 'up1/index.html', dest: 'up1.html', page: 'upsell', checkout: true, up: 1 },
  { src: 'up2/index.html', dest: 'up2.html', page: 'upsell', checkout: true, up: 2 },
  { src: 'up3/index.html', dest: 'up3.html', page: 'upsell', checkout: true, up: 3 },
  { src: 'up4/index.html', dest: 'up4.html', page: 'upsell', checkout: true, up: 4 },
  { src: 'up5/index.html', dest: 'up5.html', page: 'upsell', checkout: true, up: 5 },
  { src: 'up6/index.html', dest: 'up6.html', page: 'upsell', checkout: true, up: 6 },
  { src: 'up7/index.html', dest: 'up7.html', page: 'upsell', checkout: true, up: 7 },
  { src: 'thanks/index.html', dest: 'thanks.html', page: 'thanks', checkout: false },
  { src: 'login/index.html', dest: 'login.html', page: 'login', checkout: false, membro: true },
];

const CHECK = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" class="mt-0.5 h-4 w-4 shrink-0 text-[#36d399]"><path d="M20 6 9 17l-5-5"></path></svg>';
const BUY = 'flex min-h-[56px] w-full items-center justify-center rounded-xl px-5 text-center text-sm font-extrabold transition-transform active:scale-[0.98]';
const INCLUDED = [
  'Your complete personalized Vireon protocol',
  'Step-by-step recipe and preparation guide',
  'Daily action plan and progress tracker',
  'Private app access on any device',
];
const BONUSES = [
  { img: 'bonus-last-longer.jpg', price: 47, title: 'Last Longer', text: 'Control method without creams or numbing products' },
  { img: 'bonus-positions.jpg', price: 39, title: 'Maximum Stimulation Positions', text: 'More sensation with less performance pressure' },
  { img: 'bonus-progression.jpg', price: 57, title: 'Progression Exercises', text: 'A guided 6-minute daily routine' },
  { img: 'bonus-testosterone.jpg', price: 47, title: 'Testosterone & Desire', text: 'Daily habits that support energy and drive' },
  { img: 'bonus-21-day.jpg', price: 37, title: '21-Day Challenge', text: 'A daily calendar designed for consistency' },
  { img: 'bonus-discretion.jpg', price: 29, title: 'Total Discretion Kit', text: 'A simple, private routine with no deliveries' },
  { img: 'bonus-private-group.jpg', price: 97, title: "Private Men's Group", text: 'A discreet members-only community' },
  { img: 'bonus-message-support.jpg', price: 147, title: '30-Day Message Support', text: 'Personal guidance for your questions for 30 days' },
];
const PROOF = [
  ['01_whatsapp_monique.jpg', 'Monique', 'WhatsApp'],
  ['06_instagram_linda.jpg', 'Linda', 'Instagram'],
  ['07_messenger_mark.jpg', 'Mark', 'Messenger'],
  ['02_whatsapp_jacques.jpg', 'Jacques', 'WhatsApp'],
  ['09_instagram_diane.jpg', 'Diane', 'Instagram'],
  ['10_messenger_carol.jpg', 'Carol', 'Messenger'],
  ['03_whatsapp_helen.jpg', 'Helen', 'WhatsApp'],
  ['12_instagram_elaine.jpg', 'Elaine', 'Instagram'],
  ['13_messenger_denise.jpg', 'Denise', 'Messenger'],
  ['08_whatsapp_sofia.jpg', 'Sofia', 'WhatsApp'],
  ['15_instagram_susan.jpg', 'Susan', 'Instagram'],
  ['16_messenger_margaret.jpg', 'Margaret', 'Messenger'],
  ['04_whatsapp_robert.jpg', 'Robert', 'WhatsApp'],
  ['18_instagram_claire.jpg', 'Claire', 'Instagram'],
  ['19_messenger_george.jpg', 'George', 'Messenger'],
  ['05_whatsapp_patricia.jpg', 'Patricia', 'WhatsApp'],
  ['11_whatsapp_thomas.jpg', 'Thomas', 'WhatsApp'],
  ['14_whatsapp_paul.jpg', 'Paul', 'WhatsApp'],
  ['17_whatsapp_andrew.jpg', 'Andrew', 'WhatsApp'],
  ['20_whatsapp_natalie.jpg', 'Natalie', 'WhatsApp'],
];
const FAQ = [
  ['How do I receive my plan?', 'Access is digital. Your instructions are sent after payment so you can begin without waiting for shipping.'],
  ['Is this a subscription?', 'No. Both options are one-time payments with no recurring charges.'],
  ['What is included?', 'Essential includes the complete Vireon protocol, preparation guide, daily action plan, progress tracker, and private app access. Complete includes everything in Essential plus all eight digital bonuses.'],
  ['What does the guarantee cover?', "You have 30 days to explore the program. If it is not right for you, request a refund under the checkout provider's guarantee terms."],
];

function ler(rel) {
  return fs.readFileSync(path.join(ORIG, rel), 'utf8');
}

function gravar(rel, html) {
  const dest = path.join(DEST, rel);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.writeFileSync(dest, html);
}

function copiarDir(rel) {
  const src = path.join(ORIG, rel);
  const dest = path.join(DEST, rel);
  if (!fs.existsSync(src)) return;
  fs.mkdirSync(dest, { recursive: true });
  fs.readdirSync(src, { withFileTypes: true }).forEach((item) => {
    if (item.isDirectory()) copiarDir(path.join(rel, item.name));
    else fs.copyFileSync(path.join(src, item.name), path.join(dest, item.name));
  });
}

function tituloDe(html) {
  const m = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  return m ? m[1].replace(/\s+/g, ' ').trim() : 'Vireon Protocol';
}

function htmlClass(html) {
  const m = html.match(/<html[^>]*class="([^"]*)"/i);
  return m ? m[1] : 'scroll-smooth';
}

function limparScripts(html) {
  return html
    .replace(/<script\b[\s\S]*?<\/script>/gi, '')
    .replace(/<noscript\b[\s\S]*?<\/noscript>/gi, '');
}

function extrairHeadUtil(html) {
  const head = (html.match(/<head[^>]*>([\s\S]*?)<\/head>/i) || [])[1] || '';
  const limpo = limparScripts(head);
  const partes = [];
  const re = /<meta\b[^>]*>|<link\b(?:[^>"']|"[^"]*"|'[^']*')*>|<style\b[\s\S]*?<\/style>/gi;
  let m;
  while ((m = re.exec(limpo))) {
    const tag = m[0];
    if (/^<meta/i.test(tag)) {
      if (/charset|viewport|robots|description|theme-color|application-name/i.test(tag)) partes.push(tag);
    } else if (/^<link/i.test(tag)) {
      if (/stylesheet|icon|preload/i.test(tag) && !/facebook|googletagmanager|google-analytics|as="script"|as='script'/i.test(tag)) {
        partes.push(tag);
      }
    } else {
      partes.push(tag);
    }
  }
  return partes.join('\n');
}

function extrairBody(html) {
  const m = html.match(/<body([^>]*)>([\s\S]*)<\/body>/i);
  if (!m) return { attrs: '', body: '' };
  return { attrs: m[1] || '', body: m[2] || '' };
}

function classeBody(attrs) {
  const m = String(attrs).match(/class\s*=\s*["']([^"']*)["']/i);
  return m ? m[1] : 'font-sans antialiased';
}

function reescreverCaminhos(html) {
  let out = html;
  out = out.replace(/\/dfc\/_next\//g, '/vireon-en/_next/');
  out = out.replace(/\/dfc\/esquizz\//g, '/vireon-en/esquizz/');
  out = out.replace(/\/dfc\/images\//g, '/vireon-en/images/');
  out = out.replace(/\/dfc\/media\//g, '/vireon-en/media/');
  out = out.replace(/href="\/dfc\/quiz\/?"/g, 'href="/vireon-en/quiz.html"');
  out = out.replace(/href="\/dfc\/offer\/?"/g, 'href="/vireon-en/offer.html"');
  out = out.replace(/href="\/dfc\/backredirect\/?"/g, 'href="/vireon-en/backredirect.html"');
  out = out.replace(/href="\/dfc\/up([1-7])\/?"/g, 'href="/vireon-en/up$1.html"');
  out = out.replace(/href="\/dfc\/thanks\/?"/g, 'href="/vireon-en/thanks.html"');
  out = out.replace(/href="\/dfc\/login\/?"/g, 'href="/vireon-en/login.html"');
  out = out.replace(/href="\/dfc\/start\/"/g, 'href="/vireon-en/start/"');
  out = out.replace(/href="\/dfc\/start\/([^"]*)"/g, 'href="/vireon-en/start/$1"');
  out = out.replace(/href="\/dfc\/admin\/[^"]*"/g, 'href="#"');
  out = out.replace(/href="\/dfc\/?"/g, 'href="/vireon-en/index.html"');
  out = out.replace(/href="https:\/\/(?:go\.centerpag\.com|go\.perfectpay\.com\.br)\/[^"]*"/gi, 'href="#checkout"');
  return out;
}

function listaIncluidos() {
  return INCLUDED.map((item) => '<li class="flex gap-3 text-sm">' + CHECK + '<span>' + item + '</span></li>').join('');
}

function htmlPitch() {
  const bonus = BONUSES.map((b, i) => (
    '<div class="flex items-center gap-3">' +
    '<img src="/vireon-en/esquizz/assets/' + b.img + '" alt="' + b.title + ' digital bonus guide" loading="lazy" width="80" height="80" class="h-20 w-20 shrink-0 rounded object-cover"/>' +
    '<div class="min-w-0"><p class="text-[10px] font-black uppercase text-[#36d399]">Bonus ' + (i + 1) + ' · <span class="line-through opacity-70">$' + b.price + '</span> $0</p>' +
    '<p class="mt-1 text-sm font-extrabold leading-tight">' + b.title + '</p>' +
    '<p class="mt-1 text-xs leading-snug opacity-70">' + b.text + '</p></div></div>'
  )).join('');
  const proof = PROOF.map((item) => (
    '<figure class="min-w-[86%] snap-center overflow-hidden rounded-lg border border-[#dce0e5] bg-white sm:min-w-[48%]">' +
    '<img src="/vireon-en/esquizz/proof/' + item[0] + '" alt="' + item[2] + ' customer conversation with ' + item[1] + '" loading="lazy" class="h-auto w-full"/></figure>'
  )).join('');
  const faq = FAQ.map((item, i) => (
    '<div class="overflow-hidden rounded-lg border border-[#dce0e5] bg-white">' +
    '<button type="button" data-faq="' + i + '" class="flex w-full items-center justify-between gap-4 p-4 text-left text-sm font-bold">' +
    item[0] + '<span class="shrink-0 transition-transform">▾</span></button>' +
    '<p class="px-4 pb-4 text-sm text-[#67717e]" hidden>' + item[1] + '</p></div>'
  )).join('');

  return (
    '<div id="pitch" hidden tabindex="-1" class="animate-fade-in outline-none bg-white text-[#1f252e]">' +
    '<section class="px-5 py-12"><div class="mx-auto max-w-[760px]">' +
    '<p class="text-center text-xs font-extrabold uppercase text-[#36d399]">Choose your Vireon access</p>' +
    '<h2 class="mt-2 text-center text-[28px] font-black">Start with the option that fits you</h2>' +
    '<p class="mx-auto mt-3 max-w-[540px] text-center text-sm text-[#67717e]">Both options include your personalized protocol and private digital access.</p>' +
    '<article class="relative mx-auto mt-8 max-w-[680px] overflow-hidden rounded-lg border-2 border-[#153324] bg-[#153324] p-6 text-white shadow-xl">' +
    '<div class="absolute right-0 top-0 rounded-bl-lg bg-[#36d399] px-4 py-2 text-[10px] font-black uppercase text-white">Best value · 8 bonuses</div>' +
    '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" class="mb-4 h-7 w-7 text-[#36d399]"><path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"></path><path d="M20 3v4"></path><path d="M22 5h-4"></path><path d="M4 17v2"></path><path d="M5 18H3"></path></svg>' +
    '<h3 class="text-2xl font-black">Vireon Complete</h3>' +
    '<p class="mt-1 text-sm opacity-75">The full protocol, guidance and complete bonus library</p>' +
    '<div class="my-6 flex items-end gap-2"><span class="text-5xl font-black">$23</span><span class="pb-1 text-xs opacity-70">one-time</span></div>' +
    '<ul class="space-y-3">' + listaIncluidos() + '</ul>' +
    '<div class="mt-6 border-y border-white/20 py-5"><div class="flex items-center gap-3">' +
    '<span class="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#36d399] text-white"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="8" width="18" height="4" rx="1"></rect><path d="M12 8v13"></path><path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7"></path><path d="M7.5 8a2.5 2.5 0 0 1 0-5A4.8 8 0 0 1 12 8a4.8 8 0 0 1 4.5-5 2.5 2.5 0 0 1 0 5"></path></svg></span>' +
    '<div><p class="text-sm font-black uppercase">Complete 8-bonus pack included</p><p class="mt-1 text-xs opacity-70"><span class="line-through">$500 total value</span> · Included for $0</p></div></div>' +
    '<div class="mt-5 grid gap-x-5 gap-y-5 sm:grid-cols-2">' + bonus + '</div></div>' +
    '<div class="mt-6"><a href="#checkout" data-checkout data-plan="complete" class="' + BUY + ' border border-[#dce0e5] bg-white text-[#1f252e]">Get Complete + 8 Bonuses →</a></div>' +
    '</article>' +
    '<article class="mx-auto mt-4 max-w-[680px] rounded-lg border border-[#dce0e5] bg-white p-6 shadow-sm">' +
    '<div class="flex flex-wrap items-start justify-between gap-4"><div>' +
    '<p class="text-[10px] font-black uppercase text-[#36d399]">Essential access</p>' +
    '<h3 class="mt-1 text-xl font-black">Vireon Essential</h3>' +
    '<p class="mt-1 text-sm text-[#67717e]">Your protocol and core tools, without the bonus library</p></div>' +
    '<div class="text-right"><span class="text-3xl font-black">$14.90</span><p class="text-[10px] font-semibold text-[#67717e]">one-time</p></div></div>' +
    '<ul class="mt-5 grid gap-3 sm:grid-cols-2">' + listaIncluidos() + '</ul>' +
    '<div class="mt-6"><a href="#checkout" data-checkout data-plan="essential" class="' + BUY + ' bg-[#153324] text-white shadow-lg">Get Essential Access →</a></div>' +
    '</article>' +
    '<div class="mt-5 flex items-center justify-center gap-4 text-[11px] font-semibold text-[#67717e]">' +
    '<span class="flex items-center gap-1"><svg viewBox="0 0 24 24" class="h-3 w-3" fill="none" stroke="currentColor" stroke-width="2"><rect x="4" y="10" width="16" height="11" rx="2"></rect><path d="M8 10V7a4 4 0 0 1 8 0v3"></path></svg>Secure checkout</span>' +
    '<span class="flex items-center gap-1"><svg viewBox="0 0 24 24" class="h-3 w-3" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3l7 3v6c0 4.2-2.9 7.7-7 9-4.1-1.3-7-4.8-7-9V6z"></path><path d="M9 12l2 2 4-4"></path></svg>30-day guarantee</span>' +
    '</div></div></section>' +
    '<section class="border-y border-[#153324]/80 bg-[#153324] px-5 py-10 text-white"><div class="mx-auto max-w-[680px]">' +
    '<div class="flex items-center gap-3"><img src="/vireon-en/esquizz/assets/logo-vireon.png" alt="Vireon masculine performance logo" width="56" height="56" class="h-14 w-14 shrink-0 object-contain"/>' +
    '<div class="flex items-center gap-2 rounded bg-[#36d399] px-3 py-2 text-[10px] font-black uppercase text-white"><svg viewBox="0 0 24 24" class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"></path><path d="M14 3v5h5"></path><path d="M9 13h6M9 17h4"></path></svg>Protocol assessment</div></div>' +
    '<h2 class="mt-6 text-[32px] font-black leading-none">Your Vireon Protocol is ready.</h2>' +
    '<p class="mt-3 max-w-[540px] text-sm opacity-80">Your recommendation was organized around the answers you shared during your private consultation.</p>' +
    '<div id="offerSummary" class="mt-7 border border-white/20 bg-white/5 px-5 py-2 text-left"></div>' +
    '<p class="mt-4 text-xs opacity-60">Your answers guide the educational content shown in your protocol. Individual results vary.</p>' +
    '</div></section>' +
    '<section class="border-y border-[#dce0e5] bg-[#f1f5f9]/50 px-5 py-12"><div class="mx-auto max-w-[760px]">' +
    '<div class="flex items-center justify-center gap-2 text-[#36d399]"><svg viewBox="0 0 24 24" class="h-5 w-5" fill="currentColor" aria-hidden="true"><path d="M12 2.5l2.9 6.2 6.8.9-5 4.7 1.3 6.7L12 17.8 6 21l1.3-6.7-5-4.7 6.8-.9z"></path></svg><span class="text-xs font-extrabold uppercase">What Vireon customers are saying</span></div>' +
    '<h2 class="mt-3 text-center text-[27px] font-black">What Our Customers Are Saying</h2>' +
    '<p class="mx-auto mt-3 max-w-[520px] text-center text-sm text-[#67717e]">See what customers are sharing about their experience with Vireon.</p>' +
    '<div id="proofStrip" class="mt-7 flex snap-x snap-mandatory gap-3 overflow-x-auto pb-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">' + proof + '</div>' +
    '<div class="mt-3 flex items-center justify-center gap-4">' +
    '<button type="button" id="proofPrev" aria-label="Previous review" class="flex h-11 w-11 min-h-0 min-w-0 items-center justify-center rounded-full border border-[#dce0e5] bg-white text-lg disabled:opacity-30">‹</button>' +
    '<span id="proofCount" class="min-w-12 text-center text-xs font-bold text-[#67717e]">1 / 20</span>' +
    '<button type="button" id="proofNext" aria-label="Next review" class="flex h-11 w-11 min-h-0 min-w-0 items-center justify-center rounded-full border border-[#dce0e5] bg-white text-lg disabled:opacity-30">›</button>' +
    '</div></div></section>' +
    '<section class="px-5 py-12"><div class="mx-auto max-w-[760px]">' +
    '<p class="text-center text-xs font-extrabold uppercase text-[#36d399]">Inside Vireon</p>' +
    '<h2 class="mt-2 text-center text-[27px] font-black">Everything organized in one private place</h2>' +
    '<div class="mt-7 grid gap-4 md:grid-cols-2">' +
    '<img src="/vireon-en/esquizz/assets/app-dashboard.png" alt="Vireon personalized protocol dashboard" loading="lazy" width="1536" height="1024" class="aspect-[3/2] w-full rounded-lg object-cover"/>' +
    '<img src="/vireon-en/esquizz/assets/system.png" alt="Complete Vireon digital system" loading="lazy" width="1536" height="1024" class="aspect-[3/2] w-full rounded-lg object-cover"/>' +
    '</div></div></section>' +
    '<section class="border-y border-[#dce0e5] bg-[#f1f5f9]/40 px-5 py-12"><div class="mx-auto max-w-[680px] text-center">' +
    '<img src="/vireon-en/esquizz/assets/seal-30.png" alt="30-day money-back guarantee" class="mx-auto h-36 w-36 object-contain"/>' +
    '<h2 class="mt-3 text-[27px] font-black">Your 30-day protection is active</h2>' +
    '<p class="mx-auto mt-3 max-w-[500px] text-sm text-[#67717e]">Take time to explore the material. If Vireon is not right for you, request a refund within 30 days under the guarantee terms.</p>' +
    '</div></section>' +
    '<section class="px-5 py-12"><div class="mx-auto max-w-[680px]"><h2 class="mb-6 text-center text-[27px] font-black">Questions before you begin</h2><div class="space-y-2">' + faq + '</div></div></section>' +
    '<section class="bg-[#153324] px-5 py-12 text-white"><div class="mx-auto max-w-[560px] text-center">' +
    '<p class="text-xs font-extrabold uppercase text-[#36d399]">Choose your access</p>' +
    '<h2 class="mt-3 text-[30px] font-black">Start your Vireon protocol today</h2>' +
    '<p class="mt-3 text-sm opacity-75">Choose Complete with all eight bonuses, or Essential with the core protocol.</p>' +
    '<div class="mt-7 grid gap-3 sm:grid-cols-2">' +
    '<a href="#checkout" data-checkout data-plan="complete" class="' + BUY + ' border border-[#dce0e5] bg-white text-[#1f252e]">Complete · $23 →</a>' +
    '<a href="#checkout" data-checkout data-plan="essential" class="' + BUY + ' border border-[#dce0e5] bg-white text-[#1f252e]">Essential · $14.90 →</a>' +
    '</div><p class="mt-4 text-[10px] opacity-60">This educational program is not a substitute for professional medical advice. Results vary.</p>' +
    '</div></section></div>'
  );
}

function ajustarPagina(html, pagina) {
  let out = html;
  if (pagina.page === 'offer') {
    out = out.replace(
      /<p class="min-h-\[20px\] text-center text-\[12px\] text-\[#888\]">Watch the message — your offer opens right below\.<\/p>/,
      '<p id="offerHint" class="min-h-[20px] text-center text-[12px] text-[#888]">Watch the message — your offer opens right below.</p>'
    );
    if (out.indexOf('id="pitch"') < 0) {
      const pitch = htmlPitch();
      if (/<\/div><\/main>\s*$/.test(out.trim())) {
        out = out.replace(/<\/div><\/main>\s*$/, pitch + '</div></main>');
      } else if (out.indexOf('</div></main>') >= 0) {
        const i = out.lastIndexOf('</div></main>');
        out = out.slice(0, i) + pitch + out.slice(i);
      } else {
        out += pitch;
      }
    }
  }
  if (pagina.page === 'backredirect') {
    out = out.replace(
      /<a class="br-cta" id="claim" href="[^"]*">/,
      '<a class="br-cta" id="claim" data-checkout data-plan="discount" href="#checkout">'
    );
  }
  if (pagina.up) {
    out = out.replace(
      /(<button[^>]*class="[^"]*up-cta[^"]*"[^>]*)>/i,
      '$1 id="mainCta" data-checkout data-plan="up' + pagina.up + '">'
    );
    out = out.replace(
      /(<a[^>]*id="accept-link"[^>]*)>/i,
      '$1 data-checkout data-plan="up' + pagina.up + '" href="#checkout">'
    );
    out = out.replace(
      /<button([^>]*(?:underline|up3-decline)[^>]*)>/i,
      function (m, attrs) {
        if (/declineCta|data-checkout/.test(m)) return m;
        var limpo = String(attrs);
        if (/class="/i.test(limpo)) limpo = limpo.replace(/class="/i, 'class="decline ');
        else limpo += ' class="decline"';
        if (!/\sid="/i.test(limpo)) limpo += ' id="declineCta"';
        return '<button' + limpo + '>';
      }
    );
  }
  if (pagina.page === 'login') {
    out = out.replace(/<input([^>]*type="email"[^>]*)\/?>/i, function (m, attrs) {
      const limpo = String(attrs).replace(/\s+id="[^"]*"/i, '').replace(/\/$/, '');
      return '<input' + limpo + ' id="email">';
    });
    out = out.replace(/<button type="submit"/i, '<button type="submit" id="loginBtn"');
    if (out.indexOf('id="erro"') < 0) {
      out = out.replace('</form>', '<p id="erro" class="text-sm text-warn" hidden></p></form>');
    }
    out = out.replace(
      'Enter any email to open the app. No password.',
      'Enter the email from your purchase to open the app. No password.'
    );
  }
  return out;
}

function scriptsCatalogo(pagina) {
  const lista = [
    '<script src="/js/jornada.js"></script>',
    '<script src="/js/pixel.js"></script>',
    '<script src="/js/funil.js"></script>',
  ];
  if (pagina.checkout) lista.push('<script src="/js/checkout.js"></script>');
  if (pagina.membro) lista.push('<script src="/js/membro.js"></script>');
  if (pagina.membro) lista.push('<script src="/vireon-en/js/i18n-dict.js"></script>');
  if (pagina.membro) lista.push('<script src="/vireon-en/js/conteudo-dict.js"></script>');
  if (pagina.membro) lista.push('<script src="/vireon-en/js/membro-ui.js" defer></script>');
  lista.push('<script src="/vireon-en/js/app.js" defer></script>');
  if (pagina.vsl === 'quiz') {
    lista.push('<script type="text/javascript">(function(){ var s=document.createElement("script"); s.src="https://scripts.converteai.net/d331dfa7-f65a-427e-934f-2c0eb96fde35/players/6af4af893b8119193afcee74/v4/player.js"; s.async=!0; document.head.appendChild(s); })();</script>');
  }
  if (pagina.vsl === 'offer') {
    lista.push('<script type="text/javascript">(function(){ var s=document.createElement("script"); s.src="https://scripts.converteai.net/d331dfa7-f65a-427e-934f-2c0eb96fde35/players/6af363ef05e11b886f13c5ea/v4/player.js"; s.async=!0; document.head.appendChild(s); })();</script>');
  }
  return lista.join('\n');
}

function montar(pagina, original) {
  const headUtil = reescreverCaminhos(extrairHeadUtil(original));
  const bodyInfo = extrairBody(original);
  let body = limparScripts(bodyInfo.body);
  body = reescreverCaminhos(body);
  body = ajustarPagina(body, pagina);
  const membroAttr = pagina.membro && pagina.page !== 'login' ? ' data-membro="1"' : '';
  return '<!DOCTYPE html>\n<html lang="en" class="' + htmlClass(original) + '">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n<meta name="robots" content="noindex,nofollow">\n<title>' +
    tituloDe(original) +
    '</title>\n' +
    headUtil +
    '\n' +
    scriptsCatalogo(pagina) +
    '\n</head>\n<body class="' + classeBody(bodyInfo.attrs) + '" data-page="' + pagina.page + '"' +
    membroAttr +
    (pagina.up ? ' data-up="' + pagina.up + '"' : '') +
    '>\n' +
    body.trim() +
    '\n</body>\n</html>\n';
}

function listarHtml(rel, acc) {
  const abs = path.join(ORIG, rel);
  if (!fs.existsSync(abs)) return acc;
  fs.readdirSync(abs, { withFileTypes: true }).forEach((item) => {
    const filho = path.join(rel, item.name).replace(/\\/g, '/');
    if (item.isDirectory()) listarHtml(filho, acc);
    else if (item.name === 'index.html') acc.push(filho);
  });
  return acc;
}

function paginaMembro(rel) {
  const dest = rel;
  const nome = rel.replace(/\/index\.html$/, '').replace(/^start\/?/, '') || 'home';
  return {
    src: rel,
    dest: dest,
    page: nome.split('/').pop() || 'home',
    checkout: false,
    membro: true,
  };
}

function htmlPerfil() {
  const casca = fs.readFileSync(path.join(DEST, 'start/profile/settings/index.html'), 'utf8');
  const itens = [
    ['Account settings', '/vireon-en/start/profile/settings/'],
    ['Saved articles and recipes', '/vireon-en/start/profile/saved/'],
    ['Completed programs', '/vireon-en/start/profile/programs/'],
    ['Notifications', '/vireon-en/start/notifications/'],
    ['Help and support', '/vireon-en/start/profile/help/'],
    ['Medical disclaimer', '/vireon-en/start/profile/disclaimer/'],
    ['Terms of use', '/vireon-en/start/profile/terms/'],
    ['Privacy policy', '/vireon-en/start/profile/privacy/'],
    ['Delete my account', '/vireon-en/start/profile/delete/'],
  ].map((item) => '<a class="block px-5 py-4 text-sm font-medium hover:bg-white/5" href="' + item[1] + '">' + item[0] + '</a>').join('');
  const miolo =
    '<p class="mb-4 rounded-2xl border border-warn/30 bg-warn/10 px-4 py-3 text-sm text-warn">Sample account. The progress on this profile is demonstration data stored in the local database.</p>' +
    '<div class="space-y-4">' +
    '<h1 class="font-display text-3xl">Profile</h1>' +
    '<section class="app-card p-5"><p class="font-display text-2xl" id="perfilNome">Member</p>' +
    '<p class="mt-1 text-sm text-mist" id="perfilEmail"></p>' +
    '<p class="mt-2 text-xs text-faint" id="perfilAcesso"></p></section>' +
    '<section class="app-card divide-y divide-white/5">' + itens + '</section>' +
    '<section class="app-card p-5"><h2 class="font-display text-lg">Install</h2>' +
    '<p class="mt-2 text-sm leading-6 text-mist">Use your browser\'s install or Add to Home Screen action. The installed app keeps the shell on this device. Your account and progress stay on the server and are not stored in the service worker.</p></section>' +
    '<a href="#" class="block text-sm font-semibold text-cyan">Open administrator tools</a>' +
    '<button type="button" class="app-btn-ghost w-full">Sign out</button></div>';
  return casca
    .replace(/<title>[^<]*<\/title>/, '<title>Profile · Vireon Protocol</title>')
    .replace('data-page="settings"', 'data-page="profile"')
    .replace(/<main id="content"[^>]*>[\s\S]*?<\/main>/, '<main id="content" class="mx-auto w-full min-w-0 max-w-5xl px-4 pb-28 pt-5 md:px-8 md:pb-12">' + miolo + '</main>');
}

function alias(arquivo, destino) {
  gravar(arquivo, '<!DOCTYPE html>\n<html lang="en"><head><meta charset="utf-8"><meta http-equiv="refresh" content="0;url=' + destino + '"><script src="/js/jornada.js"></script><script>location.replace(' + JSON.stringify(destino) + '+(location.search||""));</script></head><body></body></html>\n');
}

function main() {
  if (!fs.existsSync(ORIG)) {
    throw new Error('Export original do Vireon não encontrado: ' + ORIG);
  }
  fs.mkdirSync(path.join(DEST, 'js'), { recursive: true });
  require('./extrair-i18n-vireon.js');
  require('./extrair-conteudo-vireon.js');
  copiarDir('esquizz');
  copiarDir('images');
  copiarDir('media');
  copiarDir('_next/static/media');
  fs.mkdirSync(path.join(DEST, '_next/static/css'), { recursive: true });
  const cssOrig = path.join(ORIG, '_next/static/css/1502da25dc0fc4bf.css');
  const css = fs.readFileSync(cssOrig, 'utf8').replace(/\/dfc\//g, '/vireon-en/');
  fs.writeFileSync(path.join(DEST, '_next/static/css/1502da25dc0fc4bf.css'), css);

  const relatorio = [];
  PAGINAS.forEach((pagina) => {
    const html = montar(pagina, ler(pagina.src));
    gravar(pagina.dest, html);
    relatorio.push({
      dest: pagina.dest,
      bytes: html.length,
      old: /aff-capture|\/dfc\/|utmify|facebook.com\/tr/.test(html),
      funil: html.includes('/js/funil.js'),
      page: html.includes('data-page="' + pagina.page + '"'),
      css: html.includes('/vireon-en/_next/static/css/'),
    });
  });

  listarHtml('start', []).forEach((rel) => {
    const pagina = paginaMembro(rel);
    const html = montar(pagina, ler(rel));
    gravar(pagina.dest, html);
  });
  gravar('start/profile/index.html', htmlPerfil());

  alias('start/trick.html', '/vireon-en/start/trick/');
  alias('start/programs.html', '/vireon-en/start/programs/');
  alias('start/discover.html', '/vireon-en/start/discover/');
  alias('start/progress.html', '/vireon-en/start/progress/');
  alias('start/profile.html', '/vireon-en/start/profile/');

  const startCount = listarHtml('start', []).length;
  console.log(JSON.stringify({ paginas: relatorio, start: startCount, css: css.includes('/vireon-en/_next/static/media/') }, null, 2));
}

main();
