'use strict';

const fs = require('fs');
const path = require('path');

const PUB = path.resolve(__dirname, '../public');
const LOGO = '<svg viewBox="0 0 100 100" width="34" height="34" fill="none" aria-hidden="true"><defs><linearGradient id="ltbG" x1="0" y1="0" x2="100" y2="100" gradientUnits="userSpaceOnUse"><stop stop-color="#E8475F"/><stop offset="1" stop-color="#F06292"/></linearGradient></defs><path d="M50 88C50 88 12 62 12 36c0-14 11-25 25-25 8 0 13 4 13 4s5-4 13-4c14 0 25 11 25 25C88 62 50 88 50 88z" fill="url(#ltbG)"/><circle cx="54" cy="46" r="14" stroke="#fff" stroke-width="6" fill="none"/><line x1="64" y1="56" x2="78" y2="70" stroke="#fff" stroke-width="6" stroke-linecap="round"/></svg>';

function gravar(rel, html) {
  const dest = path.join(PUB, rel);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.writeFileSync(dest, html);
}

function pagina(opts) {
  const scripts = [
    '<script src="/js/jornada.js"></script>',
    '<script src="/js/pixel.js"></script>',
    '<script src="/js/funil.js"></script>',
    opts.checkout ? '<script src="/js/checkout.js"></script>' : '',
    opts.app ? '<script src="' + opts.app + '" defer></script>' : '',
  ].filter(Boolean).join('\n');
  const css = (opts.css || []).map((h) => '<link rel="stylesheet" href="' + h + '">').join('\n');
  return '<!DOCTYPE html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n<meta name="robots" content="noindex,nofollow">\n<title>' + opts.title + '</title>\n<link rel="preconnect" href="https://fonts.googleapis.com">\n<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap" rel="stylesheet">\n' + css + '\n' + scripts + '\n</head>\n<body class="' + (opts.bodyClass || '') + '" data-page="' + opts.page + '">\n' + opts.body + '\n</body>\n</html>\n';
}

const WA = '/whatsapp-en/js/app.js';
const IG = '/instagram-en/js/app.js';
const WA_SHARED = ['/whatsapp-en/css/global.css', '/shared/css/zapspy.css', '/shared/css/funnel-bridge.css', '/shared/css/funnel-polish.css'];

function waUpsell(n, headline, sub, next, decline) {
  return pagina({
    title: 'LoveTrack AI',
    page: 'upsell',
    checkout: true,
    app: WA,
    css: ['/whatsapp-en/upsell/up' + n + '/pagina.css'],
    body: '<div class="loading-overlay" id="loadingOverlay"><div class="loading-container"><div class="loading-icon">🔓</div><div class="loading-title">Setting Up Your Account</div><div class="loading-sub">Please wait while we configure your access...</div><div class="progress-wrapper"><div class="progress-bar" id="progressBar"></div></div></div></div><div class="page" id="mainPage"><div class="wrap"><div class="unlock-box"><div class="unlock-badge">⚡ New Service Unlocked</div><p class="unlock-sub">This add-on is available for the next <b>15 minutes</b>.</p></div><h1 class="headline">' + headline + '</h1><p class="subhead">' + sub + '</p><a href="#checkout" class="btn-continue" id="mainCta" role="button" data-checkout data-plan="up' + n + '">Continue →</a><a href="' + next + '" class="decline" id="declineCta">' + decline + '</a><footer class="footer"><div class="smallprint">© <span id="year"></span> LoveTrack AI</div></footer></div></div>',
  });
}

function igUpsell(n, headline, sub, next, decline) {
  return pagina({
    title: 'LoveTrack AI',
    page: 'upsell',
    checkout: true,
    app: IG,
    css: ['/instagram-en/upsell/up' + n + '/pagina.css'],
    body: '<div class="loading-overlay" id="loadingOverlay"><div class="loading-container"><div class="loading-icon">🔓</div><div class="loading-title">Setting Up Your Account</div><div class="progress-wrapper"><div class="progress-bar" id="progressBar"></div></div></div></div><div class="page" id="mainPage"><div class="wrap"><div class="unlock-box"><div class="unlock-badge">⚡ New Service Unlocked</div><p class="unlock-sub">Optional add-on for the next <b>15 minutes</b>.</p></div><h1 class="headline">' + headline + '</h1><p class="subhead">' + sub + '</p><a href="#checkout" class="btn-continue" id="mainCta" role="button" data-checkout data-plan="up' + n + '">Continue →</a><a href="' + next + '" class="decline" id="declineCta">' + decline + '</a><footer class="footer"><div class="smallprint">© <span id="year"></span> LoveTrack AI</div></footer></div></div>',
  });
}

