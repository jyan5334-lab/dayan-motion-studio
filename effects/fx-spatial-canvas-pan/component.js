/* 无限画布网格延展与周期表点亮（fx-spatial-canvas-pan）
   1:1 复刻多平台 4->8 延展 & 元素周期表逐格亮灯聚焦。*/
(function () {
  'use strict';
  const DMS = window.DMS, C = DMS.components, E = DMS.ease, lerp = DMS.lerp, prog = DMS.prog, clamp = DMS.clamp, el = DMS.el, esc = DMS.esc;

  C['fx-spatial-canvas-pan'] = {
    enter: 'none',
    build(e, p) {
      e.classList.add('fx-scp');
      const tiles = Array.isArray(p.tiles) && p.tiles.length ? p.tiles.slice(0, 8) : [
        { code: '01', badge: 'CORE', name: '核心节点 A', desc: '主力模块', accent: '#38BDF8' },
        { code: '02', badge: 'CORE', name: '核心节点 B', desc: '高频模块', accent: '#FACC15' },
        { code: '03', badge: 'EXT', name: '延展节点 C', desc: '生态接入', accent: '#A78BFA' },
        { code: '04', badge: 'EXT', name: '延展节点 D', desc: '自动协同', accent: '#34D399' }
      ];
      const hdr = el('div', 'scp-hdr', `
        <div class="scp-title" data-edit="title">${esc(p.title || '能力矩阵')}</div>
        ${p.sub ? `<div class="scp-sub" data-edit="sub">${esc(p.sub)}</div>` : ''}
      `, e);
      const grid = el('div', 'scp-grid', '', e);
      grid.style.setProperty('--cols', String(Math.min(4, Math.max(2, Math.ceil(tiles.length / 2)))));
      const items = tiles.map((t, i) => {
        const ac = t.accent || '#38BDF8';
        const card = el('div', 'scp-tile', `
          <div class="scp-top">
            <span class="scp-num" data-attach="1">0${i + 1}</span>
            ${t.badge ? `<span class="scp-badge" data-edit="tile-${i}-badge">${esc(t.badge)}</span>` : ''}
          </div>
          <div class="scp-code" data-edit="tile-${i}-code">${esc(t.code || '')}</div>
          <div class="scp-name" data-edit="tile-${i}-name">${esc(t.name || '')}</div>
          ${t.desc ? `<div class="scp-desc" data-edit="tile-${i}-desc">${esc(t.desc)}</div>` : ''}
        `, grid);
        card.style.setProperty('--ac', ac);
        return { el: card, idx: i };
      });
      return { hdr, grid, items, n: tiles.length };
    },
    update(e, lt, p, s) {
      const initCnt = Math.min(s.n, Math.max(1, Number(p.initialCount || Math.ceil(s.n / 2))));
      const expandAt = p.expandAt != null ? Number(p.expandAt) : 1.3;
      const focusSet = new Set(Array.isArray(p.focusIndices) ? p.focusIndices.map(Number) : []);
      const focusAt = expandAt + 0.95;
      const focusK = focusSet.size ? E.inOutCubic(prog(lt, focusAt, 0.45)) : 0;

      const hq = E.outCubic(prog(lt, 0, 0.38));
      s.hdr.style.opacity = clamp(hq * 2.5).toFixed(3);
      s.hdr.style.transform = `translateY(${lerp(-14, 0, hq).toFixed(1)}px)`;

      s.items.forEach((it, i) => {
        const isFirstWave = i < initCnt;
        const startT = isFirstWave ? (0.14 + i * 0.12) : (expandAt + (i - initCnt) * 0.11);
        const q = prog(lt, startT, 0.40);
        const k = E.outBack(q, 1.28);
        const isFocus = focusSet.has(i);
        const dimOp = focusSet.size ? (isFocus ? 1 : lerp(1, 0.42, focusK)) : 1;
        const sc = lerp(0.84, 1.0, k) * (isFocus ? lerp(1.0, 1.05, focusK) : 1);
        it.el.style.opacity = (clamp(q * 3.5) * dimOp).toFixed(3);
        it.el.style.transform = `translateY(${lerp(22, 0, k).toFixed(1)}px) scale(${sc.toFixed(4)})`;
        it.el.classList.toggle('is-focus', isFocus && focusK > 0.35);
      });
    }
  };
})();
