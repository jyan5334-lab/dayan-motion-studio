/* 单窗左缩变双窗实时对比（fx-stage-compare-morph）
   1:1 复刻 Antigravity 做的 -> 缩移左侧 + Claude 做的 滑入右侧 + ≈ 徽章弹出。*/
(function () {
  'use strict';
  const DMS = window.DMS, C = DMS.components, E = DMS.ease, lerp = DMS.lerp, prog = DMS.prog, clamp = DMS.clamp, el = DMS.el, esc = DMS.esc;

  function makeWin(cls, cfg, prefix) {
    const ac = cfg.accent || '#38BDF8';
    const ms = (cfg.metrics || []).slice(0, 3).map((m, i) => `
      <div class="scm-m">
        <div class="scm-mk" data-edit="${prefix}-mk-${i}">${esc(m.k || '')}</div>
        <div class="scm-mv" data-edit="${prefix}-mv-${i}">${esc(m.v || '')}</div>
      </div>`).join('');
    return `
      <div class="scm-win ${cls}" style="--ac:${esc(ac)}">
        <div class="scm-bar">
          <div class="scm-dots" data-attach="1"><i></i><i></i><i></i></div>
          <span class="scm-wtitle" data-edit="${prefix}-title">${esc(cfg.title || '')}</span>
          ${cfg.badge ? `<span class="scm-wbadge" data-edit="${prefix}-badge">${esc(cfg.badge)}</span>` : ''}
        </div>
        <div class="scm-content">
          <div class="scm-hl" data-edit="${prefix}-hl">${esc(cfg.headline || '')}</div>
          <div class="scm-metrics">${ms}</div>
          ${cfg.note ? `<div class="scm-note" data-edit="${prefix}-note">${esc(cfg.note)}</div>` : ''}
        </div>
      </div>`;
  }

  C['fx-stage-compare-morph'] = {
    enter: 'none',
    build(e, p) {
      e.classList.add('fx-scm');
      const left = p.left || { title: '方案 A', headline: '初始单窗演示', metrics: [{ k: '指标', v: '98%' }] };
      const right = p.right || { title: '方案 B', headline: '对照窗无缝滑入', metrics: [{ k: '指标', v: '99%' }] };
      const wrap = el('div', 'scm-wrap', `
        ${makeWin('scm-left', left, 'left')}
        <div class="scm-mid">
          <div class="scm-sym" data-edit="symbol">${esc(p.symbol || '≈')}</div>
          ${p.relation ? `<div class="scm-rel" data-edit="relation">${esc(p.relation)}</div>` : ''}
        </div>
        ${makeWin('scm-right', right, 'right')}
      `, e);
      return {
        leftEl: wrap.querySelector('.scm-left'),
        rightEl: wrap.querySelector('.scm-right'),
        midEl: wrap.querySelector('.scm-mid'),
      };
    },
    update(e, lt, p, s) {
      const splitAt = p.splitAt != null ? Number(p.splitAt) : 1.25;
      const inK = E.outExpo(prog(lt, 0, 0.45));
      const spK = E.inOutCubic(prog(lt, splitAt, 0.65));
      const midK = E.outBack(prog(lt, splitAt + 0.42, 0.45), 1.45);
      const isPort = e.offsetHeight > e.offsetWidth;

      if (isPort) {
        // 竖屏：上半单窗上移，下半滑入右窗，中间弹出关系徽章
        const ly = lerp(24, 0, spK);
        const lsc = lerp(1.06, 1.0, spK);
        s.leftEl.style.opacity = clamp(inK * 2.5).toFixed(3);
        s.leftEl.style.transform = `translateY(${(ly + lerp(16, 0, inK)).toFixed(1)}%) scale(${lsc.toFixed(4)})`;
        s.rightEl.style.opacity = clamp(spK * 1.4).toFixed(3);
        s.rightEl.style.transform = `translateY(${lerp(28, 0, spK).toFixed(1)}%)`;
      } else {
        // 横屏：左窗先居中放大，到达 splitAt 平滑左缩到左半，右窗从右侧滑入
        const lx = lerp(56, 0, spK);
        const lsc = lerp(1.12, 1.0, spK);
        s.leftEl.style.opacity = clamp(inK * 2.5).toFixed(3);
        s.leftEl.style.transform = `translateX(${lx.toFixed(2)}%) translateY(${lerp(18, 0, inK).toFixed(1)}px) scale(${lsc.toFixed(4)})`;
        s.rightEl.style.opacity = clamp(spK * 1.35).toFixed(3);
        s.rightEl.style.transform = `translateX(${lerp(36, 0, spK).toFixed(2)}%) scale(${lerp(0.92, 1.0, spK).toFixed(4)})`;
      }

      s.midEl.style.opacity = clamp(midK).toFixed(3);
      s.midEl.style.transform = `scale(${lerp(0.45, 1.0, clamp(midK, 0, 1.2)).toFixed(4)})`;
    }
  };
})();