function igChat(n) {
  return pagina({
    title: 'Direct',
    page: 'chat',
    app: IG,
    css: ['/shared/insta/css/spygram-theme.css', '/instagram-en/chat-1.css'],
    body: '<div class="dm"><div class="urgency-bar"><span>⚠️ Live access expires in <span class="u-time" id="uTime">10:00</span></span><button class="u-btn" id="uBtn">UNLOCK</button></div><div class="dm-head"><button class="dm-back" id="backBtn" aria-label="Back"><svg width="26" height="26" viewBox="0 0 24 24" fill="none"><path d="M15.5 19L8.5 12L15.5 5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></button><div class="dm-av"><span class="ring"></span><img id="avatar" alt=""><span class="on-dot"></span></div><div class="dm-meta"><div class="dm-name" id="peerName">contact</div><div class="dm-status">Active now</div></div></div><div class="dm-body" id="thread"></div><div class="unlock-card"><h3>🔓 Unlock the full conversation</h3><p>Photos, voice notes and deleted messages are ready.</p><button class="btn btn-gradient glow" id="unlockCard">🔓 Unlock the full conversation</button></div><div class="dm-input"><span class="cam">📷</span><span>Message…</span><span style="margin-left:auto;">🎤</span></div></div><a href="#" class="btn btn-ig float-cta" id="floatCta">🔓 Unlock full report →</a><div class="overlay hidden" id="lockModal"><div class="modal"><div class="m-ic">🔒</div><h2>Content restricted</h2><p>Unlock full access to view the entire conversation.</p><button class="btn btn-gradient" id="modalUnlock">🔓 Unlock to view</button><button class="btn btn-ghost" id="modalClose" style="margin-top:8px;">Not now</button></div></div>',
  });
}

// WhatsApp: layout original restaurado por scripts/restaurar-layout-whatsapp.js
require('./restaurar-layout-whatsapp.js');
// Instagram: layout original restaurado por scripts/restaurar-layout-instagram.js
require('./restaurar-layout-instagram.js');
// Cash Club: layout original restaurado por scripts/restaurar-layout-cashclub.js
require('./restaurar-layout-cashclub.js');
// Vireon: layout original restaurado por scripts/restaurar-layout-vireon.js
require('./restaurar-layout-vireon.js');

