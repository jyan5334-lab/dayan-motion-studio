(function () {
  'use strict';
  const DMS = window.DMS, C = DMS.components, E = DMS.ease, prog = DMS.prog, clamp = DMS.clamp;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  C['fx-ai-wave-rise'] = {
    enter: 'none',
    build(el, p) {
      el.classList.add('fx-ai-wave-rise');
      const nodes = Array.isArray(p.nodes) && p.nodes.length ? p.nodes.slice(0, 6) : [
        { name: '豆包工作', tag: '国内效率', color: '#38BDF8' },
        { name: 'WorkBuddy', tag: '混元×DS', color: '#34D399' },
        { name: 'ChatGPT', tag: 'OpenAI', color: '#10B981' },
        { name: 'Claude', tag: 'Anthropic', color: '#F59E0B' },
        { name: 'Grok Bot', tag: '多智能体', color: '#E2E8F0' },
        { name: 'Antigravity', tag: '谷歌黑马', color: '#818CF8' }
      ];
      el.innerHTML = `
        <div class="aw-shell" data-edit="aw-shell">
          <div class="aw-head" data-edit="aw-head">
            <span class="aw-title" data-edit="aw-title">${esc(p.title || '短短 3–4 个月 · 行业全面爆发')}</span>
            <span class="aw-badge" data-edit="aw-badge">${esc(p.rightLabel || '下半年 · 跨代跃迁')}</span>
          </div>
          <div class="aw-canvas-box" data-edit="aw-stage">
            <canvas class="aw-cv" data-attach="aw-stage"></canvas>
          </div>
          <div class="aw-strip" data-edit="aw-strip">
            ${nodes.map((n, i) => `
              <div class="aw-pill" style="--nc:${esc(n.color || '#38BDF8')}" data-edit="aw-node-${i}">
                <span class="aw-dot" data-attach="aw-node-${i}"></span>
                <span class="aw-n">${esc(n.name)}</span>
                <span class="aw-t">${esc(n.tag || '')}</span>
              </div>
            `).join('')}
          </div>
        </div>
      `;
      return {
        cv: el.querySelector('.aw-cv'),
        box: el.querySelector('.aw-canvas-box'),
        pills: [...el.querySelectorAll('.aw-pill')],
        nodes
      };
    },
    update(el, lt, p, s) {
      const box = s.box, cv = s.cv;
      if (!box || !cv) return;
      const W = Math.max(200, Math.round(box.clientWidth));
      const H = Math.max(120, Math.round(box.clientHeight));
      if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
      const ctx = cv.getContext('2d');
      ctx.clearRect(0, 0, W, H);

      // 背景极细坐标网格
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.12)';
      ctx.lineWidth = 1;
      for (let i = 1; i < 6; i++) {
        const y = (H / 6) * i;
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
      }
      for (let i = 1; i < 10; i++) {
        const x = (W / 10) * i;
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke();
      }

      // 能量曲线函数：前 35% 低平微抖，35% 之后指数级冲天跃迁
      const curveY = (u) => {
        if (u < 0.34) {
          return H * 0.78 - Math.sin(u * 26 + lt * 2.4) * (H * 0.025) - u * H * 0.06;
        }
        const k = (u - 0.34) / 0.66;
        const rise = Math.pow(k, 1.85);
        const wave = Math.sin(k * 9 - lt * 3.2) * (H * 0.022) * k;
        return H * 0.76 - rise * (H * 0.62) + wave;
      };

      const drawProg = E.outCubic(prog(lt, 0.1, 2.2));
      const steps = 120;
      const maxI = Math.max(2, Math.floor(steps * drawProg));

      // 折点竖向分界虚线（上半年 | 下半年爆发）
      const splitX = W * 0.34;
      ctx.save();
      ctx.setLineDash([6, 6]);
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.45)';
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(splitX, H * 0.08); ctx.lineTo(splitX, H * 0.90); ctx.stroke();
      ctx.restore();

      // 阶段水印标注（防重叠，高对比浅灰与亮金）
      ctx.font = `700 ${Math.max(12, Math.round(H * 0.068))}px "Microsoft YaHei", sans-serif`;
      ctx.fillStyle = 'rgba(203, 213, 225, 0.85)';
      ctx.fillText(p.leftLabel || '上半年 · 尚不完美', W * 0.03, H * 0.18);
      ctx.fillStyle = '#FDE68A';
      ctx.fillText('拐点：仅隔 3–4 个月', splitX + 12, H * 0.18);

      // 曲线下方发光面积渐变
      const gradFill = ctx.createLinearGradient(0, H * 0.1, 0, H * 0.92);
      gradFill.addColorStop(0, 'rgba(56, 189, 248, 0.38)');
      gradFill.addColorStop(0.55, 'rgba(245, 158, 11, 0.16)');
      gradFill.addColorStop(1, 'rgba(15, 23, 42, 0)');
      ctx.beginPath();
      ctx.moveTo(W * 0.03, H * 0.90);
      for (let i = 0; i <= maxI; i++) {
        const u = i / steps;
        ctx.lineTo(W * (0.03 + 0.94 * u), curveY(u));
      }
      ctx.lineTo(W * (0.03 + 0.94 * (maxI / steps)), H * 0.90);
      ctx.closePath();
      ctx.fillStyle = gradFill;
      ctx.fill();

      // 主光束曲线
      const gradLine = ctx.createLinearGradient(0, 0, W, 0);
      gradLine.addColorStop(0, '#94A3B8');
      gradLine.addColorStop(0.35, '#38BDF8');
      gradLine.addColorStop(0.7, '#F59E0B');
      gradLine.addColorStop(1, '#FDE68A');
      ctx.beginPath();
      for (let i = 0; i <= maxI; i++) {
        const u = i / steps;
        const px = W * (0.03 + 0.94 * u), py = curveY(u);
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.strokeStyle = gradLine;
      ctx.lineWidth = Math.max(3, H * 0.016);
      ctx.shadowColor = 'rgba(251, 191, 36, 0.65)';
      ctx.shadowBlur = 16;
      ctx.stroke();
      ctx.shadowBlur = 0;

      // 沿着跃升段点亮各个平台能量节点 + 扩散星环
      const nCount = s.nodes.length;
      s.nodes.forEach((nd, idx) => {
        const u = 0.42 + (idx / Math.max(1, nCount - 1)) * 0.52;
        const appear = E.outBack(prog(lt, 0.85 + idx * 0.24, 0.42), 1.4);
        if (appear <= 0.01 || drawProg < u) return;
        const px = W * (0.03 + 0.94 * u), py = curveY(u);
        const col = nd.color || '#38BDF8';
        const pulse = (lt * 1.4 + idx * 0.35) % 1;

        ctx.beginPath();
        ctx.arc(px, py, (8 + pulse * 22) * appear, 0, Math.PI * 2);
        ctx.strokeStyle = col;
        ctx.globalAlpha = (1 - pulse) * 0.55 * appear;
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.globalAlpha = clamp(appear);
        ctx.beginPath();
        ctx.arc(px, py, Math.max(5.5, H * 0.025) * appear, 0, Math.PI * 2);
        ctx.fillStyle = col;
        ctx.fill();
        ctx.beginPath();
        ctx.arc(px, py, Math.max(2.5, H * 0.011), 0, Math.PI * 2);
        ctx.fillStyle = '#FFFFFF';
        ctx.fill();
        ctx.globalAlpha = 1;
      });

      // 底部横排平台标签同步点亮
      s.pills.forEach((pl, idx) => {
        const pp = E.outCubic(prog(lt, 0.85 + idx * 0.24, 0.36));
        pl.style.opacity = pp.toFixed(3);
        pl.style.transform = `translate3d(0, ${((1 - pp) * 10).toFixed(1)}px, 0)`;
      });
    },
    sfx(p) {
      const n = (p.nodes || [1,2,3,4,5,6]).length;
      const evs = [{ at: 0.15, kind: 'swoosh-in', gain: 0.36 }];
      for (let i = 0; i < Math.min(6, n); i++) {
        evs.push({ at: 0.88 + i * 0.24, kind: 'pop', gain: 0.24 });
      }
      return evs;
    }
  };
})();
