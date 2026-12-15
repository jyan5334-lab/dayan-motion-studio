(function () {
  'use strict';
  const DMS = window.DMS, C = DMS.components, E = DMS.ease, prog = DMS.prog, clamp = DMS.clamp;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  const DEFAULT_CODE = [
    'async function buildPipeline(task) {',
    '  const spec = await agent.plan(task);',
    '  const code = await agent.generate(spec);',
    '  const ok   = await agent.verify(code);',
    '  return ok ? workflow.deploy(code) : retry();',
    '}'
  ];

  C['fx-code-flow-live'] = {
    enter: 'none',
    build(el, p) {
      el.classList.add('fx-code-flow-live');
      const lines = Array.isArray(p.codeLines) && p.codeLines.length ? p.codeLines : DEFAULT_CODE;
      const checks = Array.isArray(p.checks) && p.checks.length ? p.checks.slice(0, 3) : [
        '语法与类型校验 PASS', '单元测试 12/12 PASS', '复杂流程全自动化 DONE'
      ];
      const nodes = Array.isArray(p.nodes) && p.nodes.length ? p.nodes.slice(0, 5) : [
        '需求解析', '自动编码', '闭环校验', '工作流编排', '自动交付'
      ];
      el.innerHTML = `
        <div class="cf-root" data-edit="cf-root">
          <div class="cf-bar" data-edit="cf-bar">
            <span class="cf-lights" data-attach="cf-bar"><i></i><i></i><i></i></span>
            <span class="cf-title" data-edit="cf-title">${esc(p.title || 'AI 全栈闭环 · 写代码 · 跑校验 · 自动化')}</span>
            <span class="cf-live" data-edit="cf-live">AUTO RUNNING</span>
          </div>
          <div class="cf-grid">
            <div class="cf-ide" data-edit="cf-ide">
              <div class="cf-code">
                ${lines.map((ln, i) => `<div class="cf-ln" data-full="${esc(ln)}"><span class="cf-no">0${i+1}</span><code class="cf-tx"></code></div>`).join('')}
              </div>
              <div class="cf-term" data-edit="cf-term">
                ${checks.map((ck, i) => `<div class="cf-ck" data-edit="cf-ck-${i}"><span class="cf-ok">✓</span><span>${esc(ck)}</span></div>`).join('')}
              </div>
            </div>
            <div class="cf-flow" data-edit="cf-flow">
              <canvas class="cf-cv" data-attach="cf-flow"></canvas>
            </div>
          </div>
        </div>
      `;
      return {
        root: el.querySelector('.cf-root'),
        lnEls: [...el.querySelectorAll('.cf-ln')],
        ckEls: [...el.querySelectorAll('.cf-ck')],
        flowBox: el.querySelector('.cf-flow'),
        cv: el.querySelector('.cf-cv'),
        nodes
      };
    },
    update(el, lt, p, s) {
      if (s.root && el.clientWidth && el.clientHeight) {
        s.root.classList.toggle('is-narrow', el.clientWidth / el.clientHeight < 1.15);
      }
      // 左侧代码逐字打字机
      s.lnEls.forEach((row, i) => {
        const full = row.dataset.full || '';
        const t0 = 0.1 + i * 0.22;
        const q = prog(lt, t0, 0.42);
        const n = Math.floor(full.length * q);
        row.querySelector('.cf-tx').textContent = full.slice(0, n);
        row.style.opacity = q > 0 ? '1' : '0.18';
      });
      // 终端校验绿勾依次点亮
      s.ckEls.forEach((ck, i) => {
        const q = E.outBack(prog(lt, 1.45 + i * 0.42, 0.35), 1.3);
        ck.style.opacity = clamp(q * 2.2).toFixed(3);
        ck.style.transform = `translate3d(${((1 - q) * 14).toFixed(1)}px, 0, 0)`;
      });
      // 右侧 Canvas 工作流拓扑与高速光束流转
      const box = s.flowBox, cv = s.cv;
      if (!box || !cv) return;
      const W = Math.max(180, Math.round(box.clientWidth));
      const H = Math.max(120, Math.round(box.clientHeight));
      if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
      const ctx = cv.getContext('2d');
      ctx.clearRect(0, 0, W, H);

      const ns = s.nodes;
      const pts = ns.map((name, i) => {
        const u = i / Math.max(1, ns.length - 1);
        const col = i % 2 === 0 ? 0.28 : 0.72;
        return { x: W * col, y: H * (0.14 + 0.72 * u), name };
      });

      // 连线与光点
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i], b = pts[i + 1];
        const midY = (a.y + b.y) * 0.5;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.bezierCurveTo(a.x, midY, b.x, midY, b.x, b.y);
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.38)';
        ctx.lineWidth = 2.5;
        ctx.stroke();

        // 流动数据包光点
        const pT = (lt * 0.95 - i * 0.22) % 1;
        if (pT >= 0 && lt > 0.6 + i * 0.22) {
          const mt = 1 - pT;
          const bx = mt*mt*mt*a.x + 3*mt*mt*pT*a.x + 3*mt*pT*pT*b.x + pT*pT*pT*b.x;
          const by = mt*mt*mt*a.y + 3*mt*mt*pT*midY + 3*mt*pT*pT*midY + pT*pT*pT*b.y;
          ctx.beginPath();
          ctx.arc(bx, by, 5.5, 0, Math.PI * 2);
          ctx.fillStyle = '#FBBF24';
          ctx.shadowColor = '#FBBF24';
          ctx.shadowBlur = 14;
          ctx.fill();
          ctx.shadowBlur = 0;
        }
      }

      // 节点胶囊绘制
      const fs = Math.max(12, Math.min(18, Math.round(H * 0.055)));
      ctx.font = `800 ${fs}px "Microsoft YaHei", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      pts.forEach((pt, i) => {
        const ap = E.outBack(prog(lt, 0.35 + i * 0.28, 0.38), 1.3);
        if (ap <= 0.01) return;
        const active = Math.floor(lt * 1.6) % pts.length === i;
        const pw = Math.min(W * 0.44, Math.max(88, ctx.measureText(pt.name).width + 30));
        const ph = Math.max(28, fs * 2.1);
        ctx.save();
        ctx.globalAlpha = clamp(ap);
        ctx.translate(pt.x, pt.y);
        ctx.scale(0.85 + 0.15 * ap, 0.85 + 0.15 * ap);
        ctx.fillStyle = active ? 'rgba(245, 158, 11, 0.24)' : 'rgba(15, 23, 42, 0.92)';
        ctx.strokeStyle = active ? '#FBBF24' : '#38BDF8';
        ctx.lineWidth = active ? 2.4 : 1.6;
        const r = ph / 2;
        ctx.beginPath();
        ctx.roundRect(-pw/2, -ph/2, pw, ph, r);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#FFFFFF';
        ctx.fillText(pt.name, 0, 1);
        ctx.restore();
      });
    },
    sfx() {
      return [
        { at: 0.12, kind: 'typing', gain: 0.28 },
        { at: 1.48, kind: 'tick-ok', gain: 0.30 },
        { at: 1.90, kind: 'tick-ok', gain: 0.30 },
        { at: 2.32, kind: 'ding', gain: 0.34 }
      ];
    }
  };
})();