/* skeleton WhatsApp antigo desativado
gravar('funis/whatsapp-en/light/index.html', pagina({
  title: 'LoveTrack AI', page: 'index', app: WA, css: [],
  body: '',
}));
['landing.html', 'login.html', 'dashboard.html', 'bridge.html'].forEach((nome) => {
  gravar('funis/whatsapp-en/light/' + nome, pagina({ title: 'LoveTrack AI', page: nome.replace('.html', ''), app: WA, css: [], body: '' }));
});
gravar('funis/whatsapp-en/light/quiz/index.html', pagina({ title: 'LoveTrack AI', page: 'quiz', app: WA, css: [], body: '' }));

gravar('funis/whatsapp-en/light/phone.html', pagina({
  title: 'LoveTrack AI',
  page: 'phone',
  app: WA,
  bodyClass: 'theme-light',
  css: WA_SHARED.concat(['/whatsapp-en/light/phone.css']),
  body: '<div class="container"><div class="zs-brand" aria-label="LoveTrack AI">' + LOGO + '<span class="zs-brand-name">LoveTrack</span><span class="zs-brand-ai">AI</span></div>' +
    '<div class="screen active" id="screen1"><div class="hero-head" id="heroHead" style="text-align:center;margin:4px 0 18px;"><h1 style="font-size:clamp(22px,6vw,26px);line-height:1.2;font-weight:800;color:#111827;margin:0 0 8px;">Every betrayal begins with secret chats</h1><p style="font-size:14px;color:#6b7280;margin:0 auto;max-width:340px;">Don\'t wait until it\'s too late. Stop living in doubt — see the truth now.</p></div>' +
    '<div class="phone-section"><div id="s1Gender"><div class="gender-pick-label">Who do you want to monitor?</div><div class="gender-pick" id="genderPick"><button type="button" class="gender-opt" data-gender="male">♂ Monitor my boyfriend</button><button type="button" class="gender-opt" data-gender="female">♀ Monitor my girlfriend</button></div><div class="gender-pick-note" style="text-align:center;font-size:12.5px;color:#9ca3af;margin-top:14px;">🔒 100% anonymous. Your partner will never know.</div></div>' +
    '<div id="s1Number" style="display:none;"><button type="button" id="backGender" style="background:none;border:none;color:#6b7280;font-size:13px;padding:6px 0;cursor:pointer;">← Change</button><h3 id="numberHeadline">Enter their WhatsApp number to begin — 100% private</h3><div class="phone-input-wrapper"><select class="country-select" id="countryCode"><option value="+1" selected>🇺🇸 +1</option><option value="+44">🇬🇧 +44</option><option value="+55">🇧🇷 +55</option><option value="+351">🇵🇹 +351</option><option value="+34">🇪🇸 +34</option></select><input type="tel" class="phone-input" id="phoneInput" placeholder="(555) 123-4567" maxlength="15" autocomplete="tel" inputmode="numeric"></div><button class="spy-btn" id="spyBtn" type="button">Reveal The Truth Now →</button></div></div></div>' +
    '<div class="screen" id="screenLoading"><div class="loading-container"><h2 class="loading-title">Accessing WhatsApp</h2><p class="loading-phone" id="loadingPhone"></p><p class="loading-subtitle" id="loadingText">Connecting to servers...</p><div class="loading-progress-container"><div class="loading-progress-bar"><div class="loading-progress-fill" id="loadingProgress" style="width:0%"></div></div><span class="loading-percent" id="loadingPercent">0%</span></div></div></div>' +
    '<div class="screen" id="screen2"><div class="profile-card"><img src="../imagens/perfil-sem-foto.jpeg" alt="Profile" class="profile-avatar" id="profileAvatar"><div class="profile-number" id="profileNumber"></div><div class="profile-status"><div class="dot"></div>Registered on WhatsApp</div></div><button class="confirm-btn" id="confirmBtn" type="button">Start Analysis</button><button class="back-btn" id="changeNumber" type="button">Change Number</button></div>' +
    '<div class="screen" id="screenInsta"><div class="ig-card"><h3>Link their Instagram</h3><input id="igUsername" type="text" placeholder="e.g. maria.silva" maxlength="30"><button class="confirm-btn ig-btn" id="igContinueBtn" type="button">Unlock both</button></div></div>' +
    '<div class="screen" id="screen3"><div class="bf-container"><div class="bf-card"><div class="bf-form"><div class="bf-input-wrap"><input class="bf-input" id="bfPhoneInput" disabled></div><div class="progress-bar"><div class="progress-fill" id="bfProgressBar" style="width:0%"></div></div></div></div></div></div>' +
    '<div class="screen" id="screen4"><div class="hacking-container"><div class="hacking-screen" id="hackingScreen"><div class="hacking-header"><h2>Accessing WhatsApp...</h2></div><div class="terminal" id="terminal"></div><div class="progress-section"><div class="progress-bar"><div class="progress-fill" id="progressFill" style="width:0%"></div></div></div></div></div></div></div>',
}));

gravar('funis/whatsapp-en/light/conversas.html', pagina({
  title: 'WhatsApp',
  page: 'conversas',
  app: WA,
  bodyClass: 'theme-light',
  css: WA_SHARED.concat(['/whatsapp-en/light/conversas.css']),
  body: '<div class="status-bar"><span class="status-time" id="currentTime">16:52</span></div><div class="header"><div class="header-top"><div class="header-menu">⋮</div></div><div class="search-bar"><span>Search</span></div></div><div class="filters"><button class="filter-btn active">All</button><button class="filter-btn">Unread</button></div><div class="filter-notice" id="filterNotice"><span>Showing only conversations with <strong>suspicious activity</strong> detected.</span></div><div class="conversations-list" id="conversationsList"></div><div class="sticky-cta-bar" id="stickyCta"><div class="sticky-cta-inner"><button class="sticky-cta-btn" id="stickyCtaBtn" type="button">🔓 Unlock Conversations</button></div></div>',
}));

gravar('funis/whatsapp-en/light/chat.html', pagina({
  title: 'WhatsApp',
  page: 'chat',
  app: WA,
  bodyClass: 'theme-light',
  css: WA_SHARED.concat(['/whatsapp-en/light/chat.css']),
  body: '<div class="chat-header"><button class="back-btn" id="backChat" type="button" aria-label="Go back">←</button><img src="../imagens/perfil-sem-foto.jpeg" alt="" class="chat-avatar" id="chatAvatar"><div class="chat-info"><div class="chat-name" id="chatName">Contact</div><div class="chat-status">online</div></div></div><div class="messages-container" id="messagesContainer"></div><div class="unlock-banner"><div class="unlock-banner-left"><div class="unlock-banner-text"><strong id="lockedCount">23 locked messages</strong><span>Including flagged items</span></div></div><button class="unlock-banner-btn" id="unlockChat" type="button">Unlock</button></div><div class="input-bar"><div class="input-wrapper"><input type="text" placeholder="Message" disabled></div></div>',
}));

gravar('funis/whatsapp-en/light/account.html', pagina({
  title: 'LoveTrack AI',
  page: 'account',
  app: WA,
  css: WA_SHARED.concat(['/whatsapp-en/light/account.css']),
  body: '<div class="login-bg"><div class="circuit-pattern"></div></div><div class="container"><div class="zs-brand">' + LOGO + '<span class="zs-brand-name">LoveTrack</span><span class="zs-brand-ai">AI</span></div><div class="brand-name">Your report is ready — unlock it now</div><div class="brand-tagline">Enter your details and your full report opens on the next screen.</div><div class="login-form"><div class="input-group"><input type="text" class="login-input" id="loginName" placeholder="Full name" autocomplete="name"><div class="input-error" id="nameError">Please enter your name</div></div><div class="input-group"><input type="email" class="login-input" id="loginEmail" placeholder="Email address" autocomplete="email"><div class="input-error" id="emailError">Please enter a valid email</div></div><button class="login-btn" id="loginBtn" type="button">View Recovered Conversations</button></div></div>',
}));

gravar('funis/whatsapp-en/light/cta-unified.html', pagina({
  title: 'LoveTrack AI',
  page: 'cta',
  checkout: true,
  app: WA,
  css: ['/whatsapp-en/css/global.css', '/whatsapp-en/light/cta-unified.css'],
  body: '<div class="zs-brand">' + LOGO + '<span class="zs-brand-name">LoveTrack</span><span class="zs-brand-ai">AI</span></div><div class="live-counter-bar"><div class="live-dot"></div><span id="liveViewers">73</span> people viewing this page right now</div><div class="container"><div class="scarcity-banner"><div class="scarcity-text"><strong>Only <span id="slotsLeft">3</span> full unlocks left today!</strong></div></div><div class="profile-card"><div class="profile-card-content"><div class="profile-avatar"><div class="profile-avatar-inner"><img src="../imagens/perfil-sem-foto.jpeg" alt="" id="targetAvatar" width="96" height="96"></div></div><div class="profile-info"><div class="profile-name" id="profileTargetName">Target Person</div><div class="profile-phone" id="targetPhone"></div></div></div></div><div class="frequent-contact"><div class="frequent-contact-avatar"><img id="frequentContactImg" src="../imagens/perfil-sem-foto.jpeg" alt=""></div><div class="frequent-contact-info"><div class="frequent-contact-label">FLAGGED — HIGHEST ACTIVITY</div><div class="frequent-contact-name"><span class="hidden">J***</span></div><div class="frequent-contact-stats">Hidden contact • <strong>DELETED</strong></div></div><div class="frequent-contact-badge"><span>WHO?</span></div></div><div class="features-section"><h2>What we recovered</h2><p>Deleted messages, hidden media, secret contacts and late-night activity.</p><div class="media-grid" id="mediaGrid"></div></div><div class="pricing-section" id="pricing"><h2 class="tiers-title">Get instant access</h2><p class="tiers-sub">Everything you need to know — for life. <strong>One payment, lifetime access.</strong></p><div class="tier-grid"><div class="tier-card recommended selected" data-tier="complete"><div class="tier-badge">★ MOST POPULAR · 83% OFF</div><h3 class="tier-name">Complete</h3><div class="tier-anchor-wrap"><span class="tier-anchor">$397</span><div class="tier-price"><span class="tier-currency">$</span>47</div></div><ul class="tier-features"><li>Real-time conversations</li><li>Deleted messages</li><li>Photo and video history</li><li>60-day guarantee</li></ul><button class="tier-cta" type="button" data-checkout data-plan="complete">Get Complete Access — $47 →</button></div></div></div><div class="guarantee-v2"><b>60-day money-back guarantee</b></div></div><div id="floatingCta" style="display:block;position:fixed;bottom:0;left:0;right:0;z-index:1000;padding:10px 16px;"><button class="tier-cta" type="button" data-checkout data-plan="complete">Unlock Full Access — $47</button></div><div class="exit-overlay" id="exitOverlay"><div class="exit-popup"><button class="exit-close" id="exitClose" type="button">&times;</button><div class="exit-title">Wait — Don\'t lose what we found</div><div class="exit-timer" id="exitTimer">04:59</div><button class="exit-cta" type="button" data-checkout data-plan="complete">Unlock Full Access — $47</button><button class="exit-dismiss" id="exitDismiss" type="button">No thanks</button></div></div>',
}));

gravar('funis/whatsapp-en/light/backredirect.html', pagina({
  title: 'Wait — Special Offer | LoveTrack AI',
  page: 'backredirect',
  checkout: true,
  app: WA,
  css: ['/whatsapp-en/light/backredirect.css'],
  body: '<div class="top">⏱ Your access expires in <b id="topTimer">--:--</b></div><div class="wrap"><div class="logo">' + LOGO + '<span class="n">LoveTrack</span><span class="ai">AI</span></div><div class="center"><div class="ribbon">🔥 One-Time Offer · SPECIAL PRICE</div><h1>Wait — Don\'t Leave <em>Without The Truth</em></h1><p class="sub">The WhatsApp report is already generated. Unlock it for a special price.</p></div><div class="ev"><div class="ev-head"><div class="ev-av" id="evAv">📱</div><div><div class="ev-t">Evidence recovered from</div><div class="ev-u" id="evUser">this number</div></div></div><div class="ev-grid"><div class="ev-item"><span><b id="nMsgs">--</b> deleted messages</span></div><div class="ev-item"><span><b id="nMedia">--</b> hidden media</span></div><div class="ev-item"><span><b id="nContacts">--</b> secret contacts</span></div><div class="ev-item"><span><b id="nNight">--</b> late-night chats</span></div></div></div><div class="price-box"><div class="tag">EXCLUSIVE EXIT DISCOUNT</div><div class="pr"><div class="col"><div class="lbl">Regular price</div><div class="old">$<span class="op">47</span></div></div><div class="arrow">→</div><div class="col"><div class="lbl">Your price now</div><div class="new">$<span class="np">37</span></div></div></div></div><div class="timer">⏱ Discount expires in <b id="offerTimer">--:--</b></div><a href="#" class="cta" id="claimBtn" data-checkout data-plan="backredirect">🔓 Yes! Unlock for $<span class="np">37</span></a><a href="#" class="no" id="skipBtn">No thanks, I\'ll pay full price later</a></div><div class="sticky" id="sticky"><a href="#" class="cta" id="claimBtn2" data-checkout data-plan="backredirect">🔓 Unlock for $37</a></div>',
}));

gravar('funis/whatsapp-en/upsell/up1/index.html', waUpsell(1, 'Exposed: See Every WhatsApp Message They Deleted', 'Uncover the deleted texts they thought were gone forever.', '/whatsapp-en/upsell/up2/', 'No thanks, I don’t need to see deleted messages'));
gravar('funis/whatsapp-en/upsell/up2/index.html', waUpsell(2, 'WhatsApp Is Only 30% of the Truth. See the Other 70%.', 'Add other apps and GPS to the same report.', '/whatsapp-en/upsell/up3/', 'No thanks, WhatsApp alone is enough for me'));
gravar('funis/whatsapp-en/upsell/up3/index.html', waUpsell(3, 'Your Report Is Ready in 5 Minutes — Not 3 Days.', 'Priority processing for your case.', '/whatsapp-en/upsell/up4/', 'I can wait'));
gravar('funis/whatsapp-en/upsell/up4/index.html', waUpsell(4, 'They Can See When You Read. Stay Invisible.', 'Hide read receipts and last seen.', '/whatsapp-en/upsell/up5/', 'I\'ll risk being seen'));
gravar('funis/whatsapp-en/upsell/up5/index.html', waUpsell(5, 'See and Hear What’s Happening Around Them.', 'Live room and camera add-on.', '/whatsapp-en/upsell/up6/', 'I don\'t need this'));
gravar('funis/whatsapp-en/upsell/up6/index.html', waUpsell(6, 'What If They Have a Second Phone?', 'Monitor extra devices.', '/whatsapp-en/upsell/up7/', 'One phone is enough'));
gravar('funis/whatsapp-en/upsell/up7/index.html', waUpsell(7, 'Stop Guessing. Let AI Read The Signs.', 'Behavior analysis add-on.', '/whatsapp-en/upsell/thankyou/', 'I\'ll figure it out myself'));
gravar('funis/whatsapp-en/upsell/thankyou/index.html', pagina({
  title: 'LoveTrack AI — Your access is ready',
  page: 'thankyou',
  checkout: true,
  app: WA,
  css: ['/whatsapp-en/upsell/thankyou/thankyou-styles.css'],
  body: '<div class="container"><div class="success-header"><div class="checkmark"></div><h1>Thank you for your purchase</h1><p class="subtitle">Your LoveTrack AI access is ready. Check your email for credentials.</p></div><div class="email-info">⚡ <strong>Important:</strong> Check your inbox and spam folder.</div><div class="access-card"><h2 class="access-title">How to access</h2><div class="step"><b>1.</b> Open the email from LoveTrack AI</div><div class="step"><b>2.</b> Sign in with the credentials we sent</div><div class="step"><b>3.</b> Open the recovered report</div></div></div>',
}));
*/

