/* 上下文膨胀与压缩（fx-context-compact）—— 通用可编辑动效
   什么时候用：讲长对话上下文像滚雪球一样膨胀爆满报 413 错误/产生幻觉、敲 /compact 一键压缩释放大量空间的场景。
   特点：4 轮滚雪球柱状累加 → 爆满 413 红警 → /compact 触发压缩释放绿色摘要，纯时间函数，全画幅自适应，满足可编辑十条规范。 */
(function () {
  'use strict';
  const DMS = window.DMS, C = DMS.components, E = DMS.ease, lerp = DMS.lerp, prog = DMS.prog, clamp = DMS.clamp, el = DMS.el;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  C['fx-context-compact'] = {
    enter: 'none',
    build(e, p) {
      e.classList.add('fx-context-compact');
      const title = p.title || '上下文滚雪球消耗监控';
      const cmd = p.cmd || '/compact';
      const cmdDesc = p.cmdDesc || '一键压缩历史记录';
      const alertTxt = p.alert || '413 爆满 · 重复扣费';
      const savedTxt = p.saved || '释放 74% 空间';
      const peakPct = p.peak == null ? 96 : Number(p.peak);
      const afterPct = p.after == null ? 22 : Number(p.after);
      const turns = p.turns || [
        { t: '第 1 轮对话', v: 18 },
        { t: '第 5 轮对话', v: 44 },
        { t: '第 12 轮对话', v: 74 },
        { t: '第 20 轮对话', v: 96 }
      ];

      const rowsHtml = turns.map((row, i) => `
        <div class="cc-row" data-idx="${i}" data-edit="turn-${i + 1}">
          <span class="cc-lbl">${esc(row.t)}</span>
          <div class="cc-trk"><div class="cc-bar"></div></div>
          <span class="cc-pct">${row.v}%</span>
        </div>
      `).join('');

      const card = el('div', 'cc-card', `
        <div class="cc-head" data-edit="header">
          <span class="cc-title" data-edit="title">${esc(title)}</span>
          <span class="cc-stat" data-edit="status">18%</span>
        </div>

        <div class="cc-rows" data-edit="turns">
          ${rowsHtml}
        </div>

        <div class="cc-cmd-bar" data-edit="command">
          <span class="cc-cmd-chip">${esc(cmd)}</span>
          <span class="cc-cmd-desc">${esc(cmdDesc)}</span>
          <span class="cc-result" data-edit="result">${esc(savedTxt)}</span>
        </div>
      `, e);

      return {
        card,
        stat: card.querySelector('.cc-stat'),
        rows: [...card.querySelectorAll('.cc-row')],
        bars: [...card.querySelectorAll('.cc-bar')],
        pcts: [...card.querySelectorAll('.cc-pct')],
        cmdBar: card.querySelector('.cc-cmd-bar'),
        result: card.querySelector('.cc-result'),
        turns, alertTxt, savedTxt, peakPct, afterPct
      };
    },
    update(e, lt, p, s) {
      const kIn = prog(lt, 0, 0.5);
      const sp = E.spring(kIn, 0.62, 11);
      s.card.style.opacity = clamp(kIn * 2.5).toFixed(3);
      s.card.style.transform = `translateY(${lerp(3.5, 0, E.outExpo(kIn)).toFixed(2)}cqh) scale(${lerp(0.94, 1, sp).toFixed(4)})`;
      s.card.style.filter = `blur(${lerp(8, 0, E.outQuart(kIn)).toFixed(2)}px)`;

      const stagger = p.stagger == null ? 0.42 : p.stagger;
      const startAt = p.startAt == null ? 0.35 : p.startAt;
      const compactAt = p.compactAt == null ? startAt + s.turns.length * stagger + 0.85 : p.compactAt;
      const compK = E.inOutCubic(prog(lt, compactAt, 0.65));

      let currentMax = 0;
      s.turns.forEach((row, i) => {
        const u = E.outCubic(prog(lt, startAt + i * stagger, 0.45));
        const target = Number(row.v || 20);
        const compressedTarget = Math.max(8, Math.round((s.afterPct / Math.max(1, s.peakPct)) * target));
        const curV = lerp(target * u, compressedTarget, compK);
        if (u > 0.05) currentMax = Math.max(currentMax, curV);
        s.rows[i].style.opacity = clamp(u * 3).toFixed(3);
        s.bars[i].style.width = `${clamp(curV, 0, 100).toFixed(1)}%`;
        s.pcts[i].textContent = `${Math.round(curV)}%`;
      });

      const isOver = lt >= startAt + (s.turns.length - 1) * stagger + 0.25 && compK < 0.35;
      const isDone = compK >= 0.6;
      const mode = isDone ? 'clean' : isOver ? 'danger' : 'grow';
      s.card.setAttribute('data-mode', mode);

      if (isDone) {
        s.stat.textContent = `${Math.round(lerp(s.peakPct, s.afterPct, compK))}% · 轻装`;
      } else if (isOver) {
        s.stat.textContent = s.alertTxt;
      } else {
        s.stat.textContent = `已占 ${Math.round(currentMax)}%`;
      }

      const cmdIn = prog(lt, compactAt - 0.35, 0.35);
      s.cmdBar.style.opacity = clamp(cmdIn * 2.5).toFixed(3);
      s.cmdBar.style.transform = `translateY(${lerp(2.5, 0, E.outExpo(cmdIn)).toFixed(2)}cqh)`;

      const resIn = prog(lt, compactAt + 0.45, 0.35);
      const resSp = E.spring(resIn, 0.58, 12);
      s.result.style.opacity = clamp(resIn * 3).toFixed(3);
      s.result.style.transform = `scale(${lerp(0.76, 1, resSp).toFixed(4)})`;
    },
    sfx(p) {
      const startAt = p.startAt == null ? 0.35 : p.startAt;
      const stagger = p.stagger == null ? 0.42 : p.stagger;
      const n = (p.turns && p.turns.length) || 4;
      const overAt = startAt + (n - 1) * stagger + 0.25;
      const compactAt = p.compactAt == null ? startAt + n * stagger + 0.85 : p.compactAt;
      return [
        { at: 0.02, kind: 'card', gain: 0.44 },
        { at: startAt, kind: 'pop-soft', gain: 0.32 },
        { at: overAt, kind: 'error', gain: 0.52 },
        { at: compactAt - 0.15, kind: 'click', gain: 0.45 },
        { at: compactAt, kind: 'whoosh', gain: 0.46 },
        { at: compactAt + 0.55, kind: 'success', gain: 0.52 }
      ];
    }
  };
})();
