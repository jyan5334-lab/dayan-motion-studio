(function () {
  'use strict';
  const DMS = window.DMS, C = DMS.components, E = DMS.ease, lerp = DMS.lerp, prog = DMS.prog, clamp = DMS.clamp;
  C['fx-math-branch-solver'] = {
    enter: 'fade',
    build(e, p) {
      e.classList.add('fx-mbs');
      e.innerHTML = `
        <div class="fx-mbs-hd">
          <div class="fx-mbs-ttl">AUTONOMOUS PROOF SEARCH</div>
          <div class="fx-mbs-st">TRYING PATH #1</div>
        </div>
        <canvas class="fx-mbs-svg" width="520" height="340"></canvas>
        <div class="fx-mbs-ft">
          <b>24h Persistent 数学攻坚成功率</b>
          <span class="fx-mbs-val">0.0%</span>
        </div>
      `;
      const cv = e.querySelector('canvas');
      return {
        st: e.querySelector('.fx-mbs-st'),
        cv, ctx: cv.getContext('2d'),
        val: e.querySelector('.fx-mbs-val'),
      };
    },
    update(e, lt, p, s) {
      const solveAt = p.solveAt != null ? p.solveAt : 5.2;
      const rate = p.rate != null ? p.rate : 78.5;
      const q1 = E.outCubic(prog(lt, 0.3, 1.2));
      const q2 = E.outCubic(prog(lt, 2.1, 1.2));
      const q3 = E.outCubic(prog(lt, 3.8, 1.3));
      const n1 = clamp(prog(lt, 1.0, 0.35));
      const n2 = clamp(prog(lt, 2.8, 0.35));
      const n3 = clamp(prog(lt, solveAt - 0.3, 0.4));

      const ctx = s.ctx, W = 520, H = 340;
      ctx.clearRect(0, 0, W, H);

      const drawCurve = (yEnd, q, color, w) => {
        if (q <= 0.01) return;
        ctx.save();
        ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineCap = 'round';
        ctx.beginPath();
        const steps = 28;
        for (let i = 0; i <= steps; i++) {
          const t = (i / steps) * q;
          const x = (1 - t) * (1 - t) * (1 - t) * 126 + 3 * (1 - t) * (1 - t) * t * 185 + 3 * (1 - t) * t * t * 195 + t * t * t * 246;
          const y = (1 - t) * (1 - t) * (1 - t) * 170 + 3 * (1 - t) * (1 - t) * t * 170 + 3 * (1 - t) * t * t * yEnd + t * t * t * yEnd;
          if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
        }
        ctx.stroke();
        ctx.restore();
      };
      drawCurve(66, q1, '#F87171', 4);
      drawCurve(170, q2, '#F87171', 4);
      drawCurve(274, q3, '#34D399', 5.5);

      // Root node
      ctx.fillStyle = '#1E293B'; ctx.strokeStyle = '#38BDF8'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.roundRect(12, 134, 120, 72, 14); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#FFFFFF'; ctx.font = 'bold 17px sans-serif'; ctx.textAlign = 'center';
      ctx.fillText('高难数学题', 72, 166);
      ctx.fillStyle = '#7DD3FC'; ctx.font = 'bold 13px monospace';
      ctx.fillText('FrontierMath', 72, 188);

      const drawBox = (y, alpha, bg, bd, t1, t2, c2) => {
        if (alpha <= 0.01) return;
        ctx.save(); ctx.globalAlpha = alpha;
        ctx.fillStyle = bg; ctx.strokeStyle = bd; ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.roundRect(246, y - 32, 260, 64, 12); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#FFFFFF'; ctx.font = 'bold 17px sans-serif'; ctx.textAlign = 'left';
        ctx.fillText(t1, 264, y - 4);
        ctx.fillStyle = c2; ctx.font = 'bold 14px sans-serif';
        ctx.fillText(t2, 264, y + 19);
        ctx.restore();
      };
      drawBox(66, n1, '#2A1215', '#F87171', '解法 A · 构造归纳', '✗ 死胡同 · 自动回溯', '#FCA5A5');
      drawBox(170, n2, '#2A1215', '#F87171', '解法 B · 概率估计', '✗ 无法收敛 · 切换思路', '#FCA5A5');
      drawBox(274, n3, '#064E3B', '#34D399', '解法 C · 谱分析变换', '✓ Q.E.D. 严谨证毕', '#6EE7B7');

      if (lt < 2.0) {
        s.st.className = 'fx-mbs-st'; s.st.textContent = 'PATH A · 死胡同回溯';
      } else if (lt < 3.7) {
        s.st.className = 'fx-mbs-st'; s.st.textContent = 'PATH B · 自动换解法';
      } else if (lt < solveAt) {
        s.st.className = 'fx-mbs-st'; s.st.textContent = 'PATH C · 持续死磕中';
      } else {
        s.st.className = 'fx-mbs-st ok'; s.st.textContent = '✓ Q.E.D. 解出';
      }
      const v = lerp(24.0, rate, E.outExpo(prog(lt, 0.6, solveAt)));
      s.val.textContent = v.toFixed(1) + '%';
    },
    sfx(p) {
      const sa = p.solveAt != null ? p.solveAt : 5.2;
      return [{ at: 1.1, kind: 'pop-soft', gain: 0.4 }, { at: 2.9, kind: 'pop-soft', gain: 0.4 }, { at: sa, kind: 'ding', gain: 0.75 }];
    }
  };
})();