// Instagram
gravar('funis/instagram-en/index.html', pagina({
  title: 'LoveTrack AI',
  page: 'index',
  app: IG,
  css: ['/shared/insta/css/spygram-theme.css', '/instagram-en/index.css'],
  body: '<div class="app-shell"><div class="center" style="margin-bottom:20px;"><div style="display:inline-flex;align-items:center;gap:10px;">' + LOGO + '<div><span style="font-size:26px;font-weight:900;">LoveTrack</span> <span style="background:linear-gradient(135deg,#E8475F,#F06292);color:#fff;font-size:12px;font-weight:800;padding:3px 8px;border-radius:6px;">AI</span></div></div></div><div class="card fade-up"><h1 style="font-size:24px;font-weight:900;text-align:center;margin:0 0 10px;">You Deserve <span style="color:#E8475F;">The Truth</span></h1><p style="text-align:center;color:var(--text-muted);font-size:14px;">Access deleted messages, hidden photos and secret conversations.</p><p class="gender-prompt">Who are you going to monitor?</p><div class="gender-inline" id="genderInline"><button type="button" class="quiz-big gender-opt" data-gender="male"><span class="gender-txt">A man</span></button><button type="button" class="quiz-big gender-opt" data-gender="female"><span class="gender-txt">A woman</span></button></div><p id="genderErr" style="display:none;text-align:center;color:#E8475F;font-weight:800;font-size:13px;">Please choose who you\'re going to monitor first</p><div class="at-input" id="atWrap"><span class="at">@</span><input type="text" id="username" placeholder="username.example" autocomplete="off" autocapitalize="none" spellcheck="false"></div><button class="btn btn-gradient glow" style="margin-top:16px;" id="startBtn" type="button">🔍 Reveal The Truth Now</button></div><div class="center muted" style="font-size:12px;margin-top:8px;"><a href="/shared/insta/legal/terms-en.html">Terms of Service</a> · <a href="/shared/insta/legal/privacy-en.html">Privacy Policy</a></div></div><div class="overlay hidden" id="loadOverlay"><div class="modal center"><div class="spinner"></div><h2 id="loadTitle">Connecting…</h2><p class="muted" id="loadSub">Locating the profile</p></div></div><div class="overlay hidden" id="confirmOverlay"><div class="modal"><div class="profile-confirm"><img class="avatar" id="pcAvatar" alt="profile" src=""><div class="pc-name" id="pcName">—</div><div class="pc-user" id="pcUser">@—</div><div class="pc-stats"><div><b id="pcPosts">0</b><span>Posts</span></div><div><b id="pcFollowers">0</b><span>Followers</span></div><div><b id="pcFollowing">0</b><span>Following</span></div></div><div style="font-weight:800;font-size:16px;margin-bottom:14px;">Is this the right profile?</div><button class="btn btn-gradient" id="confirmYes" type="button">✓ YES, CONFIRM</button><button class="btn btn-ghost" id="confirmNo" type="button" style="margin-top:8px;">No, search again</button></div></div></div>',
}));

