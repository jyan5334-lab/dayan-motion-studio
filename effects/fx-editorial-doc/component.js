(function () {
  'use strict';
  const DMS = window.DMS, C = DMS.components, E = DMS.ease, prog = DMS.prog, clamp = DMS.clamp;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  C['fx-editorial-doc'] = {
    enter: 'none',
    build(el, p) {
      el.classList.add('fx-editorial-doc');
      if (p.hlColor) el.style.setProperty('--ed-hl', p.hlColor);
      const imgHtml = p.img
        ? `<img class="ed-img" src="${esc(p.img)}" alt="" />`
        : `<div class="ed-ph">完整真实截图展示区</div>`;
      el.innerHTML = `
        <div class="ed-card" data-edit="ed-card">
          <div class="ed-head" data-edit="ed-head">
            <span class="ed-kicker" data-edit="ed-kicker">${esc(p.kicker || '真实原文 · 完整呈现')}</span>
            ${p.badge ? `<span class="ed-badge" data-edit="ed-badge">${esc(p.badge)}</span>` : ''}
          </div>
          <div class="ed-viewport" data-edit="ed-viewport">
            ${imgHtml}
            <div class="ed-sheen" data-attach="ed-viewport"></div>
          </div>
          ${p.caption ? `<div class="ed-foot" data-edit="ed-foot"><span class="ed-cap" data-edit="ed-cap">${esc(p.caption)}</span></div>` : ''}
        </div>
      `;
      return {
        card: el.querySelector('.ed-card'),
        img: el.querySelector('.ed-img'),
        sheen: el.querySelector('.ed-sheen'),
        foot: el.querySelector('.ed-foot'),
      };
    },
    update(el, lt, p, s) {
      const q = E.outExpo(prog(lt, 0, 0.52));
      if (s.card) {
        s.card.style.opacity = clamp(q * 2.5).toFixed(3);
        s.card.style.transform = `translate3d(0, ${((1 - q) * 16).toFixed(1)}px, 0) scale(${(0.96 + 0.04 * q).toFixed(4)})`;
      }
      // 极克制微呼吸（1.0 -> 1.025），保证 100% 原文边缘永不被裁切！
      if (s.img) {
        const sc = 1 + 0.022 * E.smooth(prog(lt, 0.4, 6.0));
        s.img.style.transform = `scale(${sc.toFixed(4)})`;
      }
      if (s.sheen) {
        const sp = E.inOutCubic(prog(lt, 0.55, 1.0));
        s.sheen.style.transform = `translateX(${(-120 + sp * 240).toFixed(1)}%) skewX(-18deg)`;
      }
      if (s.foot) {
        const fp = E.outCubic(prog(lt, 0.5, 0.45));
        s.foot.style.opacity = fp.toFixed(3);
        s.foot.style.transform = `translate3d(0, ${((1 - fp) * 8).toFixed(1)}px, 0)`;
      }
    },
    sfx() {
      return [{ at: 0.06, kind: 'card', gain: 0.30 }];
    }
  };
})();
