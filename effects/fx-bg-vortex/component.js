/* 赛博霓虹透视隧道（fx-bg-vortex）
   高能开场背景：多层电光青/品红透视框从消失点高速向镜头扑面推进 + 放射速度星线 + 中心聚光压暗 */
(function () {
  'use strict';
  const DMS = window.DMS, C = DMS.components, el = DMS.el;

  function drawVortex(cvs, t, p) {
    const w = cvs.clientWidth, h = cvs.clientHeight;
    if (!w || !h) return;
    if (cvs.width !== w || cvs.height !== h) {
      cvs.width = w;
      cvs.height = h;
    }
    const ctx = cvs.getContext('2d');
    const cx = w * 0.5, cy = h * 0.48;
    const c1 = p.c1 || '#25F4EE';
    const c2 = p.c2 || '#FF2E93';
    const speed = p.speed == null ? 0.55 : p.speed;

    // 1. 深邃赛博渐变底
    const bg = ctx.createRadialGradient(cx, cy, Math.min(w, h) * 0.04, cx, cy, Math.max(w, h) * 0.85);
    bg.addColorStop(0, '#1B1142');
    bg.addColorStop(0.52, '#0B0A22');
    bg.addColorStop(1, '#040510');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // 2. 四角透视导轨射线
    ctx.save();
    ctx.strokeStyle = 'rgba(37, 244, 238, 0.16)';
    ctx.lineWidth = Math.max(1, Math.min(w, h) * 0.0018);
    const rays = 12;
    const diag = Math.hypot(w, h) * 0.65;
    for (let i = 0; i < rays; i++) {
      const ang = (i / rays) * Math.PI * 2 + Math.sin(t * 0.3) * 0.04;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(ang) * 14, cy + Math.sin(ang) * 14);
      ctx.lineTo(cx + Math.cos(ang) * diag, cy + Math.sin(ang) * diag);
      ctx.stroke();
    }
    ctx.restore();

    // 3. 11 层指数放大透视霓虹矩形环（扑面推进感）
    const rings = 11;
    const baseW = w * 0.11, baseH = h * 0.11;
    for (let i = 0; i < rings; i++) {
      const phase = ((t * speed + i / rings) % 1);
      const scale = Math.pow(phase, 2.35) * 12.5 + 0.25;
      const rw = baseW * scale;
      const rh = baseH * scale;
      const alpha = Math.sin(Math.min(1, phase) * Math.PI) * (0.25 + 0.65 * phase);
      if (alpha < 0.02) continue;

      const isC1 = i % 2 === 0;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(Math.sin(t * 0.55 + phase * 1.4) * 0.045);
      ctx.globalAlpha = Math.min(0.92, alpha);
      ctx.strokeStyle = isC1 ? c1 : c2;
      ctx.lineWidth = Math.max(1.2, (1.2 + phase * 3.8) * (Math.min(w, h) / 1080));
      ctx.shadowColor = isC1 ? c1 : c2;
      ctx.shadowBlur = 12 * phase;
      const r = Math.min(rw, rh) * 0.08;
      ctx.beginPath();
      ctx.roundRect(-rw / 2, -rh / 2, rw, rh, r);
      ctx.stroke();
      ctx.restore();
    }

    // 4. 确定性高速放射星线
    const stars = 28;
    for (let i = 0; i < stars; i++) {
      const ang = (i * 2.399963) % (Math.PI * 2);
      const ph = ((t * speed * 1.35 + (i * 0.173) % 1) % 1);
      const r0 = Math.pow(ph, 2.1) * diag * 0.88 + 18;
      const r1 = r0 + (18 + ph * 68) * (Math.min(w, h) / 1080);
      const a = Math.sin(ph * Math.PI) * 0.62;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(ang) * r0, cy + Math.sin(ang) * r0);
      ctx.lineTo(cx + Math.cos(ang) * r1, cy + Math.sin(ang) * r1);
      ctx.strokeStyle = i % 3 === 0 ? `rgba(255,46,147,${a.toFixed(3)})` : `rgba(180,250,255,${a.toFixed(3)})`;
      ctx.lineWidth = Math.max(1, 2.0 * ph);
      ctx.stroke();
    }
  }

  C['fx-bg-vortex'] = {
    enter: 'none',
    enterSfx: null,
    build(e, p) {
      e.classList.add('fx-bg-vortex');
      const cvs = el('canvas', 'bv-cvs', '', e);
      const scrim = el('div', 'bv-scrim', '', e);
      scrim.style.opacity = p.dim == null ? 0.42 : p.dim;
      return { cvs };
    },
    update(e, lt, p, s, L, t) {
      drawVortex(s.cvs, t == null ? lt : t, p);
    }
  };
})();
