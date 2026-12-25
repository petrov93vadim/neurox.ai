(function () {
  'use strict';

  var activePayPlanId = 'pro';
  var activePayAnnual = false;
  var activePayMethod = 'sbp';
  var currentPayAmount = 1490;
  var footerVisible = false;
  var scrollLocked = false;
  var OVERLAY_IDS = ['modal-start', 'modal-payment', 'mobile-drawer'];
  var OVERLAY_DURATION_MS = 620;
  var SCROLL_KEYS = {
    ' ': true,
    PageUp: true,
    PageDown: true,
    Home: true,
    End: true,
    ArrowUp: true,
    ArrowDown: true
  };

  function isOverlayVisible(el) {
    return Boolean(el && !el.classList.contains('hidden') && el.classList.contains('is-open'));
  }

  function anyOverlayActive() {
    for (var i = 0; i < OVERLAY_IDS.length; i += 1) {
      var el = document.getElementById(OVERLAY_IDS[i]);
      if (el && !el.classList.contains('hidden')) {
        return true;
      }
    }
    return false;
  }

  function updateMobileCtaVisibility() {
    var bar = document.getElementById('mobile-cta-bar');
    if (!bar) {
      return;
    }
    if (anyOverlayActive() || footerVisible) {
      bar.classList.add('translate-y-full', 'opacity-0', 'pointer-events-none');
    } else {
      bar.classList.remove('translate-y-full', 'opacity-0', 'pointer-events-none');
    }
  }

  function applyScrollLock(shouldLock) {
    // Keep scrollbar and body padding untouched to guarantee 0px horizontal layout shift
    scrollLocked = Boolean(shouldLock);
    updateMobileCtaVisibility();
  }

  function onGuardWheel(ev) {
    if (!scrollLocked) {
      return;
    }
    var panel = ev.target && ev.target.closest ? ev.target.closest('.nx-overlay-panel, .nx-drawer-panel') : null;
    if (!panel || panel.scrollHeight <= panel.clientHeight) {
      ev.preventDefault();
      return;
    }
    if ((ev.deltaY < 0 && panel.scrollTop <= 0) || (ev.deltaY > 0 && panel.scrollTop + panel.clientHeight >= panel.scrollHeight - 1)) {
      ev.preventDefault();
    }
  }

  function onGuardTouchMove(ev) {
    if (!scrollLocked) {
      return;
    }
    var panel = ev.target && ev.target.closest ? ev.target.closest('.nx-overlay-panel, .nx-drawer-panel') : null;
    if (!panel || panel.scrollHeight <= panel.clientHeight) {
      ev.preventDefault();
    }
  }

  function onGuardKeyDown(ev) {
    if (!scrollLocked || !SCROLL_KEYS[ev.key]) {
      return;
    }
    var tag = ev.target && ev.target.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') {
      return;
    }
    var panel = ev.target && ev.target.closest ? ev.target.closest('.nx-overlay-panel, .nx-drawer-panel') : null;
    if (!panel || panel.scrollHeight <= panel.clientHeight) {
      ev.preventDefault();
    }
  }

  function openOverlay(el) {
    if (!el) {
      return;
    }
    el._nxToken = (el._nxToken || 0) + 1;
    if (el._nxTimer) {
      clearTimeout(el._nxTimer);
      el._nxTimer = 0;
    }
    el.classList.remove('hidden', 'pointer-events-none', 'is-open');
    applyScrollLock(true);

    // Double rAF guarantees initial opacity:0 / blur(0px) frame is committed before 0.6s transition
    window.requestAnimationFrame(function () {
      window.requestAnimationFrame(function () {
        el.classList.add('is-open');
      });
    });
  }

  function closeOverlay(el) {
    if (!el || el.classList.contains('hidden')) {
      return;
    }
    var token = (el._nxToken || 0) + 1;
    el._nxToken = token;
    if (el._nxTimer) {
      clearTimeout(el._nxTimer);
      el._nxTimer = 0;
    }

    el.classList.remove('is-open');
    el.classList.add('pointer-events-none');

    var panel = el.querySelector('.nx-overlay-panel, .nx-drawer-panel');
    var done = false;
    function finishClose() {
      if (done || el._nxToken !== token) {
        return;
      }
      done = true;
      if (el._nxTimer) {
        clearTimeout(el._nxTimer);
        el._nxTimer = 0;
      }
      if (panel && el._nxOnEnd) {
        panel.removeEventListener('transitionend', el._nxOnEnd);
      }
      el.classList.add('hidden');
      el.classList.remove('pointer-events-none');
      if (!anyOverlayActive()) {
        applyScrollLock(false);
      } else {
        updateMobileCtaVisibility();
      }
    }

    if (panel) {
      el._nxOnEnd = function (ev) {
        if (ev.target === panel && ev.propertyName === 'opacity') {
          finishClose();
        }
      };
      panel.addEventListener('transitionend', el._nxOnEnd);
    }
    el._nxTimer = setTimeout(finishClose, OVERLAY_DURATION_MS);
  }

  function closeAllOverlays() {
    for (var i = 0; i < OVERLAY_IDS.length; i += 1) {
      var el = document.getElementById(OVERLAY_IDS[i]);
      if (el && !el.classList.contains('hidden')) {
        closeOverlay(el);
      }
    }
  }

  function openStartModal(modelName) {
    var modal = document.getElementById('modal-start');
    if (!modal) {
      return;
    }
    var payModal = document.getElementById('modal-payment');
    var drawer = document.getElementById('mobile-drawer');
    if (isOverlayVisible(payModal)) closeOverlay(payModal);
    if (isOverlayVisible(drawer)) closeOverlay(drawer);

    var modelOut = document.getElementById('start-modal-model');
    var promoOut = document.getElementById('start-modal-promo');
    var form = document.getElementById('start-modal-form');
    var success = document.getElementById('start-modal-success');

    if (modelOut) {
      modelOut.textContent = modelName || 'Все 100+ моделей (бесплатный старт)';
    }
    var promo = window.NX && window.NX.analytics ? window.NX.analytics.getPromo() : '';
    if (promoOut) {
      if (promo) {
        promoOut.classList.remove('hidden');
        promoOut.textContent = 'Промокод ' + promo + ': +300К бонусных токенов на тест и −15% на первый месяц (код действует 7 дней)';
      } else {
        promoOut.classList.add('hidden');
      }
    }
    if (form) form.classList.remove('hidden');
    if (success) success.classList.add('hidden');
    if (window.NX && window.NX.typografRoot) {
      window.NX.typografRoot(modal);
    }

    openOverlay(modal);
    if (window.NX && window.NX.analytics) {
      window.NX.analytics.track('open_start_modal', { model: modelName || 'default' });
    }
  }

  function completeOneClickAuth(providerLabel) {
    var form = document.getElementById('start-modal-form');
    var success = document.getElementById('start-modal-success');
    var promo = window.NX && window.NX.analytics ? window.NX.analytics.getPromo() : '';
    if (form) form.classList.add('hidden');
    if (success) {
      success.classList.remove('hidden');
      var via = providerLabel === 'e-mail' ? 'Вход по e-mail выполнен!' : 'Вход через ' + providerLabel + ' выполнен!';
      success.textContent = promo
        ? via + ' Активирован стартовый баланс 100К + 300К бонусных токенов по промокоду ' + promo + '.'
        : via + ' Начислено 100К стартовых токенов без привязки карты.';
      if (window.NX && window.NX.typografRoot) {
        window.NX.typografRoot(success);
      }
    }
    if (window.NX && window.NX.analytics) {
      window.NX.analytics.track('auth_success', { provider: providerLabel, promo: promo || 'none' });
    }
  }

  function selectPaymentMethod(method) {
    activePayMethod = method || 'sbp';
    var tabs = document.querySelectorAll('[data-pay-method]');
    for (var i = 0; i < tabs.length; i += 1) {
      var isAct = tabs[i].getAttribute('data-pay-method') === activePayMethod;
      tabs[i].setAttribute('aria-pressed', isAct ? 'true' : 'false');
      if (isAct) {
        tabs[i].className = 'min-h-[44px] px-2.5 py-2 rounded-xl text-xs font-semibold bg-emerald-500/20 text-emerald-200 border border-emerald-400/50 transition-all';
      } else {
        tabs[i].className = 'min-h-[44px] px-2.5 py-2 rounded-xl text-xs font-medium bg-white/[0.04] text-slate-300 border border-white/[0.08] hover:text-white transition-all';
      }
    }
    var qrBlock = document.getElementById('pay-desktop-qr-block');
    var altNote = document.getElementById('pay-method-note');
    var submitBtn = document.getElementById('pay-submit-btn');
    if (qrBlock && altNote) {
      if (activePayMethod === 'sbp') {
        qrBlock.classList.remove('hidden');
        altNote.textContent = 'Отсканируйте QR-код СБП камерой телефона — зачисление за 10 секунд (комиссия 0%).';
        if (submitBtn) submitBtn.textContent = 'Оплатить по СБП';
      } else if (activePayMethod === 'sberpay') {
        qrBlock.classList.add('hidden');
        altNote.textContent = 'Быстрое подтверждение через пуш-уведомление в СберБанк Онлайн.';
        if (submitBtn) submitBtn.textContent = 'Оплатить через SberPay';
      } else if (activePayMethod === 'tpay') {
        qrBlock.classList.add('hidden');
        altNote.textContent = 'Оплата в 1 тап через приложение Т-Банка с зачислением токенов на баланс.';
        if (submitBtn) submitBtn.textContent = 'Оплатить через T-Pay';
      } else {
        qrBlock.classList.add('hidden');
        altNote.textContent = 'Безопасная оплата через Mir Pay и картами банков РФ (Мир, Visa, Mastercard).';
        if (submitBtn) submitBtn.textContent = 'Перейти к оплате картой РФ';
      }
      if (window.NX && window.NX.typografRoot) {
        window.NX.typografRoot(altNote);
      }
    }
  }

  function openPaymentModal(planId, annualFlag, promoCode) {
    var modal = document.getElementById('modal-payment');
    var cfg = window.NX_CONFIG;
    if (!modal || !cfg) {
      return;
    }

    var startModal = document.getElementById('modal-start');
    var drawer = document.getElementById('mobile-drawer');
    if (isOverlayVisible(startModal)) closeOverlay(startModal);
    if (isOverlayVisible(drawer)) closeOverlay(drawer);

    var calcState = window.NX && window.NX.calculator ? window.NX.calculator.getState() : { isAnnual: false, activePromo: '' };
    activePayPlanId = planId || 'pro';
    activePayAnnual = typeof annualFlag === 'boolean' ? annualFlag : calcState.isAnnual;
    var promo = typeof promoCode === 'string' ? promoCode : calcState.activePromo;

    var plan = null;
    for (var i = 0; i < cfg.plans.length; i += 1) {
      if (cfg.plans[i].id === activePayPlanId) {
        plan = cfg.plans[i];
        break;
      }
    }
    if (!plan) {
      plan = cfg.plans[3] || cfg.plans[2];
    }

    var calc = cfg.calculatePlanPrice(plan.id, activePayAnnual, promo);
    var amountToPay = (plan.billingType === 'subscription' && activePayAnnual && calc.annualTotal > 0)
      ? calc.annualTotal
      : calc.finalMonthly;
    currentPayAmount = amountToPay;

    var titleEl = document.getElementById('pay-modal-plan');
    var amountEl = document.getElementById('pay-modal-amount');
    var tokensEl = document.getElementById('pay-modal-tokens');
    var formEl = document.getElementById('pay-modal-form');
    var doneEl = document.getElementById('pay-modal-success');

    if (titleEl) {
      if (plan.billingType === 'one_time') {
        titleEl.textContent = 'Разовый пакет ' + plan.name + ' (несгораемый баланс)';
      } else if (activePayAnnual && calc.promoCode) {
        titleEl.textContent = 'Тариф ' + plan.name + ' (годовой, −15% и ещё −10% по коду)';
      } else {
        titleEl.textContent = 'Тариф ' + plan.name + (activePayAnnual ? ' (годовой, −15%)' : ' (помесячно)');
      }
    }
    if (amountEl) {
      amountEl.textContent = cfg.formatRub(amountToPay);
    }
    if (tokensEl) {
      tokensEl.textContent = plan.tokenLabel + (calc.bonusTokens > 0 ? ', +300К бонусных токенов по промокоду ' + calc.promoCode : '');
    }
    if (formEl) formEl.classList.remove('hidden');
    if (doneEl) doneEl.classList.add('hidden');

    selectPaymentMethod('sbp');
    if (window.NX && window.NX.typografRoot) {
      window.NX.typografRoot(modal);
    }
    openOverlay(modal);
    if (window.NX && window.NX.analytics) {
      window.NX.analytics.track('open_payment_modal', { plan: plan.id, amount: amountToPay, annual: activePayAnnual });
    }
  }

  function initFaq() {
    var container = document.getElementById('faq-list');
    if (!container || !window.NX_CONFIG) {
      return;
    }
    var items = window.NX_CONFIG.faq;
    container.innerHTML = '';

    for (var i = 0; i < items.length; i += 1) {
      var item = items[i];
      var wrap = document.createElement('div');
      wrap.className = 'w-full rounded-2xl bg-[#0B101D]/78 backdrop-blur-xl border border-white/[0.08] overflow-hidden transition-colors';

      var btn = document.createElement('button');
      btn.type = 'button';
      var panelId = 'faq-panel-' + i;
      btn.className = 'w-full min-h-[56px] flex items-center justify-between gap-4 px-5 py-4 text-left text-sm sm:text-base font-medium text-slate-100 hover:text-white transition-colors';
      btn.setAttribute('aria-expanded', i === 0 ? 'true' : 'false');
      btn.setAttribute('aria-controls', panelId);

      var qSpan = document.createElement('span');
      qSpan.className = 'min-w-0 flex-1';
      qSpan.textContent = item.q;

      var iconSpan = document.createElement('span');
      iconSpan.className = 'shrink-0 w-7 h-7 rounded-lg bg-white/[0.05] border border-white/[0.08] inline-flex items-center justify-center text-slate-300 transition-transform';
      iconSpan.textContent = i === 0 ? '−' : '+';

      btn.appendChild(qSpan);
      btn.appendChild(iconSpan);

      // CSS Grid smooth accordion expansion without changing card width
      var panel = document.createElement('div');
      panel.id = panelId;
      panel.className = i === 0
        ? 'grid transition-[grid-template-rows,opacity] duration-300 ease-out grid-rows-[1fr] opacity-100'
        : 'grid transition-[grid-template-rows,opacity] duration-300 ease-out grid-rows-[0fr] opacity-0';

      var inner = document.createElement('div');
      inner.className = 'overflow-hidden';

      var body = document.createElement('div');
      body.className = 'px-5 pb-4 text-sm text-slate-300 leading-relaxed';
      body.textContent = item.a;

      inner.appendChild(body);
      panel.appendChild(inner);

      btn.addEventListener('click', (function (b, p, ic) {
        return function () {
          var expanded = b.getAttribute('aria-expanded') === 'true';
          b.setAttribute('aria-expanded', expanded ? 'false' : 'true');
          ic.textContent = expanded ? '+' : '−';
          if (expanded) {
            p.classList.remove('grid-rows-[1fr]', 'opacity-100');
            p.classList.add('grid-rows-[0fr]', 'opacity-0');
          } else {
            p.classList.remove('grid-rows-[0fr]', 'opacity-0');
            p.classList.add('grid-rows-[1fr]', 'opacity-100');
          }
        };
      })(btn, panel, iconSpan));

      wrap.appendChild(btn);
      wrap.appendChild(panel);
      container.appendChild(wrap);
    }
    if (window.NX && window.NX.typografRoot) {
      window.NX.typografRoot(container);
    }
  }

  function initSmoothAnchorScroll() {
    var links = document.querySelectorAll('a[href^="#"]');
    for (var i = 0; i < links.length; i += 1) {
      links[i].addEventListener('click', function (ev) {
        var href = this.getAttribute('href') || '';
        if (href.length < 2) {
          return;
        }
        var targetId = href.slice(1);
        var target = document.getElementById(targetId);
        if (!target) {
          return;
        }
        ev.preventDefault();

        if (this.hasAttribute('data-jump-tokens') && window.NX && window.NX.playground) {
          window.NX.playground.applyModelsMode('tokens');
        }

        var jumpPreset = this.getAttribute('data-jump-preset');
        if (jumpPreset && window.NX && window.NX.playground) {
          window.NX.playground.selectPreset(jumpPreset);
          if (window.NX.analytics) {
            window.NX.analytics.track('hero_showcase_jump', { preset: jumpPreset });
          }
        }

        closeAllOverlays();

        var header = document.getElementById('site-header');
        var headerH = header ? header.offsetHeight : 64;
        var extraGap = target.tagName === 'SECTION' ? 0 : 18;
        var offset = targetId === 'top'
          ? 0
          : Math.max(0, target.getBoundingClientRect().top + window.pageYOffset - headerH - extraGap);

        window.scrollTo({ top: offset, behavior: 'smooth' });
      });
    }
  }

  function initApp() {
    initFaq();
    initSmoothAnchorScroll();
    window.addEventListener('wheel', onGuardWheel, { passive: false });
    window.addEventListener('touchmove', onGuardTouchMove, { passive: false });
    window.addEventListener('keydown', onGuardKeyDown);

    var openStartBtns = document.querySelectorAll('[data-open-start]');
    for (var i = 0; i < openStartBtns.length; i += 1) {
      openStartBtns[i].addEventListener('click', function () {
        var m = this.getAttribute('data-open-start') || '';
        openStartModal(m);
      });
    }

    var oauthBtns = document.querySelectorAll('[data-oauth-provider]');
    for (var ob = 0; ob < oauthBtns.length; ob += 1) {
      oauthBtns[ob].addEventListener('click', function () {
        var provider = this.getAttribute('data-oauth-provider') || 'VK ID';
        completeOneClickAuth(provider);
      });
    }

    var openPayBtns = document.querySelectorAll('[data-open-pay]');
    for (var p = 0; p < openPayBtns.length; p += 1) {
      openPayBtns[p].addEventListener('click', function () {
        openPaymentModal(this.getAttribute('data-open-pay') || 'pro');
      });
    }

    var closeBtns = document.querySelectorAll('[data-close-overlay]');
    for (var c = 0; c < closeBtns.length; c += 1) {
      closeBtns[c].addEventListener('click', closeAllOverlays);
    }

    var drawerBtn = document.getElementById('mobile-menu-btn');
    var drawer = document.getElementById('mobile-drawer');
    if (drawerBtn && drawer) {
      drawerBtn.addEventListener('click', function () {
        openOverlay(drawer);
      });
    }

    var payMethodBtns = document.querySelectorAll('[data-pay-method]');
    for (var pm = 0; pm < payMethodBtns.length; pm += 1) {
      payMethodBtns[pm].addEventListener('click', function () {
        selectPaymentMethod(this.getAttribute('data-pay-method'));
      });
    }

    var toggleMobileQrBtn = document.getElementById('toggle-mobile-qr-btn');
    var mobileQrWrap = document.getElementById('mobile-qr-collapsible');
    if (toggleMobileQrBtn && mobileQrWrap) {
      toggleMobileQrBtn.addEventListener('click', function () {
        var hidden = mobileQrWrap.classList.contains('hidden');
        if (hidden) {
          mobileQrWrap.classList.remove('hidden');
          toggleMobileQrBtn.textContent = 'Скрыть QR-код СБП';
        } else {
          mobileQrWrap.classList.add('hidden');
          toggleMobileQrBtn.textContent = 'Показать QR-код СБП';
        }
      });
    }

    var startForm = document.getElementById('start-modal-form');
    if (startForm) {
      startForm.addEventListener('submit', function (ev) {
        ev.preventDefault();
        completeOneClickAuth('e-mail');
      });
    }

    var payForm = document.getElementById('pay-modal-form');
    var mobileBankBtn = document.getElementById('sbp-mobile-bank-btn');
    function initiatePaymentFlow(sourceLabel) {
      var receiptEmail = document.getElementById('pay-receipt-email');
      var consent = document.getElementById('pay-consent-152');
      if (consent && !consent.checked) {
        consent.focus();
        return;
      }
      if (receiptEmail && !receiptEmail.checkValidity()) {
        receiptEmail.reportValidity();
        return;
      }
      var formEl = document.getElementById('pay-modal-form');
      var doneEl = document.getElementById('pay-modal-success');
      var receiptOut = document.getElementById('pay-success-receipt');
      if (formEl) formEl.classList.add('hidden');
      if (doneEl) doneEl.classList.remove('hidden');
      var successTitleEl = document.getElementById('pay-success-title');
      if (successTitleEl) {
        successTitleEl.textContent = 'Заявка на оплату сформирована (' + sourceLabel + ')';
      }
      if (receiptOut && receiptEmail) {
        receiptOut.textContent = 'Сформирован платёж на сумму ' + (window.NX_CONFIG ? window.NX_CONFIG.formatRub(currentPayAmount) : currentPayAmount + ' ₽') + ', способ: ' + sourceLabel + '. После подтверждения в банке кассовый чек по 54-ФЗ будет отправлен на ' + (receiptEmail.value || 'client@neurox.ai') + '.';
        if (window.NX && window.NX.typografRoot) {
          window.NX.typografRoot(receiptOut);
        }
      }
      if (window.NX && window.NX.analytics) {
        window.NX.analytics.track('first_payment_sbp', {
          plan: activePayPlanId,
          method: sourceLabel,
          amount: currentPayAmount
        });
      }
    }

    if (payForm) {
      payForm.addEventListener('submit', function (ev) {
        ev.preventDefault();
        var methodTitle = activePayMethod === 'sbp'
          ? 'СБП по QR-коду, комиссия 0%'
          : activePayMethod === 'sberpay'
            ? 'SberPay'
            : activePayMethod === 'tpay'
              ? 'T-Pay'
              : 'карта РФ (Мир, Visa, Mastercard)';
        initiatePaymentFlow(methodTitle);
      });
    }
    if (mobileBankBtn) {
      mobileBankBtn.addEventListener('click', function () {
        initiatePaymentFlow('СБП в приложении банка, комиссия 0%');
      });
    }

    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape') {
        closeAllOverlays();
      }
    });

    var footer = document.getElementById('site-footer');
    if (footer && 'IntersectionObserver' in window) {
      var obs = new IntersectionObserver(function (entries) {
        footerVisible = Boolean(entries[0] && entries[0].isIntersecting);
        updateMobileCtaVisibility();
      }, { threshold: 0.05 });
      obs.observe(footer);
    }

    window.addEventListener('scroll', function () {
      var header = document.getElementById('site-header');
      if (header) {
        if (window.scrollY > 24) {
          header.classList.add('border-white/[0.12]', 'bg-[#05070f]/90');
          header.classList.remove('border-white/[0.06]', 'bg-[#05070f]/70');
        } else {
          header.classList.remove('border-white/[0.12]', 'bg-[#05070f]/90');
          header.classList.add('border-white/[0.06]', 'bg-[#05070f]/70');
        }
      }
      if (footer) {
        var rect = footer.getBoundingClientRect();
        footerVisible = rect.top < window.innerHeight - 10;
        updateMobileCtaVisibility();
      }
    }, { passive: true });
  }

  window.NX = window.NX || {};
  window.NX.app = {
    openStartModal: openStartModal,
    openPaymentModal: openPaymentModal,
    closeAllOverlays: closeAllOverlays,
    selectPaymentMethod: selectPaymentMethod
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initApp);
  } else {
    initApp();
  }
})();