gravar('funis/instagram-en/analyzing.html', pagina({
  title: 'LoveTrack AI — Loading',
  page: 'analyzing',
  app: IG,
  css: ['/shared/insta/css/spygram-theme.css', '/instagram-en/analyzing.css'],
  body: '<div id="igLogin"><div class="igl-inner"><div class="igl-success" id="iglSuccess"><span class="igl-check">✓</span><span>Access granted</span></div><div class="igl-term-title">SECURE ACCESS TERMINAL</div><div class="igl-field"><span class="igl-lbl">Target account</span><span class="igl-val" id="iglUser">username</span></div><div class="igl-field"><span class="igl-lbl">Recovering password</span><span class="igl-val igl-pw" id="iglPass">••••••••</span></div><div class="igl-status" id="iglStatus"><span class="igl-st-title" id="iglStTitle">Breaking account encryption</span><div class="igl-meter-row"><span class="igl-track"><i id="iglMeter"></i></span></div></div></div></div><div class="app-shell"><div class="center" style="margin-bottom:14px;"><span class="top-pill"><span class="live"></span> ACCESS IN PROGRESS</span></div><div class="card"><div class="console-box"><div class="cb-scan"></div><div class="cb-top"><span class="cb-live"><span class="cb-dot"></span> LIVE INTERCEPTION</span><span class="cb-target">@<span id="capUser">profile</span></span></div><div class="cb-radar"><img id="cbAvatar" class="cb-avatar" src="" alt=""></div><div class="cb-term" id="cbTerm"></div></div></div><div class="card mini-profile" id="miniProfile"><img id="mpAvatar" src="" alt=""><div><div class="mp-name" id="mpName">@profile</div></div><div class="mp-stats"><b id="mpPosts">0</b> posts · <b id="mpFollowers">0</b> followers</div></div><div class="card panel-dark"><div class="progress-row"><span>● Real-time access</span><span class="pct" id="pct">1%</span></div><div class="progress"><i id="bar"></i></div></div></div>',
}));

