/* 多日液位消耗告警柱（fx-quota-bottles v2.0 —— 100% 纯 lt 时间函数驱动，零 CSS transition）
   什么时候用：讲周额度、Token 消耗、电量或资源随天数快速掉血见底时：多日圆角液位瓶（顶部带定时图标）随天数依次下降，跌破阈值线按 lt 实时插值由蓝变红，并弹出系统限额告警条
   参数：
     brand       可选官方 Logo
     title       顶部标题
     sub         右侧角标（如 "每天仅跑定时任务"）
     threshold   警戒线百分比（默认 50）
     items       [{label, level(0-100), tag, warn(boolean), runs(顶部图标数 1-3)}]
     alertTitle  可选见底后弹出的系统限额主提示（如 "已达到本周用量限额"）
     alertSub    可选副提示（如 "3 天后重置 · 覆盖不了一周"）
     every       每根柱子间隔启动时间（默认 0.34） */
(function () {
  'use strict';
  const DMS = window.DMS, C = DMS.components, E = DMS.ease, lerp = DMS.lerp, prog = DMS.prog, clamp = DMS.clamp, el = DMS.el;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  function mixRgb(a, b, k) {
    return `rgb(${Math.round(lerp(a[0], b[0], k))},${Math.round(lerp(a[1], b[1], k))},${Math.round(lerp(a[2], b[2], k))})`;
  }
  const BLUE_TOP = [56, 189, 248], BLUE_BOT = [2, 132, 199];
  const RED_TOP = [251, 113, 133], RED_BOT = [190, 18, 60];
  const BD_NORM = [255, 255, 255], BD_RED = [255, 93, 108];

  const CLOCK_SVG = `<svg class="qb-clk" viewBox="0 0 16 16" fill="none"><circle cx="8" cy="8" r="6.5" stroke="currentColor" stroke-width="1.5"/><path d="M8 4.5V8l2.5 1.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>`;

  C['fx-quota-bottles'] = {
    enter: 'none',
    build(e, p) {
      e.classList.add('fx-quota-bottles');
      const items = p.items && p.items.length ? p.items : [
        { label: '第 1 天', level: 82, runs: 2 },
        { label: '第 2 天', level: 58, runs: 2 },
        { label: '第 3 天', level: 36, tag: '过半', warn: true, runs: 2 },
        { label: '第 4 天', level: 8, tag: '见底', warn: true, runs: 2 },
        { label: '第 5 天', level: 0, tag: '限额', warn: true, runs: 0 },
      ];
      const th = p.threshold == null ? 50 : clamp(Number(p.threshold), 10, 90);
      const logoSrc = p.logo || (p.brand ? `engine/logos/${p.brand}.svg` : '');

      const wrap = el('div', 'qb-wrap', '', e);
      const head = el('div', 'qb-head',
        `<div class="qb-hleft">
          ${logoSrc ? `<span class="qb-lbox"><img src="${esc(logoSrc)}" alt=""/></span>` : ''}
          <div class="qb-title" data-edit="title">${esc(p.title || '本周额度消耗监控')}</div>
        </div>` +
        (p.sub ? `<div class="qb-sub" data-edit="sub">${esc(p.sub)}</div>` : ''), wrap);

      const grid = el('div', 'qb-grid', '', wrap);
      const cols = items.map((it, i) => {
        const col = el('div', 'qb-col', '', grid);
        col.setAttribute('data-edit', `col-${i}`);
        const runs = it.runs == null ? 2 : clamp(Number(it.runs), 0, 3);
        const clkHtml = runs > 0 ? new Array(runs).fill(CLOCK_SVG).join('') : `<span class="qb-lock">✕</span>`;
        col.innerHTML = `<div class="qb-clks">${clkHtml}</div>
          <div class="qb-day" data-edit="day-${i}">${esc(it.label || '')}</div>
          <div class="qb-bottle">
            <div class="qb-th-zone" data-attach="col-${i}" style="height:${th}%"></div>
            <div class="qb-liq"><div class="qb-wave"></div></div>
            ${it.tag ? `<div class="qb-tag" data-edit="tag-${i}">${esc(it.tag)}</div>` : ''}
          </div>
          <div class="qb-pct" data-edit="pct-${i}">100%</div>`;
        return {
          col,
          bottle: col.querySelector('.qb-bottle'),
          liq: col.querySelector('.qb-liq'),
          wave: col.querySelector('.qb-wave'),
          tag: col.querySelector('.qb-tag'),
          pct: col.querySelector('.qb-pct'),
          target: clamp(Number(it.level == null ? 50 : it.level), 0, 100),
          warn: it.warn != null ? !!it.warn : (Number(it.level) <= th),
        };
      });

      let alertEl = null;
      if (p.alertTitle) {
        alertEl = el('div', 'qb-alert',
          `<span class="qb-aico">!</span>
           <div class="qb-atxt">
             <div class="qb-at" data-edit="alert-title">${esc(p.alertTitle)}</div>
             ${p.alertSub ? `<div class="qb-as" data-edit="alert-sub">${esc(p.alertSub)}</div>` : ''}
           </div>`, wrap);
        alertEl.setAttribute('data-edit', 'alert');
      }

      return { wrap, head, cols, th, alertEl };
    },
    update(e, lt, p, s) {
      const fin = E.outCubic(prog(lt, 0, 0.34));
      s.wrap.style.opacity = fin.toFixed(3);
      const every = p.every == null ? 0.34 : Number(p.every);

      let lastWarnT = 0;
      s.cols.forEach((c, i) => {
        const st = 0.2 + i * every;
        const k = E.inOutCubic(prog(lt, st, 0.56));
        const curLv = lerp(100, c.target, k);
        // 纯 lt 函数驱动的蓝→红平滑插值（零 CSS transition）
        const warnK = c.warn ? E.outCubic(prog(lt, st + 0.22, 0.34)) : 0;
        const actK = Math.sin(clamp(prog(lt, st, 0.65)) * Math.PI);

        const topCol = mixRgb(BLUE_TOP, RED_TOP, warnK);
        const botCol = mixRgb(BLUE_BOT, RED_BOT, warnK);
        c.liq.style.height = curLv.toFixed(1) + '%';
        c.liq.style.background = `linear-gradient(180deg, ${topCol}, ${botCol})`;

        if (c.wave) {
          const wy = Math.sin(lt * 5.2 + i * 1.4) * 0.35;
          c.wave.style.transform = `translateY(${wy.toFixed(2)}cqh)`;
        }

        const bdAlpha = lerp(0.18, 0.85, Math.max(actK * 0.7, warnK));
        const bdCol = mixRgb(BD_NORM, BD_RED, warnK);
        c.bottle.style.borderColor = bdCol.replace('rgb(', 'rgba(').replace(')', `,${bdAlpha.toFixed(2)})`);

        c.pct.textContent = Math.round(curLv) + '%';
        c.pct.style.color = mixRgb([226, 232, 240], [251, 113, 133], warnK);

        if (c.tag) {
          const tk = E.outBack(prog(lt, st + 0.36, 0.34), 1.4);
          c.tag.style.opacity = clamp(tk * 2.4).toFixed(3);
          c.tag.style.transform = `translate(-50%, -50%) scale(${lerp(0.55, 1, tk).toFixed(4)})`;
        }
        if (c.warn) lastWarnT = Math.max(lastWarnT, st + 0.42);
      });

      if (s.alertEl) {
        const aAt = p.alertAt == null ? Math.max(1.6, lastWarnT) : Number(p.alertAt);
        const ak = E.outBack(prog(lt, aAt, 0.44), 1.25);
        s.alertEl.style.opacity = clamp(prog(lt, aAt, 0.22) * 3).toFixed(3);
        s.alertEl.style.transform = `translateY(${lerp(3, 0, ak).toFixed(2)}cqh) scale(${lerp(0.92, 1, ak).toFixed(4)})`;
      }
    },
    sfx(p) {
      const items = p.items || [{}, {}, {}, {}, {}];
      const every = p.every == null ? 0.34 : Number(p.every);
      const ev = [{ at: 0.05, kind: 'swoosh-in', gain: 0.38 }];
      let lastWarn = 1.6;
      items.forEach((it, i) => {
        const st = 0.2 + i * every;
        if (it.tag || it.warn) {
          ev.push({ at: st + 0.36, kind: 'alert-soft', gain: 0.42 });
          lastWarn = st + 0.42;
        }
      });
      if (p.alertTitle) ev.push({ at: p.alertAt == null ? lastWarn : Number(p.alertAt), kind: 'impact', gain: 0.5 });
      return ev;
    },
  };
})();
