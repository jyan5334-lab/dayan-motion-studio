/* 局部弹出荧光划重点（fx-quote-callout v2.0）
   什么时候用：展示长文档、聊天记录、报错日志或配置截图中的关键一两句时：背景窗口压暗退后，核心原文与荧光重点栏以悬浮大卡弹出，荧光笔从左到右刷亮核心句
   参数：
     brand     可选官方 Logo（如 "antigravity" / "claude"）
     title     背景窗口标题（如 "迁移方案确认 · 本地配置"）
     context   背景淡化上下文行（数组）
     img       可选背景真实截图
     quote     完整核心原文（可含 {{重点词}}，将自动清理花括号并提取到荧光重点栏，保持自然连续排版绝不断裂）
     hl        可选显式指定的荧光笔高亮重点句（优先级高于 {{...}}）
     hlColor   荧光笔颜色（默认 #FFE14D；可选 #4ADE80 / #60A5FA）
     tags      结论胶囊 [{t, hl}]
     popAt     弹出时刻（默认 0.4）
     sweepAt   荧光笔划线开始时刻（默认 0.9） */
(function () {
  'use strict';
  const DMS = window.DMS, C = DMS.components, E = DMS.ease, lerp = DMS.lerp, prog = DMS.prog, clamp = DMS.clamp, el = DMS.el;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  C['fx-quote-callout'] = {
    enter: 'none',
    build(e, p) {
      e.classList.add('fx-quote-callout');
      const wrap = el('div', 'qc-wrap', '', e);
      if (p.hlColor) wrap.style.setProperty('--qc-hl', p.hlColor);

      const rawQ = String(p.quote == null ? '所有迁移产物只写入独立插件目录，完全不影响原有工作流，随时可一键移除。' : p.quote);
      const match = rawQ.match(/\{\{(.*?)\}\}/);
      const cleanQuote = rawQ.replace(/\{\{(.*?)\}\}/g, '$1');
      const hlText = p.hl || (match ? match[1] : '完全不影响原有环境 · 零改动原文件');

      const logoSrc = p.logo || (p.brand ? `engine/logos/${p.brand}.svg` : '');

      const bg = el('div', 'qc-bg', '', wrap);
      bg.setAttribute('data-edit', 'bg');
      const ctxLines = (p.context && p.context.length ? p.context : [
        '1. 只读挂载原有目录，不修改或删除任何历史配置',
        '2. 独立插件沙箱隔离，与原有环境互不干扰'
      ]).map(l => `<div class="qc-ctx-line">${esc(l)}</div>`).join('');
      bg.innerHTML = `<div class="qc-bar">
          <span class="dots"><i></i><i></i><i></i></span>
          ${logoSrc ? `<img class="qc-blogo" src="${esc(logoSrc)}" alt=""/>` : ''}
          <span class="qc-bt" data-edit="title">${esc(p.title || '文档原文摘录')}</span>
        </div>
        <div class="qc-bg-body">${p.img ? `<img class="qc-img" src="${esc(p.img)}" alt=""/>` : ctxLines}</div>`;

      const fg = el('div', 'qc-fg', '', wrap);
      const card = el('div', 'qc-card', '', fg);
      card.setAttribute('data-edit', 'quote-card');
      card.innerHTML = `
        <div class="qc-kicker">核心摘录 · HIGHLIGHT</div>
        <div class="qc-q" data-edit="quote">${esc(cleanQuote)}</div>
        <div class="qc-hl-row">
          <span class="qc-hl-mark" data-edit="hl">${esc(hlText)}</span>
        </div>`;

      const tagsWrap = el('div', 'qc-tags', '', fg);
      tagsWrap.setAttribute('data-edit', 'tags');
      const tags = (p.tags || []).map((tg, i) => {
        const d = el('div', `qc-tag ${tg.hl ? 'is-hl' : ''}`, esc(tg.t || ''), tagsWrap);
        d.setAttribute('data-edit', `tag-${i}`);
        return d;
      });

      return { bg, card, hlMark: card.querySelector('.qc-hl-mark'), tags };
    },
    update(e, lt, p, s) {
      const fin = E.outCubic(prog(lt, 0, 0.34));
      const popAt = p.popAt == null ? 0.38 : Number(p.popAt);
      const pk = E.outBack(prog(lt, popAt, 0.48), 1.25);
      const swAt = p.sweepAt == null ? popAt + 0.44 : Number(p.sweepAt);

      s.bg.style.opacity = fin.toFixed(3);
      s.bg.style.filter = `blur(${lerp(0, 2.2, pk).toFixed(2)}px) brightness(${lerp(1, 0.62, pk).toFixed(2)})`;
      s.bg.style.transform = `scale(${lerp(1, 0.96, pk).toFixed(4)})`;

      s.card.style.opacity = clamp(prog(lt, popAt, 0.24) * 2.8).toFixed(3);
      s.card.style.transform = `translateY(${lerp(4, 0, pk).toFixed(2)}cqh) scale(${lerp(0.88, 1, pk).toFixed(4)})`;

      if (s.hlMark) {
        const hk = E.outCubic(prog(lt, swAt, 0.48));
        s.hlMark.style.backgroundSize = `${(hk * 100).toFixed(1)}% 100%`;
        s.hlMark.style.color = hk > 0.35 ? '#14161A' : '#FFFFFF';
      }

      s.tags.forEach((tg, i) => {
        const tk = E.outBack(prog(lt, swAt + 0.2 + i * 0.16, 0.38), 1.35);
        tg.style.opacity = clamp(tk * 2.4).toFixed(3);
        tg.style.transform = `translateY(${lerp(2.4, 0, tk).toFixed(2)}cqh) scale(${lerp(0.86, 1, tk).toFixed(4)})`;
      });
    },
    sfx(p) {
      const popAt = p.popAt == null ? 0.38 : Number(p.popAt);
      const swAt = p.sweepAt == null ? popAt + 0.44 : Number(p.sweepAt);
      return [
        { at: 0.05, kind: 'swoosh-in', gain: 0.38 },
        { at: popAt, kind: 'card-slide', gain: 0.52 },
        { at: swAt, kind: 'swoosh-soft', gain: 0.45 },
      ];
    },
  };
})();
