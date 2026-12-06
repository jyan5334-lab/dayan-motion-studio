/* 暗红警戒雷达冲击波（fx-bg-radar）
   高能开场背景：战术暗黑底 + 同心雷达刻度环 + 动态红橙扫描扇叶 + 扩散脉冲冲击波 */
(function () {
  'use strict';
  const DMS = window.DMS, C = DMS.components, el = DMS.el;

  function drawRadar(cvs, t, p) {
    const w = cvs.clientWidth, h = cvs.clientHeight;
    if (!w || !h) return;
    if (cvs.width !== w || cvs.height !== h) {
      cvs.width = w;
      cvs.height = h;
    }
    const ctx = cvs.getContext('2d');
    const cx = w * 0.5, cy = h * 0.48;
    const maxR = Math.hypot(w, h) * 0.56;
    const speed = p.speed == null ? 0.85 : p.speed;

    // 1. 深红黑战术指挥底色
    const bg = ctx.createRadialGradient(cx, cy, maxR * 0.03, cx, cy, maxR);
    bg.addColorStop(0, '#3B0915');
    bg.addColorStop(0.45, '#19050B');
    bg.addColorStop(1, '#070306');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);

    // 2. 十字瞄准基线与细微网格
    ctx.save();
    ctx.strokeStyle = 'rgba(254, 44, 85, 0.14)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(0, cy); ctx.lineTo(w, cy);
    ctx.moveTo(cx, 0); ctx.lineTo(cx, h);
    ctx.stroke();

    // 静态刻度同心环
    for (let i = 1; i <= 5; i++) {
      const r = maxR * (i / 5.2);
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.strokeStyle = i % 2 === 0 ? 'rgba(254, 44, 85, 0.22)' : 'rgba(245, 158, 11, 0.14)';
      ctx.setLineDash(i === 3 ? [8, 8] : []);
      ctx.stroke();
    }
    ctx.setLineDash([]);
    ctx.restore();

    // 3. 动态旋转扫描扇叶（分层半透明模拟锥形余辉）
    const baseAng = t * speed * 1.15 - Math.PI * 0.5;
    const steps = 18;
    const arcSpan = 0.72;
    for (let i = 0; i < steps; i++) {
      const k = i / steps;
      const a0 = baseAng - arcSpan * (1 - k);
      const a1 = baseAng - arcSpan * (1 - (i + 1) / steps);
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, maxR * 0.92, a0, a1);
      ctx.closePath();
      ctx.fillStyle = `rgba(254, 44, 85, ${(0.015 + k * k * 0.24).toFixed(3)})`;
      ctx.fill();
    }
    // 扫描前缘亮线
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(baseAng) * maxR * 0.92, cy + Math.sin(baseAng) * maxR * 0.92);
    ctx.strokeStyle = 'rgba(255, 130, 150, 0.82)';
    ctx.lineWidth = Math.max(1.8, Math.min(w, h) * 0.0024);
    ctx.stroke();

    // 4. 3 道持续向外扩散的警戒脉冲冲击波
    for (let i = 0; i < 3; i++) {
      const ph = ((t * 0.45 + i / 3) % 1);
      const r = ph * maxR * 0.96 + 20;
      const a = Math.sin(ph * Math.PI) * 0.65;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.strokeStyle = i === 1 ? `rgba(251, 191, 36, ${(a * 0.7).toFixed(3)})` : `rgba(254, 44, 85, ${a.toFixed(3)})`;
      ctx.lineWidth = Math.max(1.6, (4.2 * (1 - ph * 0.5)) * (Math.min(w, h) / 1080));
      ctx.stroke();
    }

    // 5. 确定性告警目标闪烁点
    const blips = [
      { a: 0.7, r: 0.34 }, { a: 2.2, r: 0.48 }, { a: 3.9, r: 0.39 }, { a: 5.3, r: 0.56 }
    ];
    blips.forEach((b, idx) => {
      const pulse = 0.5 + 0.5 * Math.sin(t * 4.2 + idx * 1.7);
      const bx = cx + Math.cos(b.a) * maxR * b.r;
      const by = cy + Math.sin(b.a) * maxR * b.r;
      ctx.beginPath();
      ctx.arc(bx, by, 4 + pulse * 3, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 194, 75, ${(0.35 + 0.55 * pulse).toFixed(3)})`;
      ctx.fill();
    });
  }

  C['fx-bg-radar'] = {
    enter: 'none',
    enterSfx: null,
    build(e, p) {
      e.classList.add('fx-bg-radar');
      const cvs = el('canvas', 'br-cvs', '', e);
      el('div', 'br-haz br-top', '', e);
      el('div', 'br-haz br-bot', '', e);
      const scrim = el('div', 'br-scrim', '', e);
      scrim.style.opacity = p.dim == null ? 0.36 : p.dim;
      return { cvs };
    },
    update(e, lt, p, s, L, t) {
      drawRadar(s.cvs, t == null ? lt : t, p);
    }
  };
})();
