(function () {
  'use strict';
  const DMS = window.DMS, C = DMS.components, E = DMS.ease, prog = DMS.prog, clamp = DMS.clamp, lerp = DMS.lerp;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  C['fx-title-dock'] = {
    enter: 'none',
    build(el, p) {
      el.classList.add('fx-title-dock');
      const tags = Array.isArray(p.tags) ? p.tags.slice(0, 3) : ['深度对谈', '真实测评', '清醒共鸣'];
      el.innerHTML = `
        <div class="td-stage" data-edit="td-stage">
          <div class="td-backdrop" data-attach="td-stage"></div>
          <div class="td-card" data-edit="td-card">
            <div class="td-eyebrow" data-edit="td-eyebrow">${esc(p.eyebrow || 'AI ERA · DIALOGUE')}</div>
            <div class="td-title" data-edit="td-title">${esc(p.title || 'AI 时代，人该何去何从？')}</div>
            <div class="td-sub" data-edit="td-sub">${esc(p.sub || '实测 6 大主流平台 · 7 个 AI 的深度回答')}</div>
            <div class="td-tags" data-edit="td-tags">
              ${tags.map((t, i) => `<span class="td-tag" data-edit="td-tag-${i}">${esc(t)}</span>`).join('')}
            </div>
          </div>
        </div>
      `;
      return {
        backdrop: el.querySelector('.td-backdrop'),
        card: el.querySelector('.td-card'),
        eyebrow: el.querySelector('.td-eyebrow'),
        title: el.querySelector('.td-title'),
        sub: el.querySelector('.td-sub'),
        tagsWrap: el.querySelector('.td-tags'),
        tags: [...el.querySelectorAll('.td-tag')],
      };
    },
    update(el, lt, p, s) {
      const dockAt = p.dockAt == null ? 2.6 : Number(p.dockAt);
      const dockDur = p.dockDur == null ? 0.75 : Number(p.dockDur);
      const isRight = (p.corner || 'tl') === 'tr';

      const inP = E.outExpo(prog(lt, 0, 0.55));
      const subP = E.outCubic(prog(lt, 0.35, 0.45));
      const dk = E.inOutCubic(prog(lt, dockAt, dockDur));

      // 背景暗幕：前段浓郁电影底衬托大字，停靠时优雅淡出露出全屏真人
      if (s.backdrop) {
        s.backdrop.style.opacity = ((1 - dk) * clamp(inP * 1.4)).toFixed(3);
      }

      // 卡片从中心完整比例 -> 平滑缩小停靠左上/右上角（使用容器相对 cqw/cqh 确保精准贴边且不挡人脸）
      const tx = lerp(0, isRight ? 27 : -27, dk);
      const ty = lerp(lerp(3, 0, inP), -30, dk);
      const sc = lerp(lerp(0.92, 1.0, inP), 0.42, dk);

      s.card.style.opacity = clamp(inP * 2.5).toFixed(3);
      s.card.style.transform = `translate3d(${tx.toFixed(2)}cqw, ${ty.toFixed(2)}cqh, 0) scale(${sc.toFixed(4)})`;
      s.card.style.background = `rgba(11, 15, 25, ${(lerp(0.76, 0.86, dk)).toFixed(3)})`;
      s.card.style.borderColor = `rgba(251, 191, 36, ${(lerp(0.32, 0.55, dk)).toFixed(3)})`;

      if (s.sub) s.sub.style.opacity = subP.toFixed(3);
      if (s.tagsWrap) s.tagsWrap.style.opacity = (clamp(1 - dk * 1.8) * subP).toFixed(3);
      s.tags.forEach((tg, i) => {
        const tp = E.outBack(prog(lt, 0.55 + i * 0.14, 0.38), 1.3);
        tg.style.opacity = clamp(tp * 2).toFixed(3);
        tg.style.transform = `translate3d(0, ${lerp(10, 0, tp).toFixed(1)}px, 0)`;
      });
    },
    sfx(p) {
      const dockAt = p.dockAt == null ? 2.6 : Number(p.dockAt);
      return [
        { at: 0.05, kind: 'swoosh-in', gain: 0.42 },
        { at: dockAt, kind: 'swoosh-soft', gain: 0.30 }
      ];
    }
  };
})();
