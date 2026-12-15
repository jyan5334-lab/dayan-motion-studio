(function () {
  'use strict';
  const DMS = window.DMS, C = DMS.components, E = DMS.ease, prog = DMS.prog, clamp = DMS.clamp;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  const DEF_MODELS = [
    { name: 'DeepSeek', color: '#38BDF8' },
    { name: '腾讯混元', color: '#34D399' },
    { name: '豆包工作', color: '#60A5FA' },
    { name: 'Claude',   color: '#F59E0B' },
    { name: 'Codex',    color: '#10B981' },
    { name: 'Grok Bot', color: '#E2E8F0' },
    { name: 'Antigravity', color: '#A78BFA' }
  ];

  C['fx-prompt-dispatch'] = {
    enter: 'none',
    build(el, p) {
      el.classList.add('fx-prompt-dispatch');
      const models = Array.isArray(p.models) && p.models.length ? p.models.slice(0, 7) : DEF_MODELS;
      el.innerHTML = `
        <div class="pd-root" data-edit="pd-root">
          <div class="pd-head" data-edit="pd-head">
            <span class="pd-prompt" data-edit="pd-prompt">「${esc(p.prompt || 'AI 时代，人该何去何从？')}」</span>
            <span class="pd-meta" data-edit="pd-meta">6 大主流平台 · 7 个主力模型同题实测</span>
          </div>
          <div class="pd-stage" data-edit="pd-stage">
            <canvas class="pd-cv" data-attach="pd-stage"></canvas>
          </div>
          <div class="pd-foot" data-edit="pd-foot">
            <span class="pd-concl" data-edit="pd-concl">${esc(p.conclusion || '性格逻辑迥异 · 底层结论惊人一致')}</span>
          </div>
        </div>
      `;
      return { stage: el.querySelector('.pd-stage'), cv: el.querySelector('.pd-cv'), concl: el.querySelector('.pd-concl'), models };
    },
    update(el, lt, p, s) {
      const box = s.stage, cv = s.cv;
      if (!box || !cv) return;
      const W = Math.max(220, Math.round(box.clientWidth));
      const H = Math.max(140, Math.round(box.clientHeight));
      if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
      const ctx = cv.getContext('2d');
      ctx.clearRect(0, 0, W, H);

      const srcX = W * 0.12, srcY = H * 0.50;
      const midX = W * 0.50;
      const dstX = W * 0.87, dstY = H * 0.50;
      const ms = s.models;
      const fanP = E.outCubic(prog(lt, 0.25, 1.0));
      const convP = E.outCubic(prog(lt, 1.35, 1.1));

      // 左侧发射源节点
      ctx.beginPath(); ctx.arc(srcX, srcY, Math.max(16, H * 0.095), 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(56, 189, 248, 0.22)'; ctx.fill();
      ctx.strokeStyle = '#38BDF8'; ctx.lineWidth = 2.4; ctx.stroke();
      ctx.font = `900 ${Math.max(12, Math.round(H * 0.062))}px "Microsoft YaHei", sans-serif`;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#FFFFFF';
      ctx.fillText('同题', srcX, srcY);

      const fs = Math.max(11, Math.min(16, Math.round(H * 0.052)));
      ctx.font = `800 ${fs}px "Microsoft YaHei", sans-serif`;

      ms.forEach((m, i) => {
        const u = i / Math.max(1, ms.length - 1);
        const ny = H * (0.11 + 0.78 * u);
        const col = m.color || '#38BDF8';

        // 左 -> 中 广播曲线
        if (fanP > 0.02) {
          ctx.beginPath();
          ctx.moveTo(srcX + 20, srcY);
          ctx.bezierCurveTo(W * 0.28, srcY, W * 0.34, ny, midX - 48, ny);
          ctx.strokeStyle = col;
          ctx.globalAlpha = 0.35 * fanP;
          ctx.lineWidth = 2;
          ctx.stroke();

          // 脉冲粒子
          const pt = (lt * 1.1 - i * 0.1) % 1;
          if (pt > 0 && fanP > 0.5) {
            const mt = 1 - pt;
            const px = mt*mt*mt*(srcX+20) + 3*mt*mt*pt*(W*0.28) + 3*mt*pt*pt*(W*0.34) + pt*pt*pt*(midX-48);
            const py = mt*mt*mt*srcY + 3*mt*mt*pt*srcY + 3*mt*pt*pt*ny + pt*pt*pt*ny;
            ctx.globalAlpha = 0.95;
            ctx.beginPath(); ctx.arc(px, py, 3.8, 0, Math.PI * 2);
            ctx.fillStyle = col; ctx.fill();
          }
        }

        // 中 -> 右 收敛光束
        if (convP > 0.02) {
          ctx.beginPath();
          ctx.moveTo(midX + 48, ny);
          ctx.bezierCurveTo(W * 0.66, ny, W * 0.73, dstY, dstX - 24, dstY);
          ctx.strokeStyle = '#FBBF24';
          ctx.globalAlpha = 0.52 * convP;
          ctx.lineWidth = 2.2;
          ctx.stroke();
        }

        // 中间模型胶囊
        ctx.globalAlpha = clamp(E.outCubic(prog(lt, 0.35 + i * 0.11, 0.35)));
        const pw = Math.max(88, ctx.measureText(m.name).width + 24);
        const ph = Math.max(22, fs * 1.65);
        ctx.fillStyle = 'rgba(15, 23, 42, 0.95)';
        ctx.strokeStyle = col; ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.roundRect(midX - pw/2, ny - ph/2, pw, ph, ph/2);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#FFFFFF';
        ctx.fillText(m.name, midX, ny + 0.5);
        ctx.globalAlpha = 1;
      });

      // 右侧收敛核心暖金光球
      if (convP > 0.1) {
        const r = Math.max(20, H * 0.125) * convP;
        const glow = ctx.createRadialGradient(dstX, dstY, r * 0.2, dstX, dstY, r * 2.1);
        glow.addColorStop(0, 'rgba(251, 191, 36, 0.78)');
        glow.addColorStop(1, 'rgba(251, 191, 36, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath(); ctx.arc(dstX, dstY, r * 2.1, 0, Math.PI * 2); ctx.fill();

        ctx.beginPath(); ctx.arc(dstX, dstY, r, 0, Math.PI * 2);
        ctx.fillStyle = '#F59E0B'; ctx.fill();
        ctx.strokeStyle = '#FEF3C7'; ctx.lineWidth = 2.4; ctx.stroke();
        ctx.font = `900 ${Math.max(12, Math.round(H * 0.068))}px "Microsoft YaHei", sans-serif`;
        ctx.fillStyle = '#0B0F19';
        ctx.fillText('共识', dstX, dstY);
      }

      if (s.concl) {
        const cp = E.outCubic(prog(lt, 1.85, 0.45));
        s.concl.style.opacity = cp.toFixed(3);
      }
    },
    sfx() {
      return [
        { at: 0.25, kind: 'swoosh-in', gain: 0.34 },
        { at: 1.55, kind: 'ding', gain: 0.38 }
      ];
    }
  };
})();
