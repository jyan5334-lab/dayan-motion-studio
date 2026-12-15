(function () {
  'use strict';
  const DMS = window.DMS, C = DMS.components, E = DMS.ease, prog = DMS.prog, clamp = DMS.clamp;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  function drawGear(ctx, cx, cy, r, teeth, rot, fill, stroke) {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(rot);
    ctx.beginPath();
    const step = (Math.PI * 2) / teeth;
    for (let i = 0; i < teeth; i++) {
      const a0 = i * step;
      const a1 = a0 + step * 0.25;
      const a2 = a0 + step * 0.5;
      const a3 = a0 + step * 0.75;
      const rIn = r * 0.80, rOut = r * 1.02;
      if (i === 0) ctx.moveTo(Math.cos(a0) * rIn, Math.sin(a0) * rIn);
      ctx.lineTo(Math.cos(a1) * rOut, Math.sin(a1) * rOut);
      ctx.lineTo(Math.cos(a2) * rOut, Math.sin(a2) * rOut);
      ctx.lineTo(Math.cos(a3) * rIn, Math.sin(a3) * rIn);
    }
    ctx.closePath();
    ctx.fillStyle = fill; ctx.fill();
    ctx.strokeStyle = stroke; ctx.lineWidth = 2.2; ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, r * 0.34, 0, Math.PI * 2);
    ctx.fillStyle = '#0B0F19'; ctx.fill(); ctx.stroke();
    ctx.restore();
  }

  C['fx-crutch-vs-engine'] = {
    enter: 'none',
    build(el, p) {
      el.classList.add('fx-crutch-vs-engine');
      el.innerHTML = `
        <div class="ce-root" data-edit="ce-root">
          <div class="ce-head" data-edit="ce-head">
            <span class="ce-title" data-edit="ce-title">${esc(p.title || '拒绝思维拐杖 · 跑出良性循环')}</span>
          </div>
          <div class="ce-stage" data-edit="ce-stage">
            <canvas class="ce-cv" data-attach="ce-stage"></canvas>
          </div>
          <div class="ce-foot">
            <span class="ce-tag ce-bad" data-edit="ce-left">${esc(p.leftTitle || '✗ 思维拐杖 · 能力退化')}</span>
            <span class="ce-tag ce-good" data-edit="ce-right">${esc(p.rightTitle || '✓ 辅助引擎 · 良性循环')}</span>
          </div>
        </div>
      `;
      return { stage: el.querySelector('.ce-stage'), cv: el.querySelector('.ce-cv') };
    },
    update(el, lt, p, s) {
      const box = s.stage, cv = s.cv;
      if (!box || !cv) return;
      const W = Math.max(220, Math.round(box.clientWidth));
      const H = Math.max(140, Math.round(box.clientHeight));
      if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
      const ctx = cv.getContext('2d');
      ctx.clearRect(0, 0, W, H);

      const inL = E.outCubic(prog(lt, 0.08, 0.55));
      const inR = E.outCubic(prog(lt, 0.55, 0.65));

      // 左半：具象化失衡裂纹医用双柱拐杖 + 警示裂痕闪电
      const lx = W * 0.25, ly = H * 0.50;
      const tilt = 0.22 + Math.sin(lt * 1.8) * 0.035;
      const ch = Math.min(W * 0.22, H * 0.34);
      ctx.save();
      ctx.globalAlpha = inL;
      ctx.translate(lx, ly);
      ctx.rotate(tilt);
      // 柔和警示光晕环
      ctx.strokeStyle = 'rgba(239, 68, 68, 0.32)';
      ctx.lineWidth = 2.2;
      ctx.setLineDash([7, 5]);
      ctx.beginPath(); ctx.arc(0, 0, ch * 1.25, 0, Math.PI * 2); ctx.stroke();
      ctx.setLineDash([]);
      // 弧形腋托（厚实红橙胶囊）
      ctx.strokeStyle = '#F87171';
      ctx.lineWidth = Math.max(8, H * 0.036);
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-ch * 0.42, -ch * 0.86);
      ctx.quadraticCurveTo(0, -ch * 0.98, ch * 0.42, -ch * 0.86);
      ctx.stroke();
      // 双侧支架汇聚到单腿（在中部裂断）
      ctx.strokeStyle = '#EF4444';
      ctx.lineWidth = Math.max(4, H * 0.018);
      ctx.beginPath();
      ctx.moveTo(-ch * 0.30, -ch * 0.84); ctx.lineTo(-ch * 0.10, -ch * 0.05);
      ctx.moveTo(ch * 0.30, -ch * 0.84); ctx.lineTo(ch * 0.10, -ch * 0.05);
      // 握把横杆
      ctx.moveTo(-ch * 0.21, -ch * 0.36); ctx.lineTo(ch * 0.21, -ch * 0.36);
      ctx.stroke();
      // 断裂下半截杖身 + 防滑底垫
      ctx.beginPath();
      ctx.moveTo(ch * 0.04, ch * 0.16); ctx.lineTo(ch * 0.08, ch * 0.86);
      ctx.moveTo(-ch * 0.04, ch * 0.88); ctx.lineTo(ch * 0.20, ch * 0.88);
      ctx.stroke();
      // 中部断裂亮黄闪电裂纹
      ctx.strokeStyle = '#FDE68A';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(-ch * 0.18, ch * 0.02);
      ctx.lineTo(-ch * 0.02, ch * 0.08);
      ctx.lineTo(ch * 0.04, ch * 0.00);
      ctx.lineTo(ch * 0.20, ch * 0.10);
      ctx.stroke();
      ctx.restore();

      // 中间分隔 VS 柔光
      ctx.strokeStyle = 'rgba(255,255,255,0.14)';
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(W * 0.5, H * 0.12); ctx.lineTo(W * 0.5, H * 0.88); ctx.stroke();

      // 右半：人脑主齿轮 + AI 引擎齿轮精准咬合高速旋转 + 外扩能量环
      const rx = W * 0.74, ry = H * 0.50;
      const rMain = Math.min(W * 0.11, H * 0.26) * inR;
      const rSub = rMain * 0.66;
      const gx1 = rx - rMain * 0.62, gy1 = ry + rMain * 0.12;
      const gx2 = gx1 + (rMain + rSub) * 0.90, gy2 = gy1 - rMain * 0.34;

      ctx.save();
      ctx.globalAlpha = inR;
      // 外扩良性循环轨道光环
      const pulse = (lt * 0.8) % 1;
      ctx.beginPath();
      ctx.arc(rx, ry, rMain * (1.45 + pulse * 0.55), 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(52, 211, 153, ${(0.55 * (1 - pulse)).toFixed(2)})`;
      ctx.lineWidth = 2.4;
      ctx.stroke();

      drawGear(ctx, gx1, gy1, Math.max(8, rMain), 10, lt * 1.1, 'rgba(56, 189, 248, 0.25)', '#38BDF8');
      drawGear(ctx, gx2, gy2, Math.max(6, rSub), 7, -lt * (1.1 * 10 / 7) + 0.3, 'rgba(245, 158, 11, 0.30)', '#FBBF24');

      ctx.font = `900 ${Math.max(12, Math.round(H * 0.07))}px "Microsoft YaHei", sans-serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillStyle = '#FFFFFF';
      ctx.fillText('人', gx1, gy1);
      ctx.fillStyle = '#FDE68A';
      ctx.fillText('AI', gx2, gy2);
      ctx.restore();
    },
    sfx() {
      return [
        { at: 0.12, kind: 'thud', gain: 0.28 },
        { at: 0.62, kind: 'ding', gain: 0.34 }
      ];
    }
  };
})();
