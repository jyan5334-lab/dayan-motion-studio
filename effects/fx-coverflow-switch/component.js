/* 空间卡片轮播翻页舞台（fx-coverflow-switch v2.0）
   什么时候用：大章节切换、依次介绍多个工具/软件（支持真实截图 + 官方 Logo）、居中放大展开进入演示，或结尾聚合成网格总览墙
   参数：
     title     可选顶部总标题（如 "7 款 · AI SaaS 订阅工具"）
     items     [{brand 官方Logo, title, sub, tags:[...], color, img 真实截图, url}]
     active    初始居中卡索引（默认 0）
     to        目标居中卡索引（默认 1）
     switchAt  从 active 滑向 to 的时刻（默认 0.85）
     steps     可选多步轮播 [{idx, at}]
     expandAt  可选：目标卡居中后平滑放大铺满主舞台的时刻（真·翻页进入演示）
     gridAt    可选：所有卡片拉远聚合成 2×N 网格总览墙的时刻 */
(function () {
  'use strict';
  const DMS = window.DMS, C = DMS.components, E = DMS.ease, lerp = DMS.lerp, prog = DMS.prog, clamp = DMS.clamp, el = DMS.el;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  function buildCardContent(it, i) {
    const logoSrc = it.logo || (it.brand ? `engine/logos/${it.brand}.svg` : '');
    const tags = Array.isArray(it.tags) ? it.tags : (it.tag ? [it.tag] : []);
    const tagHtml = tags.map((tg, ti) => `<span class="cf-pill" data-edit="tag-${i}-${ti}">${esc(tg)}</span>`).join('');
    const header = `<div class="cf-hdr">
      <div class="cf-brand">
        ${logoSrc ? `<span class="cf-lbox"><img src="${esc(logoSrc)}" alt=""/></span>` : `<span class="cf-lbox cf-idx">${String(i + 1).padStart(2, '0')}</span>`}
        <span class="cf-name" data-edit="title-${i}">${esc(it.title || '')}</span>
      </div>
      <div class="cf-pills">${tagHtml}</div>
    </div>`;

    const bodyInner = it.img
      ? `<div class="cf-shot"><img src="${esc(it.img)}" alt=""/></div>`
      : `<div class="cf-mock">
          <div class="cf-mbar"><span class="dots"><i></i><i></i><i></i></span><span class="cf-murl">${esc(it.url || ((it.title || 'app').toLowerCase().replace(/\s+/g, '') + '.ai'))}</span></div>
          <div class="cf-mgrid">
            <div class="cf-mmain">
              <div class="cf-mhero">${logoSrc ? `<img class="cf-mlogo" src="${esc(logoSrc)}" alt=""/>` : ''}<div class="cf-msub" data-edit="sub-${i}">${esc(it.sub || '高效 AI 工作流引擎')}</div></div>
              <div class="cf-mstats">
                <div class="cf-stat-chip">60fps · 实时同步</div>
                <div class="cf-stat-chip is-accent">已接入工作流</div>
              </div>
            </div>
          </div>
        </div>`;

    const foot = it.img && it.sub ? `<div class="cf-foot" data-edit="sub-${i}">${esc(it.sub)}</div>` : '';
    return header + `<div class="cf-win">${bodyInner}</div>` + foot;
  }

  C['fx-coverflow-switch'] = {
    enter: 'none',
    build(e, p) {
      e.classList.add('fx-coverflow-switch');
      const items = (p.items && p.items.length ? p.items : [
        { brand: 'antigravity', title: 'Antigravity', sub: '原生多智能体与自动化工作流', tags: ['Agent', 'MCP'], color: '#4DA3FF' },
        { brand: 'claude', title: 'Claude Code', sub: '复杂架构与前端工程主力', tags: ['CLI', 'API'], color: '#F59E0B' },
        { brand: 'cursor', title: 'Cursor', sub: '沉浸式代码编辑与局部补全', tags: ['IDE'], color: '#22D3EE' },
        { brand: 'gemini', title: 'Gemini 4', sub: '多模态视频理解与中文长文', tags: ['多模态', 'API'], color: '#A78BFA' },
      ]).map(it => typeof it === 'string' ? { title: it } : it);

      const wrap = el('div', 'cf-wrap', '', e);
      let head = null;
      if (p.title) {
        head = el('div', 'cf-head', esc(p.title), wrap);
        head.setAttribute('data-edit', 'title');
      }
      const stage = el('div', 'cf-stage', '', wrap);
      const cards = items.map((it, i) => {
        const card = el('div', 'cf-card', buildCardContent(it, i), stage);
        card.setAttribute('data-edit', `card-${i}`);
        if (it.color) card.style.setProperty('--cc', it.color);
        return card;
      });
      return { head, stage, cards, n: items.length };
    },
    update(e, lt, p, s) {
      const fin = E.outCubic(prog(lt, 0, 0.36));
      const rect = e.getBoundingClientRect();
      const isPort = rect.height > rect.width * 0.95;

      let cur = p.active == null ? 0 : Number(p.active);
      if (p.steps && p.steps.length) {
        cur = p.steps[0].idx;
        for (let i = 1; i < p.steps.length; i++) {
          const st = p.steps[i];
          cur = lerp(cur, st.idx, E.inOutCubic(prog(lt, st.at, 0.65)));
        }
      } else if (p.to != null && s.n > 1) {
        const sw = p.switchAt == null ? 0.85 : Number(p.switchAt);
        cur = lerp(cur, Number(p.to), E.inOutCubic(prog(lt, sw, 0.68)));
      }

      const expK = p.expandAt != null ? E.inOutCubic(prog(lt, Number(p.expandAt), 0.58)) : 0;
      const gK = p.gridAt != null ? E.inOutCubic(prog(lt, Number(p.gridAt), 0.68)) : 0;

      if (s.head) {
        const hOp = fin * (1 - expK);
        s.head.style.opacity = clamp(hOp).toFixed(3);
        s.head.style.transform = `translate(-50%, ${lerp(-2.5, 0, fin).toFixed(2)}cqh)`;
      }

      const cols = isPort ? Math.min(2, s.n) : (s.n <= 4 ? 2 : Math.min(4, Math.ceil(s.n / 2)));
      const rows = Math.ceil(s.n / cols);
      const stepX = isPort ? 76 : 56;

      s.cards.forEach((card, i) => {
        const diff = i - cur;
        const absD = Math.abs(diff);

        // 1) Cover Flow 轮播状态
        let cfX = diff * stepX;
        let cfY = absD * 1.6;
        let cfS = clamp(1.04 - absD * 0.16, 0.76, 1.04);
        let cfRy = clamp(-diff * 13, -24, 24);
        let cfOp = clamp(1 - absD * 0.36, 0.24, 1);

        // 2) 若开启 expandAt：居中卡放大展开成主演示舞台，两侧卡向外退场
        if (expK > 0) {
          if (absD < 0.45) {
            cfS = lerp(cfS, isPort ? 1.18 : 1.38, expK);
            cfY = lerp(cfY, 0, expK);
            cfRy = lerp(cfRy, 0, expK);
          } else {
            cfX = lerp(cfX, cfX * 1.55, expK);
            cfOp = lerp(cfOp, 0, expK);
          }
        }

        // 3) 网格总览状态（gridAt）
        const col = i % cols;
        const row = Math.floor(i / cols);
        const cellW = (isPort ? 92 : 90) / cols;
        const cellH = (isPort ? 76 : 74) / rows;
        const grX = (col - (cols - 1) / 2) * cellW;
        const grY = (row - (rows - 1) / 2) * cellH + (s.head ? 4 : 0);
        const grS = isPort ? (0.58) : (cols <= 2 ? 0.66 : 0.48);

        const x = lerp(cfX, grX, gK);
        const y = lerp(cfY, grY, gK);
        const sc = lerp(cfS, grS, gK) * lerp(0.9, 1, fin);
        const ry = lerp(cfRy, 0, gK);
        const op = lerp(cfOp, 1, gK) * fin;

        card.style.opacity = clamp(op).toFixed(3);
        card.style.zIndex = String(Math.round(100 - absD * 12));
        card.style.transform = `translate3d(${x.toFixed(2)}cqw, ${y.toFixed(2)}cqh, 0) perspective(130cqw) rotateY(${ry.toFixed(2)}deg) scale(${sc.toFixed(4)})`;
        card.classList.toggle('is-active', gK < 0.5 && absD < 0.35);
      });
    },
    sfx(p) {
      const ev = [{ at: 0.05, kind: 'swoosh-in', gain: 0.45 }];
      if (p.steps && p.steps.length) {
        p.steps.slice(1).forEach(st => ev.push({ at: st.at, kind: 'card-slide', gain: 0.48 }));
      } else if (p.to != null) {
        ev.push({ at: p.switchAt == null ? 0.85 : Number(p.switchAt), kind: 'card-slide', gain: 0.5 });
      }
      if (p.expandAt != null) ev.push({ at: Number(p.expandAt), kind: 'swoosh-in', gain: 0.46 });
      if (p.gridAt != null) ev.push({ at: Number(p.gridAt), kind: 'swoosh-out', gain: 0.42 });
      return ev;
    },
  };
})();