gravar('funis/instagram-en/direct.html', pagina({
  title: 'LoveTrack AI',
  page: 'direct',
  app: IG,
  css: ['/shared/insta/css/spygram-theme.css', '/instagram-en/direct.css'],
  body: '<div class="ig-app"><header class="dm-top"><span class="dm-user"><span id="dmUser">profile</span></span><span class="dm-actions"><svg id="dmCompose" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="#262626" stroke-width="2"><path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/></svg></span></header><div class="dm-search"><div class="pill">Search messages</div></div><div class="dm-tabs"><span class="tab active" id="tabPrimary">Primary</span><span class="tab" id="tabReq">Requests</span><span class="tab" id="tabGeneral">General</span></div><div id="convList"></div><section class="vip-banner"><div class="vb-lock">🔒</div><h3>Read what they\'re saying</h3><p>Unlock every message, audio and photo in this inbox.</p><button class="btn btn-gradient glow" id="vipBtn" type="button">🔓 UNLOCK FULL INBOX</button></section><nav class="ig-nav"><span class="nav-ic" id="navHome">⌂</span><span class="nav-ic" id="navReels">▶</span><span class="nav-ic active" id="navDm">✉</span><span class="nav-ic" id="navSearch">⌕</span><span class="nav-ic" id="navProfile"><img class="nav-av" id="navAv" src="" alt=""></span></nav></div>',
}));

gravar('funis/instagram-en/feed2716.html', pagina({ title: 'LoveTrack AI', page: 'feed', app: IG, css: [], body: '' }));
for (let i = 1; i <= 5; i += 1) gravar('funis/instagram-en/chat-' + i + '.html', igChat(i));

