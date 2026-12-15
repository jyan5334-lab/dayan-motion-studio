(function () {
  'use strict';
  const DMS = window.DMS, C = DMS.components, E = DMS.ease, prog = DMS.prog, clamp = DMS.clamp;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  C['fx-human-ai-loop'] = {
    enter: 'none',
    build(el, p) {
      el.classList.add('fx-human-ai-loop');
      el.innerHTML = `
        <div class="hl-root" data-edit="hl-root">
          <div class="hl-head" data-edit="hl-head">
            <span class="hl-title" data-edit="hl-title">${esc(p.title || '人机双循环 · 校验与进化')}</span>
            <span class="hl-badge" data-edit="hl-badge">DUAL LOOP ACTIVE</span>
          </div>
          <div class="hl-stage" data-edit="hl-stage">
            <canvas class="hl-cv" data-attach="hl-stage"></canvas>
          </div>
          <div class="hl-foot" data-edit="hl-foot">
            <span class="hl-sub" data-edit="hl-sub">${esc(p.foot || '清晰引导 → 校验踢掉幻觉 → 吸收长处反哺自身')}</span>
          </div>
        </div>
      `;
      return { stage: el.querySelector('.hl-stage'), cv: el.querySelector('.hl-cv') };
    },
    update(el, lt, p, s) {
      const box = s.stage, cv = s.cv;
      if (!box || !cv) return;
      const W = Math.max(220, Math.round(box.clientWidth));
      const H = Math.max(140, Math.round(box.clientHeight));
      if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
      const ctx = cv.getContext('2d');
      ctx.clearRect(0, 0, W, H);

      const inP = E.outCubic(prog(lt, 0, 0.55));
      const hx = W * 0.20, ax = W * 0.80, cy = H * 0.50;
      const nr = Math.min(W * 0.11, H * 0.24) * inP;

      // 上轨：人脑 -> AI（清晰引导流）
      ctx.beginPath();
      ctx.moveTo(hx + nr, cy - nr * 0.35);
      ctx.quadraticCurveTo(W * 0.50, H * 0.10, ax - nr, cy - nr * 0.35);
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.65)';
      ctx.lineWidth = 3.2; ctx.stroke();

      // 下轨：AI -> 人脑（校验提纯回流）
      ctx.beginPath();
      ctx.moveTo(ax - nr, cy + nr * 0.35);
      ctx.quadraticCurveTo(W * 0.50, H * 0.90, hx + nr, cy + nr * 0.35);
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.70)';
      ctx.lineWidth = 3.2; ctx.stroke();

      // 中央「校验闸门」（拦截踢出幻觉）
      const gx = W * 0.50, gy = H * 0.74;
      ctx.save();
      ctx.fillStyle = 'rgba(15, 23, 42, 0.94)';
      ctx.strokeStyle = '#34D399'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.roundRect(gx - 56, gy - 18, 112, 36, 18); ctx.fill(); ctx.stroke();
      ctx.font = `800 ${Math.max(11, Math.round(H * 0.052))}px "Microsoft YaHei", sans-serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillStyle = '#A7F3D0';
      ctx.fillText('校验闸门 ✓', gx, gy);
      ctx.restore();

      // 上轨流动引导光粒（蓝）
      for (let i = 0; i < 4; i++) {
        const t = (lt * 0.65 + i * 0.25) % 1;
        const mt = 1 - t;
        const px = mt*mt*(hx+nr) + 2*mt*t*(W*0.50) + t*t*(ax-nr);
        const py = mt*mt*(cy-nr*0.35) + 2*mt*t*(H*0.10) + t*t*(cy-nr*0.35);
        ctx.beginPath(); ctx.arc(px, py, 5, 0, Math.PI * 2);
        ctx.fillStyle = '#38BDF8'; ctx.fill();
      }

      // 下轨回流金色洞察光粒（金）
      for (let i = 0; i < 4; i++) {
        const t = (lt * 0.65 + i * 0.25 + 0.12) % 1;
        const mt = 1 - t;
        const px = mt*mt*(ax-nr) + 2*mt*t*(W*0.50) + t*t*(hx+nr);
        const py = mt*mt*(cy+nr*0.35) + 2*mt*t*(H*0.90) + t*t*(cy+nr*0.35);
        ctx.beginPath(); ctx.arc(px, py, 5.2, 0, Math.PI * 2);
        ctx.fillStyle = '#FBBF24'; ctx.fill();
      }

      // 红色「幻觉」气泡从 AI 飞出 -> 撞上校验闸门被弹出粉碎！
      const hCycle = (lt * 0.55) % 1;
      if (hCycle < 0.52) {
        const k = hCycle / 0.52;
        const bx = (ax - nr) + (gx - (ax - nr)) * k;
        const by = (cy + nr * 0.25) + (gy - (cy + nr * 0.25)) * k - Math.sin(k * Math.PI) * 14;
        ctx.beginPath(); ctx.arc(bx, by, 13, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(239, 68, 68, 0.85)'; ctx.fill();
        ctx.font = '800 10px "Microsoft YaHei", sans-serif'; ctx.fillStyle = '#FFFFFF';
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText('幻觉', bx, by);
      } else {
        // 撞碎火花向下踢出
        const k = (hCycle - 0.52) / 0.48;
        for (let sIdx = 0; sIdx < 6; sIdx++) {
          const ang = (sIdx / 6) * Math.PI * 2 + 0.3;
          const sx = gx + Math.cos(ang) * (10 + k * 36);
          const sy = gy + 20 + Math.sin(ang) * (8 + k * 24) + k * 18;
          ctx.beginPath(); ctx.arc(sx, sy, Math.max(1.5, 4 * (1 - k)), 0, Math.PI * 2);
          ctx.fillStyle = `rgba(248, 113, 113, ${(1 - k).toFixed(2)})`; ctx.fill();
        }
      }

      // 轨道标签
      ctx.font = `800 ${Math.max(12, Math.round(H * 0.056))}px "Microsoft YaHei", sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillStyle = '#7DD3FC';
      ctx.fillText('清晰交互引导 →', W * 0.50, H * 0.14);
      ctx.fillStyle = '#FDE68A';
      ctx.fillText('← 吸收长处 · 反向进化', W * 0.50, H * 0.94);

      // 左右两大核心球（人脑 / AI）
      const drawCore = (x, label, sub, stroke, bg) => {
        ctx.beginPath(); ctx.arc(x, cy, Math.max(14, nr), 0, Math.PI * 2);
        ctx.fillStyle = bg; ctx.fill();
        ctx.strokeStyle = stroke; ctx.lineWidth = 2.8; ctx.stroke();
        ctx.font = `900 ${Math.max(14, Math.round(nr * 0.48))}px "Microsoft YaHei", sans-serif`;
        ctx.fillStyle = '#FFFFFF'; ctx.fillText(label, x, cy - nr * 0.16);
        ctx.font = `700 ${Math.max(10, Math.round(nr * 0.28))}px "Microsoft YaHei", sans-serif`;
        ctx.fillStyle = '#CBD5E1'; ctx.fillText(sub, x, cy + nr * 0.28);
      };
      drawCore(hx, '人脑', '主权 · 校验', '#38BDF8', 'rgba(14, 116, 144, 0.32)');
      drawCore(ax, 'AI 引擎', '算力 · 拓展', '#FBBF24', 'rgba(180, 83, 9, 0.30)');
    },
    sfx() {
      return [
        { at: 0.15, kind: 'swoosh-in', gain: 0.32 },
        { at: 1.05, kind: 'pop', gain: 0.26 },
        { at: 1.85, kind: 'ding', gain: 0.34 }
      ];
    }
  };
})();
