/* 口诀截屏收藏卡（fx-cheat-sheet）—— 通用可编辑动效
   什么时候用：讲结尾总结 3–5 句保命口诀、避坑清单或操作心法，引导观众截屏收藏的高颜值卡片。
   特点：顶部截屏角标 + 编号口诀行逐句点亮高亮（支持每条 at/cue 与关键词 hl）+ 底部截屏提示条，纯时间函数，全画幅自适应，满足可编辑十条规范。 */
(function () {
  'use strict';
  const DMS = window.DMS, C = DMS.components, E = DMS.ease, lerp = DMS.lerp, prog = DMS.prog, clamp = DMS.clamp, el = DMS.el;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  C['fx-cheat-sheet'] = {
    enter: 'none',
    build(e, p) {
      e.classList.add('fx-cheat-sheet');
      const title = p.title || '调教保命四句口诀';
      const badge = p.badge || '建议截屏收藏';
      const footer = p.footer || '遇到报错或额度告急 · 照着四句口诀直接排坑';
      const items = p.items || [
        { no: '01', tag: '安全', t: '沙箱打开锁目录，极速放行不卡手', hl: '沙箱打开' },
        { no: '02', tag: '省额', t: '日常锁死 Neon 跑，全局规则别写长', hl: 'Neon' },
        { no: '03', tag: '降耗', t: '对话太长敲 /compact，一事一毕开新窗', hl: '/compact' },
        { no: '04', tag: '急救', t: '大活先敲 /plan 审，遇错停手换模型', hl: '/plan' }
      ];

      const listHtml = items.map((it, i) => `
        <div class="cs-item" data-idx="${i}" data-edit="item-${i + 1}">
          <span class="cs-no">${esc(it.no || String(i + 1).padStart(2, '0'))}</span>
          <span class="cs-txt">${DMS.hl(it.t || '', it.hl)}</span>
          ${it.tag ? `<span class="cs-tag">${esc(it.tag)}</span>` : ''}
        </div>
      `).join('');

      const card = el('div', 'cs-card', `
        <div class="cs-head" data-edit="header">
          <span class="cs-title" data-edit="title">${esc(title)}</span>
          <span class="cs-badge" data-edit="badge">${esc(badge)}</span>
        </div>
        <div class="cs-list" data-edit="list">
          ${listHtml}
        </div>
        <div class="cs-foot" data-edit="footer">
          <span class="cs-foot-txt">${esc(footer)}</span>
        </div>
      `, e);

      return {
        card,
        items,
        rows: [...card.querySelectorAll('.cs-item')],
        foot: card.querySelector('.cs-foot'),
        badgeEl: card.querySelector('.cs-badge')
      };
    },
    update(e, lt, p, s) {
      const kIn = prog(lt, 0, 0.5);
      const sp = E.spring(kIn, 0.62, 11);
      s.card.style.opacity = clamp(kIn * 2.5).toFixed(3);
      s.card.style.transform = `translateY(${lerp(3.2, 0, E.outExpo(kIn)).toFixed(2)}cqh) scale(${lerp(0.95, 1, sp).toFixed(4)})`;
      s.card.style.filter = `blur(${lerp(8, 0, E.outQuart(kIn)).toFixed(2)}px)`;

      const base = p.startAt == null ? 0.35 : p.startAt;
      const step = p.stagger == null ? 0.85 : p.stagger;
      let activeIdx = -1;
      const times = s.items.map((it, i) => (it.at != null ? it.at : base + i * step));
      times.forEach((tAt, i) => { if (lt >= tAt) activeIdx = i; });

      s.rows.forEach((row, i) => {
        const u = prog(lt, times[i], 0.42);
        const rsp = E.outExpo(u);
        row.style.opacity = clamp(u * 2.8).toFixed(3);
        row.style.transform = `translateX(${lerp(3.5, 0, rsp).toFixed(2)}cqw)`;
        row.classList.toggle('is-active', i === activeIdx);
        row.classList.toggle('is-done', i < activeIdx);
      });

      const lastAt = times.length ? times[times.length - 1] + 0.55 : 1.5;
      const fIn = prog(lt, lastAt, 0.45);
      s.foot.style.opacity = clamp(fIn * 2.5).toFixed(3);
      s.foot.style.transform = `translateY(${lerp(2, 0, E.outExpo(fIn)).toFixed(2)}cqh)`;
      s.card.classList.toggle('is-ready', lt >= lastAt);
    },
    sfx(p) {
      const items = p.items || [{}, {}, {}, {}];
      const base = p.startAt == null ? 0.35 : p.startAt;
      const step = p.stagger == null ? 0.85 : p.stagger;
      const ev = [{ at: 0.02, kind: 'card', gain: 0.44 }];
      let lastAt = base;
      items.forEach((it, i) => {
        const tAt = it.at != null ? it.at : base + i * step;
        lastAt = Math.max(lastAt, tAt);
        ev.push({ at: tAt, kind: 'pop-soft', gain: 0.38 });
      });
      ev.push({ at: lastAt + 0.55, kind: 'ding', gain: 0.46 });
      return ev;
    }
  };
})();