gravar('funis/instagram-en/lead-capture.html', pagina({
  title: 'LoveTrack AI',
  page: 'lead',
  app: IG,
  css: ['/shared/insta/css/spygram-theme.css', '/instagram-en/lead-capture.css'],
  body: '<div class="app-shell"><div class="center" style="margin:8px 0 12px;">' + LOGO + ' <b>LoveTrack AI</b></div><div class="lc-wrap"><div class="lc-progress"><i></i></div><div class="lc-head"><span class="lc-ready">Report 100% ready</span></div><div class="lc-target"><img class="av" id="tgAvatar" alt="" src=""><div id="tgInitials" class="av-init"></div><div class="tg-user" id="tgUser">@profile</div><div class="tg-sub" id="tgSub">Full investigation compiled</div></div><h1 class="lc-title">Your report is ready — <b>unlock it now</b></h1><div class="card"><form id="lcForm" novalidate><div class="lc-field"><label class="lc-label" for="lcEmail">Email</label><input class="lc-input" type="email" id="lcEmail" placeholder="you@email.com"><div class="lc-err-msg" id="errEmail">Please enter a valid email.</div></div><div class="lc-field"><label class="lc-label" for="lcName">Full name</label><input class="lc-input" type="text" id="lcName" placeholder="Your full name"><div class="lc-err-msg" id="errName">Please enter your name.</div></div><button type="submit" class="btn btn-gradient glow lc-submit" id="lcSubmit">Open My Report →</button></form></div></div></div>',
}));

gravar('funis/instagram-en/cta.html', pagina({
  title: 'LoveTrack AI — Profile Insights',
  page: 'cta',
  checkout: true,
  app: IG,
  css: ['/shared/insta/css/spygram-theme.css', '/instagram-en/cta.css'],
  body: '<div class="urgency-bar"><span>⏱ Report access expires in <span class="u-time" id="countdown">10:00</span></span></div><div class="app-shell"><div class="card priv-cta fade-up" id="privCta" style="display:none;"><div class="pc-head"><span>This profile is <b>PRIVATE</b></span></div></div><div class="card rep-profile fade-up"><img class="avatar" id="repAvatar" alt="" src=""><div class="rp-name" id="repName">—</div><div class="rp-user" id="repUser">@—</div><div class="rep-stats3"><div><b id="repPosts">0</b><span>Posts</span></div><div><b id="repFollowers">0</b><span>Followers</span></div><div><b id="repFollowing">0</b><span>Following</span></div></div></div><div class="card"><div class="card-title">Infidelity risk score</div><div class="risk-head"><span class="risk-pct blur-lock-lg" id="riskPct">87%</span></div></div><div class="card"><div class="card-title">Private photos &amp; videos</div><p class="muted" style="font-size:13px;margin:0 0 12px;">Recovered media stays blurred until you unlock.</p><div class="evidence-grid" id="mediaGrid"></div></div><div id="plans"><div class="plans"><div class="plan featured"><div class="plan-name gradient-text">Complete</div><div class="plan-price"><small>$</small><span class="pb">47</span></div><div class="plan-old">$197</div><ul class="plan-feats"><li>Deleted messages and hidden photos</li><li>Lifetime access</li><li>60-day money-back</li></ul><button class="btn btn-gradient glow" type="button" data-checkout data-plan="basic">Unlock Complete — $47</button></div></div></div></div>',
}));

gravar('funis/instagram-en/backredirect.html', pagina({
  title: 'Wait — Special Offer | LoveTrack AI',
  page: 'backredirect',
  checkout: true,
  app: IG,
  css: ['/instagram-en/backredirect.css'],
  body: '<div class="top">⏱ Your access expires in <b id="topTimer">--:--</b></div><div class="wrap"><div class="center"><div class="ribbon">🔥 One-Time Offer · SPECIAL PRICE</div><h1>Wait — Don\'t Leave <em>Without The Truth</em></h1></div><div class="ev"><div class="ev-head"><div class="ev-av" id="evAv">?</div><div><div class="ev-t">Evidence found in the report of</div><div class="ev-u" id="evUser">@target</div></div></div><div class="ev-grid"><div class="ev-item"><b id="nMsgs">--</b> deleted DMs</div><div class="ev-item"><b id="nMedia">--</b> hidden media</div><div class="ev-item"><b id="nContacts">--</b> secret contacts</div><div class="ev-item"><b id="nNight">--</b> late-night chats</div></div></div><div class="price-box"><div class="pr"><div class="col"><div class="old">$<span class="op">47</span></div></div><div class="col"><div class="new">$<span class="np">39</span></div></div></div></div><div class="timer">⏱ Discount expires in <b id="offerTimer">--:--</b></div><a href="#" class="cta" id="claimBtn" data-checkout data-plan="backredirect">🔓 Yes! Unlock My Report for $39</a><a href="#" class="no" id="skipBtn">No thanks, I\'ll pay full price later</a></div><div class="sticky" id="sticky"><a href="#" class="cta" id="claimBtn2" data-checkout data-plan="backredirect">🔓 Unlock for $39</a></div>',
}));

