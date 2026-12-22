(function () {
  'use strict';

  var PROMO_REGEX = /^[A-ZА-ЯЁ0-9_-]{3,18}$/i;

  var PRESET_PROMOS = {
    PROMO_YT: {
      code: 'PROMO_YT',
      blogger: 'YouTube • Интеграция автора',
      channel: 'YouTube Creator',
      source: 'youtube',
      discountPercent: 15,
      bonusTokens: 300000,
      bonusLabel: '+300К бонусных токенов',
      activationDays: 7
    },
    PROMO_VK: {
      code: 'PROMO_VK',
      blogger: 'VK Видео • Интеграция автора',
      channel: 'VK Video Creator',
      source: 'vk',
      discountPercent: 15,
      bonusTokens: 300000,
      bonusLabel: '+300К бонусных токенов',
      activationDays: 7
    },
    PROMO_TG: {
      code: 'PROMO_TG',
      blogger: 'Telegram • Авторский канал',
      channel: 'Telegram Hub',
      source: 'telegram',
      discountPercent: 15,
      bonusTokens: 300000,
      bonusLabel: '+300К бонусных токенов',
      activationDays: 7
    },
    PROMO_RT: {
      code: 'PROMO_RT',
      blogger: 'Rutube • Видеообзор',
      channel: 'Rutube Creator',
      source: 'rutube',
      discountPercent: 15,
      bonusTokens: 300000,
      bonusLabel: '+300К бонусных токенов',
      activationDays: 7
    },
    NEURO15: {
      code: 'NEURO15',
      blogger: 'Официальный старт NEUROX',
      channel: 'NEUROX Hub',
      source: 'direct',
      discountPercent: 15,
      bonusTokens: 300000,
      bonusLabel: '+300К бонусных токенов',
      activationDays: 7
    },
    MOTION15: {
      code: 'MOTION15',
      blogger: 'Макс Моушн • YouTube',
      channel: 'Motion Lab',
      source: 'youtube',
      discountPercent: 15,
      bonusTokens: 300000,
      bonusLabel: '+300К бонусных токенов',
      activationDays: 7
    },
    SELLER15: {
      code: 'SELLER15',
      blogger: 'Маркетплейс PRO • Telegram',
      channel: 'Ozon & WB Инсайдер',
      source: 'telegram',
      discountPercent: 15,
      bonusTokens: 300000,
      bonusLabel: '+300К бонусных токенов',
      activationDays: 7
    },
    VIBE15: {
      code: 'VIBE15',
      blogger: 'Нейро-вайб • ВКонтакте',
      channel: 'VK Клипы & Reels',
      source: 'vk',
      discountPercent: 15,
      bonusTokens: 300000,
      bonusLabel: '+300К бонусных токенов',
      activationDays: 7
    },
    YOUTUBE15: {
      code: 'YOUTUBE15',
      blogger: 'Спецвыпуск YouTube',
      channel: 'Tech Обзор РФ',
      source: 'youtube',
      discountPercent: 15,
      bonusTokens: 300000,
      bonusLabel: '+300К бонусных токенов',
      activationDays: 7
    }
  };

  var PLANS = [
    {
      id: 'free',
      name: 'Free',
      billingType: 'free',
      badge: 'Без карты',
      tagline: 'Старт в 1 клик через VK ID, Яндекс ID или Telegram',
      baseMonthly: 0,
      tokens: 100000,
      tokenLabel: '100К токенов + 300К по промокоду',
      ctaText: 'Начать бесплатно',
      featured: false,
      features: [
        'Вход в 1 клик без привязки карты',
        '+300К бонусных токенов по коду автора',
        'До ~80 LLM-запросов или ~20 карточек с бонусом',
        'Синхронизация ПК, смартфона и Telegram'
      ]
    },
    {
      id: 'start',
      name: 'Start',
      billingType: 'one_time',
      badge: 'Несгораемый',
      tagline: 'Разовый пакет Pay-as-you-go без подписки',
      baseMonthly: 290,
      tokens: 1000000,
      tokenLabel: '1М токенов • Несгораемый',
      ctaText: 'Взять за 290 ₽',
      featured: false,
      features: [
        '1 000 000 токенов без срока сгорания',
        'Claude, ChatGPT и Gemini в 1 клик',
        'До ~50 карточек или ~200 разборов PDF',
        'Оплата СБП 0%, MIR Pay, SberPay, T-Pay'
      ]
    },
    {
      id: 'standard',
      name: 'Standard',
      billingType: 'subscription',
      badge: 'Для селлеров',
      tagline: 'Карточки Ozon / WB / Я.Маркета и маркетинг',
      baseMonthly: 990,
      tokens: 4000000,
      tokenLabel: '4М токенов / мес',
      ctaText: 'Подключить Standard',
      featured: false,
      features: [
        '4 000 000 токенов (до ~200 карточек Ozon/WB)',
        'Nano Banana Pro, Midjourney, Flux 2 Pro',
        'Озвучка ElevenLabs, Suno V5 и PDF/Excel',
        'Остаток не сгорает + коммерческая лицензия'
      ]
    },
    {
      id: 'pro',
      name: 'Pro',
      billingType: 'subscription',
      badge: 'Выбор 78%',
      tagline: 'Видео со звуком, дизайн, код и API-доступ',
      baseMonthly: 1490,
      tokens: 8000000,
      tokenLabel: '8М токенов / мес',
      ctaText: 'Подключить Pro',
      featured: true,
      features: [
        '8 000 000 токенов: видео Veo 3.1, Kling 2.6, Runway',
        'Код и аналитика: Claude Opus, GPT, Gemini',
        'Единый API для Cursor, VS Code и Cline',
        'Приоритет GPU, Smart Failover и чек 54-ФЗ'
      ]
    }
  ];

  var MODELS = [
    {
      id: 'claude-opus-55',
      name: 'Claude Opus 5.5',
      category: 'text',
      categoryLabel: 'Текст и код',
      badge: 'Флагман кода',
      speed: '1–2 сек',
      contextWindow: '200K',
      tokenPriceHint: '650 ₽ / 3 250 ₽ за 1М (In/Out)',
      cost: '~12К токенов / сложная задача',
      desc: 'Архитектура приложений, сложный рефакторинг, глубокий анализ ТЗ и чистые тексты без штампов.'
    },
    {
      id: 'claude-sonnet-55',
      name: 'Claude Sonnet 5.5',
      category: 'text',
      categoryLabel: 'Текст и код',
      badge: 'Хит вайб-кодинга',
      speed: '0.7 сек',
      contextWindow: '200K',
      tokenPriceHint: '217 ₽ / 1 088 ₽ за 1М (In/Out)',
      cost: '~5К токенов (4K In + 1K Out)',
      desc: 'Быстрый баланс цены и качества для Cursor, VS Code, сценариев Reels и постов в Telegram.'
    },
    {
      id: 'chatgpt-55',
      name: 'ChatGPT 5.5',
      category: 'text',
      categoryLabel: 'Текст и код',
      badge: 'Универсал',
      speed: '0.9 сек',
      contextWindow: '256K',
      tokenPriceHint: '217 ₽ / 1 088 ₽ за 1М (In/Out)',
      cost: '~5К токенов / задача',
      desc: 'Структурное планирование, маркетинг-стратегии, таблицы и многошаговый диалог с памятью.'
    },
    {
      id: 'gemini-31-pro',
      name: 'Gemini 3.1 Pro',
      category: 'text',
      categoryLabel: 'Текст и код',
      badge: 'PDF и Excel • 2M',
      speed: '1.1 сек',
      contextWindow: '2M',
      tokenPriceHint: '435 ₽ / 2 176 ₽ за 1М (In/Out)',
      cost: '~8К токенов / отчёт',
      desc: 'Огромное контекстное окно 2M для разбора отчётов маркетплейсов, договоров PDF и таблиц.'
    },
    {
      id: 'deepseek-r1',
      name: 'DeepSeek V4 Pro / R1',
      category: 'text',
      categoryLabel: 'Текст и код',
      badge: 'Цепочка мыслей',
      speed: '1.4 сек',
      contextWindow: '128K',
      tokenPriceHint: '83 ₽ / 304 ₽ за 1М (In/Out)',
      cost: '~5К токенов',
      desc: 'Пошаговое логическое рассуждение для математики, SQL-запросов, алгоритмов и расчётов.'
    },
    {
      id: 'nano-banana-pro',
      name: 'Nano Banana Pro',
      category: 'image',
      categoryLabel: 'Фото и маркетплейсы',
      badge: 'Топ Ozon / WB / ЯМ',
      speed: '4 сек',
      contextWindow: '1080×1440',
      tokenPriceHint: '8,30 ₽ / студийная карточка',
      cost: '20К токенов / карточка',
      desc: 'Замена фона с фото на смартфоне, студийный свет и рендер продающих карточек 1080×1440.'
    },
    {
      id: 'midjourney-v61',
      name: 'Midjourney v6.1',
      category: 'image',
      categoryLabel: 'Фото и маркетплейсы',
      badge: 'Арт-студия',
      speed: '8 сек',
      contextWindow: '4K Upscale',
      tokenPriceHint: '10 ₽ / арт-сет',
      cost: '24К токенов / сет',
      desc: 'Кинематографичные постеры, обложки YouTube, брендинг и фотореалистичные концепты.'
    },
    {
      id: 'flux-2-pro',
      name: 'Flux 2 Pro',
      category: 'image',
      categoryLabel: 'Фото и маркетплейсы',
      badge: 'Точная типографика',
      speed: '5 сек',
      contextWindow: '2K Canvas',
      tokenPriceHint: '6,60 ₽ / креатив',
      cost: '16К токенов / креатив',
      desc: 'Безупречная кириллица и надписи на баннерах, упаковках и рекламных креативах.'
    },
    {
      id: 'imagen-4',
      name: 'Imagen 4',
      category: 'image',
      categoryLabel: 'Фото и маркетплейсы',
      badge: 'Фотореализм',
      speed: '5 сек',
      contextWindow: '2K HDR',
      tokenPriceHint: '6,60 ₽ / кадр',
      cost: '16К токенов / кадр',
      desc: 'Высокая детализация кожи, фактур ткани и предметной съёмки без артефактов.'
    },
    {
      id: 'google-veo-31',
      name: 'Google Veo 3.1',
      category: 'video',
      categoryLabel: 'Видео и анимация',
      badge: 'Видео + звук',
      speed: '24 сек',
      contextWindow: 'Full HD + Audio',
      tokenPriceHint: '45 ₽ / ролик со звуком',
      cost: '110К токенов / ролик',
      desc: 'Генерация горизонтальных и вертикальных роликов со встроенным саунд-дизайном и физикой.'
    },
    {
      id: 'kling-26',
      name: 'Kling 2.6',
      category: 'video',
      categoryLabel: 'Видео и анимация',
      badge: 'Для Shorts / Reels',
      speed: '18 сек',
      contextWindow: 'Full HD',
      tokenPriceHint: '39 ₽ / ролик',
      cost: '95К токенов / ролик',
      desc: 'Плавная динамика камеры и оживление фото товаров или портретов под вертикальный формат.'
    },
    {
      id: 'seedance-25',
      name: 'Seedance 2.5',
      category: 'video',
      categoryLabel: 'Видео и анимация',
      badge: 'Динамика сцен',
      speed: '19 сек',
      contextWindow: 'Full HD',
      tokenPriceHint: '39 ₽ / ролик',
      cost: '95К токенов / ролик',
      desc: 'Стабильные персонажи в движении, рекламные пролёты и быстрый монтаж историй.'
    },
    {
      id: 'runway-gen4',
      name: 'Runway Gen-4',
      category: 'video',
      categoryLabel: 'Видео и анимация',
      badge: 'Режиссёрский контроль',
      speed: '22 сек',
      contextWindow: 'Full HD',
      tokenPriceHint: '45 ₽ / ролик',
      cost: '110К токенов / ролик',
      desc: 'Управление траекторией камеры (Camera Brush) и стилизация видеопотока.'
    },
    {
      id: 'suno-v5',
      name: 'Suno V5',
      category: 'audio',
      categoryLabel: 'Аудио и голос',
      badge: 'Музыка и биты',
      speed: '12 сек',
      contextWindow: 'до 4 мин',
      tokenPriceHint: '13 ₽ / трек',
      cost: '32К токенов / трек',
      desc: 'Полноценные песни на русском, фоновые биты и джинглы для YouTube и рекламы без отчислений.'
    },
    {
      id: 'elevenlabs',
      name: 'ElevenLabs',
      category: 'audio',
      categoryLabel: 'Аудио и голос',
      badge: 'Диктор и чистка звука',
      speed: '3 сек',
      contextWindow: '48 kHz',
      tokenPriceHint: '8,30 ₽ / минута',
      cost: '20К токенов / минута',
      desc: 'Естественная русская озвучка роликов, студийная чистка голоса и клонирование тембра.'
    }
  ];

  var TOKEN_PRICING = [
    {
      name: 'Gemini 3.1 Flash / Haiku / Qwen 3',
      modelId: 'google/gemini-3.1-flash',
      context: '1M',
      inputRub: '24 ₽',
      outputRub: '96 ₽',
      sampleCost: '~0,19 ₽ / быстрый чат'
    },
    {
      name: 'DeepSeek V4 Pro / R1',
      modelId: 'deepseek/deepseek-v4-pro',
      context: '128K',
      inputRub: '83 ₽',
      outputRub: '304 ₽',
      sampleCost: '~0,64 ₽ / SQL и логика'
    },
    {
      name: 'Claude Sonnet 5.5',
      modelId: 'anthropic/claude-sonnet-5.5',
      context: '200K',
      inputRub: '217 ₽',
      outputRub: '1 088 ₽',
      sampleCost: '~1,95 ₽ / договор 4K + выжимка 1K'
    },
    {
      name: 'ChatGPT 5.5',
      modelId: 'openai/gpt-5.5',
      context: '256K',
      inputRub: '217 ₽',
      outputRub: '1 088 ₽',
      sampleCost: '~1,95 ₽ / код, ТЗ, таблицы'
    },
    {
      name: 'Gemini 3.1 Pro',
      modelId: 'google/gemini-3.1-pro',
      context: '2M',
      inputRub: '435 ₽',
      outputRub: '2 176 ₽',
      sampleCost: '~3,92 ₽ / большой PDF-отчёт'
    },
    {
      name: 'Claude Opus 5.5',
      modelId: 'anthropic/claude-opus-5.5',
      context: '200K',
      inputRub: '650 ₽',
      outputRub: '3 250 ₽',
      sampleCost: '~5,85 ₽ / сложная архитектура'
    },
    {
      name: 'Nano Banana Pro (Студийное фото)',
      modelId: 'google/nano-banana-pro',
      context: '1080×1440',
      inputRub: 'Фикс.',
      outputRub: '8,30 ₽ / кадр',
      sampleCost: 'Готовая карточка Ozon / WB'
    },
    {
      name: 'Google Veo 3.1 / Kling 2.6 (Видео + звук)',
      modelId: 'google/veo-3.1',
      context: 'Full HD + Audio',
      inputRub: 'Фикс.',
      outputRub: '45 ₽ / ролик',
      sampleCost: '8 сек видео со звуком'
    }
  ];

  var FAQ_ITEMS = [
    {
      q: 'Нужны ли зарубежные карты или сторонние программы для работы?',
      a: 'Нет. Платформа NEUROX.AI. Работает напрямую в России через браузер без "обхода" ограничений и без зарубежных карт. Пополнение доступно по СБП (QR за 10 секунд, 0% комиссии), через MIR Pay и картами банков РФ (Мир, Visa, Mastercard), SberPay и T-Pay.'
    },
    {
      q: 'Как считается стоимость в рублях за 1М токенов (Input / Output)?',
      a: 'Вы платите только за фактический объём вычислений: входные токены (ваш промпт, код, загруженный PDF) стоят в 3–5 раз дешевле выходных (генерация ответа). Например, разбор договора на 4 000 токенов + выжимка 1 000 токенов в Claude Sonnet 5.5 стоит ~1,95 ₽.'
    },
    {
      q: 'Сгорают ли токены и средства на балансе?',
      a: 'Нет. На пакете Start (290 ₽) и API-балансе средства полностью несгораемые без автосписаний. На планах Standard и Pro неиспользованный остаток также сохраняется — никаких скрытых списаний.'
    },
    {
      q: 'Есть ли единый API для VS Code, Cursor и Cline и защита от сбоев?',
      a: 'Да. Предоставляется OpenAI-совместимый API (один Base URL и ключ) с подключением за 1 минуту к VS Code, Cursor, Cline, Kilo Code, Aider и Codex. Механизм Smart Failover автоматически переводит запрос на резервный кластер при перегрузке провайдера.'
    },
    {
      q: 'Как могут оплачивать юридические лица (ООО / ИП) и команды?',
      a: 'Для бизнеса и команд предусмотрены оплата по безналичному счёту и договору в рублях без валютного контроля, закрывающие документы по ЭДО (УПД/акты), общий корпоративный баланс с лимитами на сотрудников и соблюдение 152-ФЗ.'
    },
    {
      q: 'Что даёт промокод автора и как долго он действует?',
      a: 'Промокод (PROMO_YT, PROMO_VK, PROMO_TG, MOTION15, SELLER15 и др.) начисляет +300К бонусных токенов (300 000 токенов) на бесплатный тест и даёт скидку −15% на первую оплату подписки или пакета Start. Окно активации — 7 дней.'
    },
    {
      q: 'Можно ли сравнивать ответы Claude, ChatGPT и Gemini в одном диалоге?',
      a: 'Да. Внутри одного чата вы в 1 клик переключаете модель между Claude Opus 5.5, ChatGPT 5.5 и Gemini 3.1 Pro без потери контекста, загруженного PDF-отчёта или таблицы.'
    },
    {
      q: 'Подходят ли карточки и ролики для Ozon, Wildberries, Яндекс Маркета и рекламы?',
      a: 'Да. На тарифах Start, Standard и Pro предоставляется коммерческая лицензия на карточки товаров, видео со звуком, дикторскую озвучку ElevenLabs и музыку Suno V5. Физическим лицам отправляется кассовый чек 54-ФЗ.'
    }
  ];

  function normalizePromo(code) {
    if (!code || typeof code !== 'string') {
      return '';
    }
    var trimmed = code.trim().toUpperCase();
    return PROMO_REGEX.test(trimmed) ? trimmed : '';
  }

  function getPromoMeta(code) {
    var clean = normalizePromo(code);
    if (!clean) {
      return null;
    }
    if (PRESET_PROMOS[clean]) {
      return PRESET_PROMOS[clean];
    }
    return {
      code: clean,
      blogger: 'Партнёрский код ' + clean,
      channel: 'Интеграция автора',
      source: 'partner',
      discountPercent: 15,
      bonusTokens: 300000,
      bonusLabel: '+300К бонусных токенов',
      activationDays: 7
    };
  }

  function calculatePlanPrice(planId, isAnnual, promoCode) {
    var plan = null;
    for (var i = 0; i < PLANS.length; i += 1) {
      if (PLANS[i].id === planId) {
        plan = PLANS[i];
        break;
      }
    }
    if (!plan) {
      return null;
    }
    var cleanPromo = normalizePromo(promoCode);
    var hasPromo = Boolean(cleanPromo);
    var base = plan.baseMonthly;
    var bonus = hasPromo ? 300000 : 0;

    if (base === 0 || plan.billingType === 'free') {
      return {
        id: plan.id,
        billingType: 'free',
        baseMonthly: 0,
        finalMonthly: 0,
        annualTotal: 0,
        strikeMonthly: 0,
        bonusTokens: bonus,
        hasDiscount: false,
        promoCode: cleanPromo
      };
    }

    if (plan.billingType === 'one_time') {
      var oneTimeFinal = hasPromo ? Math.round(base * 0.85) : base;
      return {
        id: plan.id,
        billingType: 'one_time',
        baseMonthly: base,
        finalMonthly: oneTimeFinal,
        annualTotal: 0,
        strikeMonthly: hasPromo ? base : 0,
        bonusTokens: bonus,
        hasDiscount: oneTimeFinal < base,
        promoCode: cleanPromo
      };
    }

    var finalMonthly = base;
    var strikeMonthly = 0;
    if (isAnnual && hasPromo) {
      finalMonthly = Math.round(Math.round(base * 0.85) * 0.90);
      strikeMonthly = base;
    } else if (isAnnual) {
      finalMonthly = Math.round(base * 0.85);
      strikeMonthly = base;
    } else if (hasPromo) {
      finalMonthly = Math.round(base * 0.85);
      strikeMonthly = base;
    }

    return {
      id: plan.id,
      billingType: 'subscription',
      baseMonthly: base,
      finalMonthly: finalMonthly,
      annualTotal: isAnnual ? finalMonthly * 12 : 0,
      strikeMonthly: strikeMonthly,
      bonusTokens: bonus,
      hasDiscount: finalMonthly < base,
      promoCode: cleanPromo
    };
  }

  function formatRub(amount) {
    var n = Math.round(Number(amount) || 0);
    return n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' ₽';
  }

  function formatTokensShort(amount) {
    var n = Math.max(0, Math.round(Number(amount) || 0));
    if (n >= 1000000) {
      if (n % 1000000 === 0) {
        return (n / 1000000) + 'М';
      }
      return (n / 1000000).toFixed(2).replace(/0+$/, '').replace(/\.$/, '').replace('.', ',') + 'М';
    }
    if (n >= 1000) {
      return Math.round(n / 1000) + 'К';
    }
    return String(n);
  }

  function formatTokens(amount) {
    return formatTokensShort(amount) + ' токенов';
  }

  var TYPO_SKIP_TAGS = {
    SCRIPT: true,
    STYLE: true,
    CODE: true,
    PRE: true,
    TEXTAREA: true,
    INPUT: true,
    SVG: true
  };
  var PREPOSITIONS_RE = /(^|[\s\u00A0(«"'])(в|во|к|ко|с|со|у|о|об|обо|и|а|но|да|на|по|за|из|от|до|не|ни|ну|уж|для|без|под|над|при|про|или|как|что|чем|где|через) (?=[^\s—–-])/gi;
  var TRAILING_PREP_RE = /(^|[\s\u00A0(«"'])(в|во|к|ко|с|со|у|о|об|обо|и|а|но|да|на|по|за|из|от|до|не|ни|ну|уж|для|без|под|над|при|про|или|как|что|чем|где|через) $/i;
  var PREFIX_HYPHEN_RE = /(^|[\s\u00A0(«"'])(ИИ|QR|T|e|E|B|веб|мини|онлайн|топ|смарт|бонус|арт|саунд|кросс|мульти|авто|нейро|техно|бета|мега|микро|супер|экспресс|видео|аудио|фото|1)-([А-ЯЁа-яёA-Za-z0-9]+)/g;
  var FZ_LEFT_RE = /(\d+)-(ФЗ)(?=[\s.,!?:;)\u00A0]|$)/gi;
  var FZ_RIGHT_RE = /(^|[\s\u00A0(«"'])(ФЗ)-(\d+)/gi;
  var PARTICLE_RE = /([^\s\u00A0])\s+(же|ли|ль|бы|б)(?=[\s.,!?:;)\u00A0]|$)/gi;
  var DASH_RE = /(\S) +—(?=\s)/g;
  var ABBR_RE = /(^|[\s\u00A0(«"'])(г\.|д\.|ст\.|наб\.|напр\.|см\.) +/gi;
  var NUM_UNIT_RE = /(\d[КМ]?)\s+(₽|%|сек|мин|ч|мл|шт\.?|дн\.?|дней|токен(?:а|ов)?|клик(?:а|ов)?|тап|раз(?:а)?|стр\.?|мес\.?|год(?:а)?)(?=[\s.,!?:;)\u00A0]|$)/gi;
  var INLINE_NEIGHBORS = {
    SPAN: true,
    STRONG: true,
    B: true,
    EM: true,
    A: true,
    CODE: true
  };

  function typograf(str) {
    if (!str || typeof str !== 'string') {
      return str;
    }
    var out = str;
    out = out.replace(PREFIX_HYPHEN_RE, '$1$2\u2011$3');
    out = out.replace(FZ_LEFT_RE, '$1\u2011$2');
    out = out.replace(FZ_RIGHT_RE, '$1$2\u2011$3');
    out = out.replace(ABBR_RE, '$1$2\u00A0');
    out = out.replace(NUM_UNIT_RE, '$1\u00A0$2');
    out = out.replace(DASH_RE, '$1\u00A0—');
    out = out.replace(PARTICLE_RE, '$1\u00A0$2');
    // Two passes handle chained prepositions like "и в Telegram"
    out = out.replace(PREPOSITIONS_RE, '$1$2\u00A0');
    out = out.replace(PREPOSITIONS_RE, '$1$2\u00A0');
    return out;
  }

  function typografRoot(root) {
    var target = root || document.body;
    if (!target || !target.childNodes) {
      return;
    }
    var children = target.childNodes;
    for (var i = 0; i < children.length; i += 1) {
      var node = children[i];
      if (node.nodeType === 3) {
        var val = node.nodeValue;
        if (!val || !val.trim()) {
          continue;
        }
        var nextVal = typograf(val);
        var prevEl = node.previousSibling;
        if (prevEl && prevEl.nodeType === 1 && INLINE_NEIGHBORS[prevEl.tagName]) {
          nextVal = nextVal.replace(/^ —(?=\s|$)/, '\u00A0—');
        }
        var nextEl = node.nextSibling;
        if (nextEl && nextEl.nodeType === 1 && INLINE_NEIGHBORS[nextEl.tagName]) {
          nextVal = nextVal.replace(TRAILING_PREP_RE, '$1$2\u00A0');
        }
        if (nextVal !== val) {
          node.nodeValue = nextVal;
        }
      } else if (node.nodeType === 1) {
        if (TYPO_SKIP_TAGS[node.tagName] || node.hasAttribute('data-copy-text') || node.hasAttribute('data-no-typograf')) {
          continue;
        }
        typografRoot(node);
      }
    }
  }

  window.NX = window.NX || {};
  window.NX.typograf = typograf;
  window.NX.typografRoot = typografRoot;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      typografRoot(document.body);
    });
  } else if (document.body) {
    typografRoot(document.body);
  }

  window.NX_CONFIG = {
    brand: 'NEUROX.AI',
    tgBotBase: 'https://t.me/neurox_ai_bot',
    promoRegex: PROMO_REGEX,
    presetPromos: PRESET_PROMOS,
    plans: PLANS,
    models: MODELS,
    tokenPricing: TOKEN_PRICING,
    faq: FAQ_ITEMS,
    benchmark: {
      totalMonthly: 8400,
      rangeText: '7 500 – 9 000 ₽/мес.',
      breakdown: [
        { name: 'ChatGPT Plus', price: 2100 },
        { name: 'Claude Pro', price: 2100 },
        { name: 'Midjourney', price: 2200 },
        { name: 'Видео-ИИ + комиссия карт', price: 2000 }
      ]
    },
    taskWeights: {
      cardEach: 20000,
      videoEach: 110000,
      docCodeEach: 5000
    },
    requisites: {
      company: 'ООО «Нейрокс Технологии»',
      inn: '7703491028',
      ogrn: '1247700518290',
      address: 'г. Москва, Пресненская наб., д. 12',
      legalNotice: '© 2026 NEUROX.AI • ООО «Нейрокс Технологии». Информация носит справочный характер и не является публичной офертой по ст. 437 ГК РФ.'
    },
    normalizePromo: normalizePromo,
    getPromoMeta: getPromoMeta,
    calculatePlanPrice: calculatePlanPrice,
    formatRub: formatRub,
    formatTokensShort: formatTokensShort,
    formatTokens: formatTokens
  };
})();
