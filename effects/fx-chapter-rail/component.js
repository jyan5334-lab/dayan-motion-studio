/* 顶部常驻章节导航进度条（fx-chapter-rail）
   1:1 复刻全片顶部磨砂章节进度胶囊条，支持按 schedule 自动高亮推进。*/
(function () {
  'use strict';
  const DMS = window.DMS, C = DMS.components, E = DMS.ease, prog = DMS.prog, clamp = DMS.clamp, el = DMS.el, esc = DMS.esc;

  C['fx-chapter-rail'] = {
    enter: 'none',
    build(e, p) {
      e.classList.add('fx-chrail');
      const steps = Array.isArray(p.steps) && p.steps.length ? p.steps.slice(0, 7) : ['开场', '原理', '实测', '总结'];
      const ac = p.accent || '#38BDF8';
      const pill = el('div', 'cr-pill', '', e);
      pill.style.setProperty('--ac', ac);
      const nodes = [];
      steps.forEach((st, i) => {
        if (i > 0) el('span', 'cr-sep', '→', pill);
        const nd = el('span', 'cr-step', `<i class="cr-dot" data-attach="1"></i><em data-edit="step-${i}">${esc(st)}</em>`, pill);
        nodes.push(nd);
      });
      return { pill, nodes };
    },
    update(e, lt, p, s) {
      const fk = E.outCubic(prog(lt, 0, 0.35));
      s.pill.style.opacity = clamp(fk * 2.5).toFixed(3);
      let act = p.active != null ? Number(p.active) : 0;
      if (Array.isArray(p.schedule) && p.schedule.length) {
        act = 0;
        for (let i = 0; i < p.schedule.length; i++) {
          if (lt >= Number(p.schedule[i])) act = i;
        }
      }
      s.nodes.forEach((nd, i) => {
        nd.classList.toggle('is-active', i === act);
        nd.classList.toggle('is-done', i < act);
      });
    }
  };
})();
