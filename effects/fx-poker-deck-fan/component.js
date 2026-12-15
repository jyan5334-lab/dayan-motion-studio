/* 3D 黑金发牌翻面与弧形扇面抽卡（fx-poker-deck-fan）
   1:1 复刻黑金卡背 3D rotateY 翻面发牌 -> 聚拢成扑克弧形手牌扇面 -> 点名抬升。*/
(function () {
  'use strict';
  const DMS = window.DMS, C = DMS.components, E = DMS.ease, lerp = DMS.lerp, prog = DMS.prog, clamp = DMS.clamp, el = DMS.el, esc = DMS.esc;

  C['fx-poker-deck-fan'] = {
    enter: 'none',
    build(e, p) {
      e.classList.add('fx-pdf');
      const items = Array.isArray(p.items) && p.items.length ? p.items.slice(0, 7) : [
        { name: 'Claude', tag: 'Agent', glyph: '✦', verdict: '红榜', accent: '#EF4444' },
        { name: 'ChatGPT', tag: 'Agent', glyph: '◎', accent: '#10B981' },
        { name: 'Gemini', tag: 'Agent', glyph: '◆', accent: '#38BDF8' },
        { name: '豆包', tag: 'Agent', glyph: '●', accent: '#F59E0B' }
      ];
      const top = el('div', 'pdf-top', `
        <span class="pdf-title" data-edit="title">${esc(p.title || '核心盘点矩阵')}</span>
        <span class="pdf-cnt" data-attach="1">0/${items.length}</span>
      `, e);
      const deck = el('div', 'pdf-deck', '', e);

      const cards = items.map((it, idx) => {
        const ac = it.accent || '#38BDF8';
        const card = el('div', 'pdf-card', `
          <div class="pdf-inner">
            <div class="pdf-face pdf-back"><div class="pdf-diamond" data-attach="1">◆</div></div>
            <div class="pdf-face pdf-front" style="--ac:${esc(ac)}">
              ${it.verdict ? `<span class="pdf-verd" data-attach="1" data-edit="item-${idx}-verdict">${esc(it.verdict)}</span>` : ''}
              <div class="pdf-glyph" data-attach="1">${esc(it.glyph || '✦')}</div>
              <div class="pdf-name" data-edit="item-${idx}-name">${esc(it.name || '')}</div>
              <div class="pdf-tag" data-edit="item-${idx}-tag">${esc(it.tag || 'Agent')}</div>
            </div>
          </div>
        `, deck);
        return { el: card, inner: card.querySelector('.pdf-inner'), back: card.querySelector('.pdf-back'), front: card.querySelector('.pdf-front'), idx };
      });
      return { cards, cntEl: top.querySelector('.pdf-cnt'), n: items.length };
    },
    update(e, lt, p, s) {
      const n = s.n;
      const dealSpan = Math.min(1.15, n * 0.17);
      const step = dealSpan / Math.max(1, n);
      const fanAt = p.fanAt != null ? Number(p.fanAt) : (dealSpan + 0.45);
      const fanK = E.inOutCubic(prog(lt, fanAt, 0.58));
      const focusIdx = p.focusIdx != null ? Number(p.focusIdx) : -1;
      const focusK = focusIdx >= 0 ? E.outBack(prog(lt, fanAt + 0.55, 0.45), 1.35) : 0;

      let dealt = 0;
      s.cards.forEach((c, i) => {
        const t0 = i * step;
        const dq = prog(lt, t0, 0.46);
        if (dq > 0.45) dealt++;
        const dk = E.outCubic(dq);
        // 3D Y 轴翻面：从 180° 黑金卡背翻到 0° 白色正面
        const ry = lerp(180, 0, E.inOutCubic(dq));
        // 弧形扇面计算：u in [-1, 1]
        const u = n === 1 ? 0 : (i / (n - 1)) * 2 - 1;
        const arcY = u * u * 18 * fanK;
        const arcRot = u * 7.5 * fanK;
        const isFocus = i === focusIdx;
        const liftY = isFocus ? -22 * focusK : (focusIdx >= 0 ? 6 * clamp(focusK) : 0);
        const sc = lerp(0.75, 1.0, dk) * (isFocus ? lerp(1.0, 1.10, clamp(focusK, 0, 1.1)) : lerp(1.0, 0.96, clamp(focusK)));
        const inY = lerp(42, 0, dk);

        c.el.style.opacity = clamp(dq * 4.5).toFixed(3);
        c.el.style.zIndex = String(isFocus ? 30 : 10 + i);
        c.el.style.transform = `translateY(${(inY + arcY + liftY).toFixed(1)}px) rotate(${arcRot.toFixed(2)}deg) scale(${sc.toFixed(4)})`;
        c.inner.style.transform = `rotateY(${ry.toFixed(1)}deg)`;
        if (c.back) c.back.style.display = ry > 90 ? 'flex' : 'none';
        if (c.front) c.front.style.display = ry <= 90 ? 'flex' : 'none';
      });
      if (s.cntEl) s.cntEl.textContent = `${dealt}/${n}`;
    }
  };
})();
