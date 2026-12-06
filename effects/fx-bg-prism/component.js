/* 电影级斜切棱镜光束（fx-bg-prism）
   高能开场背景：深邃暗夜底 + 多道斜切棱镜折射光束交错扫动 + 确定性悬浮微尘光斑 */
(function () {
  'use strict';
  const DMS = window.DMS, C = DMS.components, el = DMS.el;

  function drawPrism(cvs, t, p) {
    const w = cvs.clientWidth, h = cvs.clientHeight;
    if (!w || !h) return;
    if (cvs.width !== w || cvs.height !== h) {
      cvs.width = w;
      cvs.height = h;
    }
    const ctx = cvs.getContext('2d');
    const speed = p.speed == null ? 0.7 : p.speed;
    const v = t * speed;

    // 1. 电影暗夜深翠/曜石底色
    const bg = ctx.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, '#07141E');
    bg.addColorStop(0.5, '#0A0D1D');
    bg.addColorStop(1, '#120A1C');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // 2. 五道斜切棱镜体积光柱（叠加 screen / lighter 光泽）
    const beams = [
      { x0: 0.16, ang: -0.46, bw: 0.24, c: 'rgba(16, 185, 129, 0.34)', amp: 0.08, ph: 0.0 },
      { x0: 0.38, ang: -0.42, bw: 0.20, c: 'rgba(34, 211, 238, 0.38)', amp: 0.09, ph: 1.3 },
      { x0: 0.62, ang: -0.48, bw: 0.26, c: 'rgba(139, 92, 246, 0.36)', amp: 0.07, ph: 2.4 },
      { x0: 0.82, ang: -0.40, bw: 0.19, c: 'rgba(245, 158, 11, 0.30)', amp: 0.08, ph: 3.8 },
      { x0: 0.50, ang: 0.34,  bw: 0.16, c: 'rgba(56, 189, 248, 0.22)', amp: 0.10, ph: 5.1 }
    ];
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const len = Math.hypot(w, h) * 1.4;
    beams.forEach(b => {
      const bx = w * (b.x0 + Math.sin(v * 0.55 + b.ph) * b.amp);
      const bw = w * b.bw;
      ctx.save();
      ctx.translate(bx, h * 0.5);
      ctx.rotate(b.ang + Math.cos(v * 0.35 + b.ph) * 0.03);
      const g = ctx.createLinearGradient(-bw * 0.5, 0, bw * 0.5, 0);
      g.addColorStop(0, 'rgba(0,0,0,0)');
      g.addColorStop(0.32, b.c);
      g.addColorStop(0.5, 'rgba(255,255,255,0.22)');
      g.addColorStop(0.68, b.c);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g;
      ctx.fillRect(-bw * 0.5, -len * 0.5, bw, len);
      ctx.restore();
    });
    ctx.restore();

    // 3. 细锐棱镜折光边线
    ctx.save();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.10)';
    ctx.lineWidth = 1.2;
    for (let i = 0; i < 4; i++) {
      const ox = w * (0.15 + i * 0.23 + Math.sin(v * 0.4 + i) * 0.03);
      ctx.beginPath();
      ctx.moveTo(ox - h * 0.35, 0);
      ctx.lineTo(ox + h * 0.35, h);
      ctx.stroke();
    }
    ctx.restore();

    // 4. 确定性悬浮微尘光斑
    for (let i = 0; i < 24; i++) {
      const fx = ((i * 0.371 + v * 0.025 * (i % 2 === 0 ? 1 : -1)) % 1 + 1) % 1;
      const fy = ((i * 0.619 - v * 0.032) % 1 + 1) % 1;
      const pulse = 0.35 + 0.65 * Math.sin(v * 1.8 + i * 1.1);
      const r = (1.4 + (i % 4) * 1.1) * (Math.min(w, h) / 1080);
      ctx.beginPath();
      ctx.arc(fx * w, fy * h, r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(226, 248, 255, ${(0.18 + 0.42 * pulse).toFixed(3)})`;
      ctx.fill();
    }
  }

  C['fx-bg-prism'] = {
    enter: 'none',
    enterSfx: null,
    build(e, p) {
      e.classList.add('fx-bg-prism');
      const cvs = el('canvas', 'bp-cvs', '', e);
      el('div', 'bp-grain', '', e);
      const scrim = el('div', 'bp-scrim', '', e);
      scrim.style.opacity = p.dim == null ? 0.32 : p.dim;
      return { cvs };
    },
    update(e, lt, p, s, L, t) {
      drawPrism(s.cvs, t == null ? lt : t, p);
    }
  };
})();
