(function () {
  'use strict';

  var PALETTE_STATES = [
    {
      a: [37, 99, 235],
      b: [6, 182, 212],
      c: [99, 102, 241],
      highlight: [165, 243, 252]
    },
    {
      a: [79, 70, 229],
      b: [147, 51, 234],
      c: [34, 211, 238],
      highlight: [216, 180, 254]
    },
    {
      a: [67, 56, 202],
      b: [13, 148, 136],
      c: [56, 189, 248],
      highlight: [153, 246, 228]
    }
  ];

  var PARTICLE_PALETTE = [
    [34, 211, 238],   // Electric Cyan
    [56, 189, 248],   // Sapphire Sky
    [129, 140, 248],  // Royal Indigo
    [192, 132, 252],  // Velvet Orchid
    [232, 121, 249],  // Rose-Violet
    [45, 212, 191]    // Emerald Aqua
  ];

  var CYCLE_SECONDS = 64;
  var STEPS = 88;
  var POINT_COUNT = STEPS + 1;

  // Reusable typed buffers inside module scope (0 array allocations per animation frame)
  var spineX = new Float32Array(POINT_COUNT);
  var spineY = new Float32Array(POINT_COUNT);
  var spineHW = new Float32Array(POINT_COUNT);
  var spineRidge = new Float32Array(POINT_COUNT);
  var polyTopX = new Float32Array(POINT_COUNT);
  var polyTopY = new Float32Array(POINT_COUNT);
  var polyBotX = new Float32Array(POINT_COUNT);
  var polyBotY = new Float32Array(POINT_COUNT);

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function lerpColor(c1, c2, t) {
    return [
      Math.round(lerp(c1[0], c2[0], t)),
      Math.round(lerp(c1[1], c2[1], t)),
      Math.round(lerp(c1[2], c2[2], t))
    ];
  }

  function createSparkSprite(rgb) {
    var size = 64;
    var off = document.createElement('canvas');
    off.width = size;
    off.height = size;
    var octx = off.getContext('2d');
    var half = size / 2;
    var grad = octx.createRadialGradient(half, half, 0, half, half, half);
    grad.addColorStop(0, 'rgba(255,255,255,0.92)');
    grad.addColorStop(0.14, 'rgba(' + rgb[0] + ',' + rgb[1] + ',' + rgb[2] + ',0.90)');
    grad.addColorStop(0.36, 'rgba(' + rgb[0] + ',' + rgb[1] + ',' + rgb[2] + ',0.50)');
    grad.addColorStop(0.7, 'rgba(' + rgb[0] + ',' + rgb[1] + ',' + rgb[2] + ',0.12)');
    grad.addColorStop(1, 'rgba(' + rgb[0] + ',' + rgb[1] + ',' + rgb[2] + ',0)');
    octx.fillStyle = grad;
    octx.fillRect(0, 0, size, size);
    return off;
  }

  function createSoftBokehSprite(rgb) {
    var size = 64;
    var off = document.createElement('canvas');
    off.width = size;
    off.height = size;
    var octx = off.getContext('2d');
    var half = size / 2;
    var grad = octx.createRadialGradient(half, half, 0, half, half, half);
    grad.addColorStop(0, 'rgba(' + rgb[0] + ',' + rgb[1] + ',' + rgb[2] + ',0.42)');
    grad.addColorStop(0.45, 'rgba(' + rgb[0] + ',' + rgb[1] + ',' + rgb[2] + ',0.20)');
    grad.addColorStop(0.8, 'rgba(' + rgb[0] + ',' + rgb[1] + ',' + rgb[2] + ',0.05)');
    grad.addColorStop(1, 'rgba(' + rgb[0] + ',' + rgb[1] + ',' + rgb[2] + ',0)');
    octx.fillStyle = grad;
    octx.fillRect(0, 0, size, size);
    return off;
  }

  function evalRibbonY(rib, screenX, w, h, rW, rH, timeSec, idx) {
    var wx = (screenX - w * 0.5) / rW;
    var breath = 0.88 + 0.12 * Math.sin(timeSec * 0.09 + idx * 1.15);
    var phase = timeSec * rib.speed + idx * 1.65;
    var yBase = h * 0.5 + rib.offsetY * rH + wx * rib.slope * rH;
    return yBase
      + Math.sin(wx * Math.PI * 2 * rib.f1 + phase) * (rH * rib.a1 * breath)
      + Math.cos(wx * Math.PI * 2 * rib.f2 - phase * 0.65) * (rH * rib.a2 * breath);
  }

  var initialized = false;

  function initAmbientBg() {
    if (initialized) {
      return;
    }
    var canvas = document.getElementById('ambient-canvas');
    if (!canvas) {
      return;
    }
    var ctx = canvas.getContext('2d');
    if (!ctx) {
      return;
    }
    initialized = true;

    var ribbonCanvas = document.createElement('canvas');
    var rctx = ribbonCanvas.getContext('2d');
    var ribbonBlurCanvas = document.createElement('canvas');
    var bctx = ribbonBlurCanvas.getContext('2d');
    if (!rctx || !bctx) {
      return;
    }

    var reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var width = 0;
    var height = 0;
    var offW = 320;
    var offH = 220;
    var offRatio = 0.68;
    var uScale = 1;
    var refW = 1920;
    var refH = 1080;
    var dpr = 1;
    var rafId = 0;
    var resizeRaf = 0;
    var lastTime = performance.now();
    var elapsed = 18.4;
    var frameCount = 0;
    var particles = [];

    var sparkSprites = [];
    for (var sIdx = 0; sIdx < PARTICLE_PALETTE.length; sIdx += 1) {
      sparkSprites.push(createSparkSprite(PARTICLE_PALETTE[sIdx]));
    }

    var softBokehSprites = [
      createSoftBokehSprite(PARTICLE_PALETTE[0]),
      createSoftBokehSprite(PARTICLE_PALETTE[2]),
      createSoftBokehSprite(PARTICLE_PALETTE[3]),
      createSoftBokehSprite(PARTICLE_PALETTE[5])
    ];

    // 5 intertwining layered PlayStation silk ribbons (amplitude / 1.3, preserved calm speed)
    var ribbons = [
      { offsetY: -0.15, slope: -0.069, a1: 0.068, f1: 1.35, a2: 0.032, f2: 2.65, thickness: 0.092, fTwist: 1.25, speed: 0.088, peak: 0.20, slotA: 'a', slotB: 'b' },
      { offsetY: -0.06, slope: 0.054, a1: 0.078, f1: 1.12, a2: 0.037, f2: 2.20, thickness: 0.106, fTwist: 0.95, speed: -0.078, peak: 0.19, slotA: 'b', slotB: 'c' },
      { offsetY: 0.00, slope: -0.046, a1: 0.063, f1: 1.58, a2: 0.029, f2: 2.95, thickness: 0.086, fTwist: 1.45, speed: 0.112, peak: 0.21, slotA: 'c', slotB: 'a' },
      { offsetY: 0.09, slope: 0.062, a1: 0.071, f1: 1.28, a2: 0.034, f2: 2.45, thickness: 0.096, fTwist: 1.15, speed: -0.096, peak: 0.17, slotA: 'a', slotB: 'c' },
      { offsetY: 0.19, slope: -0.038, a1: 0.057, f1: 1.48, a2: 0.026, f2: 2.80, thickness: 0.080, fTwist: 1.35, speed: 0.084, peak: 0.15, slotA: 'b', slotB: 'a' }
    ];

    var RIBBON_PASSES = [
      { widthMul: 1.22, alphaMul: 0.14, biasMul: 0.00 },
      { widthMul: 0.94, alphaMul: 0.22, biasMul: 0.15 },
      { widthMul: 0.68, alphaMul: 0.32, biasMul: 0.32 },
      { widthMul: 0.44, alphaMul: 0.46, biasMul: 0.52 },
      { widthMul: 0.24, alphaMul: 0.62, biasMul: 0.74 },
      { widthMul: 0.12, alphaMul: 0.78, biasMul: 0.90 },
      { widthMul: 0.05, alphaMul: 0.92, biasMul: 1.00 }
    ];

    function buildParticles(targetCount) {
      particles = [];
      var tier1Count = Math.round(targetCount * 0.48);
      var tier2Count = Math.round(targetCount * 0.36);

      for (var i = 0; i < targetCount; i += 1) {
        var tier = i < tier1Count ? 1 : (i < tier1Count + tier2Count ? 2 : 3);
        var ribbonIdx = i % ribbons.length;
        var baseSpread = tier === 1
          ? (Math.random() > 0.5 ? 1 : -1) * (16 + Math.random() * 40)
          : (tier === 2
            ? (Math.random() > 0.5 ? 1 : -1) * (45 + Math.random() * 60)
            : 0);

        particles.push({
          tier: tier,
          ribbonIdx: ribbonIdx,
          normX: Math.random(),
          worldOffsetY: -0.40 + Math.random() * 0.80,
          vx: tier === 1
            ? (11 + Math.random() * 12)
            : (tier === 2 ? (6.5 + Math.random() * 7.5) : (3.5 + Math.random() * 4.5)),
          spread: baseSpread,
          swirlAmp: tier === 1 ? (5 + Math.random() * 6) : (8 + Math.random() * 12),
          swirlSpeed: tier === 1 ? (0.24 + Math.random() * 0.24) : (0.14 + Math.random() * 0.18),
          phase: Math.random() * Math.PI * 2,
          twinklePhase: Math.random() * Math.PI * 2,
          twinkleSpeed: tier === 1
            ? (0.58 + Math.random() * 0.57)
            : (tier === 2 ? (0.32 + Math.random() * 0.32) : (0.18 + Math.random() * 0.16)),
          size: tier === 1
            ? (6.5 + Math.random() * 6.5)
            : (tier === 2 ? (15 + Math.random() * 12) : (38 + Math.random() * 30)),
          spriteIndex: i % sparkSprites.length,
          bokehIndex: i % softBokehSprites.length,
          colorPhase: Math.random() * Math.PI * 2,
          colorSpeed: 0.15 + Math.random() * 0.13
        });
      }
    }

    function sampleColors(timeSec) {
      var norm = (timeSec % CYCLE_SECONDS) / CYCLE_SECONDS;
      var scaled = norm * PALETTE_STATES.length;
      var idx0 = Math.floor(scaled) % PALETTE_STATES.length;
      var idx1 = (idx0 + 1) % PALETTE_STATES.length;
      var rawT = scaled - Math.floor(scaled);
      var smoothT = (1 - Math.cos(rawT * Math.PI)) * 0.5;

      return {
        a: lerpColor(PALETTE_STATES[idx0].a, PALETTE_STATES[idx1].a, smoothT),
        b: lerpColor(PALETTE_STATES[idx0].b, PALETTE_STATES[idx1].b, smoothT),
        c: lerpColor(PALETTE_STATES[idx0].c, PALETTE_STATES[idx1].c, smoothT),
        highlight: lerpColor(PALETTE_STATES[idx0].highlight, PALETTE_STATES[idx1].highlight, smoothT)
      };
    }

    function drawSilkRibbon(c2d, rw, rh, offRefW, offRefH, rib, palette, timeSec, idx) {
      var phase = timeSec * rib.speed + idx * 1.65;
      var thick = offRefH * rib.thickness;
      var marginX = 24;
      var spanW = rw + marginX * 2;
      var eps = 0.22;
      var epsNorm = Math.sqrt(1 + eps * eps) - eps;

      for (var s = 0; s <= STEPS; s += 1) {
        var screenX = -marginX + (s / STEPS) * spanW;
        var wx = (screenX - rw * 0.5) / offRefW;
        var yc = evalRibbonY(rib, screenX, rw, rh, offRefW, offRefH, timeSec, idx);
        var twist = Math.sin(wx * Math.PI * 2 * rib.fTwist - phase * 0.82 + idx * 1.1);
        var smoothTwist = (Math.sqrt(twist * twist + eps * eps) - eps) / epsNorm;
        var hw = Math.max(offRefH * 0.008, thick * (0.17 + 0.83 * smoothTwist));
        var ridgeOffset = hw * 0.56 * twist;

        spineX[s] = screenX;
        spineY[s] = yc;
        spineHW[s] = hw;
        spineRidge[s] = ridgeOffset;
      }

      var cA = palette[rib.slotA];
      var cB = palette[rib.slotB];
      var cHi = palette.highlight;
      var shimmerPos = 0.2 + 0.6 * (0.5 + 0.5 * Math.sin(timeSec * 0.14 + idx * 1.4));

      for (var p = 0; p < RIBBON_PASSES.length; p += 1) {
        var pass = RIBBON_PASSES[p];
        for (var k = 0; k <= STEPS; k += 1) {
          var centerShift = spineY[k] + spineRidge[k] * pass.biasMul;
          var halfThick = spineHW[k] * pass.widthMul;
          polyTopX[k] = spineX[k];
          polyTopY[k] = centerShift - halfThick;
          polyBotX[k] = spineX[k];
          polyBotY[k] = centerShift + halfThick;
        }

        // Smooth C1 midpoint quadratic curve contour preserving PlayStation layered folds without sharp breaks
        c2d.beginPath();
        c2d.moveTo(polyTopX[0], polyTopY[0]);
        for (var i = 1; i < STEPS; i += 1) {
          var midTopX = (polyTopX[i] + polyTopX[i + 1]) * 0.5;
          var midTopY = (polyTopY[i] + polyTopY[i + 1]) * 0.5;
          c2d.quadraticCurveTo(polyTopX[i], polyTopY[i], midTopX, midTopY);
        }
        c2d.lineTo(polyTopX[STEPS], polyTopY[STEPS]);
        c2d.lineTo(polyBotX[STEPS], polyBotY[STEPS]);

        for (var j = STEPS - 1; j > 0; j -= 1) {
          var midBotX = (polyBotX[j] + polyBotX[j - 1]) * 0.5;
          var midBotY = (polyBotY[j] + polyBotY[j - 1]) * 0.5;
          c2d.quadraticCurveTo(polyBotX[j], polyBotY[j], midBotX, midBotY);
        }
        c2d.lineTo(polyBotX[0], polyBotY[0]);
        c2d.closePath();

        var peakAlpha = Math.min(0.42, rib.peak * pass.alphaMul);
        var hiAlpha = Math.min(0.54, peakAlpha * 1.32);
        var grad = c2d.createLinearGradient(0, 0, rw, 0);
        grad.addColorStop(0, 'rgba(' + cA[0] + ',' + cA[1] + ',' + cA[2] + ',' + peakAlpha.toFixed(3) + ')');
        grad.addColorStop(Math.max(0.08, shimmerPos - 0.18), 'rgba(' + cB[0] + ',' + cB[1] + ',' + cB[2] + ',' + peakAlpha.toFixed(3) + ')');
        grad.addColorStop(shimmerPos, 'rgba(' + cHi[0] + ',' + cHi[1] + ',' + cHi[2] + ',' + hiAlpha.toFixed(3) + ')');
        grad.addColorStop(Math.min(0.94, shimmerPos + 0.2), 'rgba(' + cB[0] + ',' + cB[1] + ',' + cB[2] + ',' + peakAlpha.toFixed(3) + ')');
        grad.addColorStop(1, 'rgba(' + cA[0] + ',' + cA[1] + ',' + cA[2] + ',' + peakAlpha.toFixed(3) + ')');

        c2d.fillStyle = grad;
        c2d.fill();
      }
    }

    function renderFrame(dt) {
      elapsed += dt;
      frameCount += 1;

      var palette = sampleColors(elapsed);
      var offRefW = refW * offRatio;
      var offRefH = refH * offRatio;

      // 1. Render intertwining PlayStation silk ribbons in fixed reference world coordinates
      rctx.globalCompositeOperation = 'source-over';
      rctx.clearRect(0, 0, offW, offH);

      var glow1 = rctx.createRadialGradient(offW * 0.22, offH * 0.26, 0, offW * 0.22, offH * 0.26, offRefH * 0.62);
      glow1.addColorStop(0, 'rgba(' + palette.a[0] + ',' + palette.a[1] + ',' + palette.a[2] + ',0.20)');
      glow1.addColorStop(0.58, 'rgba(' + palette.a[0] + ',' + palette.a[1] + ',' + palette.a[2] + ',0.06)');
      glow1.addColorStop(1, 'rgba(5,7,15,0)');
      rctx.fillStyle = glow1;
      rctx.fillRect(0, 0, offW, offH);

      var glow2 = rctx.createRadialGradient(offW * 0.78, offH * 0.64, 0, offW * 0.78, offH * 0.64, offRefH * 0.58);
      glow2.addColorStop(0, 'rgba(' + palette.b[0] + ',' + palette.b[1] + ',' + palette.b[2] + ',0.19)');
      glow2.addColorStop(0.58, 'rgba(' + palette.c[0] + ',' + palette.c[1] + ',' + palette.c[2] + ',0.05)');
      glow2.addColorStop(1, 'rgba(5,7,15,0)');
      rctx.fillStyle = glow2;
      rctx.fillRect(0, 0, offW, offH);

      rctx.globalCompositeOperation = 'screen';
      for (var wIdx = 0; wIdx < ribbons.length; wIdx += 1) {
        drawSilkRibbon(rctx, offW, offH, offRefW, offRefH, ribbons[wIdx], palette, elapsed, wIdx);
      }

      // 2. Single-pass 4.5px blur on the ribbon buffer so layered silk folds stay crisp
      bctx.globalCompositeOperation = 'source-over';
      bctx.clearRect(0, 0, offW, offH);
      try {
        bctx.filter = 'blur(4.5px)';
      } catch (err) {
        // Fallback relies on bilinear upscale smoothing
      }
      bctx.drawImage(ribbonCanvas, 0, 0, offW, offH);
      try {
        bctx.filter = 'none';
      } catch (err2) {
        // Ignore
      }

      // 3. Draw layered silk ribbons onto native crisp DPR canvas
      ctx.globalCompositeOperation = 'source-over';
      ctx.globalAlpha = 1;
      ctx.clearRect(0, 0, width, height);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(ribbonBlurCanvas, 0, 0, width, height);

      // 4. Calm 3-tier PS3/PS4 colorful particles locked to world scale
      ctx.globalCompositeOperation = 'screen';
      var padPx = 80 * uScale;
      var travelSpan = width + padPx * 2;

      for (var pIdx = 0; pIdx < particles.length; pIdx += 1) {
        var p = particles[pIdx];
        if (!reducedMotion) {
          var speedBoost = p.tier === 1
            ? (1 + 0.18 * Math.sin(elapsed * 0.45 + p.phase))
            : 1;
          p.normX += (p.vx * uScale * speedBoost * dt) / travelSpan;
          if (p.normX > 1) {
            p.normX -= 1;
          } else if (p.normX < 0) {
            p.normX += 1;
          }
          p.twinklePhase += p.twinkleSpeed * dt;
          p.colorPhase += p.colorSpeed * dt;
        }

        var px = -padPx + p.normX * travelSpan;
        var wx = (px - width * 0.5) / refW;
        var py;
        if (p.tier === 3) {
          py = height * 0.5 + p.worldOffsetY * refH + Math.sin(elapsed * 0.14 + p.phase) * (12 * uScale);
        } else {
          var ribY = evalRibbonY(ribbons[p.ribbonIdx], px, width, height, refW, refH, elapsed, p.ribbonIdx);
          var swirl = Math.sin(elapsed * p.swirlSpeed + p.phase + wx * 5.0) * (p.swirlAmp * uScale)
            + Math.cos(elapsed * (p.swirlSpeed * 0.6) - p.phase) * (p.swirlAmp * 0.4 * uScale);
          py = ribY + p.spread * uScale + swirl;
        }

        var waveMod = 0.5 + 0.5 * Math.sin(p.twinklePhase);
        var scaledSize = p.size * uScale;

        if (p.tier === 1) {
          var sparkAlpha = reducedMotion ? 0.68 : (0.24 + 0.58 * waveMod);
          var pulseScale = reducedMotion ? 1.0 : (0.88 + 0.30 * waveMod);
          var drawSize = scaledSize * pulseScale;
          var half = drawSize * 0.5;
          ctx.globalAlpha = Math.min(0.84, sparkAlpha);
          ctx.drawImage(sparkSprites[p.spriteIndex], px - half, py - half, drawSize, drawSize);
        } else if (p.tier === 2) {
          var orbAlpha = reducedMotion ? 0.42 : (0.20 + 0.34 * waveMod);
          var colorMorph = 0.5 + 0.5 * Math.sin(p.colorPhase);
          var nextSpriteIdx = (p.spriteIndex + 1) % sparkSprites.length;
          var halfOrb = scaledSize * 0.5;

          ctx.globalAlpha = Math.min(0.54, orbAlpha * (1 - colorMorph * 0.85));
          ctx.drawImage(sparkSprites[p.spriteIndex], px - halfOrb, py - halfOrb, scaledSize, scaledSize);

          ctx.globalAlpha = Math.min(0.54, orbAlpha * (colorMorph * 0.92));
          ctx.drawImage(sparkSprites[nextSpriteIdx], px - halfOrb, py - halfOrb, scaledSize, scaledSize);
        } else {
          var bokehAlpha = reducedMotion ? 0.17 : (0.10 + 0.11 * waveMod);
          var halfBokeh = scaledSize * 0.5;
          ctx.globalAlpha = Math.min(0.22, bokehAlpha);
          ctx.drawImage(softBokehSprites[p.bokehIndex], px - halfBokeh, py - halfBokeh, scaledSize, scaledSize);
        }
      }

      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
      if (window.NX && window.NX.ambientBg) {
        window.NX.ambientBg.frameCount = frameCount;
      }
    }

    function resize() {
      width = Math.max(window.innerWidth || document.documentElement.clientWidth || 0, 320);
      height = Math.max(window.innerHeight || document.documentElement.clientHeight || 0, 480);
      uScale = Math.max(1, Math.max(width / 1920, height / 1080));
      refW = 1920 * uScale;
      refH = 1080 * uScale;

      dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      offW = Math.max(320, Math.round(width * offRatio));
      offH = Math.max(220, Math.round(height * offRatio));
      ribbonCanvas.width = offW;
      ribbonCanvas.height = offH;
      ribbonBlurCanvas.width = offW;
      ribbonBlurCanvas.height = offH;

      var desiredCount = width >= 1440 ? 76 : (width >= 768 ? 58 : 34);
      if (particles.length !== desiredCount) {
        buildParticles(desiredCount);
      }
      renderFrame(0);
    }

    function onResize() {
      if (resizeRaf) {
        return;
      }
      resizeRaf = window.requestAnimationFrame(function () {
        resizeRaf = 0;
        resize();
      });
    }

    function tick(now) {
      var dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      if (!document.hidden) {
        renderFrame(dt);
      }
      rafId = window.requestAnimationFrame(tick);
    }

    window.NX = window.NX || {};
    window.NX.ambientBg = {
      frameCount: 0,
      isRevealed: false,
      getParticleCount: function () {
        return particles.length;
      },
      getWorldScale: function () {
        return uScale;
      },
      isRunning: function () {
        return !reducedMotion;
      },
      isReducedMotion: function () {
        return Boolean(reducedMotion);
      }
    };

    resize();
    renderFrame(0.016);

    var revealed = false;
    function revealCanvas() {
      if (revealed) {
        return;
      }
      revealed = true;
      if (reducedMotion) {
        canvas.style.transition = 'opacity 0.9s cubic-bezier(0.22, 1, 0.36, 1)';
      }
      canvas.style.opacity = '1';
      if (window.NX && window.NX.ambientBg) {
        window.NX.ambientBg.isRevealed = true;
      }
    }
    window.requestAnimationFrame(function () {
      window.requestAnimationFrame(revealCanvas);
    });
    window.setTimeout(revealCanvas, 420);

    window.addEventListener('resize', onResize, { passive: true });
    document.addEventListener('visibilitychange', function () {
      if (!document.hidden) {
        lastTime = performance.now();
      }
    });

    if (!reducedMotion) {
      lastTime = performance.now();
      rafId = window.requestAnimationFrame(tick);
    }
  }

  if (document.getElementById('ambient-canvas')) {
    initAmbientBg();
  } else if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAmbientBg);
  } else {
    initAmbientBg();
  }
})();
