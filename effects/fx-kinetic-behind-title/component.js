/* 人物背后波浪飘字与超级巨字（fx-kinetic-behind-title）
   1:1 复刻高定开场背后巨字：wave-rise（全宽逐字从下往上弹性波浪升起 + 从左往右级联 + 失重漂浮）& mega-slam（超级巨字砸场）。*/
(function () {
  'use strict';
  const DMS = window.DMS, C = DMS.components, E = DMS.ease, lerp = DMS.lerp, prog = DMS.prog, clamp = DMS.clamp, el = DMS.el, esc = DMS.esc;

  C['fx-kinetic-behind-title'] = {
    enter: 'none',
    build(e, p, L) {
      const mode = p.mode || 'wave-rise';
      e.classList.add('fx-kbt', 'm-' + mode);
      const word = String(p.word == null ? 'ANTIGRAVITY' : p.word);
      const chars = Array.from(word);
      const len = Math.max(1, chars.length);
      const isAscii = /^[\x00-\x7F\s]+$/.test(word);

      const stage = el('div', 'kbt-stage', '', e);
      stage.style.setProperty('--wc', p.color || (mode === 'mega-slam' ? '#FACC15' : '#FFFFFF'));
      const yPct = p.y != null ? Number(p.y) : (mode === 'mega-slam' ? 36 : 25);

      const hero = el('div', 'kbt-hero', '', stage);
      hero.style.top = yPct + '%';

      let eyeEl = null;
      if (p.eyebrow) {
        eyeEl = el('div', 'kbt-eye', esc(p.eyebrow), hero);
        eyeEl.setAttribute('data-edit', 'eyebrow');
      }

      const row = el('div', 'kbt-row', '', hero);
      row.setAttribute('data-edit', 'word');

      // 按字符数与全宽动态算超大字号，确保通栏饱满且文字加长 60% 绝不出界、字间绝不压字
      const widthBudget = isAscii ? 84 : 82;
      const charFactor = isAscii ? 0.74 : 1.08;
      const cqwSize = clamp(widthBudget / (len * charFactor), 3.4, mode === 'mega-slam' ? 30 : 15.5);
      const cqhCap = mode === 'mega-slam' ? 50 : 24;
      row.style.fontSize = `min(${cqhCap}cqh, ${cqwSize.toFixed(2)}cqw)`;

      const rnd = DMS.rand(DMS.hash(word) ^ 0x51a7);
      const charItems = chars.map((ch, i) => {
        const sp = el('span', 'kbt-ch', ch === ' ' ? '&nbsp;' : esc(ch), row);
        return {
          el: sp,
          idx: i,
          initRot: (i % 2 === 0 ? -1 : 1) * (5 + rnd() * 4),
          driftSpeed: 6 + rnd() * 7,
          driftRot: (rnd() - 0.5) * 8,
        };
      });

      let subEl = null;
      if (p.sub) {
        subEl = el('div', 'kbt-sub', esc(p.sub), stage);
        subEl.setAttribute('data-edit', 'sub');
      }

      let cardEl = null, cardNumEl = null, cardFillEl = null;
      if (p.card && typeof p.card === 'object') {
        const cd = p.card;
        cardEl = el('div', 'kbt-card', `
          <div class="kbt-ctop">
            <span class="kbt-dot" data-attach="1"></span>
            <span class="kbt-ctitle" data-edit="card-title">${esc(cd.title || '')}</span>
          </div>
          <div class="kbt-cmid">
            <span class="kbt-cdate" data-edit="card-start">${esc(cd.start || '')}</span>
            <span class="kbt-cnum" data-edit="card-num">0${esc(cd.unit || '')}</span>
            <span class="kbt-cdate" data-edit="card-end">${esc(cd.end || '')}</span>
          </div>
          <div class="kbt-cbar"><div class="kbt-cfill" data-attach="1"></div></div>
          ${cd.sub ? `<div class="kbt-csub" data-edit="card-sub">${esc(cd.sub)}</div>` : ''}
        `, stage);
        cardNumEl = cardEl.querySelector('.kbt-cnum');
        cardFillEl = cardEl.querySelector('.kbt-cfill');
      }

      if (mode === 'mega-slam' && L && L.def && p.shake !== false) {
        DMS.shake((L.def.at || 0) + 0.08, 10, 0.30);
      }
      return { mode, charItems, row, eyeEl, subEl, cardEl, cardNumEl, cardFillEl, len };
    },
    update(e, lt, p, s) {
      const mode = s.mode;
      if (mode === 'mega-slam') {
        const q = prog(lt, 0, 0.28);
        const k = E.outBack(q, 1.25);
        const sc = lerp(1.55, 1.0, k) + Math.max(0, lt - 0.3) * 0.008;
        s.row.style.opacity = clamp(q * 4.5).toFixed(3);
        s.row.style.transform = `scale(${sc.toFixed(4)})`;
        s.charItems.forEach(c => {
          c.el.style.opacity = '1';
          c.el.style.transform = 'none';
        });
      } else {
        const step = p.stagger != null ? Number(p.stagger) : Math.min(0.055, 0.56 / s.len);
        const floatAt = p.floatAt != null ? Number(p.floatAt) : 3.2;
        s.row.style.opacity = '1';
        s.row.style.transform = 'none';
        s.charItems.forEach(c => {
          const t0 = c.idx * step;
          const q = prog(lt, t0, 0.44);
          const k = E.outBack(q, 1.32);
          const inOp = clamp(q * 3.8);
          let dy = lerp(12, 0, k);
          let rot = lerp(c.initRot, 0, E.outCubic(q));
          let sc = lerp(0.74, 1, k);
          let op = inOp;

          if (floatAt > 0 && lt > floatAt) {
            const fq = prog(lt, floatAt + c.idx * 0.025, 0.95);
            const fk = E.inQuad(fq);
            dy -= fk * c.driftSpeed;
            rot += fk * c.driftRot;
            op *= (1 - clamp(fq * 1.15));
          } else if (q >= 1) {
            dy += Math.sin(lt * 2.1 + c.idx * 0.55) * 0.35;
          }
          c.el.style.opacity = clamp(op).toFixed(3);
          c.el.style.transform = `translateY(${dy.toFixed(2)}cqh) rotate(${rot.toFixed(2)}deg) scale(${sc.toFixed(4)})`;
        });
      }

      if (s.eyeEl) {
        const eq = prog(lt, 0.08, 0.36);
        const floatAt = p.floatAt != null ? Number(p.floatAt) : 3.2;
        const efq = (s.mode === 'wave-rise' && floatAt > 0 && lt > floatAt) ? prog(lt, floatAt, 0.75) : 0;
        s.eyeEl.style.opacity = (clamp(eq * 2.5) * (1 - clamp(efq * 1.3))).toFixed(3);
        s.eyeEl.style.transform = `translateY(${(lerp(10, 0, E.outCubic(eq)) - E.inQuad(efq) * 28).toFixed(1)}px)`;
      }
      if (s.subEl) {
        const sq = prog(lt, 0.25, 0.40);
        s.subEl.style.opacity = clamp(sq * 2.4).toFixed(3);
        s.subEl.style.transform = `translateY(${lerp(14, 0, E.outCubic(sq)).toFixed(1)}px)`;
      }
      if (s.cardEl && p.card) {
        const cq = prog(lt, 0.30, 0.45);
        const ck = E.outCubic(cq);
        s.cardEl.style.opacity = clamp(cq * 2.4).toFixed(3);
        s.cardEl.style.transform = `translateY(${lerp(18, 0, ck).toFixed(1)}px)`;
        const numK = E.outQuart(prog(lt, 0.45, 1.35));
        const target = Number(p.card.target || 100);
        const cur = Math.round(target * numK);
        if (s.cardNumEl) s.cardNumEl.textContent = cur + (p.card.unit || '');
        if (s.cardFillEl) s.cardFillEl.style.width = (numK * 100).toFixed(1) + '%';
      }
    }
  };
})();
