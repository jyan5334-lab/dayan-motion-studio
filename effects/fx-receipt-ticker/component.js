/* 实拍开场热敏小票与贴纸弹入（fx-receipt-ticker）
   1:1 复刻博主开场实时打印热敏小票 + 滚动合计 + NO ADS 贴纸。*/
(function () {
  'use strict';
  const DMS = window.DMS, C = DMS.components, E = DMS.ease, lerp = DMS.lerp, prog = DMS.prog, clamp = DMS.clamp, el = DMS.el, esc = DMS.esc;

  C['fx-receipt-ticker'] = {
    enter: 'none',
    build(e, p) {
      e.classList.add('fx-rct');
      const items = Array.isArray(p.items) && p.items.length ? p.items.slice(0, 6) : [
        { label: '核心订阅 A', val: 'US$200' },
        { label: '核心订阅 B', val: 'US$60' },
        { label: '附加额度', val: '¥500' }
      ];
      const paper = el('div', 'rct-paper', `
        <div class="rct-head">
          <span class="rct-title" data-edit="title">${esc(p.title || '费用清单')}</span>
          ${p.date ? `<span class="rct-date" data-edit="date">${esc(p.date)}</span>` : ''}
        </div>
        <div class="rct-rows">
          ${items.map((it, i) => `
            <div class="rct-row">
              <span class="rct-lbl" data-edit="item-${i}-lbl">${esc(it.label || '')}</span>
              <span class="rct-val" data-edit="item-${i}-val">${esc(it.val || '')}</span>
            </div>`).join('')}
        </div>
        <div class="rct-tot">
          <span class="rct-tlbl" data-edit="totalLabel">${esc(p.totalLabel || '合计')}</span>
          <span class="rct-tnum" data-edit="totalNum">${esc(p.currency || '¥')}0</span>
        </div>
        ${p.note ? `<div class="rct-note" data-edit="note">${esc(p.note)}</div>` : ''}
      `, e);

      let stickerEl = null;
      if (p.sticker) {
        stickerEl = el('div', 'rct-sticker', `
          <div class="rct-st-main" data-edit="sticker">${esc(p.sticker)}</div>
          ${p.stickerSub ? `<div class="rct-st-sub" data-edit="stickerSub">${esc(p.stickerSub)}</div>` : ''}
        `, e);
      }
      return {
        paper,
        rows: [...paper.querySelectorAll('.rct-row')],
        tnum: paper.querySelector('.rct-tnum'),
        stickerEl,
      };
    },
    update(e, lt, p, s) {
      const pk = E.outExpo(prog(lt, 0, 0.42));
      s.paper.style.opacity = clamp(pk * 2.5).toFixed(3);
      s.paper.style.transform = `translateY(${lerp(-24, 0, pk).toFixed(1)}px)`;

      s.rows.forEach((r, i) => {
        const rq = prog(lt, 0.25 + i * 0.20, 0.30);
        const rk = E.outCubic(rq);
        r.style.opacity = clamp(rq * 2.5).toFixed(3);
        r.style.transform = `translateX(${lerp(-14, 0, rk).toFixed(1)}px)`;
      });

      const totStart = 0.25 + s.rows.length * 0.20;
      const tk = E.outQuart(prog(lt, totStart, 0.85));
      const target = Number(p.totalNum || 0);
      const cur = Math.round(target * tk);
      if (s.tnum) s.tnum.textContent = (p.currency != null ? p.currency : '¥') + cur.toLocaleString('en-US');

      if (s.stickerEl) {
        const sq = prog(lt, totStart + 0.35, 0.42);
        const sk = E.outBack(sq, 1.55);
        s.stickerEl.style.opacity = clamp(sq * 4).toFixed(3);
        s.stickerEl.style.transform = `rotate(-4deg) scale(${lerp(1.45, 1, clamp(sk, 0, 1.2)).toFixed(4)})`;
      }
    }
  };
})();
