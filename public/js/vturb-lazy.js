/**
 * vturb-lazy.js — players Vturb só quando a pessoa toca na capa.
 * Um player por vez; abrir outro destrói o anterior.
 */
(function () {
  'use strict';
  var st = document.createElement('style');
  st.textContent = '.vt-lazy{position:relative;width:100%;aspect-ratio:9/16;max-height:420px;border-radius:10px;overflow:hidden;background:#111;cursor:pointer}.vt-lazy img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}.vt-lazy::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,transparent 50%,rgba(0,0,0,.5))}.vt-lazy .vt-play{position:absolute;left:50%;top:50%;transform:translate(-50%,-50%);width:58px;height:58px;border-radius:50%;background:rgba(255,255,255,.94);display:grid;place-items:center;z-index:1;box-shadow:0 10px 30px rgba(0,0,0,.35)}.vt-lazy .vt-play svg{margin-left:3px}.vt-lazy:active .vt-play{transform:translate(-50%,-50%) scale(.94)}.vt-lazy.on{aspect-ratio:auto;max-height:none;cursor:default}.vt-lazy.on::after{display:none}';
  document.head.appendChild(st);
  var current = null, loaded = {};
  function poster(el) {
    var id = el.getAttribute('data-player'), acc = el.getAttribute('data-account');
    el.classList.remove('on');
    el.innerHTML = '<img src="https://images.converteai.net/' + acc + '/players/' + id + '/thumbnail.jpg" alt="" loading="lazy" decoding="async"><span class="vt-play"><svg width="24" height="24" viewBox="0 0 24 24" fill="#111"><path d="M8 5v14l11-7z"/></svg></span>';
  }
  function destroy(el) {
    if (!el) return;
    var id = el.getAttribute('data-player');
    try { var inst = window.smartplayer && window.smartplayer.instances && window.smartplayer.instances.filter(function (i) { return i && i.options && i.options.id === id; })[0]; if (inst) { try { inst.pause(); } catch (e) {} try { inst.destroy(); } catch (e) {} } } catch (e) {}
    el.querySelectorAll('video,audio').forEach(function (v) { try { v.pause(); v.muted = true; v.src = ''; } catch (e) {} });
    poster(el);
  }
  function open(el) {
    if (current === el) return;
    destroy(current); current = el;
    var id = el.getAttribute('data-player'), acc = el.getAttribute('data-account');
    el.classList.add('on');
    el.innerHTML = '<vturb-smartplayer id="vid-' + id + '" style="display:block;width:100%"></vturb-smartplayer>';
    if (!loaded[id]) { loaded[id] = true; var s = document.createElement('script'); s.src = 'https://scripts.converteai.net/' + acc + '/players/' + id + '/v4/player.js'; s.async = true; document.head.appendChild(s); }
  }
  document.querySelectorAll('.vt-lazy[data-player]').forEach(function (el) { poster(el); el.addEventListener('click', function () { if (!el.classList.contains('on')) open(el); }); });
  document.addEventListener('visibilitychange', function () { if (document.hidden && current) { current.querySelectorAll('video').forEach(function (v) { try { v.pause(); } catch (e) {} }); } });
})();
