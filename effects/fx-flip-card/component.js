/* 3D 正反翻转对比卡（fx-flip-card v2.0）
   什么时候用：讲同一个产品的红榜优点与黑榜短板、表面现象与底层真相、评价反转时：带官方 Logo 的高定卡片在原地做 3D Y 轴 180° 翻转
   参数：
     brand    可选官方矢量 Logo 标识（如 "claude" / "openai" / "gemini" / "doubao"），正反共用或分别在 front/back 指定
     name     产品名（如 "Claude"）
     vendor   厂商/副名（如 "Anthropic"）
     front    {badge, title, sub, points:[...], foot, tone:'red'|'gold'|'blue'}
     back     {badge, title, sub, points:[...], foot, tone:'dark'|'warn'|'green'}
     flipAt   翻转时刻（默认 1.45）
     flipDur  翻转耗时（默认 0.74） */
(function () {
  'use strict';
  const DMS = window.DMS, C = DMS.components, E = DMS.ease, lerp = DMS.lerp, prog = DMS.prog, clamp = DMS.clamp, el = DMS.el;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  function renderFace(side, root, cls, prefix) {
    const brand = side.brand || root.brand || '';
    const logoSrc = side.logo || root.logo || (brand ? `engine/logos/${brand}.svg` : '');
    const name = side.name || root.name || '';
    const vendor = side.vendor || root.vendor || '';
    const badge = side.badge ? `<span class="fc-badge" data-edit="${prefix}-badge">${esc(side.badge)}</span>` : '';
    const pts = (side.points || []).map((pt, i) => `<li class="fc-li" data-edit="${prefix}-pt-${i}"><span class="fc-bullet"></span><span>${esc(pt)}</span></li>`).join('');
    const foot = side.foot ? `<div class="fc-foot" data-edit="${prefix}-foot">${esc(side.foot)}</div>` : '';
    const iconHtml = logoSrc
      ? `<span class="fc-lbox"><img src="${esc(logoSrc)}" alt=""/></span>`
      : `<span class="fc-lbox fc-ico">${DMS.icon ? DMS.icon(prefix === 'front' ? 'spark' : 'bolt') : '★'}</span>`;

    return `<div class="fc-face ${cls} tone-${esc(side.tone || (prefix === 'front' ? 'red' : 'dark'))}" data-edit="${prefix}">
      <div class="fc-top">
        <div class="fc-id">
          ${iconHtml}
          <div class="fc-meta">
            ${name ? `<div class="fc-name" data-edit="${prefix}-name">${esc(name)}</div>` : ''}
            ${vendor ? `<div class="fc-vendor" data-edit="${prefix}-vendor">${esc(vendor)}</div>` : ''}
          </div>
        </div>
        ${badge}
      </div>
      <div class="fc-main">
        <div class="fc-title" data-edit="${prefix}-title">${esc(side.title || '')}</div>
        ${side.sub ? `<div class="fc-sub" data-edit="${prefix}-sub">${esc(side.sub)}</div>` : ''}
      </div>
      ${pts ? `<ul class="fc-pts">${pts}</ul>` : ''}
      ${foot}
      <div class="fc-gloss"></div>
    </div>`;
  }

  C['fx-flip-card'] = {
    enter: 'none',
    build(e, p) {
      e.classList.add('fx-flip-card');
      const front = p.front || { badge: '红榜', title: '代码 · 前端第一', sub: '智力顶级，复杂工程主力', points: ['前端设计与动效还原度最高', '长链路架构规划极稳'], foot: '日常开发首选主力', tone: 'red' };
      const back = p.back || { badge: '黑榜', title: '中文语料像机翻', sub: '生态单薄，缺多模态能力', points: ['写中文长文有生涩翻译腔', '无自有生图与视频生成生态'], foot: '中文创作建议搭配其他模型', tone: 'dark' };

      const stage = el('div', 'fc-stage', '', e);
      const wrap = el('div', 'fc-wrap', '', stage);
      const inner = el('div', 'fc-inner', renderFace(front, p, 'fc-front', 'front') + renderFace(back, p, 'fc-back', 'back'), wrap);
      return {
        wrap, inner,
        faceF: inner.querySelector('.fc-front'),
        faceB: inner.querySelector('.fc-back'),
        ptsF: [...inner.querySelectorAll('.fc-front .fc-li')],
        ptsB: [...inner.querySelectorAll('.fc-back .fc-li')],
        glossF: inner.querySelector('.fc-front .fc-gloss'),
        glossB: inner.querySelector('.fc-back .fc-gloss'),
      };
    },
    update(e, lt, p, s) {
      const q0 = prog(lt, 0, 0.45);
      const fin = E.outBack(q0, 1.25);
      const fAt = p.flipAt == null ? 1.45 : Number(p.flipAt);
      const fDur = p.flipDur == null ? 0.74 : Number(p.flipDur);
      const fk = E.inOutCubic(prog(lt, fAt, fDur));
      const deg = fk * 180;
      const sc = lerp(0.84, 1, fin) * (1 - Math.sin(fk * Math.PI) * 0.08);
      const showBack = deg > 90;

      s.wrap.style.opacity = clamp(q0 * 3).toFixed(3);
      s.inner.style.transform = `perspective(150cqw) scale(${sc.toFixed(4)}) rotateY(${deg.toFixed(2)}deg)`;

      if (s.faceF) s.faceF.style.visibility = showBack ? 'hidden' : 'visible';
      if (s.faceB) s.faceB.style.visibility = showBack ? 'visible' : 'hidden';

      s.ptsF.forEach((li, i) => {
        const k = E.outCubic(prog(lt, 0.25 + i * 0.16, 0.35));
        li.style.opacity = k.toFixed(3);
        li.style.transform = `translateX(${lerp(-2.5, 0, k).toFixed(2)}cqw)`;
      });
      s.ptsB.forEach((li, i) => {
        const k = E.outCubic(prog(lt, fAt + fDur * 0.55 + i * 0.16, 0.35));
        li.style.opacity = k.toFixed(3);
        li.style.transform = `translateX(${lerp(-2.5, 0, k).toFixed(2)}cqw)`;
      });

      const gOp = Math.sin(fk * Math.PI) * 0.55;
      const gPos = lerp(-60, 150, fk);
      if (s.glossF) { s.glossF.style.opacity = gOp.toFixed(3); s.glossF.style.backgroundPosition = `${gPos.toFixed(1)}% 0`; }
      if (s.glossB) { s.glossB.style.opacity = gOp.toFixed(3); s.glossB.style.backgroundPosition = `${gPos.toFixed(1)}% 0`; }
    },
    sfx(p) {
      const fAt = p.flipAt == null ? 1.45 : Number(p.flipAt);
      return [
        { at: 0.05, kind: 'card-slide', gain: 0.48 },
        { at: fAt + 0.05, kind: 'swoosh-in', gain: 0.54 },
      ];
    },
  };
})();
