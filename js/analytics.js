(function () {
  'use strict';

  var STORAGE_KEY = 'nx_attribution_v2';
  var WINDOW_MS = 7 * 24 * 60 * 60 * 1000; // 7-day attribution window
  var UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'];
  var KEY_GOALS = ['auth_success', 'promo_activated', 'first_payment_sbp'];
  var eventLog = [];
  var goalStatus = {
    auth_success: false,
    promo_activated: false,
    first_payment_sbp: false
  };
  var state = {
    utm_source: '',
    utm_medium: '',
    utm_campaign: '',
    utm_content: '',
    utm_term: '',
    promo: '',
    savedAt: 0,
    expiresAt: 0
  };

  function safeReadStorage() {
    var now = Date.now();
    var sources = [];
    try {
      var lsRaw = window.localStorage.getItem(STORAGE_KEY);
      if (lsRaw) sources.push(JSON.parse(lsRaw));
    } catch (e) {
      // ignore localStorage access error
    }
    try {
      var ssRaw = window.sessionStorage.getItem(STORAGE_KEY);
      if (ssRaw) sources.push(JSON.parse(ssRaw));
    } catch (e2) {
      // ignore sessionStorage access error
    }
    for (var i = 0; i < sources.length; i += 1) {
      var item = sources[i];
      if (item && (!item.expiresAt || item.expiresAt > now)) {
        return item;
      }
    }
    return {};
  }

  function safeWriteStorage(data) {
    var now = Date.now();
    var payload = Object.assign({}, data, {
      savedAt: now,
      expiresAt: now + WINDOW_MS
    });
    state.savedAt = payload.savedAt;
    state.expiresAt = payload.expiresAt;
    var serialized = JSON.stringify(payload);
    try {
      window.localStorage.setItem(STORAGE_KEY, serialized);
    } catch (e) {
      // ignore quota error
    }
    try {
      window.sessionStorage.setItem(STORAGE_KEY, serialized);
    } catch (e2) {
      // ignore quota error
    }
  }

  function sanitizeTokenPart(val, fallback) {
    var clean = String(val || '').replace(/[^a-zA-Z0-9_-]/g, '');
    return clean ? clean.slice(0, 20) : fallback;
  }

  function buildTgDeepLink(extraPayload) {
    var base = (window.NX_CONFIG && window.NX_CONFIG.tgBotBase) || 'https://t.me/neurox_ai_bot';
    var parts = [];
    if (state.utm_source) {
      parts.push('src_' + sanitizeTokenPart(state.utm_source, 'web'));
    }
    if (state.utm_content) {
      parts.push('ch_' + sanitizeTokenPart(state.utm_content, 'author'));
    }
    if (state.promo) {
      parts.push('promo_' + sanitizeTokenPart(state.promo, 'PROMO_TG'));
    }
    if (extraPayload) {
      parts.push(sanitizeTokenPart(extraPayload, 'go'));
    }
    var payload = parts.length ? parts.join('_').slice(0, 64) : 'site_direct';
    return base + '?start=' + encodeURIComponent(payload);
  }

  function syncTgLinks() {
    var href = buildTgDeepLink();
    var nodes = document.querySelectorAll('[data-tg-link]');
    for (var i = 0; i < nodes.length; i += 1) {
      var extra = nodes[i].getAttribute('data-tg-tag') || '';
      nodes[i].setAttribute('href', buildTgDeepLink(extra));
    }
    var inspectorLink = document.getElementById('inspector-tg-link');
    if (inspectorLink) {
      inspectorLink.textContent = href;
      inspectorLink.setAttribute('href', href);
    }
  }

  function syncPromoSmartBar() {
    var bar = document.getElementById('promo-smart-bar');
    var barText = document.getElementById('promo-smart-text');
    var drawerPromo = document.getElementById('drawer-active-promo');
    if (!bar || !barText) {
      return;
    }
    var cfg = window.NX_CONFIG;
    var meta = cfg && state.promo ? cfg.getPromoMeta(state.promo) : null;
    if (meta) {
      bar.classList.remove('hidden');
      barText.textContent = 'Промокод ' + meta.code + ' (' + meta.blogger + '): +300К бонусных токенов на тест и −' + meta.discountPercent + '% на первый месяц (код действует 7 дней)';
      if (drawerPromo) {
        drawerPromo.classList.remove('hidden');
        drawerPromo.textContent = 'Промокод ' + meta.code + ': −15% и +300К токенов';
      }
    } else {
      bar.classList.add('hidden');
      if (drawerPromo) {
        drawerPromo.classList.add('hidden');
      }
    }
    if (window.NX && window.NX.typografRoot) {
      window.NX.typografRoot(bar);
      if (drawerPromo) window.NX.typografRoot(drawerPromo);
    }
  }

  function renderInspector() {
    var box = document.getElementById('utm-inspector');
    if (!box) {
      return;
    }
    var metaGrid = document.getElementById('inspector-utm-data');
    if (metaGrid) {
      metaGrid.innerHTML = '';
      var keys = UTM_KEYS.concat(['promo']);
      for (var i = 0; i < keys.length; i += 1) {
        var k = keys[i];
        var row = document.createElement('div');
        row.className = 'flex items-center justify-between gap-2 text-xs py-1 border-b border-white/[0.06]';
        var label = document.createElement('span');
        label.className = 'text-slate-400 font-mono';
        label.textContent = k;
        var val = document.createElement('span');
        val.className = state[k] ? 'text-emerald-300 font-mono font-medium truncate' : 'text-slate-500 font-mono';
        val.textContent = state[k] || '—';
        row.appendChild(label);
        row.appendChild(val);
        metaGrid.appendChild(row);
      }
      var ttlRow = document.createElement('div');
      ttlRow.className = 'flex items-center justify-between gap-2 text-xs py-1 border-b border-white/[0.06]';
      var ttlLbl = document.createElement('span');
      ttlLbl.className = 'text-slate-400 font-mono';
      ttlLbl.textContent = 'attribution_ttl';
      var ttlVal = document.createElement('span');
      ttlVal.className = 'text-cyan-300 font-mono';
      var daysLeft = state.expiresAt ? Math.max(1, Math.ceil((state.expiresAt - Date.now()) / (24 * 60 * 60 * 1000))) : 7;
      ttlVal.textContent = daysLeft + ' дн. (localStorage + session)';
      ttlRow.appendChild(ttlLbl);
      ttlRow.appendChild(ttlVal);
      metaGrid.appendChild(ttlRow);
    }

    var goalsBox = document.getElementById('inspector-goals');
    if (goalsBox) {
      goalsBox.innerHTML = '';
      for (var g = 0; g < KEY_GOALS.length; g += 1) {
        var goalName = KEY_GOALS[g];
        var reached = Boolean(goalStatus[goalName]);
        var badge = document.createElement('div');
        badge.className = reached
          ? 'flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-emerald-500/15 border border-emerald-400/40 text-[11px] font-mono text-emerald-200'
          : 'flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg bg-white/[0.03] border border-white/[0.07] text-[11px] font-mono text-slate-400';
        var gSpan = document.createElement('span');
        gSpan.textContent = goalName;
        var stSpan = document.createElement('span');
        stSpan.textContent = reached ? 'SENT' : 'WAIT';
        badge.appendChild(gSpan);
        badge.appendChild(stSpan);
        goalsBox.appendChild(badge);
      }
    }

    var logEl = document.getElementById('inspector-event-log');
    if (logEl) {
      logEl.innerHTML = '';
      var slice = eventLog.slice(-6).reverse();
      if (!slice.length) {
        var empty = document.createElement('p');
        empty.className = 'text-xs text-slate-500';
        empty.textContent = 'События ещё не зафиксированы.';
        logEl.appendChild(empty);
      } else {
        for (var j = 0; j < slice.length; j += 1) {
          var item = document.createElement('div');
          item.className = 'text-[11px] font-mono text-cyan-200/90 bg-white/[0.03] rounded px-2 py-1 border border-white/[0.05] break-words';
          item.textContent = slice[j].time + ', ' + slice[j].event + ' ' + JSON.stringify(slice[j].payload || {});
          logEl.appendChild(item);
        }
      }
    }
    syncTgLinks();
  }

  function track(eventName, payload) {
    window.dataLayer = window.dataLayer || [];
    if (Object.prototype.hasOwnProperty.call(goalStatus, eventName)) {
      goalStatus[eventName] = true;
    }
    var entry = {
      event: eventName,
      promo: state.promo || null,
      utm_source: state.utm_source || null,
      utm_medium: state.utm_medium || null,
      utm_campaign: state.utm_campaign || null,
      utm_content: state.utm_content || null,
      payload: payload || {}
    };
    window.dataLayer.push(entry);
    if (typeof window.ym === 'function') {
      try {
        window.ym(99999999, 'reachGoal', eventName, entry);
      } catch (e) {
        // optional metrika counter
      }
    }
    var now = new Date();
    var hh = String(now.getHours()).padStart(2, '0');
    var mm = String(now.getMinutes()).padStart(2, '0');
    var ss = String(now.getSeconds()).padStart(2, '0');
    eventLog.push({ time: hh + ':' + mm + ':' + ss, event: eventName, payload: payload });
    if (eventLog.length > 30) {
      eventLog.shift();
    }
    renderInspector();
  }

  function setPromo(code, sourceHint) {
    var cfg = window.NX_CONFIG;
    var clean = cfg ? cfg.normalizePromo(code) : String(code || '').trim().toUpperCase();
    state.promo = clean;
    if (sourceHint && !state.utm_source) {
      state.utm_source = sourceHint;
      state.utm_medium = 'influencer';
      state.utm_campaign = 'ai_hub_test';
    }
    safeWriteStorage(state);
    syncPromoSmartBar();
    syncTgLinks();
    renderInspector();
    window.dispatchEvent(new CustomEvent('nx:promo-changed', { detail: { promo: state.promo } }));
    if (clean) {
      track('promo_activated', {
        promo: clean,
        utm_source: state.utm_source || 'direct',
        utm_content: state.utm_content || 'none',
        bonusTokens: 300000
      });
    } else {
      track('promo_cleared', {});
    }
    return state.promo;
  }

  function applyCampaignPreset(promoCode) {
    var cfg = window.NX_CONFIG;
    var meta = cfg ? cfg.getPromoMeta(promoCode) : null;
    state.utm_source = meta ? meta.source : 'youtube';
    state.utm_medium = 'influencer';
    state.utm_campaign = 'ai_hub_test';
    state.utm_content = (meta ? meta.source : 'yt') + '_channel_slug';
    setPromo(promoCode);
    if (window.NX && window.NX.calculator) {
      window.NX.calculator.applyExternalPromo(promoCode);
    }
  }

  function toggleInspector(forceOpen) {
    var box = document.getElementById('utm-inspector');
    if (!box) {
      return;
    }
    var shouldShow = typeof forceOpen === 'boolean' ? forceOpen : box.classList.contains('hidden');
    if (shouldShow) {
      box.classList.remove('hidden');
      renderInspector();
    } else {
      box.classList.add('hidden');
    }
  }

  function initAttribution() {
    var saved = safeReadStorage();
    for (var i = 0; i < UTM_KEYS.length; i += 1) {
      var k = UTM_KEYS[i];
      if (saved[k]) {
        state[k] = String(saved[k]);
      }
    }
    if (saved.promo) {
      state.promo = window.NX_CONFIG ? window.NX_CONFIG.normalizePromo(saved.promo) : saved.promo;
    }

    var params = new URLSearchParams(window.location.search);
    for (var j = 0; j < UTM_KEYS.length; j += 1) {
      var key = UTM_KEYS[j];
      var val = params.get(key);
      if (val) {
        state[key] = val.trim().slice(0, 64);
      }
    }
    var urlPromo = params.get('promo');
    var promoActivatedFromUrl = false;
    if (urlPromo && window.NX_CONFIG) {
      var cleanPromo = window.NX_CONFIG.normalizePromo(urlPromo);
      if (cleanPromo) {
        state.promo = cleanPromo;
        promoActivatedFromUrl = true;
      }
    }

    safeWriteStorage(state);
    syncPromoSmartBar();
    syncTgLinks();
    renderInspector();

    var clearSmartBtn = document.getElementById('promo-smart-clear');
    if (clearSmartBtn) {
      clearSmartBtn.addEventListener('click', function () {
        setPromo('');
        if (window.NX && window.NX.calculator) {
          window.NX.calculator.applyExternalPromo('');
        }
      });
    }

    var closeInspectorBtn = document.getElementById('inspector-close');
    if (closeInspectorBtn) {
      closeInspectorBtn.addEventListener('click', function () {
        toggleInspector(false);
      });
    }

    var presetBtns = document.querySelectorAll('[data-sim-promo]');
    for (var s = 0; s < presetBtns.length; s += 1) {
      presetBtns[s].addEventListener('click', function () {
        applyCampaignPreset(this.getAttribute('data-sim-promo'));
      });
    }

    document.addEventListener('keydown', function (ev) {
      if (ev.altKey && (ev.key === 'm' || ev.key === 'M' || ev.code === 'KeyM')) {
        ev.preventDefault();
        toggleInspector();
      }
    });

    if (params.get('debug') === '1') {
      toggleInspector(true);
    }

    track('page_view', { path: window.location.pathname, promo: state.promo || 'none', utm_source: state.utm_source || 'direct' });
    if (promoActivatedFromUrl || state.promo) {
      track('promo_activated', {
        promo: state.promo,
        utm_source: state.utm_source || 'direct',
        utm_content: state.utm_content || 'none',
        bonusTokens: 300000
      });
    }
  }

  window.NX = window.NX || {};
  window.NX.analytics = {
    getState: function () {
      return Object.assign({}, state);
    },
    getGoalStatus: function () {
      return Object.assign({}, goalStatus);
    },
    getPromo: function () {
      return state.promo;
    },
    setPromo: setPromo,
    buildTgDeepLink: buildTgDeepLink,
    track: track,
    toggleInspector: toggleInspector,
    applyCampaignPreset: applyCampaignPreset
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAttribution);
  } else {
    initAttribution();
  }
})();
