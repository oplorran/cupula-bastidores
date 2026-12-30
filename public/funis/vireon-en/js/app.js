(function () {
  'use strict';

  var P = window.CCPagina;
  var page = document.body.getAttribute('data-page') || '';
  var BASE = '/vireon-en';
  var AGE_BANDS = ['25 - 35 years', '36 - 50 years', '51 - 65 years', '65+ years'];
  var QUESTIONS = [
    { id: 'symptom', title: 'Which of these problems describes your current situation?', help: 'Your symptoms tell us which complementary ingredient you need.', multiple: true, options: ['I lose my erection before finishing', "I don't have the firmness I used to", 'I notice reduced size or girth', 'Less desire than before'] },
    { id: 'duration', title: 'How long have you been noticing these changes?', help: 'This helps us calculate the strength of your first dose.', options: ['Less than 6 months', '6 months to 2 years', '2 to 5 years', 'More than 5 years'] },
    { id: 'baking_soda', title: 'Do you have baking soda at home?', help: 'It is the main ingredient of your protocol.', options: ['Yes, I have some at home', 'No, but I can get it easily'], emojis: ['✅', '🛒'] },
    { id: 'lemon', title: 'Do you have a fresh lemon or lemon juice at home?', help: 'Lemon activates the alkaline reaction.', options: ['Yes', 'No, but I can buy some'], emojis: ['✅', '🛒'] },
    { id: 'spice', title: 'Do you have ginger, cinnamon or pepper at home?', help: 'One of them is your third ingredient. Which one depends on your answers.', options: ['Yes, I have at least one', "I'm not sure"], emojis: ['✅', '⚠️'] },
    { id: 'allergy', title: 'Are you allergic to any natural spice?', help: 'We need to know this to adapt your formula safely.', options: ['No, no allergies', 'Yes, I am allergic'], emojis: ['✅', '⚠️'] },
    { id: 'tried', title: 'What have you already tried to fix this problem?', help: 'This helps us exclude what does NOT work from your protocol.', multiple: true, options: ['Viagra or Cialis', 'Natural supplements', 'Exercises (Kegel, etc.)', 'Psychological therapy', 'A visit to the urologist', "Nothing — this is the first time I'm looking for help"] },
    { id: 'goal', title: 'What is your main goal?', help: 'This calibrates the strength of your formula.', options: ['Get hard, lasting erections back', 'Increase penis size', 'Last longer in bed', 'All of the above'] },
    { id: 'sleep', title: 'How many hours do you sleep per night?', help: 'Sleep duration affects the best time to take the mix.', options: ['Less than 5 hours', '5 to 7 hours', '7 to 9 hours', 'More than 9 hours'] },
    { id: 'water', title: 'How much water do you drink per day?', help: 'Hydration speeds up the alkaline reaction of baking soda.', options: ['Almost none', 'Less than 34 oz (1 L)', '34 to 68 oz (1–2 L)', 'More than 68 oz (2 L)'] },
    { id: 'routine', title: 'What does your day look like?', help: 'This determines the best time to take the mix.', multiple: true, options: ['I work outside the home', 'I work from home (remote)', 'I take care of the home/family', 'I am a student', 'I am retired'] }
  ];
  var STEP_OF_QUESTION = [3, 4, 6, 7, 8, 9, 12, 13, 14, 15, 16];
  var QUESTION_STEPS = [2, 3, 4, 6, 7, 8, 9, 12, 13, 14, 15, 16];
  var GROUPS = [[2, 3, 4], [6, 7, 8, 9], [12, 13, 14, 15, 16], [23]];
  var PREVIEW = {
    '45° Angle': 'Direct stimulation of the female G-spot.',
    'Variable Rhythm': 'The key to multiple orgasms.',
    '3-3 Control': 'Technique to last over 40 minutes.'
  };

  function ir(url) { P.ir(url); }
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $all(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  function cookieTem(nome) {
    return document.cookie.split(';').some(function (c) { return c.trim() === nome + '=1'; });
  }

  function gravarCookie(nome) {
    try { document.cookie = nome + '=1; path=/; max-age=2592000; SameSite=Lax'; } catch (e) {}
  }

  function lerJson(chave, fallback) {
    try { return JSON.parse(localStorage.getItem(chave) || sessionStorage.getItem(chave) || 'null') || fallback; } catch (e) { return fallback; }
  }

  /* ---------- Quiz ---------- */
  if (page === 'quiz') {
    var stage = { kind: 'age' };
    var answers = {};
    var ageBand = null;
    var age = 45;
    var weight = 78;
    var unit = 'lb';
    var guarantee = false;
    var recipeReady = false;
    var vslUnlocked = false;
    var toast = null;
    var exitModal = false;
    var percent = 0;
    var line = 0;
    var holdTimeout = null;
    var holdInterval = null;
    var timers = [];

    function qIndex(id) {
      for (var i = 0; i < QUESTIONS.length; i++) if (QUESTIONS[i].id === id) return i;
      return -1;
    }

    function stepOf() {
      if (stage.kind === 'age') return 2;
      if (stage.kind === 'question') return STEP_OF_QUESTION[stage.index];
      if (stage.kind === 'saved') return 5;
      if (stage.kind === 'confirmed') return 10;
      if (stage.kind === 'vsl') return 11;
      if (stage.kind === 'calibrated') return 17;
      if (stage.kind === 'analysis') return 18;
      if (stage.kind === 'howto') return 19;
      if (stage.kind === 'stories') return 20;
      if (stage.kind === 'loading') return 21;
      if (stage.kind === 'guarantee') return 22;
      return 23;
    }

    function progressOf(step) {
      for (var i = 0; i < GROUPS.length; i++) {
        var at = GROUPS[i].indexOf(step);
        if (at !== -1) return ((at + 1) / GROUPS[i].length) * 100;
      }
      return 100;
    }

    function phaseLabel(step) {
      if (step <= 4) return 'Profile assessment';
      if (step <= 10) return 'Ingredient check';
      if (step <= 16) return 'Dose calibration';
      return 'Protocol ready';
    }

    function sectionLabel(step) {
      if (step >= 2 && step <= 4) return (step - 1) + '/3';
      if (step >= 6 && step <= 9) return (step - 5) + '/4';
      if (step >= 12 && step <= 16) return (step - 11) + '/5';
      return '';
    }

    function salvarResposta(passo, valor) {
      try {
        var atual = JSON.parse(localStorage.getItem('esquiz_quiz_answers') || '{}');
        atual[String(passo)] = valor;
        localStorage.setItem('esquiz_quiz_answers', JSON.stringify(atual));
      } catch (e) {}
    }

    function salvarTudo() {
      try {
        sessionStorage.setItem('vireon_answers', JSON.stringify({
          age_weight: answers.age_weight, symptom: answers.symptom, duration: answers.duration,
          tried: answers.tried, goal: answers.goal, sleep: answers.sleep, water: answers.water,
          routine: answers.routine, ageBand: ageBand, age: age, weight: weight, unit: unit
        }));
      } catch (e) {}
    }

    function goOffer() {
      salvarTudo();
      try { localStorage.setItem('esquiz_quiz_completed', '1'); } catch (e) {}
      ir(BASE + '/offer.html');
    }

    function stopHold() {
      if (holdTimeout) clearTimeout(holdTimeout);
      if (holdInterval) clearInterval(holdInterval);
      holdTimeout = holdInterval = null;
    }

    function startHold(apply) {
      apply();
      holdTimeout = setTimeout(function () {
        holdInterval = setInterval(apply, 75);
      }, 400);
    }

    function limparTimers() {
      timers.forEach(function (id) { clearTimeout(id); clearInterval(id); });
      timers = [];
      stopHold();
    }

    function advance() {
      if (stage.kind === 'age') stage = { kind: 'question', index: 0 };
      else if (stage.kind === 'question') {
        if (stage.index === qIndex('duration')) stage = { kind: 'saved' };
        else if (stage.index === qIndex('allergy')) stage = { kind: 'confirmed' };
        else if (stage.index + 1 >= QUESTIONS.length) stage = { kind: 'calibrated' };
        else stage = { kind: 'question', index: stage.index + 1 };
      } else if (stage.kind === 'saved') stage = { kind: 'question', index: qIndex('baking_soda') };
      else if (stage.kind === 'confirmed') stage = { kind: 'vsl' };
      else if (stage.kind === 'vsl') stage = { kind: 'question', index: qIndex('tried') };
      else if (stage.kind === 'calibrated') stage = { kind: 'analysis' };
      else if (stage.kind === 'analysis') stage = { kind: 'howto' };
      else if (stage.kind === 'howto') stage = { kind: 'stories' };
      else if (stage.kind === 'stories') stage = { kind: 'loading' };
      else if (stage.kind === 'loading') stage = { kind: 'guarantee' };
      recipeReady = false;
      if (stage.kind !== 'vsl') vslUnlocked = false;
      render();
    }

    function back() {
      if (stage.kind === 'age') return;
      if (stage.kind === 'question') stage = stage.index === 0 ? { kind: 'age' } : { kind: 'question', index: stage.index - 1 };
      else if (stage.kind === 'saved') stage = { kind: 'question', index: qIndex('duration') };
      else if (stage.kind === 'confirmed') stage = { kind: 'question', index: qIndex('allergy') };
      else if (stage.kind === 'vsl') stage = { kind: 'confirmed' };
      else if (stage.kind === 'calibrated') stage = { kind: 'question', index: QUESTIONS.length - 1 };
      else if (stage.kind === 'analysis') stage = { kind: 'calibrated' };
      else if (stage.kind === 'howto') stage = { kind: 'analysis' };
      else if (stage.kind === 'stories') stage = { kind: 'howto' };
      else if (stage.kind === 'loading') stage = { kind: 'stories' };
      else if (stage.kind === 'guarantee') stage = { kind: 'loading' };
      recipeReady = false;
      if (stage.kind !== 'vsl') vslUnlocked = false;
      render();
    }

    function headerHtml() {
      var step = stepOf();
      return '<div class="fixed inset-x-0 top-0 z-50 bg-white shadow-sm"><div class="mx-auto max-w-[440px] px-4 pb-1 pt-2"><div class="mb-2 flex items-center justify-between"><div class="flex items-center gap-2">' +
        '<button type="button" data-back aria-label="Back" class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#f5f5f5]"><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#1a1a1a" stroke-width="2"><path d="M19 12H5M12 19l-7-7 7-7" stroke-linecap="round" stroke-linejoin="round"></path></svg></button>' +
        '<img src="/vireon-en/esquizz/dr/dr-thompson.png" alt="Dr Michael Thompson" width="40" height="40" class="h-10 w-10 rounded-full border-2 border-emerald-500 object-cover"/>' +
        '<div><div class="flex items-center gap-1"><span class="text-[14px] font-semibold text-[#1a1a1a]" style="letter-spacing:-0.02em">Dr Michael Thompson</span>' +
        '<svg width="12" height="12" viewBox="0 0 24 24" fill="#2a9d6f" aria-hidden="true"><path d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"></path></svg></div>' +
        '<span class="text-[12px] text-[#888]">' + phaseLabel(step) + '</span></div></div>' +
        '<span class="text-[12px] text-[#888]">' + sectionLabel(step) + '</span></div>' +
        '<div class="w-full px-4 py-2"><div class="h-1.5 overflow-hidden rounded-full bg-gray-100"><div class="h-full bg-emerald-500 transition-all duration-500" style="width:' + progressOf(step) + '%"></div></div></div></div></div>';
    }

    function stepTop() {
      return '<div class="fixed inset-x-0 top-0 z-50"><div class="h-1 rounded-sm bg-[#e8e8e8]"><div class="h-full rounded-sm bg-[#2a9d6f] transition-all duration-300 ease-in-out" style="width:100%"></div></div></div>' +
        '<button type="button" data-back class="fixed left-3 top-3 z-50 flex h-9 w-9 items-center justify-center rounded-full bg-white shadow-md" aria-label="Back"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#1a1a1a" stroke-width="2"><path d="M19 12H5M12 19l-7-7 7-7" stroke-linecap="round" stroke-linejoin="round"></path></svg></button>';
    }

    function stepBottom(label) {
      return '<div class="fixed inset-x-0 bottom-0 z-40 border-t border-[#e8e8e8] bg-white px-6 py-3 shadow-[0_-4px_12px_rgba(0,0,0,0.05)]"><div class="mx-auto max-w-[440px]"><button type="button" data-advance class="w-full rounded-xl bg-[#2a9d6f] py-3.5 text-[16px] font-semibold text-white transition-colors hover:bg-[#238c5c]">' + label + '</button></div></div>';
    }

    function doctorBadge() {
      return '<div class="flex flex-col items-center gap-2"><img src="/vireon-en/esquizz/dr/dr-thompson.png" alt="Dr Michael Thompson" width="64" height="64" class="rounded-full border-2 border-emerald-500 object-cover" style="width:64px;height:64px"/><div class="text-center"><p class="text-sm font-semibold text-gray-800">Dr Michael Thompson</p><p class="text-xs text-emerald-600">Certified protocol</p></div></div>';
    }

    function stepper(label, value, unitLabel, extra, minusOff, plusOff) {
      return '<div class="flex items-center justify-between gap-3 rounded-2xl border-2 border-[#e8f2ec] bg-[#f8fbf9] px-3 py-4">' +
        '<button type="button" data-step="-1" aria-label="Decrease" class="flex h-12 w-12 select-none items-center justify-center rounded-full border-2 border-[#2a9d6f] text-2xl font-bold transition-all ' + (minusOff ? 'cursor-not-allowed bg-[#e8e8e8] text-[#aaa]' : 'bg-white text-[#2a9d6f] active:scale-90') + '">−</button>' +
        '<div class="flex flex-1 flex-col items-center"><div class="flex items-baseline justify-center gap-1.5"><span class="text-[40px] font-extrabold leading-none tabular-nums text-[#1a1a1a]">' + value + '</span><span class="text-[15px] font-medium text-[#666]">' + unitLabel + '</span></div>' + (extra || '') + '</div>' +
        '<button type="button" data-step="1" aria-label="Increase" class="flex h-12 w-12 select-none items-center justify-center rounded-full text-2xl font-bold transition-all ' + (plusOff ? 'cursor-not-allowed bg-[#e8e8e8] text-[#aaa]' : 'bg-[#2a9d6f] text-white active:scale-90') + '">+</button></div>';
    }

    function renderAge() {
      var mostrado = unit === 'lb' ? Math.round(weight * 2.20462) : Math.round(weight);
      var minimo = unit === 'lb' ? Math.round(40 * 2.20462) : 40;
      var maximo = unit === 'lb' ? Math.round(200 * 2.20462) : 200;
      var bands = AGE_BANDS.map(function (band) {
        var active = ageBand === band;
        return '<button type="button" data-band="' + band + '" class="flex items-center gap-3 rounded-xl border px-5 py-3.5 text-left transition-all duration-200 ' + (active ? 'border-2 border-[#2a9d6f] bg-[#f0faf5]' : 'border-[#e8e8e8]') + '"><span class="grid h-5 w-5 shrink-0 place-items-center rounded-full border-2 ' + (active ? 'border-[#2a9d6f] bg-[#2a9d6f]' : 'border-[#ccc]') + '">' + (active ? '<span class="text-xs text-white">✓</span>' : '') + '</span><span class="text-[15px] font-medium text-[#1a1a1a]">' + band + '</span></button>';
      }).join('');
      return '<div class="min-h-screen bg-white">' + headerHtml() + '<div class="pb-28 pt-24"><div class="mx-auto flex max-w-[440px] flex-col items-center px-6 py-6">' +
        '<h2 class="mb-1 text-center text-[24px] font-bold leading-tight text-[#1a1a1a]">What is your age and weight?</h2>' +
        '<p class="mb-5 text-center text-[13px] leading-relaxed text-[#888]">This determines the exact baking soda concentration in your formula.</p>' +
        '<div class="mb-4 flex w-full flex-col gap-2">' + bands + '</div>' +
        '<div class="mt-2 w-full"><p class="mb-2 text-center text-[13px] font-medium text-[#666]">Prefer to give your exact age?</p>' + stepper('age', age, 'years', '', age <= 18, age >= 95) + '</div>' +
        '<div class="mt-5 w-full"><p class="mb-2 text-center text-[13px] font-medium text-[#666]">Your current weight</p>' +
        '<div class="mb-2 flex items-center justify-center"><div class="inline-flex rounded-full border border-[#e8e8e8] bg-[#f0f3f1] p-1">' +
        '<button type="button" data-unit="lb" class="min-w-[64px] rounded-full px-4 py-1.5 text-[13px] font-semibold transition-all ' + (unit === 'lb' ? 'bg-[#2a9d6f] text-white shadow-sm' : 'text-[#666]') + '">lb</button>' +
        '<button type="button" data-unit="kg" class="min-w-[64px] rounded-full px-4 py-1.5 text-[13px] font-semibold transition-all ' + (unit === 'kg' ? 'bg-[#2a9d6f] text-white shadow-sm' : 'text-[#666]') + '">kg</button></div></div>' +
        stepper('weight', mostrado, unit, '<span class="mt-1 text-[12px] tabular-nums text-[#8a8a8a]">≈ ' + (unit === 'lb' ? Math.round(weight) : Math.round(weight * 2.20462)) + ' ' + (unit === 'lb' ? 'kg' : 'lb') + '</span>', mostrado <= minimo, mostrado >= maximo) +
        '</div></div></div>' + stepBottom('Continue') + '</div>';
    }

    function renderQuestion() {
      var q = QUESTIONS[stage.index];
      var selected = answers[q.id] || [];
      var opts = q.options.map(function (option, i) {
        var active = selected.indexOf(option) >= 0;
        return '<button type="button" data-option="' + option.replace(/"/g, '&quot;') + '" class="flex items-center gap-3 rounded-xl border p-4 text-left transition-all duration-200 ' + (active ? 'border-2 border-[#2a9d6f] bg-[#f0faf5]' : 'border-[#e8e8e8] hover:border-[#2a9d6f] hover:bg-[#f8fbf9]') + '" style="padding:16px 20px">' +
          '<span class="grid h-5 w-5 shrink-0 place-items-center ' + (q.multiple ? 'rounded-sm' : 'rounded-full') + ' border-2 ' + (active ? 'border-[#2a9d6f] bg-[#2a9d6f]' : 'border-[#ccc]') + '">' + (active ? '<span class="text-xs text-white">✓</span>' : '') + '</span>' +
          '<span class="flex-1 text-[15px] font-medium text-[#1a1a1a]">' + (q.emojis && q.emojis[i] ? q.emojis[i] + ' ' : '') + option + '</span>' +
          (q.id === 'duration' ? '<span class="shrink-0 text-lg text-[#ccc]">›</span>' : '') + '</button>';
      }).join('');
      var extra = '';
      if (q.multiple) {
        extra = '<button type="button" data-advance ' + (selected.length ? '' : 'disabled') + ' class="mt-5 w-full rounded-xl py-3.5 text-[16px] font-semibold text-white transition-colors duration-200 ' + (selected.length ? 'bg-[#2a9d6f] hover:bg-[#238c5c]' : 'cursor-not-allowed bg-[#e8e8e8]') + '">Continue</button>';
      }
      var modal = exitModal ? '<div class="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 px-6" data-modal-bg><div class="w-full max-w-[340px] rounded-2xl bg-white p-6" data-modal><p class="mb-3 text-2xl">⚠️</p><h3 class="mb-3 text-[18px] font-bold text-[#1a1a1a]">Wait — your analysis is already ' + Math.round(progressOf(stepOf())) + '% complete</h3><p class="mb-3 text-[14px] leading-relaxed text-[#555]">If you leave now, all your data will be lost and you\'ll have to start over.</p><p class="mb-3 text-[14px] leading-relaxed text-[#555]">Your personalized protocol will be ready in under 60 seconds.</p><p class="mb-5 text-[13px] italic text-[#888]">Crystallized deposits won\'t go away on their own. Every day without the protocol makes the blockage worse.</p><button type="button" data-modal-continue class="w-full rounded-xl bg-[#2a9d6f] py-3.5 text-[16px] font-semibold text-white">Continue my analysis →</button></div></div>' : '';
      var toastHtml = toast ? '<div class="fixed inset-0 z-[100] flex items-center justify-center bg-black/30 backdrop-blur-sm"><div class="mx-6 w-full max-w-[340px] rounded-2xl bg-white p-6 shadow-xl"><div class="flex flex-col items-center"><span class="mb-3 text-4xl">' + toast.icon + '</span><p class="mb-4 text-center text-[14px] font-medium text-[#1a1a1a]">' + toast.message + '</p><div class="h-1.5 w-full overflow-hidden rounded-full bg-[#e8e8e8]"><div class="h-full rounded-full bg-[#2a9d6f]" style="width:' + percent + '%"></div></div></div></div></div>' : '';
      return '<div class="min-h-screen bg-white">' + headerHtml() + '<div class="pt-24"><div class="mx-auto flex max-w-[440px] flex-col items-center px-6 py-6"><div class="w-full"><h2 class="mb-1 text-center text-[24px] font-bold leading-tight text-[#1a1a1a]">' + q.title + '</h2><p class="mb-5 text-center text-[13px] leading-relaxed text-[#888]">' + q.help + '</p><div class="mt-5 flex flex-col gap-2.5">' + opts + '</div>' + extra + '</div></div></div>' + modal + toastHtml + '</div>';
    }

    function renderTransition(headline, subtitle, recipePercent, ingredients) {
      var rows = ingredients.map(function (row, i) {
        var pending = row.status === 'pending';
        return '<div class="flex items-center gap-2 transition-all duration-300" style="opacity:' + (recipeReady ? 1 : 0) + ';transform:' + (recipeReady ? 'translateX(0)' : 'translateX(-10px)') + ';transition-delay:' + (i * 150) + 'ms"><span class="text-sm">' + (pending ? '🔒' : '✅') + '</span><span class="text-[13px] text-[#1a1a1a]">' + row.label + '</span><span class="ml-auto text-[11px]" style="color:' + (pending ? '#aaa' : '#2a9d6f') + '">— ' + row.status + '</span></div>';
      }).join('');
      return '<div class="min-h-screen bg-white">' + stepTop() + '<div class="flex min-h-[60vh] flex-col items-center justify-center px-6 py-10 pt-16"><div class="mx-auto flex w-full max-w-[440px] flex-col items-center"><div class="mb-5 grid h-16 w-16 place-items-center rounded-full bg-[#2a9d6f]"><span class="text-3xl text-white">✓</span></div><h2 class="mb-1 text-center text-[22px] font-bold text-[#1a1a1a]">' + headline + '</h2><p class="mb-6 text-center text-[13px] text-[#888]">' + subtitle + '</p><div class="mb-5 w-full transition-all duration-400 ' + (recipeReady ? 'opacity-100' : 'opacity-0') + '"><div class="w-full rounded-xl border border-[#e8e8e8] bg-[#f8fbf9] p-4"><div class="mb-3 flex items-center justify-between"><span class="text-[13px] font-semibold text-[#1a1a1a]">📋 Your personalized recipe</span><span class="text-[12px] font-bold text-[#2a9d6f]">' + recipePercent + '%</span></div><div class="mb-3 h-1.5 rounded-full bg-[#e8e8e8]"><div class="h-full rounded-full bg-[#2a9d6f] transition-all duration-700" style="width:' + (recipeReady ? recipePercent : 0) + '%"></div></div><div class="flex flex-col gap-2">' + rows + '</div></div></div><button type="button" data-advance class="w-full rounded-xl bg-[#2a9d6f] py-3.5 text-[16px] font-semibold text-white">Continue</button></div></div></div>';
    }

    function renderVsl() {
      return '<div class="min-h-screen bg-white"><div class="pt-4"><div class="mx-auto flex max-w-[440px] flex-col items-center px-6 py-6">' + doctorBadge() +
        '<h2 class="mt-4 text-center text-[22px] font-bold leading-tight text-[#1a1a1a]">Watch this video before you continue</h2>' +
        '<p class="mb-4 mt-1 text-center text-[13px] text-[#888]">The specialist explains exactly how it works.</p>' +
        '<div class="mb-3 w-full"><vturb-smartplayer id="vid-6af4af893b8119193afcee74" style="display:block;margin:0 auto;width:100%;max-width:400px"><div class="vturb-player-placeholder" style="position:relative;width:100%;padding:133.33333333333331% 0 0;z-index:0;background-color:black"></div></vturb-smartplayer></div>' +
        (vslUnlocked ? '<button type="button" data-advance class="mt-3 w-full rounded-xl bg-[#2a9d6f] py-3.5 text-[16px] font-semibold text-white">Continue</button>' : '') +
        '</div></div></div>';
    }

    function renderAnalysis() {
      var recipe = [
        ['✅', 'Baking soda', '— confirmed', false],
        ['✅', 'Ingredient 2', '— selected', false],
        ['✅', 'Ingredient 3', '— calibrated', false],
        ['🔒', 'Ingredient 4', '— pending', true],
        ['🔒', 'Exact doses', '— pending', true]
      ].map(function (row) {
        return '<div class="flex items-center gap-2 ' + (row[3] ? 'opacity-60' : '') + '"><span class="text-sm">' + row[0] + '</span><span class="text-[14px] font-medium ' + (row[3] ? 'text-[#888]' : 'text-[#1a1a1a]') + '">' + row[1] + '</span><span class="ml-auto text-[11px] ' + (row[3] ? 'text-[#aaa]' : 'text-[#2a9d6f]') + '">' + row[2] + '</span></div>';
      }).join('');
      var benefits = ['100% natural homemade recipe', 'Clears the blockages from the inside', 'Improves blood flow to the intimate area', 'Hard, long-lasting results', 'Visible improvement in size', 'No contraindications', 'Quick to prepare at home'].map(function (item) {
        return '<div class="flex items-center gap-2 rounded-lg bg-[#f0faf5] px-4 py-3"><span class="text-[#2a9d6f]">✅</span><span class="text-[14px] text-[#1a1a1a]">' + item + '</span></div>';
      }).join('');
      return '<div class="min-h-screen bg-white">' + stepTop() + '<div class="pb-28 pt-6"><div class="mx-auto flex max-w-[440px] flex-col items-center px-6 py-6">' + doctorBadge() +
        '<h2 class="mb-4 mt-4 text-center text-[24px] font-bold text-[#1a1a1a]">Your analysis result</h2><p class="mb-1 text-[13px] text-[#888]">Vascular blockage level</p><p class="mb-4 text-[48px] font-extrabold text-[#c62828]">7.4</p>' +
        '<div class="mb-5 w-full rounded-xl border border-[#ffcdd2] bg-[#fff5f5] p-5"><span class="mb-3 inline-block rounded-full bg-[#c62828] px-3 py-1 text-[12px] font-bold text-white">🔴 MODERATE TO HIGH BLOCKAGE</span><p class="mb-2 text-[14px] text-[#1a1a1a]">Based on your answers, we see signs of significant vascular blockage caused by crystallized deposits.</p><p class="mb-3 text-[14px] text-[#1a1a1a]">Your symptoms match a 60% to 89% blockage of blood flow to the penis.</p><p class="text-[14px] font-semibold text-[#2a9d6f]">💡 With the right protocol you can start dissolving those deposits and get your erections back within the first few days.</p></div>' +
        '<div class="mb-5 w-full rounded-xl border-2 border-[#2a9d6f] bg-[#f8fbf9] p-5"><div class="mb-3 flex items-center gap-2"><span class="text-lg">📋</span><h3 class="text-[16px] font-bold text-[#1a1a1a]">Your personalized recipe</h3></div><div class="mb-3 flex flex-col gap-2.5">' + recipe + '</div><p class="text-center text-[13px] italic text-[#555]">To unlock the remaining ingredients and the exact doses, get the complete protocol.</p></div>' +
        '<p class="mb-3 text-[16px] font-bold text-[#1a1a1a]">The benefits of the baking soda trick 🧪</p><div class="mb-5 w-full space-y-2">' + benefits + '</div>' +
        '<div class="mb-5 w-full rounded-xl border border-[#e8e8e8] p-5"><div class="mb-2 text-sm text-yellow-400">⭐⭐⭐⭐⭐</div><p class="mb-2 text-[14px] italic text-[#1a1a1a]">"In 5 days I got morning erections back like I was 20"</p><p class="text-[13px] text-[#888]">Richard, 54 — Tampa</p></div>' +
        '</div></div>' + stepBottom('Continue') + '</div>';
    }

    function renderHowto() {
      var steps = [['Prepare the mix', 'A simple recipe from your protocol'], ['Drink it once a day', 'In the morning or before bed'], ['Follow it for 30 days', 'The complete protocol']].map(function (item, i) {
        return '<div class="flex items-start gap-3 rounded-xl border border-[#e8e8e8] bg-[#f8faf8] p-3.5"><div class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#2a9d6f] text-sm font-bold text-white">' + (i + 1) + '</div><div><p class="text-[14px] font-bold text-[#1a1a1a]">' + item[0] + '</p><p class="text-[13px] text-[#888]">' + item[1] + '</p></div></div>';
      }).join('');
      var chips = ['Once a day', 'Easy to prepare', '100% natural recipe'].map(function (item) {
        return '<div class="flex flex-1 items-center gap-1.5 rounded-lg border border-[#d4edda] bg-[#f0faf5] px-3 py-2.5"><span class="shrink-0 text-[#2a9d6f]">✅</span><span class="text-[12px] font-semibold leading-tight text-[#1a1a1a]">' + item + '</span></div>';
      }).join('');
      return '<div class="min-h-screen bg-white">' + stepTop() + '<div class="pt-10"><div class="mx-auto flex max-w-[440px] flex-col items-center px-6 py-6"><h2 class="mb-1 text-center text-[24px] font-bold text-[#1a1a1a]">How to use the baking soda trick</h2><p class="mb-6 text-center text-[15px] text-[#555]">Simple, fast and effective</p><div class="mb-6 w-full space-y-3">' + steps + '</div><div class="mb-6 flex w-full gap-2">' + chips + '</div><button type="button" data-advance class="w-full rounded-xl bg-[#2a9d6f] py-3.5 text-[16px] font-semibold text-white">✅ Yes, I\'m committed</button></div></div></div>';
    }

    function renderStories() {
      var stories = [
        ['/vireon-en/esquizz/assets/t-james.jpg', 'James, 57', 'Dallas', "In 4 days my morning erections were back. My wife couldn't believe it."],
        ['/vireon-en/esquizz/assets/t-steve.jpg', 'Steve, 56', 'Phoenix', 'I spent $700 on Viagra. The baking soda cost me $2 and works better.'],
        ['/vireon-en/esquizz/assets/t-michael.jpg', 'Michael, 63', 'Denver', 'The urologist said it was normal at my age. Now I have sex 3 times a week.'],
        ['/vireon-en/esquizz/assets/t-paul.jpg', 'Paul, 61', 'Atlanta', "My wife asked what had gotten into me. For 2 months we can't stop."]
      ].map(function (s) {
        return '<div class="rounded-xl border border-[#e8e8e8] p-5"><div class="mb-3 flex items-center gap-3"><img src="' + s[0] + '" alt="' + s[1] + '" width="48" height="48" loading="lazy" class="h-12 w-12 rounded-full border border-[#e8e8e8] object-cover"/><div class="flex-1"><p class="text-[13px] font-semibold text-[#1a1a1a]">' + s[1] + '</p><p class="text-[12px] text-[#888]">' + s[2] + '</p></div><div class="text-sm text-yellow-400">⭐⭐⭐⭐⭐</div></div><p class="text-[14px] font-semibold italic text-[#1a1a1a]">"' + s[3] + '"</p></div>';
      }).join('');
      return '<div class="min-h-screen bg-white">' + stepTop() + '<div class="pb-28 pt-12"><div class="mx-auto flex max-w-[440px] flex-col items-center px-6 py-6"><h2 class="mb-1 text-center text-[24px] font-bold text-[#1a1a1a]">Transformation stories</h2><p class="mb-5 text-center text-[15px] text-[#555]">See what real men achieved with the baking soda trick</p><div class="mb-6 w-full space-y-3">' + stories + '</div></div></div>' + stepBottom('I want my protocol ⚡') + '</div>';
    }

    function renderLoading() {
      var lines = ['Checking your data...', 'Evaluating your levels...', 'Setting your personalized doses...', 'Finalizing your protocol...'];
      var radius = 50;
      var circ = 2 * Math.PI * radius;
      var html = lines.map(function (text, i) {
        return '<div class="text-center text-[14px] transition-all duration-500" style="opacity:' + (i < line ? 1 : 0) + ';transform:' + (i < line ? 'translateY(0)' : 'translateY(8px)') + ';color:' + (i === line - 1 ? '#2a9d6f' : '#888') + ';font-weight:' + (i === line - 1 ? 600 : 400) + '">' + text + '</div>';
      }).join('');
      return '<div class="min-h-[60vh] bg-white"><div class="mx-auto flex min-h-[60vh] max-w-[440px] flex-col items-center justify-center px-6"><div class="relative mb-8 h-[140px] w-[140px]"><svg width="140" height="140" viewBox="0 0 140 140" class="-rotate-90"><circle cx="70" cy="70" r="50" fill="none" stroke="#e8e8e8" stroke-width="4"></circle><circle cx="70" cy="70" r="50" fill="none" stroke="#2a9d6f" stroke-width="4" stroke-linecap="round" stroke-dasharray="' + circ + '" stroke-dashoffset="' + (circ - (percent / 100) * circ) + '"></circle></svg><div class="absolute inset-0 flex items-center justify-center"><span class="text-[24px] font-bold text-[#1a1a1a]">' + Math.round(percent) + '%</span></div></div><div class="flex w-full flex-col gap-2">' + html + '</div></div></div>';
    }

    function renderGuarantee() {
      return '<div class="min-h-screen bg-white px-5 py-5"><div class="mx-auto w-full max-w-[430px]"><div class="border-b border-[#e5e7eb] pb-4"><div class="flex items-center gap-2"><img src="/vireon-en/esquizz/dr/dr-thompson.png" alt="Dr Michael Thompson" width="40" height="40" class="h-10 w-10 rounded-full border-2 border-emerald-500 object-cover"/><div><p class="text-xs font-semibold text-gray-800">Dr Michael Thompson</p><p class="text-[10px] text-emerald-600">Certified protocol</p></div></div></div><section class="pt-6"><p class="mb-2 text-xs font-bold uppercase text-[#2a9d6f]">Your protection</p><h1 class="text-[32px] font-extrabold leading-[1.06] text-[#1f252e]">Try Vireon <span class="text-[#2a9d6f]">risk-free</span></h1><p class="mt-3 text-base font-medium leading-relaxed text-[#64748b]">If the protocol is not right for you, request a full refund within 30 days. No complicated process.</p>' +
        '<button type="button" data-guarantee aria-label="Activate 30-day guarantee" class="mx-auto mt-8 flex h-44 w-44 flex-col items-center justify-center rounded-full border-[6px] border-double border-[#2a9d6f]/30 bg-[#2a9d6f]/5 text-[#2a9d6f]"><svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" class="mb-1"><path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"></path><path d="m9 12 2 2 4-4"></path></svg><span class="text-[29px] font-black leading-none">30-DAY</span><span class="mt-1 text-[10px] font-bold uppercase">Money-back guarantee</span></button>' +
        '<p class="mt-3 text-center text-[11px] font-bold uppercase text-[#64748b]">Tap the seal to activate</p><div class="mt-6 space-y-3"><div class="flex items-start gap-3 text-sm font-semibold text-[#1f252e]"><span class="text-[#2a9d6f]">✔</span><span>30 days to explore the complete protocol</span></div><div class="flex items-start gap-3 text-sm font-semibold text-[#1f252e]"><span class="text-[#2a9d6f]">✔</span><span>A simple refund request if it is not for you</span></div></div>' +
        '<button type="button" data-guarantee class="mt-6 flex min-h-[88px] w-full items-center gap-4 rounded-2xl border border-[#e5e7eb] bg-white p-4 text-left shadow-sm"><span class="relative h-8 w-14 shrink-0 rounded-full transition-colors ' + (guarantee ? 'bg-[#2a9d6f]' : 'bg-[#e5e7eb]') + '"><span class="absolute top-1 h-6 w-6 rounded-full bg-white shadow transition-transform ' + (guarantee ? 'translate-x-7' : 'translate-x-1') + '"></span></span><span><span class="block text-sm font-bold text-[#1f252e]">Activate my 30-day money-back guarantee</span><span class="mt-1 block text-xs text-[#64748b]">Your protection is included with either plan.</span></span></button>' +
        '<button type="button" data-offer ' + (guarantee ? '' : 'disabled') + ' class="mt-5 h-14 w-full rounded-xl bg-[#1f3a2e] text-base font-bold text-white disabled:opacity-50">See my final recommendation →</button>' +
        (guarantee ? '' : '<p class="mt-3 text-center text-xs font-semibold text-[#64748b]">Activate your guarantee to continue</p>') +
        '</section></div></div>';
    }

    function raizQuiz() {
      var root = document.getElementById('quizRoot');
      if (!root) {
        root = document.createElement('div');
        root.id = 'quizRoot';
        document.body.innerHTML = '';
        document.body.appendChild(root);
      }
      return root;
    }

    function pintar(html) {
      raizQuiz().innerHTML = html;
    }

    function montarVslQuiz() {
      var id = '6af4af893b8119193afcee74';
      if (!document.getElementById('vid-' + id)) return;
      var antigo = document.getElementById('vturb-quiz-player');
      if (antigo) antigo.remove();
      var s = document.createElement('script');
      s.id = 'vturb-quiz-player';
      s.src = 'https://scripts.converteai.net/d331dfa7-f65a-427e-934f-2c0eb96fde35/players/' + id + '/v4/player.js';
      s.async = true;
      document.head.appendChild(s);
    }

    function liberarVsl() {
      vslUnlocked = true;
      if (stage.kind !== 'vsl') return;
      var root = document.getElementById('quizRoot');
      if (!root || root.querySelector('[data-advance]')) return;
      var player = document.getElementById('vid-6af4af893b8119193afcee74');
      var col = player && player.parentNode && player.parentNode.parentNode;
      if (!col) return;
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.setAttribute('data-advance', '');
      btn.className = 'mt-3 w-full rounded-xl bg-[#2a9d6f] py-3.5 text-[16px] font-semibold text-white';
      btn.textContent = 'Continue';
      btn.addEventListener('click', advance);
      col.appendChild(btn);
    }

    function render() {
      limparTimers();
      if (stage.kind === 'age') pintar(renderAge());
      else if (stage.kind === 'question') pintar(renderQuestion());
      else if (stage.kind === 'saved') pintar(renderTransition('✅ Profile saved', 'Checking your ingredients...', 25, [{ label: 'Baking soda', status: 'pending' }, { label: 'Ingredient 2', status: 'pending' }, { label: 'Ingredient 3', status: 'pending' }, { label: 'Ingredient 4', status: 'pending' }]));
      else if (stage.kind === 'confirmed') pintar(renderTransition('✅ 3 out of 4 ingredients confirmed', 'Your recipe is 75% ready. All that is left is calibrating the doses.', 75, [{ label: 'Baking soda', status: 'confirmed' }, { label: 'Ingredient 2', status: 'selected' }, { label: 'Ingredient 3', status: 'calibrated' }, { label: 'Ingredient 4', status: 'pending' }]));
      else if (stage.kind === 'calibrated') pintar(renderTransition('✅ Dose calibrated', 'Your personalized protocol is ready.', 90, [{ label: 'Baking soda', status: 'confirmed' }, { label: 'Ingredient 2', status: 'selected' }, { label: 'Ingredient 3', status: 'calibrated' }, { label: 'Ingredient 4 + doses', status: 'pending' }]));
      else if (stage.kind === 'vsl') pintar(renderVsl());
      else if (stage.kind === 'analysis') pintar(renderAnalysis());
      else if (stage.kind === 'howto') pintar(renderHowto());
      else if (stage.kind === 'stories') pintar(renderStories());
      else if (stage.kind === 'loading') pintar(renderLoading());
      else if (stage.kind === 'guarantee') pintar(renderGuarantee());
      bind();
      if (stage.kind === 'vsl') montarVslQuiz();
      if ((stage.kind === 'saved' || stage.kind === 'confirmed' || stage.kind === 'calibrated') && !recipeReady) {
        timers.push(setTimeout(function () { recipeReady = true; render(); }, 600));
      }
      if (stage.kind === 'vsl' && !vslUnlocked) {
        timers.push(setTimeout(liberarVsl, 75000));
      }
      if (stage.kind === 'loading') {
        percent = 0; line = 0;
        var started = Date.now();
        timers.push(setInterval(function () {
          percent = Math.min(((Date.now() - started) / 5500) * 100, 100);
          pintar(renderLoading());
          if (percent >= 100) { limparTimers(); timers.push(setTimeout(advance, 300)); }
        }, 50));
        [0, 1, 2, 3].forEach(function (i) {
          timers.push(setTimeout(function () { line = i + 1; pintar(renderLoading()); }, i * 1000));
        });
      }
    }

    function mudarPeso(delta) {
      var mostrado = unit === 'lb' ? Math.round(weight * 2.20462) : Math.round(weight);
      var minimo = unit === 'lb' ? Math.round(40 * 2.20462) : 40;
      var maximo = unit === 'lb' ? Math.round(200 * 2.20462) : 200;
      var alvo = Math.min(maximo, Math.max(minimo, mostrado + delta));
      weight = unit === 'lb' ? alvo / 2.20462 : alvo;
    }

    function bind() {
      $all('[data-back]').forEach(function (btn) { btn.addEventListener('click', back); });
      $all('[data-advance]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          if (btn.disabled) return;
          if (stage.kind === 'age') {
            var mostrado = unit === 'lb' ? Math.round(weight * 2.20462) : Math.round(weight);
            var valor = (ageBand || (age + ' years')) + ' · ' + mostrado + ' ' + unit;
            answers.age_weight = [valor];
            salvarResposta(2, valor);
          }
          advance();
        });
      });
      $all('[data-band]').forEach(function (btn) {
        btn.addEventListener('click', function () { ageBand = btn.getAttribute('data-band'); render(); });
      });
      $all('[data-unit]').forEach(function (btn) {
        btn.addEventListener('click', function () { unit = btn.getAttribute('data-unit'); render(); });
      });
      var steppers = $all('[data-step]');
      if (steppers.length >= 4) {
        function bindHold(btn, apply) {
          btn.addEventListener('pointerdown', function () { startHold(function () { apply(); render(); }); });
          btn.addEventListener('pointerup', stopHold);
          btn.addEventListener('pointerleave', stopHold);
        }
        bindHold(steppers[0], function () { age = Math.max(18, age - 1); });
        bindHold(steppers[1], function () { age = Math.min(95, age + 1); });
        bindHold(steppers[2], function () { mudarPeso(-1); });
        bindHold(steppers[3], function () { mudarPeso(1); });
      }
      $all('[data-option]').forEach(function (btn) {
        btn.addEventListener('click', function () {
          var q = QUESTIONS[stage.index];
          var text = btn.getAttribute('data-option');
          var current = answers[q.id] || [];
          if (q.multiple) {
            answers[q.id] = current.indexOf(text) >= 0 ? current.filter(function (t) { return t !== text; }) : current.concat([text]);
            salvarResposta(stepOf(), answers[q.id]);
            render();
            return;
          }
          answers[q.id] = [text];
          salvarResposta(stepOf(), text);
          if (q.id === 'water') {
            toast = { icon: '💧', message: 'Calibrating the liquid proportions in your formula...' };
            percent = 0;
            render();
            var started = Date.now();
            timers.push(setInterval(function () {
              percent = Math.min(((Date.now() - started) / 2500) * 100, 100);
              var bar = document.querySelector('#quizRoot .h-1\\.5 .bg-\\[\\#2a9d6f\\]');
              if (bar) bar.style.width = percent + '%';
              if (percent >= 100) {
                limparTimers();
                toast = null;
                timers.push(setTimeout(advance, 200));
              }
            }, 30));
            return;
          }
          if (q.id === 'allergy') { exitModal = true; render(); return; }
          timers.push(setTimeout(advance, 500));
        });
      });
      var modalBg = $('[data-modal-bg]');
      if (modalBg) modalBg.addEventListener('click', function () { exitModal = false; advance(); });
      var modalBtn = $('[data-modal-continue]');
      if (modalBtn) modalBtn.addEventListener('click', function (ev) { ev.stopPropagation(); exitModal = false; advance(); });
      $all('[data-guarantee]').forEach(function (btn) {
        btn.addEventListener('click', function () { guarantee = !guarantee; render(); });
      });
      var offerBtn = $('[data-offer]');
      if (offerBtn) offerBtn.addEventListener('click', function () { if (guarantee) goOffer(); });
    }

    render();
  }

  /* ---------- Offer ---------- */
  if (page === 'offer') {
    var revealed = false;
    function first(saved, key) {
      var value = saved[key];
      return Array.isArray(value) ? value.join(', ') : (value || '');
    }
    function lerSalvo() {
      var saida = {};
      var bruto = lerJson('esquiz_quiz_answers', null) || lerJson('vireon_answers', {});
      var mapa = { '2': 'age_weight', '3': 'symptom', '4': 'duration', '12': 'tried', '13': 'goal', '14': 'sleep', '15': 'water', '16': 'routine' };
      Object.keys(bruto || {}).forEach(function (chave) { saida[mapa[chave] || chave] = bruto[chave]; });
      return saida;
    }
    function resumo(saved) {
      var symptom = first(saved, 'symptom').toLowerCase();
      var duration = first(saved, 'duration');
      var tried = first(saved, 'tried').toLowerCase();
      var goal = first(saved, 'goal').toLowerCase();
      var sleep = first(saved, 'sleep');
      var water = first(saved, 'water');
      var routine = first(saved, 'routine').toLowerCase();
      var focus = goal.indexOf('all of the above') >= 0 || symptom.indexOf(',') >= 0 ? 'Erection quality, staying power and sexual confidence'
        : goal.indexOf('size') >= 0 || symptom.indexOf('size or girth') >= 0 ? 'Firmness, perceived fullness and sexual confidence'
        : goal.indexOf('last longer') >= 0 || symptom.indexOf('before finishing') >= 0 ? 'Erection stability and staying power'
        : symptom.indexOf('less desire') >= 0 ? 'Desire, energy and sexual confidence'
        : 'Erection firmness and reliable performance';
      var base = tried.indexOf('nothing') >= 0 || !tried ? 'without a previous structured approach' : 'after trying other approaches';
      var stageTxt = duration.indexOf('Less than 6 months') >= 0 ? 'Recent changes, ' + base
        : duration.indexOf('6 months to 2 years') >= 0 ? 'Persistent changes for up to 2 years, ' + base
        : duration.indexOf('2 to 5 years') >= 0 ? 'Established pattern for 2–5 years, ' + base
        : duration.indexOf('More than 5 years') >= 0 ? 'Long-standing pattern of more than 5 years, ' + base
        : 'Assessment completed from your reported symptoms';
      var objective = goal.indexOf('all of the above') >= 0 ? 'Build a more complete sexual-performance routine'
        : goal.indexOf('size') >= 0 ? 'Support firmness, fullness and confidence'
        : goal.indexOf('last longer') >= 0 ? 'Improve control and maintain performance longer'
        : 'Support stronger, longer-lasting erections';
      var dailyBase = routine.indexOf('outside') >= 0 || routine.indexOf('student') >= 0 ? 'Simple morning or evening routine'
        : routine.indexOf('retired') >= 0 ? 'Flexible daily routine' : 'At-home daily routine';
      var dailySleep = sleep.indexOf('Less than 5') >= 0 || sleep.indexOf('5 to 7') >= 0 ? 'with added sleep consistency' : 'aligned with your current sleep schedule';
      var hydration = water ? (water.indexOf('Almost none') >= 0 || water.indexOf('Less than') >= 0 ? 'Gradual hydration increase built into the routine' : 'Maintain your current hydration as part of the routine') : 'Hydration guidance included';
      return [
        { label: 'Profile', value: first(saved, 'age_weight') },
        { label: 'Focus area', value: focus },
        { label: 'Current stage', value: stageTxt },
        { label: 'Primary objective', value: objective },
        { label: 'Daily approach', value: dailyBase + ', ' + dailySleep },
        { label: 'Hydration strategy', value: hydration }
      ].filter(function (row) { return row.value; });
    }
    function armarBack() {
      var armado = false;
      function voltar() {
        if (!armado) return;
        armado = false;
        try { sessionStorage.setItem('vireon_backredirect', '1'); } catch (e) {}
        ir(BASE + '/backredirect.html');
      }
      function sincronizar() {
        try { sessionStorage.removeItem('vireon_backredirect'); } catch (e) {}
        if (armado) return;
        armado = true;
        try { history.pushState({ vireonBack: 1 }, '', location.href); } catch (e) {}
      }
      window.addEventListener('popstate', voltar);
      sincronizar();
      setTimeout(sincronizar, 400);
      setTimeout(sincronizar, 1200);
    }
    function reveal() {
      if (revealed) return;
      revealed = true;
      gravarCookie('vireon_pitch');
      var pitch = document.getElementById('pitch');
      var hint = document.getElementById('offerHint');
      if (hint) hint.hidden = true;
      if (pitch) {
        pitch.hidden = false;
        var box = document.getElementById('offerSummary');
        if (box) {
          var rows = resumo(lerSalvo());
          box.innerHTML = rows.length ? rows.map(function (row) {
            return '<div class="border-b border-white/15 py-4 last:border-b-0"><p class="text-[10px] font-black uppercase text-[#36d399]">' + row.label + '</p><p class="mt-1 text-[17px] font-extrabold leading-snug">' + row.value + '</p></div>';
          }).join('') : '<div class="py-5"><p class="text-[10px] font-black uppercase text-[#36d399]">Status</p><p class="mt-1 text-[17px] font-extrabold">Personalized protocol prepared</p></div>';
        }
        requestAnimationFrame(function () {
          var wide = window.matchMedia('(min-width: 768px)').matches;
          var player = document.querySelector('vturb-smartplayer');
          var offset = wide ? 96 + (player ? player.clientHeight : 0) : 0;
          var top = wide ? pitch.getBoundingClientRect().top + window.scrollY - offset : pitch.offsetTop;
          window.scrollTo({ top: Math.max(0, Math.round(top)), behavior: 'smooth' });
        });
      }
      armarBack();
    }
    if (cookieTem('vireon_pitch')) reveal();
    else setTimeout(reveal, 233000);
    var player = document.getElementById('vid-6af363ef05e11b886f13c5ea');
    if (player) player.addEventListener('video:ended', reveal);
    var review = 0;
    var strip = document.getElementById('proofStrip');
    function irReview(dir) {
      review = Math.min(19, Math.max(0, review + dir));
      if (strip && strip.children[review]) strip.children[review].scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
      var count = document.getElementById('proofCount');
      if (count) count.textContent = (review + 1) + ' / 20';
      var prev = document.getElementById('proofPrev');
      var next = document.getElementById('proofNext');
      if (prev) prev.disabled = review === 0;
      if (next) next.disabled = review === 19;
    }
    var prevBtn = document.getElementById('proofPrev');
    var nextBtn = document.getElementById('proofNext');
    if (prevBtn) prevBtn.addEventListener('click', function () { irReview(-1); });
    if (nextBtn) nextBtn.addEventListener('click', function () { irReview(1); });
    $all('[data-faq]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var p = btn.nextElementSibling;
        var aberto = p && !p.hidden;
        $all('[data-faq]').forEach(function (outro) { if (outro.nextElementSibling) outro.nextElementSibling.hidden = true; });
        if (p) p.hidden = aberto;
      });
    });
  }

  /* ---------- Backredirect ---------- */
  if (page === 'backredirect') {
    var expira = 0;
    try { expira = parseInt(sessionStorage.getItem('vireon_back_expires') || '', 10) || 0; } catch (e) {}
    if (!expira) {
      expira = Date.now() + 10 * 60 * 1000;
      try { sessionStorage.setItem('vireon_back_expires', String(expira)); } catch (e) {}
    }
    function tickBack() {
      var left = Math.max(0, Math.ceil((expira - Date.now()) / 1000));
      var spans = $all('.br-t');
      if (spans[0]) spans[0].textContent = String(Math.floor(left / 60)).padStart(2, '0');
      if (spans[1]) spans[1].textContent = String(left % 60).padStart(2, '0');
      setTimeout(tickBack, 250);
    }
    tickBack();
    var skip = $('.br-skip');
    if (skip) skip.addEventListener('click', function () { ir(BASE + '/offer.html'); });
    history.pushState({ vireonOffer: 1 }, '', location.href);
    window.addEventListener('popstate', function () { history.pushState({ vireonOffer: 1 }, '', location.href); });
  }

  /* ---------- Upsells ---------- */
  if (page === 'upsell') {
    var up = Number(document.body.getAttribute('data-up') || '1');
    var declineTo = up === 3 || up >= 7 ? BASE + '/thanks.html' : BASE + '/up' + (up + 1) + '.html';
    $all('button').forEach(function (btn) {
      var txt = (btn.textContent || '').replace(/\s+/g, ' ');
      if (/No thanks/i.test(txt) || btn.id === 'decline-link' || btn.id === 'declineCta') {
        btn.addEventListener('click', function (ev) {
          var recusaCompra = window.CCUpsellCliente && window.CCUpsellCliente.recusaCompraAgora
            ? window.CCUpsellCliente.recusaCompraAgora('cc_vireon_upsell_customer')
            : true;
          if (recusaCompra) {
            if (ev && ev.preventDefault) ev.preventDefault();
            if (ev && ev.stopImmediatePropagation) ev.stopImmediatePropagation();
            var yes = document.getElementById('mainCta') || document.getElementById('accept-link') || document.querySelector('[data-checkout], .up-cta, .up3-cta');
            if (yes && yes.click) yes.click();
            return;
          }
          ir(declineTo);
        });
      }
    });
    if (window.CCUpsellCliente) {
      window.CCUpsellCliente.iniciar({
        chave: 'cc_vireon_upsell_customer',
        aguardar: function () {
          $all('.up-price, .up3-purchase-price').forEach(function (el) { el.style.visibility = 'hidden'; });
        },
        restaurar: function () {
          $all('.up-price, .up3-purchase-price').forEach(function (el) { el.style.visibility = ''; });
        },
        aplicar: function () {
          $all('.up-price, .up3-purchase-price').forEach(function (el) {
            el.style.visibility = '';
            var strong = el.querySelector('strong');
            var span = el.querySelector('span');
            if (strong) strong.style.display = 'none';
            if (span) span.textContent = 'INCLUDED ADD-ON';
            el.setAttribute('aria-label', 'Included add-on');
            if (!el.querySelector('[data-customer-note]')) {
              var note = document.createElement('span');
              note.setAttribute('data-customer-note', '1');
              note.textContent = 'Added to your existing order · no extra steps';
              el.appendChild(note);
            }
          });
          var mainCta = document.getElementById('mainCta') || document.getElementById('accept-link');
          if (mainCta) mainCta.textContent = '✅ Yes — Add this to my protocol';
        }
      });
    }
    var verifyBtn = $all('button').filter(function (btn) { return /Start Verification/i.test(btn.textContent || ''); })[0];
    if (verifyBtn) {
      verifyBtn.addEventListener('click', function () {
        verifyBtn.disabled = true;
        verifyBtn.textContent = 'Verifying...';
        setTimeout(function () {
          var box = verifyBtn.parentNode;
          if (!box) return;
          box.innerHTML = '<div class="up-fade text-left"><div class="flex items-center gap-2 text-green-600"><svg viewBox="0 0 24 24" class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="3"><path d="M5 13l4 4L19 7"></path></svg><p class="text-[12px] font-black uppercase">System Compatible</p></div><p class="mt-2 text-[12.5px] font-medium leading-relaxed text-[color:var(--up-ink)]"><span class="font-black text-red-600">ATTENTION:</span> A critical accumulation of arterial plaque has been detected. Dr. Jaramillo\'s Accelerator is ready to be digitally injected into your protocol.</p><div class="mt-3 rounded-lg border border-green-200 bg-green-50 p-2"><p class="text-[10px] font-bold leading-tight text-green-800">✓ Hardness Potential: <span class="text-[11px] font-black uppercase tracking-tighter">Maximum Level</span></p><p class="mt-1 text-[10px] font-bold leading-tight text-green-800">✓ Response Time: <span class="text-[11px] font-black uppercase tracking-tighter">Under 72 hours</span></p></div></div>';
        }, 1500);
      });
    }
    $all('button').forEach(function (btn) {
      var label = (btn.textContent || '').replace(/\s+/g, ' ');
      Object.keys(PREVIEW).forEach(function (chave) {
        if (label.indexOf(chave) >= 0) {
          btn.addEventListener('click', function () {
            var aberto = btn.getAttribute('data-open') === '1';
            $all('button').forEach(function (outro) {
              if ((outro.textContent || '').indexOf(chave) >= 0 || outro.getAttribute('data-preview')) {
                outro.setAttribute('data-open', '0');
                var extra = outro.querySelector('[data-detail]');
                if (extra) extra.remove();
                outro.classList.remove('border-blue-400', 'bg-blue-600');
                outro.classList.add('border-slate-700', 'bg-slate-800');
              }
            });
            if (!aberto) {
              btn.setAttribute('data-open', '1');
              btn.classList.add('border-blue-400', 'bg-blue-600');
              btn.classList.remove('border-slate-700', 'bg-slate-800');
              var p = document.createElement('p');
              p.setAttribute('data-detail', '1');
              p.className = 'up-fade mt-2 text-[11.5px] leading-snug text-blue-100';
              p.textContent = PREVIEW[chave];
              btn.appendChild(p);
            }
          });
        }
      });
    });
    var growth = document.getElementById('growth-btn');
    if (growth) {
      growth.addEventListener('click', function () {
        if (growth.disabled) return;
        growth.disabled = true;
        growth.textContent = 'Calculating Growth...';
        var size = 14;
        var bar = $('.up3-bar-new');
        var label = bar && bar.querySelector('.up3-bar-top-label');
        var timer = setInterval(function () {
          size = Math.min(19.5, size + 0.5);
          if (bar) bar.style.height = ((size / 19.5) * 80) + 'px';
          if (label) label.textContent = size.toFixed(1) + ' cm';
          if (size >= 19.5) {
            clearInterval(timer);
            growth.textContent = 'Growth Verified';
          }
        }, 300);
      });
    }
  }

  /* ---------- Thanks ---------- */
  if (page === 'thanks') {
    $all('.ty-faq button').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var aberto = btn.getAttribute('aria-expanded') === 'true';
        $all('.ty-faq button').forEach(function (outro) {
          outro.setAttribute('aria-expanded', 'false');
          var ans = outro.querySelector('.ty-answer');
          if (ans) ans.hidden = true;
          var mark = outro.querySelector('.ty-mark');
          if (mark) mark.textContent = '+';
        });
        if (!aberto) {
          btn.setAttribute('aria-expanded', 'true');
          var answer = btn.querySelector('.ty-answer');
          if (answer) answer.hidden = false;
          var marca = btn.querySelector('.ty-mark');
          if (marca) marca.textContent = '−';
        }
      });
    });
  }

  /* ---------- Login ---------- */
  if (page === 'login') {
    var form = document.querySelector('form');
    var email = document.getElementById('email');
    function entrar(ev) {
      if (ev) ev.preventDefault();
      var valor = (email && email.value || '').trim();
      var erro = document.getElementById('erro');
      var lang = 'en';
      try { lang = localStorage.getItem('vireon.member.lang') || 'en'; } catch (e) {}
      if (lang !== 'pt' && lang !== 'es') lang = 'en';
      var LOGIN_ERR = {
        en: { invalid: 'Enter a valid email.', missing: 'We could not find an approved purchase with this email.', denied: 'Access denied.' },
        pt: { invalid: 'Informe um e-mail válido.', missing: 'Não encontramos uma compra aprovada com este e-mail.', denied: 'Acesso recusado.' },
        es: { invalid: 'Escribe un correo válido.', missing: 'No encontramos una compra aprobada con este correo.', denied: 'Acceso denegado.' }
      };
      if (!P.emailOk(valor)) {
        if (erro) { erro.hidden = false; erro.textContent = LOGIN_ERR[lang].invalid; }
        return;
      }
      window.CCMembro.entrar(valor).then(function (r) {
        if (!r.ok) {
          var api = (r.body && r.body.error) || '';
          var texto = /compra aprovada|approved purchase|compra aprobada/i.test(api) ? LOGIN_ERR[lang].missing : (api || LOGIN_ERR[lang].denied);
          if (erro) { erro.hidden = false; erro.textContent = texto; }
          return;
        }
        ir(BASE + '/start/');
      });
    }
    if (form) form.addEventListener('submit', entrar);
  }

  /* ---------- Member area ---------- */
  if (document.body.getAttribute('data-membro')) {
    window.CCMembro.exigir().then(function (eu) {
      if (!eu) return;
      var h1 = document.querySelector('h1');
      if (h1 && /^Member$/.test((h1.textContent || '').trim())) {
        h1.textContent = (eu.nome || String(eu.email || '').split('@')[0] || 'Member');
      }
      $all('button, a').forEach(function (el) {
        if (/sign out|log out|sair/i.test(el.textContent || '')) {
          el.addEventListener('click', function (ev) {
            ev.preventDefault();
            fetch('/api/membro/sair', { method: 'POST', credentials: 'same-origin' }).finally(function () {
              ir(BASE + '/login.html');
            });
          });
        }
      });
      /* calculator, FAQ, language and remaining member UI live in membro-ui.js */
    });
  }
})();
