/* 水平连续翻页画廊滑轨（fx-conveyor-pages）
   1:1 复刻水平画廊传送带连续翻页：居中放大当前页，左右露出前后页边角，丝滑推进。*/
(function () {
  'use strict';
  const DMS = window.DMS, C = DMS.components, E = DMS.ease, lerp = DMS.lerp, prog = DMS.prog, clamp = DMS.clamp, el = DMS.el, esc = DMS.esc;

  C['fx-conveyor-pages'] = {
    enter: 'none',
    build(e, p) {
      e.classList.add('fx-cvp');
      const pages = Array.isArray(p.pages) && p.pages.length ? p.pages : [
        { title: 'Page 1', badge: 'LIVE', headline: '连续翻页画廊第一页', desc: '展示真实界面或结构化要点', metric: '01', metricLabel: '当前页', accent: '#38BDF8' },
        { title: 'Page 2', badge: 'NEXT', headline: '连续翻页画廊第二页', desc: '向右无缝延展下一张页卡', metric: '02', metricLabel: '下一页', accent: '#FACC15' }
      ];
      const rail = el('div', 'cvp-rail', '', e);
      const dots = el('div', 'cvp-dots', pages.map((_, i) => `<span class="cvp-dot" data-i="${i}"></span>`).join(''), e);

      const cards = pages.map((pg, idx) => {
        const ac = pg.accent || '#38BDF8';
        const card = el('div', 'cvp-card', '', rail);
        card.style.setProperty('--ac', ac);
        card.innerHTML = `
          <div class="cvp-head">
            <div class="cvp-lights" data-attach="1"><i></i><i></i><i></i></div>
            <div class="cvp-title" data-edit="page-${idx}-title">${esc(pg.title || '')}</div>
            ${pg.badge ? `<span class="cvp-badge" data-edit="page-${idx}-badge">${esc(pg.badge)}</span>` : ''}
            ${pg.url ? `<span class="cvp-url">${esc(pg.url)}</span>` : ''}
          </div>
          <div class="cvp-body">
            ${pg.img
              ? `<div class="cvp-imgwrap"><img src="${esc(pg.img)}" alt="" /></div>`
              : `<div class="cvp-main">
                   <div class="cvp-hl" data-edit="page-${idx}-hl">${esc(pg.headline || '')}</div>
                   <div class="cvp-desc" data-edit="page-${idx}-desc">${esc(pg.desc || '')}</div>
                 </div>
                 <div class="cvp-side">
                   <div class="cvp-metric" data-edit="page-${idx}-metric">${esc(pg.metric || '')}</div>
                   <div class="cvp-mlbl" data-edit="page-${idx}-mlbl">${esc(pg.metricLabel || '')}</div>
                 </div>`
            }
          </div>
          ${pg.callout ? `<div class="cvp-callout" data-attach="1" data-edit="page-${idx}-callout">${esc(pg.callout)}</div>` : ''}
        `;
        return { el: card, callout: card.querySelector('.cvp-callout') };
      });
      return { cards, dots: [...dots.children], n: pages.length };
    },
    update(e, lt, p, s) {
      const n = s.n;
      const stepDur = Math.max(0.8, Number(p.stepDur || 1.55));
      const slideDur = Math.min(stepDur * 0.6, Math.max(0.25, Number(p.slideDur || 0.55)));
      // 计算连续页索引 pos（整数停留，过渡段按 inOutCubic 平滑滑向下一页）
      let pos = 0;
      for (let i = 0; i < n - 1; i++) {
        const start = (i + 1) * stepDur - slideDur;
        pos += E.inOutCubic(prog(lt, start, slideDur));
      }
      const inK = E.outCubic(prog(lt, 0, 0.45));
      const stride = 76; // cqw：每页占 68cqw + 8cqw 间距，右侧自然露出下一页边角
      s.cards.forEach((c, i) => {
        const rel = i - pos;
        const dist = Math.abs(rel);
        const x = rel * stride + lerp(18, 0, inK);
        const sc = lerp(1.0, 0.89, clamp(dist));
        const op = clamp(1 - Math.max(0, dist - 0.55) * 1.6) * clamp(inK * 2.5);
        const br = lerp(1.0, 0.58, clamp(dist));
        c.el.style.display = dist > 0.92 ? 'none' : 'flex';
        c.el.style.opacity = op.toFixed(3);
        c.el.style.zIndex = String(Math.round(20 - dist * 5));
        c.el.style.filter = br < 0.99 ? `brightness(${br.toFixed(2)})` : 'none';
        c.el.style.transform = `translate(-50%, -50%) translateX(${x.toFixed(2)}cqw) scale(${sc.toFixed(4)})`;
        if (c.callout) {
          const actK = E.outBack(clamp(1 - dist * 2.2), 1.3);
          c.callout.style.opacity = clamp(actK).toFixed(3);
          c.callout.style.transform = `scale(${lerp(0.82, 1, clamp(actK)).toFixed(3)})`;
        }
      });
      const activeIdx = Math.round(pos);
      s.dots.forEach((d, i) => d.classList.toggle('on', i === activeIdx));
    }
  };
})();
