(function () {
  'use strict';

  var activeCategory = 'text';
  var activeModelsMode = 'cards';
  var activePreset = 'veo';
  var activeChatModel = 'claude';
  var heroMode = window.innerWidth < 768 ? 'mobile' : 'desktop';
  var pgMode = window.innerWidth < 768 ? 'mobile' : 'desktop';
  var veoPlaying = true;
  var pgInViewport = true;
  var toastTimer = 0;

  var PRESET_MODEL_MAP = {
    claude: 'Claude Opus 5.5 • ChatGPT 5.5 • Gemini 3.1 Pro',
    nanobanana: 'Nano Banana Pro',
    veo: 'Google Veo 3.1 / Kling 2.6',
    gemini: 'Gemini 3.1 Pro'
  };

  var CHAT_RESPONSES = {
    claude: {
      badge: 'Claude Opus 5.5 • Код и архитектура',
      time: '1.2 сек',
      cost: '5К токенов (~1,95 ₽)',
      code:
        'function calcCreatorOffer(baseRub, isAnnual, promoCode) {\n'
        + '  const step1 = isAnnual ? Math.round(baseRub * 0.85) : baseRub;\n'
        + '  const finalRub = promoCode\n'
        + '    ? Math.round(step1 * (isAnnual ? 0.90 : 0.85))\n'
        + '    : step1;\n'
        + '  return { finalRub, bonusTokens: promoCode ? 300000 : 0 };\n'
        + '}\n'
        + '// Pro (1 490 ₽) + MOTION15: 1 267 ₽ | +300К бонусных токенов'
    },
    chatgpt: {
      badge: 'ChatGPT 5.5 • План и формулы KPI',
      time: '0.9 сек',
      cost: '5К токенов (~1,95 ₽)',
      code:
        '// Тот же контекст диалога — переключение в 1 клик:\n'
        + '1. Воронка: YouTube/VK/Telegram -> Вход VK ID / Яндекс ID -> СБП\n'
        + '2. Конверсия в старт: +300К бонусных токенов (активация 7 дней)\n'
        + '3. Честная цена токенов: Claude Sonnet 5.5 — 217 / 1 088 ₽ за 1М'
    },
    gemini: {
      badge: 'Gemini 3.1 Pro • Сводка таблицы и SQL',
      time: '1.1 сек',
      cost: '8К токенов (~3,92 ₽)',
      code:
        'SELECT utm_source, promo,\n'
        + '  COUNT(*) FILTER (WHERE goal = \'auth_success\') AS auths,\n'
        + '  COUNT(*) FILTER (WHERE goal = \'first_payment_sbp\') AS paid\n'
        + 'FROM attribution_7d\n'
        + 'GROUP BY 1, 2 ORDER BY paid DESC;'
    }
  };

  function showCopyToast(label) {
    var toast = document.getElementById('copy-toast');
    if (!toast) {
      return;
    }
    toast.textContent = label || 'Скопировано!';
    toast.classList.remove('opacity-0', 'translate-y-2', 'pointer-events-none');
    toast.classList.add('opacity-100', 'translate-y-0');
    if (toastTimer) {
      clearTimeout(toastTimer);
    }
    toastTimer = setTimeout(function () {
      toast.classList.add('opacity-0', 'translate-y-2', 'pointer-events-none');
      toast.classList.remove('opacity-100', 'translate-y-0');
    }, 1800);
  }

  function copyWithFeedback(text, btnEl, defaultLabel) {
    if (text && navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).catch(function () {});
    }
    showCopyToast('Скопировано: ' + text);
    if (btnEl) {
      var orig = defaultLabel || btnEl.getAttribute('data-orig-label') || btnEl.textContent;
      btnEl.setAttribute('data-orig-label', orig);
      btnEl.textContent = 'Скопировано!';
      setTimeout(function () {
        btnEl.textContent = orig;
      }, 1500);
    }
  }

  function renderModels(category) {
    activeCategory = category || 'text';
    var grid = document.getElementById('models-grid');
    if (!grid || !window.NX_CONFIG) {
      return;
    }

    var models = window.NX_CONFIG.models.filter(function (m) {
      return m.category === activeCategory;
    });

    grid.innerHTML = '';
    for (var i = 0; i < models.length; i += 1) {
      var m = models[i];
      var card = document.createElement('article');
      card.className = 'min-w-0 flex flex-col h-full rounded-2xl bg-[#0B101D]/78 backdrop-blur-xl border border-white/[0.08] p-5 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.12),0_20px_50px_-15px_rgba(0,0,0,0.7)] hover:border-indigo-400/40 transition-colors';
      card.setAttribute('data-model-card', m.id);

      var top = document.createElement('div');
      top.className = 'flex items-start justify-between gap-2 mb-3';

      var badge = document.createElement('span');
      badge.className = 'inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-indigo-500/15 text-indigo-300 border border-indigo-400/25 shrink-0';
      badge.textContent = m.badge;

      var speed = document.createElement('span');
      speed.className = 'text-xs text-slate-400 tabular-nums shrink-0';
      speed.textContent = m.contextWindow ? (m.contextWindow + ' • ' + m.speed) : m.speed;

      top.appendChild(badge);
      top.appendChild(speed);

      var title = document.createElement('h3');
      title.className = 'text-lg font-semibold text-slate-50 tracking-tight mb-2';
      title.textContent = m.name;

      var desc = document.createElement('p');
      desc.className = 'text-sm text-slate-300 leading-relaxed mb-3';
      desc.textContent = m.desc;

      var costLine = document.createElement('div');
      costLine.className = 'text-xs text-cyan-300/95 font-medium tabular-nums mb-1';
      costLine.textContent = m.tokenPriceHint ? ('Прайс: ' + m.tokenPriceHint) : ('Расход: ' + m.cost);

      var creditLine = document.createElement('div');
      creditLine.className = 'text-[11px] text-slate-400 tabular-nums mb-2';
      creditLine.textContent = 'Расход: ' + m.cost;

      var ctaWrap = document.createElement('div');
      ctaWrap.className = 'mt-auto pt-3';

      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'w-full min-h-[44px] inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium text-slate-100 bg-white/[0.06] hover:bg-indigo-500/25 border border-white/[0.1] hover:border-indigo-400/50 transition-all';
      btn.textContent = 'Запустить модель';
      btn.setAttribute('data-launch-model', m.name);
      btn.addEventListener('click', (function (modelName) {
        return function () {
          if (window.NX && window.NX.app) {
            window.NX.app.openStartModal(modelName);
          }
          if (window.NX && window.NX.analytics) {
            window.NX.analytics.track('model_launch_click', { model: modelName });
          }
        };
      })(m.name));

      ctaWrap.appendChild(btn);
      card.appendChild(top);
      card.appendChild(title);
      card.appendChild(desc);
      card.appendChild(costLine);
      card.appendChild(creditLine);
      card.appendChild(ctaWrap);
      grid.appendChild(card);
    }
    if (window.NX && window.NX.typografRoot) {
      window.NX.typografRoot(grid);
    }

    var tabs = document.querySelectorAll('[data-model-tab]');
    for (var t = 0; t < tabs.length; t += 1) {
      var tab = tabs[t];
      var isSel = tab.getAttribute('data-model-tab') === activeCategory;
      tab.setAttribute('aria-selected', isSel ? 'true' : 'false');
      if (isSel) {
        tab.className = 'shrink-0 whitespace-nowrap snap-start min-h-[44px] px-4 py-2.5 rounded-xl text-sm font-semibold bg-gradient-to-r from-indigo-500 to-cyan-500 text-white shadow-[0_0_24px_rgba(99,102,241,0.35)] transition-all';
      } else {
        tab.className = 'shrink-0 whitespace-nowrap snap-start min-h-[44px] px-4 py-2.5 rounded-xl text-sm font-medium bg-[#0B101D]/80 text-slate-300 border border-white/[0.08] hover:text-white hover:border-white/20 transition-all';
      }
    }
  }

  function renderTokenPricingTable() {
    var tbody = document.getElementById('token-pricing-tbody');
    if (!tbody || !window.NX_CONFIG || !window.NX_CONFIG.tokenPricing) {
      return;
    }
    var rows = window.NX_CONFIG.tokenPricing;
    tbody.innerHTML = '';

    for (var i = 0; i < rows.length; i += 1) {
      var row = rows[i];
      var tr = document.createElement('tr');
      tr.className = 'border-b border-white/[0.06] hover:bg-white/[0.03] transition-colors';

      var tdName = document.createElement('td');
      tdName.className = 'py-3 px-4 align-middle';
      var nameDiv = document.createElement('div');
      nameDiv.className = 'text-xs sm:text-sm font-semibold text-white';
      nameDiv.textContent = row.name;
      var idBtn = document.createElement('button');
      idBtn.type = 'button';
      idBtn.className = 'mt-1 inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-white/[0.05] hover:bg-indigo-500/20 border border-white/[0.08] text-[11px] font-mono text-cyan-300 transition-colors';
      idBtn.textContent = row.modelId;
      idBtn.setAttribute('aria-label', 'Скопировать model_id ' + row.modelId);
      idBtn.addEventListener('click', (function (mid, b) {
        return function () {
          copyWithFeedback(mid, b, mid);
        };
      })(row.modelId, idBtn));
      tdName.appendChild(nameDiv);
      tdName.appendChild(idBtn);

      var tdCtx = document.createElement('td');
      tdCtx.className = 'py-3 px-3 text-xs text-slate-300 font-mono whitespace-nowrap align-middle';
      tdCtx.textContent = row.context;

      var tdIn = document.createElement('td');
      tdIn.className = 'py-3 px-3 text-xs sm:text-sm font-semibold text-emerald-300 tabular-nums whitespace-nowrap align-middle';
      tdIn.textContent = row.inputRub;

      var tdOut = document.createElement('td');
      tdOut.className = 'py-3 px-3 text-xs sm:text-sm font-semibold text-indigo-200 tabular-nums whitespace-nowrap align-middle';
      tdOut.textContent = row.outputRub;

      var tdSample = document.createElement('td');
      tdSample.className = 'py-3 px-4 text-xs text-slate-300 tabular-nums align-middle';
      tdSample.textContent = row.sampleCost;

      tr.appendChild(tdName);
      tr.appendChild(tdCtx);
      tr.appendChild(tdIn);
      tr.appendChild(tdOut);
      tr.appendChild(tdSample);
      tbody.appendChild(tr);
    }
    if (window.NX && window.NX.typografRoot) {
      window.NX.typografRoot(tbody);
    }
  }

  function applyModelsMode(mode) {
    activeModelsMode = mode === 'tokens' ? 'tokens' : 'cards';
    var cardsView = document.getElementById('models-cards-view');
    var tokensView = document.getElementById('token-pricing');
    if (cardsView && tokensView) {
      if (activeModelsMode === 'tokens') {
        cardsView.classList.add('hidden');
        tokensView.classList.remove('hidden');
      } else {
        cardsView.classList.remove('hidden');
        tokensView.classList.remove('hidden');
      }
    }
    var btns = document.querySelectorAll('[data-models-mode]');
    for (var i = 0; i < btns.length; i += 1) {
      var isAct = btns[i].getAttribute('data-models-mode') === activeModelsMode;
      btns[i].setAttribute('aria-pressed', isAct ? 'true' : 'false');
      if (isAct) {
        btns[i].className = 'shrink-0 whitespace-nowrap min-h-[42px] px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold bg-indigo-500/25 text-white border border-indigo-400/50 transition-all';
      } else {
        btns[i].className = 'shrink-0 whitespace-nowrap min-h-[42px] px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium text-slate-400 hover:text-slate-200 border border-transparent transition-all';
      }
    }
  }

  function applyChatModel(modelKey) {
    activeChatModel = CHAT_RESPONSES[modelKey] ? modelKey : 'claude';
    var data = CHAT_RESPONSES[activeChatModel];
    var codeEl = document.getElementById('claude-code-sample');
    var badgeEl = document.getElementById('chat-model-badge');
    var timeEl = document.getElementById('chat-gen-time');
    var costEl = document.getElementById('chat-gen-cost');

    if (codeEl) codeEl.textContent = data.code;
    if (badgeEl) {
      badgeEl.textContent = data.badge;
      if (window.NX && window.NX.typografRoot) {
        window.NX.typografRoot(badgeEl);
      }
    }
    if (timeEl) timeEl.textContent = data.time;
    if (costEl) costEl.textContent = data.cost;

    var btns = document.querySelectorAll('[data-chat-model]');
    for (var i = 0; i < btns.length; i += 1) {
      var isAct = btns[i].getAttribute('data-chat-model') === activeChatModel;
      btns[i].setAttribute('aria-pressed', isAct ? 'true' : 'false');
      if (isAct) {
        btns[i].className = 'shrink-0 whitespace-nowrap min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-semibold bg-cyan-500/20 text-cyan-100 border border-cyan-400/50 transition-all';
      } else {
        btns[i].className = 'shrink-0 whitespace-nowrap min-h-[40px] px-3 py-1.5 rounded-lg text-xs font-medium bg-white/[0.04] text-slate-300 border border-white/[0.08] hover:text-white transition-all';
      }
    }
  }

  function applyHeroMode(mode) {
    heroMode = mode === 'mobile' ? 'mobile' : 'desktop';
    var desktopPanel = document.getElementById('hero-preview-desktop');
    var mobilePanel = document.getElementById('hero-preview-mobile');
    if (desktopPanel && mobilePanel) {
      if (heroMode === 'mobile') {
        desktopPanel.classList.add('hidden');
        mobilePanel.classList.remove('hidden');
      } else {
        mobilePanel.classList.add('hidden');
        desktopPanel.classList.remove('hidden');
      }
    }
    var btns = document.querySelectorAll('[data-hero-view]');
    for (var i = 0; i < btns.length; i += 1) {
      var isAct = btns[i].getAttribute('data-hero-view') === heroMode;
      btns[i].setAttribute('aria-pressed', isAct ? 'true' : 'false');
      if (isAct) {
        btns[i].className = 'shrink-0 whitespace-nowrap min-h-[44px] px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold bg-indigo-500/25 text-white border border-indigo-400/50 shadow-sm transition-all';
      } else {
        btns[i].className = 'shrink-0 whitespace-nowrap min-h-[44px] px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium text-slate-400 hover:text-slate-200 border border-transparent transition-all';
      }
    }
  }

  function applyPgMode(mode) {
    pgMode = mode === 'mobile' ? 'mobile' : 'desktop';
    var stage = document.getElementById('pg-stage-frame');
    var statusBadge = document.getElementById('pg-viewport-label');
    if (stage) {
      if (pgMode === 'mobile') {
        stage.classList.remove('max-w-full');
        stage.classList.add('max-w-[380px]', 'mx-auto', 'border-indigo-400/35');
      } else {
        stage.classList.remove('max-w-[380px]', 'mx-auto', 'border-indigo-400/35');
        stage.classList.add('max-w-full');
      }
    }
    if (statusBadge) {
      statusBadge.textContent = pgMode === 'mobile' ? 'Telegram Mini App' : 'Веб-студия';
    }
    var btns = document.querySelectorAll('[data-pg-view]');
    for (var i = 0; i < btns.length; i += 1) {
      var isAct = btns[i].getAttribute('data-pg-view') === pgMode;
      btns[i].setAttribute('aria-pressed', isAct ? 'true' : 'false');
      if (isAct) {
        btns[i].className = 'shrink-0 whitespace-nowrap min-h-[44px] px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold bg-cyan-500/20 text-cyan-100 border border-cyan-400/45 transition-all';
      } else {
        btns[i].className = 'shrink-0 whitespace-nowrap min-h-[44px] px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium text-slate-400 hover:text-slate-200 border border-transparent transition-all';
      }
    }
    var veoBox = document.getElementById('veo-aspect-box');
    if (veoBox) {
      if (pgMode === 'mobile') {
        veoBox.classList.remove('aspect-video', 'max-w-[660px]', 'xl:max-w-[700px]');
        veoBox.classList.add('aspect-[9/12]', 'max-w-[270px]', 'mx-auto');
      } else {
        veoBox.classList.remove('aspect-[9/12]', 'max-w-[270px]');
        veoBox.classList.add('aspect-video', 'max-w-[660px]', 'xl:max-w-[700px]', 'mx-auto');
      }
    }
  }

  function applyMpFilter(filterKey) {
    var key = filterKey || 'all';
    var cards = document.querySelectorAll('[data-mp-card]');
    for (var i = 0; i < cards.length; i += 1) {
      var card = cards[i];
      var mp = card.getAttribute('data-mp-card');
      if (key === 'all' || mp === key) {
        card.classList.remove('opacity-40', 'scale-[0.98]');
        card.classList.add('opacity-100');
      } else {
        card.classList.add('opacity-40', 'scale-[0.98]');
        card.classList.remove('opacity-100');
      }
    }
    var btns = document.querySelectorAll('[data-mp-filter]');
    for (var b = 0; b < btns.length; b += 1) {
      var isAct = btns[b].getAttribute('data-mp-filter') === key;
      btns[b].setAttribute('aria-pressed', isAct ? 'true' : 'false');
      if (isAct) {
        btns[b].className = 'shrink-0 whitespace-nowrap min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-indigo-500/25 text-white border border-indigo-400/50 transition-all';
      } else {
        btns[b].className = 'shrink-0 whitespace-nowrap min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-medium bg-white/[0.04] text-slate-300 border border-white/[0.08] hover:text-white transition-all';
      }
    }
  }

  function syncVeoPlayback() {
    var animEl = document.getElementById('veo-preview-anim');
    var dotEl = document.getElementById('veo-live-dot');
    var badgeEl = document.getElementById('veo-status-badge');
    if (!animEl) {
      return;
    }
    var animSrc = animEl.getAttribute('data-anim-src') || './assets/img/studio/veo-car-loop.webp';
    var staticSrc = animEl.getAttribute('data-static-src') || './assets/img/studio/veo-keyframe.webp';
    var shouldAnimate = veoPlaying && activePreset === 'veo' && pgInViewport && !document.hidden;
    var targetSrc = shouldAnimate ? animSrc : staticSrc;
    if (animEl.getAttribute('src') !== targetSrc) {
      animEl.setAttribute('src', targetSrc);
    }
    if (dotEl) {
      dotEl.className = veoPlaying ? 'w-2 h-2 rounded-full bg-emerald-400' : 'w-2 h-2 rounded-full bg-amber-400';
    }
    if (badgeEl) {
      badgeEl.textContent = veoPlaying ? '10.0s • WebP Loop' : 'Пауза • Стоп-кадр';
    }
  }

  function selectPreset(presetId) {
    activePreset = presetId || 'veo';
    var panels = document.querySelectorAll('[data-preset-panel]');
    for (var i = 0; i < panels.length; i += 1) {
      var p = panels[i];
      if (p.getAttribute('data-preset-panel') === activePreset) {
        p.classList.remove('hidden');
      } else {
        p.classList.add('hidden');
      }
    }
    var tabs = document.querySelectorAll('[data-preset-tab]');
    for (var t = 0; t < tabs.length; t += 1) {
      var tab = tabs[t];
      var isSel = tab.getAttribute('data-preset-tab') === activePreset;
      tab.setAttribute('aria-selected', isSel ? 'true' : 'false');
      if (isSel) {
        tab.className = 'shrink-0 whitespace-nowrap snap-start min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-semibold bg-indigo-500/25 text-white border border-indigo-400/50 shadow-[0_0_20px_rgba(99,102,241,0.28)] transition-all';
      } else {
        tab.className = 'shrink-0 whitespace-nowrap snap-start min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs sm:text-sm font-medium bg-white/[0.03] text-slate-300 border border-white/[0.08] hover:text-white transition-all';
      }
    }

    var activeModelLabel = document.getElementById('pg-active-model');
    if (activeModelLabel) {
      activeModelLabel.textContent = PRESET_MODEL_MAP[activePreset] || 'Google Veo 3.1 / Kling 2.6';
    }

    syncVeoPlayback();
  }

  function initBeforeAfter() {
    var stage = document.getElementById('nb-compare-stage');
    var slider = document.getElementById('nb-compare-slider');
    var afterLayer = document.getElementById('nb-after-layer');
    var divider = document.getElementById('nb-divider-line');
    var pctLabel = document.getElementById('nb-compare-pct');
    if (!stage || !slider || !afterLayer || !divider) {
      return;
    }

    var currentVal = Number(slider.value) || 74;
    var activePointerId = null;

    function applyCompareValue(rawVal) {
      var val = Math.max(6, Math.min(94, Math.round(Number(rawVal) || 74)));
      currentVal = val;
      afterLayer.style.clipPath = 'inset(0 ' + (100 - val) + '% 0 0)';
      divider.style.left = val + '%';
      divider.setAttribute('aria-valuenow', String(val));
      if (Number(slider.value) !== val) {
        slider.value = String(val);
      }
      if (pctLabel) {
        pctLabel.textContent = val + '%';
      }
    }

    function updateFromClientX(clientX) {
      var rect = stage.getBoundingClientRect();
      if (!rect || rect.width <= 0) {
        return;
      }
      var pct = ((clientX - rect.left) / rect.width) * 100;
      applyCompareValue(pct);
    }

    function onPointerDown(e) {
      if (e.pointerType === 'mouse' && e.button !== 0) {
        return;
      }
      activePointerId = e.pointerId;
      if (typeof e.currentTarget.setPointerCapture === 'function') {
        try {
          e.currentTarget.setPointerCapture(e.pointerId);
        } catch (err) {
          // Ignore capture failures on synthetic events
        }
      }
      updateFromClientX(e.clientX);
      if (e.cancelable) {
        e.preventDefault();
      }
    }

    function onPointerMove(e) {
      if (activePointerId === null || e.pointerId !== activePointerId) {
        return;
      }
      updateFromClientX(e.clientX);
    }

    function onPointerEnd(e) {
      if (activePointerId !== null && e.pointerId === activePointerId) {
        activePointerId = null;
      }
    }

    if ('PointerEvent' in window) {
      stage.addEventListener('pointerdown', onPointerDown);
      stage.addEventListener('pointermove', onPointerMove);
      stage.addEventListener('pointerup', onPointerEnd);
      stage.addEventListener('pointercancel', onPointerEnd);
      divider.addEventListener('pointerdown', onPointerDown);
      divider.addEventListener('pointermove', onPointerMove);
      divider.addEventListener('pointerup', onPointerEnd);
      divider.addEventListener('pointercancel', onPointerEnd);
    } else {
      var mouseDragging = false;
      stage.addEventListener('mousedown', function (e) {
        if (e.button !== 0) return;
        mouseDragging = true;
        updateFromClientX(e.clientX);
      });
      window.addEventListener('mousemove', function (e) {
        if (mouseDragging) updateFromClientX(e.clientX);
      });
      window.addEventListener('mouseup', function () {
        mouseDragging = false;
      });
      stage.addEventListener('touchstart', function (e) {
        if (e.touches && e.touches[0]) updateFromClientX(e.touches[0].clientX);
      }, { passive: true });
      stage.addEventListener('touchmove', function (e) {
        if (e.touches && e.touches[0]) {
          updateFromClientX(e.touches[0].clientX);
          if (e.cancelable) e.preventDefault();
        }
      }, { passive: false });
    }

    divider.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        applyCompareValue(currentVal - 3);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        applyCompareValue(currentVal + 3);
      } else if (e.key === 'Home') {
        e.preventDefault();
        applyCompareValue(6);
      } else if (e.key === 'End') {
        e.preventDefault();
        applyCompareValue(94);
      }
    });

    slider.addEventListener('input', function () {
      applyCompareValue(slider.value);
    });
    slider.addEventListener('change', function () {
      applyCompareValue(slider.value);
    });

    applyCompareValue(currentVal);
  }

  function initPlayground() {
    renderModels('text');
    renderTokenPricingTable();
    applyModelsMode('cards');
    applyHeroMode(heroMode);
    applyPgMode(pgMode);
    applyChatModel('claude');
    selectPreset('veo');
    initBeforeAfter();

    var modelTabs = document.querySelectorAll('[data-model-tab]');
    for (var i = 0; i < modelTabs.length; i += 1) {
      modelTabs[i].addEventListener('click', function () {
        renderModels(this.getAttribute('data-model-tab'));
      });
    }

    var modeBtns = document.querySelectorAll('[data-models-mode]');
    for (var m = 0; m < modeBtns.length; m += 1) {
      modeBtns[m].addEventListener('click', function () {
        applyModelsMode(this.getAttribute('data-models-mode'));
      });
    }

    var copyBtns = document.querySelectorAll('[data-copy-text]');
    for (var cb = 0; cb < copyBtns.length; cb += 1) {
      copyBtns[cb].addEventListener('click', function () {
        copyWithFeedback(this.getAttribute('data-copy-text'), this);
      });
    }

    var chatBtns = document.querySelectorAll('[data-chat-model]');
    for (var cm = 0; cm < chatBtns.length; cm += 1) {
      chatBtns[cm].addEventListener('click', function () {
        applyChatModel(this.getAttribute('data-chat-model'));
      });
    }

    var heroBtns = document.querySelectorAll('[data-hero-view]');
    for (var h = 0; h < heroBtns.length; h += 1) {
      heroBtns[h].addEventListener('click', function () {
        applyHeroMode(this.getAttribute('data-hero-view'));
      });
    }

    var pgBtns = document.querySelectorAll('[data-pg-view]');
    for (var p = 0; p < pgBtns.length; p += 1) {
      pgBtns[p].addEventListener('click', function () {
        applyPgMode(this.getAttribute('data-pg-view'));
      });
    }

    var presetTabs = document.querySelectorAll('[data-preset-tab]');
    for (var k = 0; k < presetTabs.length; k += 1) {
      presetTabs[k].addEventListener('click', function () {
        selectPreset(this.getAttribute('data-preset-tab'));
      });
    }

    var mpFilters = document.querySelectorAll('[data-mp-filter]');
    for (var mf = 0; mf < mpFilters.length; mf += 1) {
      mpFilters[mf].addEventListener('click', function () {
        applyMpFilter(this.getAttribute('data-mp-filter'));
      });
    }

    var pgLaunchBtn = document.getElementById('pg-launch-btn');
    if (pgLaunchBtn) {
      pgLaunchBtn.addEventListener('click', function () {
        var modelName = PRESET_MODEL_MAP[activePreset] || 'Nano Banana Pro';
        if (window.NX && window.NX.app) {
          window.NX.app.openStartModal(modelName);
        }
      });
    }

    var veoToggleBtn = document.getElementById('veo-toggle-btn');
    if (veoToggleBtn) {
      veoToggleBtn.addEventListener('click', function () {
        veoPlaying = !veoPlaying;
        veoToggleBtn.textContent = veoPlaying ? 'Пауза' : 'Воспроизвести';
        syncVeoPlayback();
      });
    }

    var pgSection = document.getElementById('playground');
    if (pgSection && 'IntersectionObserver' in window) {
      var pgObs = new IntersectionObserver(function (entries) {
        pgInViewport = Boolean(entries[0] && entries[0].isIntersecting);
        syncVeoPlayback();
      }, { threshold: 0.02 });
      pgObs.observe(pgSection);
    }
    document.addEventListener('visibilitychange', function () {
      syncVeoPlayback();
    });

    var copyCodeBtn = document.getElementById('claude-copy-btn');
    if (copyCodeBtn) {
      copyCodeBtn.addEventListener('click', function () {
        var codeText = document.getElementById('claude-code-sample');
        copyWithFeedback(codeText ? (codeText.textContent || '') : '', copyCodeBtn, 'Копировать');
      });
    }
  }

  window.NX = window.NX || {};
  window.NX.playground = {
    renderModels: renderModels,
    renderTokenPricingTable: renderTokenPricingTable,
    applyModelsMode: applyModelsMode,
    selectPreset: selectPreset,
    applyChatModel: applyChatModel,
    applyHeroMode: applyHeroMode,
    applyPgMode: applyPgMode,
    applyMpFilter: applyMpFilter,
    getHeroMode: function () { return heroMode; },
    getPgMode: function () { return pgMode; },
    getActivePreset: function () { return activePreset; }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initPlayground);
  } else {
    initPlayground();
  }
})();
