(function () {
  'use strict';
  const DMS = window.DMS, C = DMS.components, E = DMS.ease, prog = DMS.prog, clamp = DMS.clamp;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  C['fx-digital-tribute'] = {
    enter: 'none',
    build(el, p) {
      el.classList.add('fx-digital-tribute');
      el.innerHTML = `
        <div class="dt-root" data-edit="dt-root">
          <div class="dt-stage" data-edit="dt-stage">
            <canvas class="dt-cv" data-attach="dt-stage"></canvas>
          </div>
          <div class="dt-text" data-edit="dt-text">
            <div class="dt-title" data-edit="dt-title">${esc(p.title || '荣耀永远属于创造它的普通劳动者')}</div>
            <div class="dt-sub" data-edit="dt-sub">${esc(p.sub || '庞大的数字世界 · 终究由人类亲手缔造')}</div>
          </div>
        </div>
      `;
      return {
        stage: el.querySelector('.dt-stage'),
        cv: el.querySelector('.dt-cv'),
        title: el.querySelector('.dt-title'),
        sub: el.querySelector('.dt-sub'),
      };
    },
    update(el, lt, p, s) {
      const box = s.stage, cv = s.cv;
      if (!box || !cv) return;
      const W = Math.max(220, Math.round(box.clientWidth));
      const H = Math.max(120, Math.round(box.clientHeight));
      if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
      const ctx = cv.getContext('2d');
      ctx.clearRect(0, 0, W, H);

      const cx = W * 0.50, cy = H * 0.50;
      const R = Math.min(W * 0.24, H * 0.42);
      const gather = E.outExpo(prog(lt, 0, 1.35));
      const rotY = lt * 0.45;

      // 球心暖金光晕
      const glow = ctx.createRadialGradient(cx, cy, R * 0.1, cx, cy, R * 1.65);
      glow.addColorStop(0, 'rgba(251, 191, 36, 0.24)');
      glow.addColorStop(0.55, 'rgba(56, 189, 248, 0.10)');
      glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath(); ctx.arc(cx, cy, R * 1.65, 0, Math.PI * 2); ctx.fill();

      // 3D 球面斐波那契点阵：从四周星尘汇聚编织成旋转数字地球
      const N = 140;
      const golden = Math.PI * (3 - Math.sqrt(5));
      for (let i = 0; i < N; i++) {
        const y0 = 1 - (i / (N - 1)) * 2;
        const rad = Math.sqrt(Math.max(0, 1 - y0 * y0));
        const theta = golden * i + rotY;
        const x3 = Math.cos(theta) * rad;
        const z3 = Math.sin(theta) * rad;

        // 汇聚起点（四周飘散微光）
        const ox = Math.sin(i * 19.7) * W * 0.48;
        const oy = Math.cos(i * 31.3) * H * 0.48;
        const px = cx + ox * (1 - gather) + x3 * R * gather;
        const py = cy + oy * (1 - gather) + y0 * R * gather;

        const depth = (z3 + 1) * 0.5;
        const r = 1.6 + depth * 2.6;
        ctx.beginPath(); ctx.arc(px, py, r, 0, Math.PI * 2);
        ctx.fillStyle = i % 3 === 0
          ? `rgba(253, 230, 138, ${(0.28 + depth * 0.72).toFixed(2)})`
          : `rgba(56, 189, 248, ${(0.22 + depth * 0.68).toFixed(2)})`;
        ctx.fill();
      }

      // 外围轨道微光环
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(-0.18 + Math.sin(lt * 0.5) * 0.04);
      ctx.beginPath(); ctx.ellipse(0, 0, R * 1.38 * gather, R * 0.36 * gather, 0, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.45)'; ctx.lineWidth = 1.6; ctx.stroke();
      ctx.restore();

      const tP = E.outCubic(prog(lt, 0.55, 0.6));
      const sP = E.outCubic(prog(lt, 0.95, 0.55));
      if (s.title) {
        s.title.style.opacity = tP.toFixed(3);
        s.title.style.transform = `translate3d(0, ${((1 - tP) * 14).toFixed(1)}px, 0)`;
      }
      if (s.sub) {
        s.sub.style.opacity = sP.toFixed(3);
      }
    },
    sfx() {
      return [
        { at: 0.1, kind: 'air', gain: 0.34 },
        { at: 0.95, kind: 'ding', gain: 0.32 }
      ];
    }
  };
})();
