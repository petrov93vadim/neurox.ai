(function () {
  'use strict';

  var isAnnual = false;
  var activePromo = '';

  function renderPricing() {
    var cfg = window.NX_CONFIG;
    var grid = document.getElementById('pricing-grid');
    if (!cfg || !grid) {
      return;
    }

    grid.innerHTML = '';
    for (var i = 0; i < cfg.plans.length; i += 1) {
      var plan = cfg.plans[i];
      var calc = cfg.calculatePlanPrice(plan.id, isAnnual, activePromo);

      var card = document.createElement('article');
      var baseCardClasses = 'min-w-0 flex flex-col h-full rounded-2xl p-4 xl:p-5 backdrop-blur-xl transition-all ';
      if (plan.featured) {
        card.className = baseCardClasses + 'bg-[#101728]/85 border-2 border-indigo-400/70 shadow-[inset_0_1px_0_0_rgba(255,255,255,0.18),0_20px_48px_-15px_rgba(99,102,241,0.42)]';
      } else {
        card.className = baseCardClasses + 'bg-[#0B101D]/78 border border-white/[0.08] shadow-[inset_0_1px_0_0_rgba(255,255,255,0.12),0_18px_42px_-15px_rgba(0,0,0,0.7)]';
      }
      card.setAttribute('data-plan-card', plan.id);

      var headRow = document.createElement('div');
      headRow.className = 'flex items-center justify-between gap-2 mb-1.5';

      var nameEl = document.createElement('h3');
      nameEl.className = 'text-lg xl:text-xl font-bold text-slate-50 tracking-tight';
      nameEl.textContent = plan.name;

      var badgeEl = document.createElement('span');
      badgeEl.className = plan.featured
        ? 'inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-gradient-to-r from-indigo-500/30 to-cyan-500/30 text-cyan-200 border border-indigo-400/40 whitespace-nowrap'
        : 'inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium bg-white/[0.05] text-slate-300 border border-white/[0.08] whitespace-nowrap';
      badgeEl.textContent = plan.badge;

      headRow.appendChild(nameEl);
      headRow.appendChild(badgeEl);

      var tagEl = document.createElement('p');
      tagEl.className = 'text-xs text-slate-400 mb-2.5 min-h-[2rem] leading-snug';
      tagEl.textContent = plan.tagline;

      // Fixed-height price block so applying promo NEVER stretches cards vertically
      var priceWrap = document.createElement('div');
      priceWrap.className = 'mb-2.5 pb-2.5 border-b border-white/[0.08] min-h-[4.15rem] flex flex-col justify-between';

      var priceLine = document.createElement('div');
      priceLine.className = 'flex items-baseline gap-1.5 flex-wrap';

      var priceVal = document.createElement('span');
      priceVal.className = 'text-2xl xl:text-[1.7rem] font-extrabold text-white tracking-tight tabular-nums leading-none';
      priceVal.setAttribute('data-plan-price', plan.id);
      priceVal.textContent = cfg.formatRub(calc.finalMonthly);

      var unitEl = document.createElement('span');
      unitEl.className = 'text-xs xl:text-sm text-slate-400';
      if (plan.billingType === 'free') {
        unitEl.textContent = '/ бесплатно';
      } else if (plan.billingType === 'one_time') {
        unitEl.textContent = '/ разово';
      } else {
        unitEl.textContent = '/мес';
      }

      priceLine.appendChild(priceVal);
      priceLine.appendChild(unitEl);

      if (calc.strikeMonthly > 0) {
        var rightMeta = document.createElement('span');
        rightMeta.className = 'ml-auto inline-flex items-center gap-1.5 shrink-0';

        var strikeEl = document.createElement('span');
        strikeEl.className = 'text-xs text-slate-500 line-through tabular-nums';
        strikeEl.textContent = cfg.formatRub(calc.strikeMonthly);

        var discPill = document.createElement('span');
        discPill.className = 'px-1.5 py-0.5 rounded bg-emerald-500/20 border border-emerald-400/40 text-[10px] font-bold text-emerald-300 tabular-nums';
        discPill.textContent = isAnnual && plan.billingType === 'subscription' && calc.promoCode ? '−23%' : '−15%';

        rightMeta.appendChild(strikeEl);
        rightMeta.appendChild(discPill);
        priceLine.appendChild(rightMeta);
      }

      priceWrap.appendChild(priceLine);

      // Single compact fixed-height status line
      var subLine = document.createElement('div');
      subLine.className = 'text-[11px] leading-tight truncate tabular-nums mt-1.5 ';
      if (plan.billingType === 'free') {
        if (calc.bonusTokens > 0) {
          subLine.className += 'font-medium text-emerald-300';
          subLine.textContent = '+300К бонусных токенов по коду ' + calc.promoCode;
        } else {
          subLine.className += 'text-slate-400';
          subLine.textContent = 'Промокод добавит +300К бонусных токенов';
        }
      } else if (plan.billingType === 'one_time') {
        if (calc.bonusTokens > 0) {
          subLine.className += 'font-medium text-emerald-300';
          subLine.textContent = 'Несгораемый, +300К токенов по коду ' + calc.promoCode;
        } else {
          subLine.className += 'text-cyan-300';
          subLine.textContent = 'Несгораемый пакет без автосписаний';
        }
      } else if (isAnnual && calc.bonusTokens > 0) {
        subLine.className += 'font-medium text-emerald-300';
        subLine.textContent = 'За год: ' + cfg.formatRub(calc.annualTotal) + ', +300К бонусных токенов';
      } else if (isAnnual) {
        subLine.className += 'text-cyan-300';
        subLine.textContent = 'За год: ' + cfg.formatRub(calc.annualTotal) + ' (−15%)';
      } else if (calc.bonusTokens > 0) {
        subLine.className += 'font-medium text-emerald-300';
        subLine.textContent = '−15% на первый месяц, +300К по коду ' + calc.promoCode;
      } else {
        subLine.className += 'text-slate-400';
        subLine.textContent = 'По коду: −15% на 1-й мес и +300К токенов';
      }

      priceWrap.appendChild(subLine);

      var tokenPill = document.createElement('div');
      tokenPill.className = 'inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/[0.04] border border-white/[0.08] text-[11px] font-semibold text-indigo-200 tabular-nums mb-2.5';
      tokenPill.textContent = plan.tokenLabel + (calc.bonusTokens > 0 && plan.baseMonthly > 0 ? ' (+300К)' : '');

      var list = document.createElement('ul');
      list.className = 'space-y-1.5 text-xs xl:text-[13px] leading-snug text-slate-300 mb-1';
      for (var f = 0; f < plan.features.length; f += 1) {
        var li = document.createElement('li');
        li.className = 'flex items-start gap-2';
        li.innerHTML = '<svg class="mt-0.5 w-3.5 h-3.5 shrink-0 text-cyan-400" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" d="M16.7 5.3a1 1 0 010 1.4l-7.5 7.5a1 1 0 01-1.4 0L3.3 9.7a1 1 0 011.4-1.4l3.8 3.8 6.8-6.8a1 1 0 011.4 0z" clip-rule="evenodd"/></svg>';
        var txt = document.createElement('span');
        txt.textContent = plan.features[f];
        li.appendChild(txt);
        list.appendChild(li);
      }

      var ctaWrap = document.createElement('div');
      ctaWrap.className = 'mt-auto pt-3';

      var btn = document.createElement('button');
      btn.type = 'button';
      btn.setAttribute('data-plan-cta', plan.id);
      if (plan.featured) {
        btn.className = 'w-full min-h-[44px] inline-flex items-center justify-center rounded-xl px-4 py-2.5 text-xs sm:text-sm font-semibold text-white bg-gradient-to-r from-indigo-500 via-violet-500 to-cyan-500 hover:brightness-110 shadow-[0_8px_24px_rgba(99,102,241,0.42)] transition-all';
      } else {
        btn.className = 'w-full min-h-[44px] inline-flex items-center justify-center rounded-xl px-4 py-2.5 text-xs sm:text-sm font-semibold text-slate-100 bg-white/[0.06] hover:bg-white/[0.12] border border-white/[0.12] transition-all';
      }
      if (plan.billingType === 'one_time' && calc.finalMonthly !== plan.baseMonthly) {
        btn.textContent = 'Взять за ' + cfg.formatRub(calc.finalMonthly);
      } else {
        btn.textContent = plan.ctaText;
      }
      btn.addEventListener('click', (function (pId) {
        return function () {
          if (!window.NX || !window.NX.app) {
            return;
          }
          if (pId === 'free') {
            window.NX.app.openStartModal('Free (100К + 300К бонусных токенов по промокоду)');
          } else {
            window.NX.app.openPaymentModal(pId, isAnnual, activePromo);
          }
        };
      })(plan.id));

      ctaWrap.appendChild(btn);

      card.appendChild(headRow);
      card.appendChild(tagEl);
      card.appendChild(priceWrap);
      card.appendChild(tokenPill);
      card.appendChild(list);
      card.appendChild(ctaWrap);
      grid.appendChild(card);
    }
    if (window.NX && window.NX.typografRoot) {
      window.NX.typografRoot(grid);
    }

    updatePromoChipsUI();
    recalcTokens();
  }

  function updatePromoChipsUI() {
    var chips = document.querySelectorAll('[data-promo-chip]');
    for (var i = 0; i < chips.length; i += 1) {
      var code = chips[i].getAttribute('data-promo-chip');
      var isAct = activePromo && code === activePromo;
      if (isAct) {
        chips[i].className = 'shrink-0 whitespace-nowrap min-h-[38px] px-2.5 py-1 rounded-lg text-xs font-semibold bg-emerald-500/20 text-emerald-200 border border-emerald-400/50 transition-all';
      } else {
        chips[i].className = 'shrink-0 whitespace-nowrap min-h-[38px] px-2.5 py-1 rounded-lg text-xs font-medium bg-white/[0.04] text-slate-300 border border-white/[0.08] hover:border-white/25 transition-all';
      }
    }

    var input = document.getElementById('promo-code-input');
    if (input && document.activeElement !== input) {
      input.value = activePromo;
    }

    var statusEl = document.getElementById('promo-status-label');
    if (statusEl) {
      if (activePromo) {
        statusEl.className = 'text-[11px] sm:text-xs font-medium text-emerald-300 truncate';
        statusEl.textContent = isAnnual
          ? 'Активен ' + activePromo + ': −15% за год и ещё −10% по коду, +300К токенов'
          : 'Активен ' + activePromo + ': −15% на 1-й мес и +300К токенов (код действует 7 дней)';
      } else {
        statusEl.className = 'text-[11px] sm:text-xs text-slate-400 truncate';
        statusEl.textContent = 'Промокод даёт −15% на 1-й мес и +300К токенов (код действует 7 дней)';
      }
      if (window.NX && window.NX.typografRoot) {
        window.NX.typografRoot(statusEl);
      }
    }
  }

  function setAnnual(annual) {
    isAnnual = Boolean(annual);
    var toggleBtn = document.getElementById('billing-annual-toggle');
    var trackEl = document.getElementById('billing-annual-track');
    var knob = document.getElementById('billing-annual-knob');
    if (toggleBtn) {
      toggleBtn.setAttribute('aria-checked', isAnnual ? 'true' : 'false');
    }
    if (trackEl) {
      if (isAnnual) {
        trackEl.classList.remove('bg-slate-700');
        trackEl.classList.add('bg-emerald-500');
      } else {
        trackEl.classList.remove('bg-emerald-500');
        trackEl.classList.add('bg-slate-700');
      }
    }
    if (knob) {
      if (isAnnual) {
        knob.classList.add('translate-x-6');
      } else {
        knob.classList.remove('translate-x-6');
      }
    }
    renderPricing();
    if (window.NX && window.NX.analytics) {
      window.NX.analytics.track('billing_toggle', { annual: isAnnual });
    }
  }

  function applyPromo(rawCode, syncAnalytics) {
    var cfg = window.NX_CONFIG;
    var clean = cfg ? cfg.normalizePromo(rawCode) : '';
    var input = document.getElementById('promo-code-input');
    var statusEl = document.getElementById('promo-status-label');

    if (rawCode && rawCode.trim() !== '' && !clean) {
      if (statusEl) {
        statusEl.className = 'text-[11px] sm:text-xs font-medium text-rose-300 truncate';
        statusEl.textContent = 'Формат кода: 3–18 символов (буквы, цифры, _ или -).';
      }
      return false;
    }

    activePromo = clean;
    if (input) {
      input.value = activePromo;
    }
    if (syncAnalytics !== false && window.NX && window.NX.analytics) {
      window.NX.analytics.setPromo(activePromo);
    }
    renderPricing();
    return true;
  }

  function recalcTokens() {
    var cfg = window.NX_CONFIG;
    if (!cfg) {
      return;
    }
    var llmSlider = document.getElementById('calc-llm-slider');
    var imgSlider = document.getElementById('calc-img-slider');
    var vidSlider = document.getElementById('calc-vid-slider');
    if (!llmSlider || !imgSlider || !vidSlider) {
      return;
    }

    var docCount = Number(llmSlider.value) || 0;
    var cardCount = Number(imgSlider.value) || 0;
    var vidCount = Number(vidSlider.value) || 0;

    var llmValEl = document.getElementById('calc-llm-val');
    var imgValEl = document.getElementById('calc-img-val');
    var vidValEl = document.getElementById('calc-vid-val');
    if (llmValEl) llmValEl.textContent = String(docCount);
    if (imgValEl) imgValEl.textContent = String(cardCount);
    if (vidValEl) vidValEl.textContent = String(vidCount);

    var w = cfg.taskWeights || { cardEach: 20000, videoEach: 110000, docCodeEach: 5000 };
    var cardTokens = cardCount * w.cardEach;
    var vidTokens = vidCount * w.videoEach;
    var docTokens = docCount * w.docCodeEach;
    var neededTokens = cardTokens + vidTokens + docTokens;

    var freeCap = activePromo ? 400000 : 100000;
    var recId = 'free';
    if (neededTokens <= freeCap && vidCount === 0) {
      recId = 'free';
    } else if (neededTokens <= 1000000) {
      recId = 'start';
    } else if (neededTokens <= 4000000) {
      recId = 'standard';
    } else {
      recId = 'pro';
    }

    var recPlan = cfg.plans[0];
    for (var i = 0; i < cfg.plans.length; i += 1) {
      if (cfg.plans[i].id === recId) {
        recPlan = cfg.plans[i];
        break;
      }
    }
    var recCalc = cfg.calculatePlanPrice(recId, isAnnual, activePromo);

    var tokensOut = document.getElementById('calc-total-tokens');
    var recNameOut = document.getElementById('calc-rec-plan');
    var recPriceOut = document.getElementById('calc-rec-price');
    var saveYearOut = document.getElementById('calc-annual-savings');
    var saveBar = document.getElementById('calc-savings-bar');
    var recCta = document.getElementById('calc-rec-cta');
    var tasksSummaryEl = document.getElementById('calc-tasks-summary');

    if (tokensOut) tokensOut.textContent = cfg.formatTokens(neededTokens);
    if (recNameOut) {
      recNameOut.textContent = neededTokens > 8000000
        ? recPlan.name + ' (8М) + пакет Start'
        : recPlan.name + ' (' + cfg.formatTokensShort(recPlan.tokens) + ' токенов)';
    }
    if (recPriceOut) {
      if (recPlan.billingType === 'one_time') {
        recPriceOut.textContent = cfg.formatRub(recCalc.finalMonthly) + ' разово';
      } else if (recPlan.billingType === 'free') {
        recPriceOut.textContent = '0 ₽';
      } else {
        recPriceOut.textContent = cfg.formatRub(recCalc.finalMonthly) + '/мес';
      }
    }
    if (tasksSummaryEl) {
      tasksSummaryEl.textContent = 'Карточки ' + cfg.formatTokensShort(cardTokens) + ' + видео ' + cfg.formatTokensShort(vidTokens) + ' + статьи/PDF ' + cfg.formatTokensShort(docTokens) + ' токенов';
    }

    var monthlySaved = Math.max(0, cfg.benchmark.totalMonthly - recCalc.finalMonthly);
    var annualSaved = monthlySaved * 12;
    if (saveYearOut) saveYearOut.textContent = cfg.formatRub(annualSaved) + '/год';
    if (saveBar) {
      var savedPct = Math.max(4, Math.min(100, Math.round((1 - (recCalc.finalMonthly / cfg.benchmark.totalMonthly)) * 100)));
      saveBar.style.width = savedPct + '%';
    }
    if (recCta) {
      recCta.setAttribute('data-rec-plan', recId);
      if (recId === 'free') {
        recCta.textContent = 'Начать бесплатно';
      } else if (recId === 'start') {
        recCta.textContent = 'Взять Start (' + cfg.formatRub(recCalc.finalMonthly) + ')';
      } else {
        recCta.textContent = 'Подключить ' + recPlan.name;
      }
    }
    var calcBox = document.getElementById('calculator');
    if (calcBox && window.NX && window.NX.typografRoot) {
      window.NX.typografRoot(calcBox);
    }
  }

  function initCalculator() {
    if (window.NX && window.NX.analytics) {
      activePromo = window.NX.analytics.getPromo() || '';
    }

    var toggleBtn = document.getElementById('billing-annual-toggle');
    if (toggleBtn) {
      toggleBtn.addEventListener('click', function () {
        setAnnual(!isAnnual);
      });
    }

    var promoForm = document.getElementById('promo-form');
    if (promoForm) {
      promoForm.addEventListener('submit', function (ev) {
        ev.preventDefault();
        var input = document.getElementById('promo-code-input');
        applyPromo(input ? input.value : '', true);
      });
    }

    var clearBtn = document.getElementById('promo-clear-btn');
    if (clearBtn) {
      clearBtn.addEventListener('click', function () {
        applyPromo('', true);
      });
    }

    var chips = document.querySelectorAll('[data-promo-chip]');
    for (var i = 0; i < chips.length; i += 1) {
      chips[i].addEventListener('click', function () {
        applyPromo(this.getAttribute('data-promo-chip'), true);
      });
    }

    var sliders = ['calc-llm-slider', 'calc-img-slider', 'calc-vid-slider'];
    for (var s = 0; s < sliders.length; s += 1) {
      var el = document.getElementById(sliders[s]);
      if (el) {
        el.addEventListener('input', recalcTokens);
      }
    }

    var recCta = document.getElementById('calc-rec-cta');
    if (recCta) {
      recCta.addEventListener('click', function () {
        var pid = recCta.getAttribute('data-rec-plan') || 'pro';
        if (!window.NX || !window.NX.app) {
          return;
        }
        if (pid === 'free') {
          window.NX.app.openStartModal('Free');
        } else {
          window.NX.app.openPaymentModal(pid, isAnnual, activePromo);
        }
      });
    }

    renderPricing();
  }

  window.NX = window.NX || {};
  window.NX.calculator = {
    applyExternalPromo: function (code) {
      applyPromo(code, false);
    },
    setAnnual: setAnnual,
    recalcTokens: recalcTokens,
    getState: function () {
      return { isAnnual: isAnnual, activePromo: activePromo };
    }
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initCalculator);
  } else {
    initCalculator();
  }
})();
