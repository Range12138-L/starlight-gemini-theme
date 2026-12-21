(function () {
  // Starlight Gemini Theme Interactive Runtime v2.4.0
  // - Seamless aurora sidebar fusion & zero-border conversation sheet
  // - Calm Gemini multi-color concentric click ripple + full-sky non-repeating meteors
  // - Seam-free Multi-Bone Painterly Live2D/Spine-Style Rig (exact connected-component leg split)
  // - Hold-and-drag repositioning + Continuous Pet Size Adjustment (64px–180px + Ctrl+Wheel)
  // - Triggers `typing` on User Input, AI Response Streaming, AND AI File Writing / Editing Tools!

  const BUNDLE_VERSION = '2.4.0';
  const STYLE_ID = 'sg-theme-runtime-style';
  const RIPPLE_ID = 'sg-starlight-ripple-canvas';
  const MASCOT_CLASS = 'sg-gemini-mascot-host';
  const MENU_ID = 'sg-gemini-context-menu';
  const PREFS_KEY = 'starlightGemini.runtimePrefs.v1';

  const MIN_SIZE = 64;
  const MAX_SIZE = 180;
  const DEFAULT_SIZE = 112;

  if (typeof window.__starlightGeminiCleanup === 'function') {
    try { window.__starlightGeminiCleanup(); } catch {}
  }

  const RIG_DATA = /*__SG_RIG_DATA__*/ {};

  let destroyed = false;
  const cleanups = [];
  const motionMedia = typeof window.matchMedia === 'function'
    ? window.matchMedia('(prefers-reduced-motion: reduce)')
    : null;
  const isReducedMotion = () => Boolean(motionMedia && motionMedia.matches);

  function clampSize(val) {
    const n = Number(val);
    if (!Number.isFinite(n)) return DEFAULT_SIZE;
    return Math.max(MIN_SIZE, Math.min(MAX_SIZE, Math.round(n)));
  }

  function loadPrefs() {
    const defaults = {
      ripple: true,
      meteors: true,
      mascot: true,
      size: DEFAULT_SIZE,
      offsetX: 0,
      offsetY: 0,
      forcedState: 'auto',
    };
    try {
      const raw = localStorage.getItem(PREFS_KEY);
      if (!raw) return defaults;
      const parsed = JSON.parse(raw);
      return {
        ripple: parsed.ripple !== false,
        meteors: parsed.meteors !== false,
        mascot: parsed.mascot !== false,
        size: clampSize(parsed.size),
        offsetX: Number.isFinite(Number(parsed.offsetX)) ? Math.round(Number(parsed.offsetX)) : 0,
        offsetY: Number.isFinite(Number(parsed.offsetY)) ? Math.round(Number(parsed.offsetY)) : 0,
        forcedState: ['auto', 'idle', 'typing', 'thinking', 'happy', 'sleeping', 'alert'].includes(parsed.forcedState)
          ? parsed.forcedState
          : 'auto',
      };
    } catch {
      return defaults;
    }
  }

  function savePrefs(p) {
    try { localStorage.setItem(PREFS_KEY, JSON.stringify(p)); } catch {}
  }

  const prefs = loadPrefs();

  // ── 1. Scoped Runtime CSS ─────────────────────────────────────────────
  const styleEl = document.createElement('style');
  styleEl.id = STYLE_ID;
  styleEl.textContent = `
    html[data-sg-light="1"] .agy-shell:not([data-has-browser-hole="true"]) {
      background:
        radial-gradient(circle at 2% 14%, rgba(123, 147, 255, 0.30) 0%, transparent 48%),
        radial-gradient(circle at 12% 46%, rgba(244, 163, 206, 0.22) 0%, transparent 44%),
        radial-gradient(circle at 6% 78%, rgba(96, 217, 200, 0.22) 0%, transparent 46%),
        linear-gradient(180deg, #cfd7fa 0%, #dadffc 48%, #d4dcfc 100%) !important;
    }
    html[data-sg-light="1"] [data-testid="sidebar-split"] > div:first-child,
    html[data-sg-light="1"] [data-testid="conversations-sidebar"] {
      background: transparent !important;
      border-right: none !important;
    }
    html[data-sg-light="1"] [data-testid="sidebar-split"] > div:nth-child(2) {
      background-color: transparent !important;
      border: none !important;
    }
    /* Remove harsh 12px rounded corner seam between sidebar/topbar and starry conversation pane */
    html[data-sg-light="1"] [data-testid="sidebar-split"] > div:last-child div.flex-1.min-h-0.flex.flex-col {
      border-radius: 0 !important;
      border: none !important;
      box-shadow: none !important;
      background-color: transparent !important;
    }

    #${RIPPLE_ID} {
      position: fixed !important;
      inset: 0 !important;
      width: 100vw !important;
      height: 100vh !important;
      pointer-events: none !important;
      z-index: 9998 !important;
      display: block !important;
    }
    [data-sg-mascot-anchor="1"] {
      position: relative !important;
      overflow: visible !important;
    }
    .${MASCOT_CLASS} {
      position: absolute !important;
      right: 10px;
      bottom: calc(100% - 14px);
      z-index: 16 !important;
      pointer-events: none !important;
      user-select: none !important;
      transition: opacity 200ms ease, transform 220ms cubic-bezier(0.22, 1, 0.36, 1) !important;
      contain: layout style !important;
    }
    .${MASCOT_CLASS}[data-sg-tucked="1"] {
      opacity: 0 !important;
      transform: translateY(10px) scale(0.92) !important;
      pointer-events: none !important;
    }
    .${MASCOT_CLASS} canvas {
      display: block !important;
      width: 100% !important;
      height: 100% !important;
      pointer-events: none !important;
    }
    .${MASCOT_CLASS} .sg-hit-zone {
      position: absolute !important;
      left: 16% !important;
      top: 12% !important;
      width: 68% !important;
      height: 76% !important;
      pointer-events: auto !important;
      cursor: grab !important;
      touch-action: none !important;
      border-radius: 50% !important;
    }
    .${MASCOT_CLASS}[data-sg-dragging="1"] .sg-hit-zone {
      cursor: grabbing !important;
    }
    .${MASCOT_CLASS}[data-sg-dragging="1"] {
      transition: opacity 200ms ease !important;
      z-index: 60 !important;
    }
    #${MENU_ID} {
      position: fixed !important;
      z-index: 10080 !important;
      width: 212px !important;
      padding: 8px !important;
      border-radius: 13px !important;
      background: rgba(252, 253, 254, 0.96) !important;
      backdrop-filter: blur(18px) saturate(1.2) !important;
      -webkit-backdrop-filter: blur(18px) saturate(1.2) !important;
      border: 1px solid rgba(77, 107, 254, 0.22) !important;
      box-shadow: 0 14px 36px rgba(30, 34, 53, 0.15), 0 2px 8px rgba(77, 107, 254, 0.08) !important;
      color: #1e2235 !important;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif !important;
      font-size: 12px !important;
      user-select: none !important;
    }
    #${MENU_ID} .sg-m-title {
      padding: 2px 6px 6px !important;
      font-weight: 600 !important;
      font-size: 11.5px !important;
      color: #4d6bfe !important;
      border-bottom: 1px solid rgba(93, 110, 200, 0.14) !important;
      margin-bottom: 5px !important;
    }
    #${MENU_ID} .sg-m-size-box {
      padding: 5px 6px 7px !important;
      margin-bottom: 4px !important;
      border-radius: 8px !important;
      background: rgba(77, 107, 254, 0.06) !important;
    }
    #${MENU_ID} .sg-m-size-head {
      display: flex !important;
      align-items: center !important;
      justify-content: space-between !important;
      margin-bottom: 5px !important;
      font-size: 11.5px !important;
    }
    #${MENU_ID} .sg-m-size-ctrl {
      display: flex !important;
      align-items: center !important;
      gap: 6px !important;
    }
    #${MENU_ID} .sg-m-mini {
      width: 22px !important;
      height: 20px !important;
      border: 1px solid rgba(77, 107, 254, 0.28) !important;
      border-radius: 5px !important;
      background: #ffffff !important;
      color: #3b53c6 !important;
      font-size: 12px !important;
      font-weight: 600 !important;
      line-height: 1 !important;
      cursor: pointer !important;
      padding: 0 !important;
    }
    #${MENU_ID} .sg-m-mini:hover {
      background: rgba(77, 107, 254, 0.12) !important;
    }
    #${MENU_ID} .sg-m-range {
      flex: 1 !important;
      accent-color: #4d6bfe !important;
      cursor: pointer !important;
      height: 4px !important;
    }
    #${MENU_ID} .sg-m-btn {
      display: flex !important;
      align-items: center !important;
      justify-content: space-between !important;
      width: 100% !important;
      padding: 5px 7px !important;
      border: none !important;
      border-radius: 7px !important;
      background: transparent !important;
      color: #1e2235 !important;
      font-size: 12px !important;
      text-align: left !important;
      cursor: pointer !important;
    }
    #${MENU_ID} .sg-m-btn:hover {
      background: rgba(77, 107, 254, 0.10) !important;
    }
    #${MENU_ID} .sg-m-sep {
      height: 1px !important;
      background: rgba(93, 110, 200, 0.14) !important;
      margin: 4px 0 !important;
    }
    #${MENU_ID} .sg-m-dot {
      color: #4d6bfe !important;
      font-weight: 700 !important;
    }
  `;
  (document.head || document.documentElement).appendChild(styleEl);
  cleanups.push(() => {
    styleEl.remove();
    document.documentElement.removeAttribute('data-sg-light');
  });

  function syncLightThemeAttr() {
    const isDark =
      document.documentElement.classList.contains('dark') ||
      document.body?.classList.contains('dark') ||
      document.body?.classList.contains('theme-dark') ||
      document.documentElement.getAttribute('data-ag-cs-host-theme') === 'dark';
    const next = isDark ? '0' : '1';
    if (document.documentElement.getAttribute('data-sg-light') !== next) {
      document.documentElement.setAttribute('data-sg-light', next);
    }
  }
  syncLightThemeAttr();

  // ── 2. Crisp Gemini 4-Point Sparkle Helper ────────────────────────────
  function drawGeminiStar(ctx, x, y, r, alpha, fill, stroke) {
    if (alpha <= 0.01 || r <= 0.2) return;
    ctx.save();
    ctx.translate(x, y);
    ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.moveTo(0, -r);
    ctx.quadraticCurveTo(r * 0.16, -r * 0.16, r, 0);
    ctx.quadraticCurveTo(r * 0.16, r * 0.16, 0, r);
    ctx.quadraticCurveTo(-r * 0.16, r * 0.16, -r, 0);
    ctx.quadraticCurveTo(-r * 0.16, -r * 0.16, 0, -r);
    ctx.closePath();
    ctx.fill();
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = Math.max(0.75, r * 0.12);
      ctx.stroke();
    }
    ctx.restore();
  }

  // ── 3. Serene Multi-Color Gemini Click Ripple (Zero Flying Clutter) ───
  const rippleCanvas = document.createElement('canvas');
  rippleCanvas.id = RIPPLE_ID;
  rippleCanvas.setAttribute('aria-hidden', 'true');
  rippleCanvas.setAttribute('data-ag-no-i18n', '');
  document.documentElement.appendChild(rippleCanvas);
  cleanups.push(() => rippleCanvas.remove());

  const rCtx = rippleCanvas.getContext('2d');
  let rw = 0, rh = 0, rdpr = 1;
  const ripples = [];
  const blooms = [];
  const meteors = [];
  const recentMeteorZones = [];
  let rippleRaf = 0;
  let meteorTimer = null;

  function resizeRipple() {
    rdpr = Math.min(window.devicePixelRatio || 1, 2);
    rw = window.innerWidth || 1280;
    rh = window.innerHeight || 800;
    rippleCanvas.width = Math.round(rw * rdpr);
    rippleCanvas.height = Math.round(rh * rdpr);
    if (rCtx) rCtx.setTransform(rdpr, 0, 0, rdpr, 0, 0);
  }
  resizeRipple();
  window.addEventListener('resize', resizeRipple, { passive: true });
  cleanups.push(() => window.removeEventListener('resize', resizeRipple));

  // Stratified anti-repeat random fleeting meteor spawner (glides across entire sky including center!)
  function scheduleNextMeteor() {
    if (destroyed) return;
    if (meteorTimer) clearTimeout(meteorTimer);
    // 2x faster frequency: 1 meteor every 4.5 to 9.5 seconds
    const delayMs = 4500 + Math.random() * 5000;
    meteorTimer = setTimeout(() => {
      meteorTimer = null;
      if (destroyed) return;
      if (prefs.meteors && !isReducedMotion() && !document.hidden && document.documentElement.getAttribute('data-sg-light') === '1') {
        spawnRandomSkyMeteor();
      }
      scheduleNextMeteor();
    }, delayMs);
  }

  function spawnRandomSkyMeteor() {
    const view = document.querySelector('[data-testid="conversation-view"], .agy-home');
    const vr = view ? view.getBoundingClientRect() : { left: 220, right: rw, top: 40, bottom: rh, width: rw - 220, height: rh - 40 };
    if (!vr || vr.width < 320 || vr.height < 220) return;

    // 12 stratified non-repeating zones across the entire sky (4 columns x 3 upper-to-mid height bands)
    const candidates = [];
    for (let col = 0; col < 4; col++) {
      for (let band = 0; band < 3; band++) {
        const key = `${col}:${band}`;
        if (!recentMeteorZones.includes(key)) candidates.push({ col, band, key });
      }
    }
    const pool = candidates.length ? candidates : [{ col: Math.floor(Math.random() * 4), band: Math.floor(Math.random() * 3), key: '0:0' }];
    const pick = pool[Math.floor(Math.random() * pool.length)];
    recentMeteorZones.push(pick.key);
    if (recentMeteorZones.length > 6) recentMeteorZones.shift();

    const colW = vr.width / 4;
    const bandH = (vr.height * 0.68) / 3;
    const startX = vr.left + pick.col * colW + Math.random() * colW;
    const startY = vr.top + 24 + pick.band * bandH + Math.random() * bandH * 0.8;

    // Sweep naturally across the sky (bias inward when starting near far edges so it stays visible)
    const dirX = pick.col === 0 ? 1 : pick.col === 3 ? -1 : (Math.random() < 0.5 ? 1 : -1);
    // 2x larger sweeping distance (190..360px)
    const dist = 190 + Math.random() * 170;
    const angleDeg = 20 + Math.random() * 24;
    const rad = (angleDeg * Math.PI) / 180;
    const vx = Math.cos(rad) * dist * dirX;
    const vy = Math.sin(rad) * dist;

    const palette = [
      { head: '#FFFFFF', mid: '#64CCFF', glow: 'rgba(66, 133, 244, 0.34)', tail: 'rgba(66, 133, 244, 0)' },
      { head: '#FFFFFF', mid: '#FFE28A', glow: 'rgba(245, 179, 36, 0.34)', tail: 'rgba(245, 179, 36, 0)' },
      { head: '#FFFFFF', mid: '#FF9EC2', glow: 'rgba(240, 84, 130, 0.30)', tail: 'rgba(240, 84, 130, 0)' },
      { head: '#FFFFFF', mid: '#76F2D6', glow: 'rgba(30, 184, 154, 0.32)', tail: 'rgba(30, 184, 154, 0)' },
    ];
    const col = palette[Math.floor(Math.random() * palette.length)];

    meteors.push({
      x0: startX,
      y0: startY,
      vx,
      vy,
      clipLeft: vr.left,
      clipRight: vr.right,
      clipTop: vr.top,
      clipBottom: vr.bottom,
      t0: performance.now(),
      dur: 560 + Math.random() * 300,
      tailFrac: 0.40 + Math.random() * 0.14,
      col,
    });
    if (!rippleRaf) rippleRaf = requestAnimationFrame(tickRipples);
  }

  // First meteor after ~1.8s, then 4.5–9.5s intervals
  meteorTimer = setTimeout(() => {
    meteorTimer = null;
    if (!destroyed && prefs.meteors && !isReducedMotion() && !document.hidden) spawnRandomSkyMeteor();
    scheduleNextMeteor();
  }, 1800);
  cleanups.push(() => { if (meteorTimer) clearTimeout(meteorTimer); });

  function spawnStarlightRipple(x, y, accent) {
    if (!prefs.ripple || isReducedMotion() || document.hidden || !rCtx) return;
    const now = performance.now();
    const distNorm = Math.abs(x - rw * 0.5) / Math.max(1, rw * 0.5);
    const zoneScale = 0.72 + 0.28 * Math.min(1, distNorm * 1.45);
    ripples.push({
      x, y,
      t0: now,
      dur: accent ? 820 : 940,
      maxR: accent ? 64 : 88,
      rings: 3,
      scale: zoneScale,
    });
    const gemColors = ['#4285F4', '#F5B324', '#F05482', '#1EB89A'];
    const count = accent ? 4 : 3;
    const baseOffset = Math.floor(Math.random() * gemColors.length);
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const r0 = 12 + Math.random() * 14;
      blooms.push({
        x: x + Math.cos(ang) * r0,
        y: y + Math.sin(ang) * r0,
        t0: now + i * 60,
        dur: 760,
        size: 3.4 + Math.random() * 1.6,
        scale: zoneScale,
        color: gemColors[(baseOffset + i) % gemColors.length],
      });
    }
    if (!rippleRaf) rippleRaf = requestAnimationFrame(tickRipples);
  }

  function tickRipples(now) {
    rippleRaf = 0;
    if (destroyed || !rCtx) return;
    rCtx.clearRect(0, 0, rw, rh);

    for (let i = ripples.length - 1; i >= 0; i--) {
      const rp = ripples[i];
      const p = (now - rp.t0) / rp.dur;
      if (p >= 1) { ripples.splice(i, 1); continue; }
      for (let ring = 0; ring < rp.rings; ring++) {
        const delay = ring * 0.14;
        const lp = Math.max(0, Math.min(1, (p - delay) / (1 - delay)));
        if (lp <= 0) continue;
        const eased = 1 - Math.pow(1 - lp, 3);
        const radius = 5 + eased * (rp.maxR - ring * 16);
        const alpha = (1 - lp) * (0.38 - ring * 0.08) * rp.scale;
        rCtx.beginPath();
        rCtx.arc(rp.x, rp.y, radius, 0, Math.PI * 2);
        rCtx.strokeStyle = ring === 0
          ? `rgba(66, 133, 244, ${alpha})`
          : ring === 1
          ? `rgba(30, 184, 154, ${alpha})`
          : `rgba(240, 84, 130, ${alpha})`;
        rCtx.lineWidth = Math.max(0.7, 1.6 - lp * 0.9);
        rCtx.stroke();
      }
    }

    for (let i = blooms.length - 1; i >= 0; i--) {
      const bl = blooms[i];
      const p = (now - bl.t0) / bl.dur;
      if (p < 0) continue;
      if (p >= 1) { blooms.splice(i, 1); continue; }
      const env = Math.sin(Math.PI * p);
      drawGeminiStar(rCtx, bl.x, bl.y, bl.size * (0.65 + 0.45 * env), env * 0.78 * bl.scale, bl.color);
    }

    // 2x larger fleeting random meteors gliding across the full sky (including over center prose)
    for (let i = meteors.length - 1; i >= 0; i--) {
      const mt = meteors[i];
      const p = (now - mt.t0) / mt.dur;
      if (p >= 1) { meteors.splice(i, 1); continue; }
      const ease = 1 - Math.pow(1 - p, 1.85);
      const hx = mt.x0 + mt.vx * ease;
      const hy = mt.y0 + mt.vy * ease;
      const tailStart = Math.max(0, ease - mt.tailFrac * Math.sin(Math.PI * p));
      const tx = mt.x0 + mt.vx * tailStart;
      const ty = mt.y0 + mt.vy * tailStart;
      const env = Math.sin(Math.PI * p);

      rCtx.save();
      rCtx.beginPath();
      rCtx.rect(mt.clipLeft, mt.clipTop, Math.max(1, mt.clipRight - mt.clipLeft), Math.max(1, mt.clipBottom - mt.clipTop));
      rCtx.clip();

      // Soft outer glowing halo trail (2x wider)
      const haloGrad = rCtx.createLinearGradient(tx, ty, hx, hy);
      haloGrad.addColorStop(0, mt.col.tail);
      haloGrad.addColorStop(0.65, mt.col.glow);
      haloGrad.addColorStop(1, mt.col.mid);
      rCtx.globalAlpha = env * 0.65;
      rCtx.strokeStyle = haloGrad;
      rCtx.lineWidth = 7.5;
      rCtx.lineCap = 'round';
      rCtx.beginPath();
      rCtx.moveTo(tx, ty);
      rCtx.lineTo(hx, hy);
      rCtx.stroke();

      // Crisp bright inner core trail (2x wider)
      const coreGrad = rCtx.createLinearGradient(tx, ty, hx, hy);
      coreGrad.addColorStop(0, mt.col.tail);
      coreGrad.addColorStop(0.55, mt.col.mid);
      coreGrad.addColorStop(1, mt.col.head);
      rCtx.globalAlpha = env * 0.90;
      rCtx.strokeStyle = coreGrad;
      rCtx.lineWidth = 3.4;
      rCtx.beginPath();
      rCtx.moveTo(tx, ty);
      rCtx.lineTo(hx, hy);
      rCtx.stroke();

      // Luminous radial bloom + 2x larger 4-point star head glint
      const headBloom = rCtx.createRadialGradient(hx, hy, 1, hx, hy, 14 * env);
      headBloom.addColorStop(0, 'rgba(255,255,255,0.9)');
      headBloom.addColorStop(0.45, mt.col.glow);
      headBloom.addColorStop(1, 'rgba(255,255,255,0)');
      rCtx.globalAlpha = env * 0.9;
      rCtx.fillStyle = headBloom;
      rCtx.beginPath();
      rCtx.arc(hx, hy, 14 * env, 0, Math.PI * 2);
      rCtx.fill();
      drawGeminiStar(rCtx, hx, hy, 8.2 * env, env * 0.98, '#FFFFFF');
      rCtx.restore();
    }

    if (ripples.length > 0 || blooms.length > 0 || meteors.length > 0) {
      rippleRaf = requestAnimationFrame(tickRipples);
    }
  }

  function onGlobalPointerDown(ev) {
    if (ev.button !== 0) return;
    spawnStarlightRipple(ev.clientX, ev.clientY, false);
  }
  window.addEventListener('pointerdown', onGlobalPointerDown, { passive: true, capture: true });
  cleanups.push(() => {
    window.removeEventListener('pointerdown', onGlobalPointerDown, { capture: true });
    if (rippleRaf) cancelAnimationFrame(rippleRaf);
  });

  // ── 4. Seam-Free Multi-Bone Painterly Rig Renderer ────────────────────
  const POSE_KEYS = ['idle', 'typing', 'thinking', 'sleeping', 'happy', 'alert'];
  const partImages = {};
  if (RIG_DATA && RIG_DATA.parts) {
    for (const [fn, dataUri] of Object.entries(RIG_DATA.parts)) {
      const img = new Image();
      img.decoding = 'async';
      img.src = dataUri;
      partImages[fn] = img;
    }
  }
  const rigManifest = (RIG_DATA && RIG_DATA.manifest) || {};

  function drawBone(ctx, img, px, py, rotRad, dx, dy, sx, sy) {
    if (!img || !img.complete || img.naturalWidth === 0) return;
    ctx.save();
    ctx.translate(px + (dx || 0), py + (dy || 0));
    if (rotRad) ctx.rotate(rotRad);
    if (sx !== 1 || sy !== 1) ctx.scale(sx || 1, sy || 1);
    ctx.translate(-px, -py);
    ctx.drawImage(img, 0, 0, 320, 320);
    ctx.restore();
  }

  function drawBlinkOverlay(ctx, eyeSpec, blinkProgress) {
    if (!eyeSpec || blinkProgress <= 0.04) return;
    const { lx, ly, rx, ry, rw, rh } = eyeSpec;
    const a = Math.min(1, blinkProgress);
    ctx.save();
    ctx.globalAlpha = a;
    for (const [ex, ey] of [[lx, ly], [rx, ry]]) {
      ctx.fillStyle = '#FFEFE6';
      ctx.beginPath();
      ctx.ellipse(ex, ey, rw * 0.92, rh * (0.45 + 0.55 * a), 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#533554';
      ctx.lineWidth = 3.2;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(ex - rw * 0.72, ey + 1.5);
      ctx.quadraticCurveTo(ex, ey + rh * 0.42, ex + rw * 0.72, ey + 1.5);
      ctx.stroke();
    }
    ctx.restore();
  }

  function renderPoseRig(ctx, poseName, drawX, drawY, drawSize, alpha, state) {
    const spec = rigManifest[poseName];
    if (!spec || !Array.isArray(spec.bones) || alpha <= 0.01) return;

    const scale = drawSize / 320;
    const t = state.t;
    const reduced = state.reduced;
    const isTyping = poseName === 'typing';
    const isThinking = poseName === 'thinking';
    const isSleeping = poseName === 'sleeping';
    const isHappy = poseName === 'happy';
    const isAlert = poseName === 'alert';

    const breatheFreq = isSleeping ? 1.55 : 2.2;
    const breatheVal = reduced ? 0 : Math.sin(t * breatheFreq);
    const rootScaleX = 1 - state.squash * 0.45 + breatheVal * (isSleeping ? 0.012 : 0.007);
    const rootScaleY = 1 + state.squash - breatheVal * (isSleeping ? 0.014 : 0.008);
    const rootLean = reduced ? 0
      : isSleeping ? 0
      : isThinking ? -0.026 + Math.sin(t * 1.25) * 0.020 + state.lookX * 0.018
      : isAlert ? Math.sin(t * 2.2) * 0.015 + state.lookX * 0.018
      : isTyping ? state.lookX * 0.014
      : state.lookX * 0.024 + Math.sin(t * 1.1) * 0.009;

    const tapCycleL = isTyping && !reduced ? Math.pow(Math.max(0, Math.sin(t * 13.5)), 2.2) : 0;
    const tapCycleR = isTyping && !reduced ? Math.pow(Math.max(0, Math.sin(t * 13.5 + 2.85)), 2.2) : 0;
    const travelL = isTyping && !reduced ? Math.sin(t * 3.1) * 3.0 : 0;
    const travelR = isTyping && !reduced ? Math.cos(t * 2.7) * 3.0 : 0;

    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';

    ctx.translate(drawX + drawSize * 0.5, drawY + drawSize * 0.96 + state.jumpY);
    ctx.rotate(rootLean);
    ctx.scale(rootScaleX * scale, rootScaleY * scale);
    ctx.translate(-160, -307);

    for (const bone of spec.bones) {
      const img = partImages[bone.src];
      let rot = 0, dx = 0, dy = 0, sx = 1, sy = 1;

      if (!reduced) {
        switch (bone.id) {
          case 'tail':
            rot = Math.sin(t * (isSleeping ? 1.1 : isTyping ? 2.6 : 1.9)) * (isSleeping ? 0.08 : 0.14) + state.tailSpring;
            break;
          case 'leg_l':
            rot = isHappy ? Math.sin(t * 7.8) * 0.13 : isTyping ? Math.sin(t * 2.4) * 0.045 : Math.sin(t * 2.0) * 0.095;
            break;
          case 'leg_r':
            rot = isHappy ? -Math.sin(t * 7.8) * 0.13 : isTyping ? -Math.sin(t * 2.4) * 0.045 : -Math.sin(t * 2.0) * 0.095;
            break;
          case 'ahoge':
            rot = Math.sin(t * (isSleeping ? 1.55 : 2.3)) * (isSleeping ? 0.06 : 0.12) + state.ahogeSpring;
            break;
          case 'hand_l':
            dy = -tapCycleL * 6.5 + 1.2;
            dx = travelL;
            rot = -tapCycleL * 0.11;
            break;
          case 'hand_r':
            dy = -tapCycleR * 6.5 + 1.2;
            dx = travelR;
            rot = tapCycleR * 0.11;
            break;
          case 'arm_wave':
            rot = Math.sin(t * 5.8) * 0.22;
            break;
          case 'arm_l':
            rot = Math.sin(t * 7.8) * 0.15;
            break;
          case 'arm_r':
            rot = -Math.sin(t * 7.8) * 0.15;
            break;
          case 'base':
            dy = isSleeping ? breatheVal * 1.4 : 0;
            break;
        }
      }

      drawBone(ctx, img, bone.px, bone.py, rot, dx, dy, sx, sy);

      if (bone.id === 'base' && isTyping && !reduced) {
        if (tapCycleL < 0.25) {
          ctx.save();
          ctx.fillStyle = `rgba(66, 133, 244, ${(0.25 - tapCycleL) * 1.4})`;
          ctx.beginPath();
          ctx.ellipse(104 + travelL, 228, 12, 4.5, 0.08, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        if (tapCycleR < 0.25) {
          ctx.save();
          ctx.fillStyle = `rgba(30, 184, 154, ${(0.25 - tapCycleR) * 1.35})`;
          ctx.beginPath();
          ctx.ellipse(160 + travelR, 232, 12, 4.5, 0.08, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
      }

      if (bone.id === 'base' && spec.eyes && state.blink > 0.04) {
        drawBlinkOverlay(ctx, spec.eyes, state.blink);
      }
    }

    ctx.restore();
  }

  // ── 5. Mascot State Machine, File-Edit Sensing & Size Control ─────────
  // Matches both English & Claude Studio Chinese UI labels for file write / edit tools
  const FILE_EDIT_TOOL_RE =
    /\b(?:write_file|edit_file|apply_edits|replace_file_content|multi_replace_file_content|write_to_file|editing|writing|creating|updating|edited|wrote|created)\b|正在(?:编辑|写入|创建|修改|新建|更新|改写)|(?:编辑|写入|创建|修改|新建|覆写|更新)文件|应用编辑/i;

  const mascot = {
    host: null,
    canvas: null,
    ctx: null,
    hit: null,
    anchor: null,
    currentPose: 'idle',
    prevPose: null,
    blendStart: 0,
    blendDur: 280,
    wasRunning: false,
    userTypingUntil: 0,
    fileEditTypingUntil: 0,
    happyUntil: 0,
    quietSince: Date.now(),
    lastStreamLen: 0,
    lastStreamChangeAt: 0,
    lastStepCount: 0,
    pokeToast: '',
    pokeToastAlpha: 0,
    lookTargetX: 0,
    lookX: 0,
    jumpY: 0, jumpV: 0,
    squash: 0, squashV: 0,
    ahogeSpring: 0, ahogeV: 0,
    tailSpring: 0, tailV: 0,
    nextBlinkAt: performance.now() + 2800,
    rafId: 0,
    lastFrameMs: performance.now(),
    syncTimer: null,
    menuEl: null,
    drag: null,
  };

  function stepSpring(val, vel, target, k, damp, dt) {
    const acc = (target - val) * k - vel * damp;
    vel += acc * dt;
    val += vel * dt;
    return [val, vel];
  }

  function showToast(msg) {
    mascot.pokeToast = msg;
    mascot.pokeToastAlpha = 1;
  }

  function setMascotSize(nextSize, announce) {
    const clamped = clampSize(nextSize);
    prefs.size = clamped;
    savePrefs(prefs);
    applyMascotSize();
    if (announce) showToast(`✦ 大小 ${clamped}px`);
  }

  function closeContextMenu() {
    if (mascot.menuEl) {
      mascot.menuEl.remove();
      mascot.menuEl = null;
    }
  }
  window.addEventListener('pointerdown', (e) => {
    if (mascot.menuEl && !mascot.menuEl.contains(e.target)) closeContextMenu();
  }, { passive: true });

  function openContextMenu(clientX, clientY) {
    closeContextMenu();
    const menu = document.createElement('div');
    menu.id = MENU_ID;
    menu.setAttribute('data-ag-no-i18n', '');
    const items = [
      { label: '自动跟随对话状态', key: 'auto' },
      { label: '动作预览：乖巧待机', key: 'idle' },
      { label: '动作预览：双手打字', key: 'typing' },
      { label: '动作预览：托腮思考', key: 'thinking' },
      { label: '动作预览：元气蹦跳', key: 'happy' },
      { label: '动作预览：软萌打盹', key: 'sleeping' },
      { label: '动作预览：挥手打招呼', key: 'alert' },
    ];
    let html = `<div class="sg-m-title">✦ 星穹 Gemini 娘</div>`;
    html += `
      <div class="sg-m-size-box">
        <div class="sg-m-size-head">
          <span>宠物大小 (Ctrl+滚轮可缩放)</span>
          <strong id="sg-size-val">${prefs.size}px</strong>
        </div>
        <div class="sg-m-size-ctrl">
          <button class="sg-m-mini" data-sg-size-delta="-8" title="缩小">−</button>
          <input id="sg-size-slider" class="sg-m-range" type="range" min="${MIN_SIZE}" max="${MAX_SIZE}" step="2" value="${prefs.size}" />
          <button class="sg-m-mini" data-sg-size-delta="8" title="放大">+</button>
          <button class="sg-m-mini" data-sg-size-reset="1" title="恢复默认 112px" style="width:auto!important;padding:0 5px!important;font-size:10.5px!important;">重置</button>
        </div>
      </div>
    `;
    for (const it of items) {
      const mark = prefs.forcedState === it.key ? '<span class="sg-m-dot">✓</span>' : '';
      html += `<button class="sg-m-btn" data-sg-act="state:${it.key}"><span>${it.label}</span>${mark}</button>`;
    }
    html += `<div class="sg-m-sep"></div>`;
    html += `<button class="sg-m-btn" data-sg-act="reset-pos"><span>归位 (输入框右上角)</span><span>↺</span></button>`;
    html += `<button class="sg-m-btn" data-sg-act="ripple"><span>点击星尘波纹</span><span class="sg-m-dot">${prefs.ripple ? '开' : '关'}</span></button>`;
    html += `<button class="sg-m-btn" data-sg-act="meteors"><span>偶发随机流星</span><span class="sg-m-dot">${prefs.meteors ? '开' : '关'}</span></button>`;
    html += `<button class="sg-m-btn" data-sg-act="hide"><span>隐藏小人 (刷新后恢复)</span><span>×</span></button>`;
    menu.innerHTML = html;

    const slider = menu.querySelector('#sg-size-slider');
    const valLabel = menu.querySelector('#sg-size-val');
    const syncSliderUi = (sz) => {
      if (slider) slider.value = String(sz);
      if (valLabel) valLabel.textContent = `${sz}px`;
    };
    slider?.addEventListener('input', (ev) => {
      ev.stopPropagation();
      setMascotSize(ev.target.value, false);
      syncSliderUi(prefs.size);
    });

    menu.addEventListener('click', (ev) => {
      ev.stopPropagation();
      const deltaBtn = ev.target.closest('[data-sg-size-delta]');
      if (deltaBtn) {
        setMascotSize(prefs.size + Number(deltaBtn.getAttribute('data-sg-size-delta')), false);
        syncSliderUi(prefs.size);
        return;
      }
      if (ev.target.closest('[data-sg-size-reset]')) {
        setMascotSize(DEFAULT_SIZE, false);
        syncSliderUi(prefs.size);
        return;
      }
      const btn = ev.target.closest('[data-sg-act]');
      if (!btn) return;
      const act = btn.getAttribute('data-sg-act');
      if (act.startsWith('state:')) {
        prefs.forcedState = act.slice(6);
        savePrefs(prefs);
        if (prefs.forcedState !== 'auto') switchPose(prefs.forcedState);
      } else if (act === 'reset-pos') {
        prefs.offsetX = 0;
        prefs.offsetY = 0;
        savePrefs(prefs);
        applyMascotPosition();
        showToast('✦ 已归位!');
      } else if (act === 'ripple') {
        prefs.ripple = !prefs.ripple;
        savePrefs(prefs);
      } else if (act === 'meteors') {
        prefs.meteors = !prefs.meteors;
        savePrefs(prefs);
      } else if (act === 'hide') {
        unmountMascot();
        prefs.mascot = false;
      }
      closeContextMenu();
    });

    document.documentElement.appendChild(menu);
    const mw = menu.offsetWidth || 212;
    const mh = menu.offsetHeight || 320;
    menu.style.left = `${Math.max(8, Math.min(window.innerWidth - mw - 8, clientX - mw + 16))}px`;
    menu.style.top = `${Math.max(8, Math.min(window.innerHeight - mh - 8, clientY - mh - 6))}px`;
    mascot.menuEl = menu;
  }

  function applyMascotPosition() {
    if (!mascot.host) return;
    const sz = prefs.size;
    const baseRight = 10;
    const baseBottomOffset = Math.round(sz * 0.125);
    const deltaY = -(baseBottomOffset + prefs.offsetY);
    const bottomExpr = deltaY >= 0 ? `calc(100% + ${deltaY}px)` : `calc(100% - ${-deltaY}px)`;
    mascot.host.style.setProperty('right', `${baseRight - prefs.offsetX}px`, 'important');
    mascot.host.style.setProperty('bottom', bottomExpr, 'important');
  }

  function applyMascotSize() {
    if (!mascot.host || !mascot.canvas) return;
    const sz = prefs.size;
    const cw = sz + 26;
    const ch = sz + 34;
    mascot.host.style.width = `${cw}px`;
    mascot.host.style.height = `${ch}px`;
    applyMascotPosition();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    mascot.canvas.width = Math.round(cw * dpr);
    mascot.canvas.height = Math.round(ch * dpr);
    mascot.ctx = mascot.canvas.getContext('2d');
    if (mascot.ctx) mascot.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function switchPose(nextPose) {
    if (!POSE_KEYS.includes(nextPose) || nextPose === mascot.currentPose) return;
    mascot.prevPose = mascot.currentPose;
    mascot.currentPose = nextPose;
    mascot.blendStart = performance.now();
    mascot.ahogeV += 2.4;
    mascot.tailV += (Math.random() - 0.5) * 2.0;
    if (nextPose === 'happy') {
      mascot.jumpV = -70;
      mascot.squashV = 2.2;
    }
  }

  function isElementVisible(el) {
    if (!el || !el.isConnected) return false;
    if (el.closest('[hidden], [inert], [aria-hidden="true"], [data-visible="false"], .hidden')) return false;
    const rect = el.getBoundingClientRect();
    return rect.width > 120 && rect.height > 28;
  }

  function pickPrimaryComposerCard() {
    const cards = document.querySelectorAll('.surface-composer-card');
    let best = null;
    let bestScore = -1;
    for (const card of cards) {
      if (!isElementVisible(card)) continue;
      if (card.closest('.agy-floating-composer-pill, [data-testid="aux-pane-floating-composer"][data-mode="collapsed"]')) continue;
      const rect = card.getBoundingClientRect();
      const inConvo = card.closest('[data-testid="conversation-view"]') ? 1000 : 0;
      const inHome = card.closest('.agy-home') ? 500 : 0;
      const score = inConvo + inHome + rect.width;
      if (score > bestScore) {
        bestScore = score;
        best = card;
      }
    }
    return best;
  }

  function checkShouldTuck(card) {
    const box = card?.closest?.('[data-testid="agent-input-box"]') || card?.parentElement;
    if (!box) return false;
    if (box.getAttribute('data-ag-cs-crab-tucked') === '1') return true;
    const popup = box.querySelector('[role="listbox"], [role="menu"], [data-testid="slash-command-menu"], [data-testid="mention-menu"]');
    if (popup && isElementVisible(popup)) return true;
    return false;
  }

  // Detects whether the model is currently writing or editing a file (both English & zh-CN UI)
  function isModelEditingFiles(convo, now) {
    if (!convo) return false;
    // 1. Live loading / focus banner text (e.g. "Editing browser-bundle.js" / "正在编辑文件")
    const liveNodes = convo.querySelectorAll(
      '[data-testid="agent-loading"], [data-ag-cs-working-dots-host="1"]'
    );
    for (const node of liveNodes) {
      if (!node || !node.isConnected) continue;
      const txt = (node.textContent || '').trim().slice(0, 180);
      if (txt && FILE_EDIT_TOOL_RE.test(txt)) {
        mascot.fileEditTypingUntil = now + 2600;
        return true;
      }
    }
    // 2. Check the latest tool step / collapsible row at the very tail of the conversation
    const stepRows = convo.querySelectorAll(
      '[data-step-index], button[data-testid="tool-group-collapsible"]'
    );
    if (stepRows.length > 0) {
      const tailStart = Math.max(0, stepRows.length - 3);
      for (let i = stepRows.length - 1; i >= tailStart; i--) {
        const row = stepRows[i];
        const hasSpinner = Boolean(row.querySelector('svg.animate-spin, [data-testid="status-loading-spinner"], .ag-cs-working-dots'));
        const txt = (row.textContent || '').trim().slice(0, 200);
        if (txt && FILE_EDIT_TOOL_RE.test(txt)) {
          // Trigger immediately if actively spinning OR if a brand-new file-edit step just appeared!
          if (hasSpinner || stepRows.length > mascot.lastStepCount) {
            mascot.fileEditTypingUntil = now + 2800;
            mascot.lastStepCount = stepRows.length;
            return true;
          }
        }
      }
      mascot.lastStepCount = stepRows.length;
    }
    return now < mascot.fileEditTypingUntil;
  }

  function detectConversationState(card) {
    if (prefs.forcedState !== 'auto') return prefs.forcedState;
    const now = Date.now();
    if (now < mascot.happyUntil) return 'happy';

    const convo = card.closest('[data-testid="conversation-view"]');
    const inputBox = card.closest('[data-testid="agent-input-box"]');

    let isRunning = false;
    if (inputBox) {
      const stopBtn = inputBox.querySelector('button[data-testid="input-cancel-button"], button[data-testid="stop-button"]');
      if (stopBtn && !stopBtn.disabled && stopBtn.getAttribute('aria-disabled') !== 'true' && isElementVisible(stopBtn)) {
        isRunning = true;
      }
    }
    const loadingEl = convo?.querySelector('[data-testid="agent-loading"]');
    if (loadingEl && isElementVisible(loadingEl)) isRunning = true;

    if (mascot.wasRunning && !isRunning) {
      mascot.wasRunning = false;
      mascot.quietSince = now;
      mascot.happyUntil = now + 3400;
      return 'happy';
    }
    mascot.wasRunning = isRunning;

    if (convo) {
      const takeover = convo.querySelector('[data-ag-cs-takeover="1"], [data-testid="permission-card"], [data-testid="approval-card"]');
      if (takeover && isElementVisible(takeover)) {
        mascot.quietSince = now;
        return 'alert';
      }
    }

    if (isRunning) {
      mascot.quietSince = now;
      // Trigger 1: Model is writing / editing files -> typing!
      if (isModelEditingFiles(convo, now)) return 'typing';
      // Trigger 2: Model is actively streaming prose output -> typing!
      if (convo) {
        const responses = convo.querySelectorAll('[data-testid="agent-response"], [data-testid="planner-response-text"], .planner-response-text');
        const lastResp = responses.length > 0 ? responses[responses.length - 1] : null;
        const len = lastResp ? (lastResp.textContent || '').length : 0;
        if (len !== mascot.lastStreamLen) {
          mascot.lastStreamLen = len;
          mascot.lastStreamChangeAt = now;
        }
        if (now - mascot.lastStreamChangeAt < 1400 && len > 0) return 'typing';
      }
      return 'thinking';
    }

    // Trigger 3: User actively typing in composer -> typing!
    if (now < mascot.userTypingUntil) {
      mascot.quietSince = now;
      return 'typing';
    }
    if (now - mascot.quietSince >= 60000) return 'sleeping';
    return 'idle';
  }

  const POKE_LINES = ['✦ 贴贴!', '✦ 元气满满!', '✦ 交给我吧!', '✦ 星光充能!'];

  function mountMascotTo(card) {
    if (!mascot.host) {
      const host = document.createElement('div');
      host.className = MASCOT_CLASS;
      host.setAttribute('data-ag-no-i18n', '');
      host.setAttribute('aria-hidden', 'true');

      const canvas = document.createElement('canvas');
      const hit = document.createElement('div');
      hit.className = 'sg-hit-zone';
      hit.title = '按住拖动位置 · 左键戳戳互动 · 右键调大小/归位 · Ctrl+滚轮缩放';

      hit.addEventListener('pointerdown', (ev) => {
        if (ev.button !== 0) return;
        ev.stopPropagation();
        mascot.quietSince = Date.now();
        mascot.drag = {
          id: ev.pointerId,
          startX: ev.clientX,
          startY: ev.clientY,
          lastX: ev.clientX,
          lastY: ev.clientY,
          initOffX: prefs.offsetX,
          initOffY: prefs.offsetY,
          moved: false,
        };
        try { hit.setPointerCapture(ev.pointerId); } catch {}
      });

      hit.addEventListener('pointermove', (ev) => {
        const d = mascot.drag;
        if (!d || ev.pointerId !== d.id) return;
        const dx = ev.clientX - d.startX;
        const dy = ev.clientY - d.startY;
        if (!d.moved && Math.hypot(dx, dy) < 5) return;
        if (!d.moved) {
          d.moved = true;
          mascot.host?.setAttribute('data-sg-dragging', '1');
          mascot.squashV = 2.0;
          mascot.ahogeV = 3.2;
        }
        const vx = ev.clientX - d.lastX;
        d.lastX = ev.clientX;
        d.lastY = ev.clientY;
        // Gentle inertia sway while carrying her!
        mascot.ahogeV += Math.max(-1.6, Math.min(1.6, -vx * 0.14));
        mascot.tailV += Math.max(-1.4, Math.min(1.4, -vx * 0.12));

        // Clamp softly inside viewport so she can never be dragged off-screen
        let nextOffX = Math.round(d.initOffX + dx);
        let nextOffY = Math.round(d.initOffY + dy);
        if (mascot.anchor) {
          const ar = mascot.anchor.getBoundingClientRect();
          const sz = prefs.size;
          const minOffX = -(ar.right - sz * 0.65);
          const maxOffX = (window.innerWidth - ar.right) + sz * 0.35;
          const minOffY = -(ar.top - sz * 0.55);
          const maxOffY = (window.innerHeight - ar.top) - sz * 0.35;
          nextOffX = Math.max(Math.round(minOffX), Math.min(Math.round(maxOffX), nextOffX));
          nextOffY = Math.max(Math.round(minOffY), Math.min(Math.round(maxOffY), nextOffY));
        }
        prefs.offsetX = nextOffX;
        prefs.offsetY = nextOffY;
        applyMascotPosition();
      });

      const finishDrag = (ev, allowPoke) => {
        const d = mascot.drag;
        if (!d || ev.pointerId !== d.id) return;
        mascot.drag = null;
        try { if (hit.hasPointerCapture?.(ev.pointerId)) hit.releasePointerCapture(ev.pointerId); } catch {}
        mascot.host?.removeAttribute('data-sg-dragging');
        if (d.moved) {
          savePrefs(prefs);
          mascot.squashV = -2.2;
          mascot.ahogeV += 2.4;
          return;
        }
        if (!allowPoke) return;
        mascot.quietSince = Date.now();
        mascot.happyUntil = Date.now() + 2300;
        mascot.jumpV = -88;
        mascot.squashV = 2.6;
        mascot.ahogeV = 4.6;
        mascot.tailV = 3.2;
        showToast(POKE_LINES[Math.floor(Math.random() * POKE_LINES.length)]);
        switchPose('happy');
        spawnStarlightRipple(ev.clientX, ev.clientY, true);
      };
      hit.addEventListener('pointerup', (ev) => finishDrag(ev, true));
      hit.addEventListener('pointercancel', (ev) => finishDrag(ev, false));
      hit.addEventListener('lostpointercapture', (ev) => finishDrag(ev, false));

      // Ctrl + Wheel directly over mascot for quick smooth zooming
      hit.addEventListener('wheel', (ev) => {
        if (!ev.ctrlKey) return;
        ev.preventDefault();
        ev.stopPropagation();
        const step = ev.deltaY < 0 ? 6 : -6;
        setMascotSize(prefs.size + step, true);
      }, { passive: false });

      hit.addEventListener('contextmenu', (ev) => {
        ev.preventDefault();
        ev.stopPropagation();
        openContextMenu(ev.clientX, ev.clientY);
      });

      host.appendChild(canvas);
      host.appendChild(hit);
      mascot.host = host;
      mascot.canvas = canvas;
      mascot.hit = hit;
      applyMascotSize();
    }

    if (mascot.anchor && mascot.anchor !== card) {
      mascot.anchor.removeAttribute('data-sg-mascot-anchor');
    }
    card.setAttribute('data-sg-mascot-anchor', '1');
    if (mascot.host.parentElement !== card) {
      card.appendChild(mascot.host);
    }
    mascot.anchor = card;
  }

  function unmountMascot() {
    closeContextMenu();
    if (mascot.host && mascot.host.parentElement) mascot.host.remove();
    if (mascot.anchor) mascot.anchor.removeAttribute('data-sg-mascot-anchor');
    mascot.host = null;
    mascot.canvas = null;
    mascot.ctx = null;
    mascot.hit = null;
    mascot.anchor = null;
  }

  function syncMascotMount() {
    if (destroyed) return;
    syncLightThemeAttr();
    if (!prefs.mascot) {
      unmountMascot();
      return;
    }
    const card = pickPrimaryComposerCard();
    if (!card) {
      if (mascot.host && !mascot.host.isConnected) mascot.anchor = null;
      return;
    }
    mountMascotTo(card);
    mascot.host.setAttribute('data-sg-tucked', checkShouldTuck(card) ? '1' : '0');

    const desired = detectConversationState(card);
    if (desired !== mascot.currentPose) switchPose(desired);
  }

  function onPointerMove(ev) {
    if (!mascot.host || !mascot.host.isConnected) return;
    const rect = mascot.host.getBoundingClientRect();
    const cx = rect.left + rect.width * 0.5;
    mascot.lookTargetX = Math.max(-1, Math.min(1, (ev.clientX - cx) / 260));
  }
  window.addEventListener('pointermove', onPointerMove, { passive: true });
  cleanups.push(() => window.removeEventListener('pointermove', onPointerMove));

  function onComposerInput(ev) {
    const t = ev.target;
    if (t && typeof t.closest === 'function' && t.closest('[data-testid="agent-input-box"], .surface-composer-card')) {
      mascot.userTypingUntil = Date.now() + 2100;
      mascot.quietSince = Date.now();
      if (prefs.forcedState === 'auto' && mascot.currentPose !== 'typing' && Date.now() >= mascot.happyUntil) {
        switchPose('typing');
      }
    }
  }
  document.addEventListener('input', onComposerInput, { passive: true, capture: true });
  document.addEventListener('keydown', onComposerInput, { passive: true, capture: true });
  cleanups.push(() => {
    document.removeEventListener('input', onComposerInput, { capture: true });
    document.removeEventListener('keydown', onComposerInput, { capture: true });
  });

  // ── 6. 60fps Multi-Bone Skeletal Animation Loop ───────────────────────
  function tickMascot(now) {
    if (destroyed) return;
    mascot.rafId = requestAnimationFrame(tickMascot);
    if (document.hidden || !mascot.ctx || !mascot.host || !mascot.host.isConnected || !prefs.mascot) {
      mascot.lastFrameMs = now;
      return;
    }

    const dt = Math.min(0.05, Math.max(0.001, (now - mascot.lastFrameMs) * 0.001));
    mascot.lastFrameMs = now;
    const t = now * 0.001;
    const reduced = isReducedMotion();

    const cw = prefs.size + 26;
    const ch = prefs.size + 34;
    const ctx = mascot.ctx;
    ctx.clearRect(0, 0, cw, ch);

    const pose = mascot.currentPose;
    const isHappy = pose === 'happy';
    const isSleep = pose === 'sleeping';
    const isThinking = pose === 'thinking';
    const isAlert = pose === 'alert';

    mascot.lookX += ((isSleep || reduced ? 0 : mascot.lookTargetX) - mascot.lookX) * Math.min(1, dt * 6);

    if (now > mascot.nextBlinkAt) {
      mascot.nextBlinkAt = now + 2800 + Math.random() * 2600;
    }
    const blinkRem = mascot.nextBlinkAt - now;
    const blink = !reduced && blinkRem < 150 ? Math.sin((blinkRem / 150) * Math.PI) : 0;

    const hopSin = Math.max(0, Math.sin(t * 7.8));
    const targetJumpY = reduced ? 0 : isHappy ? -hopSin * 13 : isSleep ? 2.5 : 0;
    const targetSquash = reduced ? 0 : isHappy ? (hopSin > 0.25 ? 0.045 : -0.042) : 0;

    [mascot.jumpY, mascot.jumpV] = stepSpring(mascot.jumpY, mascot.jumpV, targetJumpY, 170, 17, dt);
    [mascot.squash, mascot.squashV] = stepSpring(mascot.squash, mascot.squashV, targetSquash, 180, 16, dt);
    [mascot.ahogeSpring, mascot.ahogeV] = stepSpring(mascot.ahogeSpring, mascot.ahogeV, -mascot.jumpV * 0.006, 95, 8.5, dt);
    [mascot.tailSpring, mascot.tailV] = stepSpring(mascot.tailSpring, mascot.tailV, 0, 70, 8.0, dt);

    const drawSize = prefs.size;
    const drawX = (cw - drawSize) * 0.5;
    const drawY = ch - drawSize - 2;

    ctx.save();
    ctx.fillStyle = 'rgba(77, 107, 254, 0.13)';
    ctx.beginPath();
    ctx.ellipse(cw * 0.5, ch - 8, drawSize * 0.23 * (1 - Math.min(0.24, Math.abs(mascot.jumpY) * 0.014)), 3.6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    const frameState = {
      t, reduced, blink,
      lookX: mascot.lookX,
      jumpY: mascot.jumpY,
      squash: mascot.squash,
      ahogeSpring: mascot.ahogeSpring,
      tailSpring: mascot.tailSpring,
    };

    const blendT = mascot.prevPose ? Math.min(1, (now - mascot.blendStart) / mascot.blendDur) : 1;
    const eased = blendT * blendT * (3 - 2 * blendT);
    if (mascot.prevPose && blendT < 1) {
      renderPoseRig(ctx, mascot.prevPose, drawX, drawY, drawSize, 1 - eased, frameState);
      renderPoseRig(ctx, pose, drawX, drawY, drawSize, eased, frameState);
    } else {
      mascot.prevPose = null;
      renderPoseRig(ctx, pose, drawX, drawY, drawSize, 1, frameState);
    }

    // Serene multi-color Gemini state badges
    if (!reduced) {
      if (isThinking) {
        const pulse = 0.52 + 0.42 * Math.sin(t * 1.9);
        const sx = drawX + 18;
        const sy = drawY + 20 + Math.sin(t * 1.6) * 2.5;
        drawGeminiStar(ctx, sx, sy, 7.6, pulse, '#4285F4', '#F5B324');
        drawGeminiStar(ctx, sx + 12, sy - 8, 3.8, 0.4 + 0.45 * Math.cos(t * 1.9), '#1EB89A');
      } else if (isHappy) {
        const p1 = (t * 1.1) % 1;
        drawGeminiStar(ctx, drawX + 14, drawY + 26 - p1 * 12, 5.4, Math.sin(Math.PI * p1) * 0.9, '#F5B324');
        drawGeminiStar(ctx, drawX + drawSize - 12, drawY + 22 - p1 * 12, 5.6, Math.sin(Math.PI * p1) * 0.9, '#F05482');
      } else if (isSleep) {
        const z1 = (t * 0.36) % 1;
        const z2 = (t * 0.36 + 0.5) % 1;
        ctx.save();
        ctx.font = '700 11.5px -apple-system, sans-serif';
        ctx.fillStyle = `rgba(66, 133, 244, ${Math.sin(Math.PI * z1) * 0.78})`;
        ctx.fillText('z', drawX + drawSize - 22 + z1 * 8, drawY + 34 - z1 * 16);
        ctx.font = '700 13.5px -apple-system, sans-serif';
        ctx.fillStyle = `rgba(30, 184, 154, ${Math.sin(Math.PI * z2) * 0.78})`;
        ctx.fillText('Z', drawX + drawSize - 14 + z2 * 10, drawY + 24 - z2 * 18);
        ctx.restore();
      } else if (isAlert) {
        const pulse = 0.48 + 0.48 * Math.sin(t * 2.6);
        drawGeminiStar(ctx, drawX + 16, drawY + 22, 6.8, pulse, '#F5B324', '#F05482');
      }
    }

    if (mascot.pokeToastAlpha > 0.02) {
      mascot.pokeToastAlpha = Math.max(0, mascot.pokeToastAlpha - dt * 0.85);
      ctx.save();
      ctx.globalAlpha = mascot.pokeToastAlpha;
      ctx.font = '600 11.5px -apple-system, BlinkMacSystemFont, sans-serif';
      ctx.fillStyle = '#4D6BFE';
      ctx.textAlign = 'center';
      ctx.fillText(mascot.pokeToast, cw * 0.5, 16 - (1 - mascot.pokeToastAlpha) * 9);
      ctx.restore();
    }
  }

  function onWindowRestore() {
    if (destroyed) return;
    resizeRipple();
    syncMascotMount();
    if (mascot.host && mascot.host.isConnected) applyMascotSize();
  }
  document.addEventListener('visibilitychange', onWindowRestore);
  window.addEventListener('focus', onWindowRestore, { passive: true });
  cleanups.push(() => {
    document.removeEventListener('visibilitychange', onWindowRestore);
    window.removeEventListener('focus', onWindowRestore);
  });

  syncMascotMount();
  mascot.syncTimer = setInterval(syncMascotMount, 650);
  mascot.rafId = requestAnimationFrame(tickMascot);
  cleanups.push(() => {
    if (mascot.syncTimer) clearInterval(mascot.syncTimer);
    if (mascot.rafId) cancelAnimationFrame(mascot.rafId);
    unmountMascot();
  });

  window.__starlightGeminiVersion = BUNDLE_VERSION;
  window.__starlightGeminiCleanup = function () {
    if (destroyed) return;
    destroyed = true;
    while (cleanups.length) {
      const fn = cleanups.pop();
      try { fn(); } catch {}
    }
    delete window.__starlightGeminiCleanup;
    delete window.__starlightGeminiVersion;
  };
})();