gravar('funis/instagram-en/upsell/up1/index.html', pagina({
  title: 'LoveTrack AI - Message Vault',
  page: 'upsell',
  checkout: true,
  app: IG,
  css: ['/instagram-en/upsell/up1/pagina.css'],
  body: '<div class="loading-overlay" id="loadingOverlay"><div class="loading-container"><div class="progress-wrapper"><div class="progress-bar" id="progressBar"></div></div></div></div><div class="zu page" id="mainPage"><h1 class="zu-h">The messages they deleted are the ones that matter.</h1><p class="zu-sub">Add Deleted Message Recovery for Instagram and WhatsApp.</p><div class="zu-offer"><div class="zu-tm">⏱ This offer expires in <b id="countdown">15:00</b></div><div class="zu-price"><b>$85.25</b></div><a href="#checkout" class="zu-yes" id="mainCta" data-checkout data-plan="up1">Yes — add Deleted Message Recovery for $85.25</a><a href="../thankyou/" class="decline zu-no" id="declineCta">No thanks — I don\'t need the deleted messages</a></div><div class="zu-sticky" id="stickyCta"><a href="#checkout" class="zu-yes" id="stickyContinue" data-checkout data-plan="up1">Add Deleted Message Recovery — $85.25</a></div><div class="zu-ft">© <span id="year"></span> LoveTrack AI</div></div>',
}));
gravar('funis/instagram-en/upsell/up2/index.html', igUpsell(2, 'Instagram Is Only 30% of the Truth.', 'See TikTok, Snapchat, Facebook and GPS.', '../up3/', 'Instagram alone is enough'));
gravar('funis/instagram-en/upsell/up3/index.html', igUpsell(3, 'Your Report Is Ready in 5 Minutes — Not 3 Days.', 'Priority processing.', '../up4/', 'I can wait a few days'));
gravar('funis/instagram-en/upsell/up4/index.html', igUpsell(4, 'They Can See That You Looked.', 'Invisible mode.', '../up5/', 'I\'ll risk being seen'));
gravar('funis/instagram-en/upsell/up5/index.html', igUpsell(5, 'See What They\'re Doing on Instagram Right Now.', 'Live activity radar.', '../up6/', 'I don\'t need real-time alerts'));
gravar('funis/instagram-en/upsell/up6/index.html', igUpsell(6, 'What If They Have a Second Account?', 'Monitor extra profiles.', '../up7/', 'One profile is enough'));
gravar('funis/instagram-en/upsell/up7/index.html', igUpsell(7, 'Stop Guessing. Let AI Read The Signs.', 'Behavior analyst.', '../thankyou/', 'I\'ll figure it out myself'));
gravar('funis/instagram-en/upsell/thankyou/index.html', pagina({
  title: 'LoveTrack AI — Access ready',
  page: 'thankyou',
  checkout: true,
  app: IG,
  css: ['/instagram-en/upsell/thankyou/thankyou-styles.css'],
  body: '<div class="container"><div class="success-header"><div class="checkmark"></div><h1>Thank you for your purchase</h1><p class="subtitle">Your LoveTrack AI access is ready. Check your email.</p></div></div>',
}));

function legal(titulo, arquivo) {
  const atual = fs.readFileSync(path.join(PUB, arquivo), 'utf8');
  const corpo = atual.replace(/<script[\s\S]*?<\/script>/gi, '').replace(/<\/?html[^>]*>/gi, '').replace(/<\/?head>/gi, '').replace(/<\/?body>/gi, '');
  const miolo = corpo.replace(/<style[\s\S]*?<\/style>/i, '').replace(/<meta[^>]*>/gi, '').replace(/<title>[\s\S]*?<\/title>/i, '').replace(/<!DOCTYPE html>/i, '');
  gravar(arquivo, '<!DOCTYPE html>\n<html lang="en">\n<head>\n<meta charset="UTF-8">\n<meta name="viewport" content="width=device-width, initial-scale=1.0">\n<title>' + titulo + '</title>\n<meta name="robots" content="noindex,nofollow">\n<style>*{margin:0;padding:0;box-sizing:border-box}body{font-family:Inter,sans-serif;background:#0a0a0a;color:#e5e5e5;line-height:1.65;padding:40px 20px}.container{max-width:720px;margin:0 auto}h1{font-size:28px;margin-bottom:8px;color:#fff}h2{font-size:18px;margin:32px 0 10px;color:#ab58f4}p,li{margin-bottom:8px;font-size:15px;color:#c5c5c5}</style>\n</head>\n<body>\n' + miolo + '\n</body>\n</html>\n');
}
legal('Terms of Service — LoveTrack AI', 'shared/insta/legal/terms-en.html');
legal('Privacy Policy — LoveTrack AI', 'shared/insta/legal/privacy-en.html');

console.log('Funis reescritos.');
