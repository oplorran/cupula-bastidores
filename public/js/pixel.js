(function () {
  'use strict';

  function eid(prefix) {
    return prefix + '_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 8);
  }

  function carregarPixel(pixelId, done) {
    if (!pixelId) return done && done();
    if (window.fbq) {
      window.fbq('init', pixelId);
      return done && done();
    }
    !(function (f, b, e, v, n, t, s) {
      if (f.fbq) return;
      n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
      if (!f._fbq) f._fbq = n;
      n.push = n; n.loaded = !0; n.version = '2.0'; n.queue = [];
      t = b.createElement(e); t.async = !0; t.src = v;
      s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s);
    })(window, document, 'script', 'https://connect.facebook.net/en_US/fbevents.js');
    window.fbq('init', pixelId);
    done && done();
  }

  function emailConhecido() {
    try {
      return localStorage.getItem('cc_email') || localStorage.getItem('cc_lead_email') || '';
    } catch (e) {
      return '';
    }
  }

  function enviar(eventName, eventId, custom) {
    var sessao = (window.CCJornada && window.CCJornada.sessao) || {};
    try {
      fetch('/api/eventos', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          event_name: eventName,
          event_id: eventId,
          visitor_id: sessao.visitor_id,
          page_url: location.href,
          custom_data: custom || {}
        }),
        keepalive: true
      }).catch(function () {});
    } catch (e) {}
    try {
      fetch('/api/capi', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          event_name: eventName,
          event_id: eventId,
          visitor_id: sessao.visitor_id,
          email: emailConhecido(),
          fbc: sessao.fbc,
          fbp: sessao.fbp,
          custom_data: custom || {}
        }),
        keepalive: true
      }).catch(function () {});
    } catch (e) {}
  }

  window.CCPixel = {
    pageView: function () {
      var id = eid('pv');
      if (window.fbq) window.fbq('track', 'PageView', {}, { eventID: id });
      enviar('PageView', id);
    },
    lead: function () {
      var id = eid('ld');
      if (window.fbq) window.fbq('track', 'Lead', {}, { eventID: id });
      enviar('Lead', id);
      return id;
    },
    initiateCheckout: function (plano) {
      var id = eid('ic');
      var custom = {
        value: plano && plano.preco,
        currency: (plano && plano.moeda) || 'USD',
        content_ids: plano && plano.checkout_codigo ? [plano.checkout_codigo] : [],
        content_type: 'product'
      };
      if (window.fbq) window.fbq('track', 'InitiateCheckout', custom, { eventID: id });
      enviar('InitiateCheckout', id, custom);
      return id;
    }
  };

  fetch('/api/funil?caminho=' + encodeURIComponent(location.pathname), { cache: 'no-store', credentials: 'same-origin' })
    .then(function (r) { return r.json(); })
    .then(function (funil) {
      window.CCFunil = funil;
      carregarPixel(funil.pixel_id, function () { window.CCPixel.pageView(); });
    })
    .catch(function () {});
})();
