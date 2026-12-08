/* 双圆交汇洞察（fx-venn-insight）—— 杂志电影级双圆交汇动效
   什么时候用：讲两种核心能力的交汇点、跨界融合或复合型人才定义（如技术洞察 ∩ 人性共情 → 拐角之外）
   字段：kicker 顶部来源徽标；left:{title,sub} 左圆；right:{title,sub} 右圆；center 交汇核心词；points:[{t,hl}] 延展要点 */
(function () {
  'use strict';
  const DMS = window.DMS, C = DMS.components, E = DMS.ease, prog = DMS.prog, clamp = DMS.clamp;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  C['fx-venn-insight'] = {
    enter: 'none',
    build(el, p) {
      el.classList.add('fx-venn-insight');
      const kicker = p.kicker || '能力交汇 · 核心洞察';
      const left = p.left || { title: '技术洞察', sub: '敏锐 · 扎实' };
      const right = p.right || { title: '人性共情', sub: '温度 · 深刻' };
      const center = p.center || '交汇点';
      const pts = Array.isArray(p.points) && p.points.length ? p.points : [
        { t: '看懂桌面上的规则' },
        { t: '听懂没说出口的弦外之音' },
        { t: '能看见拐角之外的人', hl: true }
      ];

      el.innerHTML = `
        <div class="vi-root" data-edit="vi-root">
          <div class="vi-header" data-edit="vi-header">
            <span class="vi-dot" data-attach="vi-kicker"></span>
            <span class="vi-kicker" data-edit="vi-kicker">${esc(kicker)}</span>
          </div>
          <div class="vi-body">
            <div class="vi-stage" data-edit="vi-stage">
              <div class="vi-rings" data-attach="vi-stage">
                <div class="vi-orbit-ring" data-attach="vi-stage"></div>
                <div class="vi-disc vi-disc-l" data-attach="vi-stage"></div>
                <div class="vi-disc vi-disc-r" data-attach="vi-stage"></div>
              </div>
              <div class="vi-triad">
                <div class="vi-node vi-node-l" data-edit="vi-left">
                  <div class="vi-c-title" data-edit="vi-left-title">${esc(left.title || '')}</div>
                  ${left.sub ? `<div class="vi-c-sub" data-edit="vi-left-sub">${esc(left.sub)}</div>` : ''}
                </div>
                <div class="vi-core" data-edit="vi-core">
                  <div class="vi-core-pill" data-edit="vi-center-label">${esc(center)}</div>
                </div>
                <div class="vi-node vi-node-r" data-edit="vi-right">
                  <div class="vi-c-title" data-edit="vi-right-title">${esc(right.title || '')}</div>
                  ${right.sub ? `<div class="vi-c-sub" data-edit="vi-right-sub">${esc(right.sub)}</div>` : ''}
                </div>
              </div>
            </div>
            <div class="vi-points" data-edit="vi-points">
              ${pts.map((pt, i) => `
                <div class="vi-pt${pt.hl ? ' is-hl' : ''}" data-idx="${i}" data-edit="vi-pt-${i}">
                  <span class="vi-pt-num">0${i + 1}</span>
                  <span class="vi-pt-text" data-edit="vi-pt-text-${i}">${esc(pt.t || '')}</span>
                </div>
              `).join('')}
            </div>
          </div>
        </div>
      `;

      return {
        root: el.querySelector('.vi-root'),
        header: el.querySelector('.vi-header'),
        ring: el.querySelector('.vi-orbit-ring'),
        discL: el.querySelector('.vi-disc-l'),
        discR: el.querySelector('.vi-disc-r'),
        nodeL: el.querySelector('.vi-node-l'),
        nodeR: el.querySelector('.vi-node-r'),
        core: el.querySelector('.vi-core'),
        ptEls: [...el.querySelectorAll('.vi-pt')]
      };
    },

    update(el, lt, p, s) {
      const w = el.clientWidth, h = el.clientHeight;
      if (w > 0 && h > 0 && s.root) {
        s.root.classList.toggle('is-narrow', w / h < 1.15);
      }

      const hP = E.outCubic(prog(lt, 0, 0.35));
      if (s.header) {
        s.header.style.opacity = hP.toFixed(3);
        s.header.style.transform = `translate3d(0, ${((1 - hP) * 10).toFixed(2)}px, 0)`;
      }
      if (s.ring) {
        const rP = E.outCubic(prog(lt, 0.08, 0.5));
        s.ring.style.opacity = (rP * 0.42).toFixed(3);
        s.ring.style.transform = `translate(-50%, -50%) rotate(${(lt * 9).toFixed(2)}deg) scale(${(0.88 + 0.12 * rP).toFixed(3)})`;
      }

      const lIn = E.outCubic(prog(lt, 0.12, 0.52));
      const rIn = E.outCubic(prog(lt, 0.42, 0.52));
      const mergeP = E.outCubic(prog(lt, 0.82, 0.52));
      const breathe = Math.sin(lt * 2.2) * 0.015;

      const shiftL = -16 * (1 - lIn) - 6 * (1 - mergeP);
      const shiftR = 16 * (1 - rIn) + 6 * (1 - mergeP);

      if (s.discL) {
        s.discL.style.opacity = lIn.toFixed(3);
        s.discL.style.transform = `translate3d(${shiftL.toFixed(2)}%, 0, 0) scale(${(0.85 + 0.15 * lIn + breathe).toFixed(3)})`;
      }
      if (s.discR) {
        s.discR.style.opacity = rIn.toFixed(3);
        s.discR.style.transform = `translate3d(${shiftR.toFixed(2)}%, 0, 0) scale(${(0.85 + 0.15 * rIn - breathe).toFixed(3)})`;
      }
      if (s.nodeL) {
        s.nodeL.style.opacity = lIn.toFixed(3);
        s.nodeL.style.transform = `translate3d(${(shiftL * 0.5).toFixed(2)}%, 0, 0)`;
      }
      if (s.nodeR) {
        s.nodeR.style.opacity = rIn.toFixed(3);
        s.nodeR.style.transform = `translate3d(${(shiftR * 0.5).toFixed(2)}%, 0, 0)`;
      }

      const coreP = E.outBack(prog(lt, 1.02, 0.46), 1.4);
      const coreOp = clamp(prog(lt, 1.02, 0.30));
      if (s.core) {
        s.core.style.opacity = coreOp.toFixed(3);
        s.core.style.transform = `scale(${(0.72 + 0.28 * coreP).toFixed(3)})`;
      }

      s.ptEls.forEach((node, i) => {
        const pp = E.outCubic(prog(lt, 1.32 + i * 0.36, 0.42));
        node.style.opacity = pp.toFixed(3);
        node.style.transform = `translate3d(${((1 - pp) * 18).toFixed(2)}px, 0, 0)`;
      });
    },

    sfx(p) {
      const pts = Array.isArray(p.points) && p.points.length ? p.points : [1, 2, 3];
      const evs = [
        { at: 0.15, kind: 'swoosh-soft', gain: 0.32 },
        { at: 1.05, kind: 'ding', gain: 0.35 }
      ];
      pts.forEach((_, i) => {
        evs.push({ at: 1.35 + i * 0.36, kind: 'tick', gain: 0.28 });
      });
      return evs;
    }
  };
})();
