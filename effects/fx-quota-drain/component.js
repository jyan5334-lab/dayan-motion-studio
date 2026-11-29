/* 夜间偷跑额度警报（fx-quota-drain）—— 通用可编辑动效
   什么时候用：讲睡一觉额度归零、后台常驻或定时任务/子智能体死循环偷偷消耗配额、电量或流量的场景。
   特点：睡前→深夜偷跑→次日归零三阶段连续演进，数值与进度条同一参数驱动，纯时间函数，全画幅自适应，满足可编辑十条规范。 */
(function () {
  'use strict';
  const DMS = window.DMS, C = DMS.components, E = DMS.ease, lerp = DMS.lerp, prog = DMS.prog, clamp = DMS.clamp, el = DMS.el;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  C['fx-quota-drain'] = {
    enter: 'none',
    build(e, p) {
      e.classList.add('fx-quota-drain');
      const title = p.title || '夜间后台额度监控';
      const fromVal = p.from == null ? 78 : Number(p.from);
      const toVal = p.to == null ? 0 : Number(p.to);
      const unit = p.unit == null ? '%' : p.unit;
      const startTime = p.startTime || '23:00 睡前';
      const midTime = p.midTime || '03:15 后台偷跑';
      const endTime = p.endTime || '08:00 睡醒';
      const culprit = p.culprit || '后台常驻 · 定时任务 / 子智能体死循环';
      const alertText = p.alert || '额度已归零';
      const fixText = p.fix || '随手清掉挂起任务 · 关闭不必要常驻';

      const card = el('div', 'qd-card', `
        <div class="qd-head" data-edit="header">
          <div class="qd-title-g">
            <span class="qd-dot"></span>
            <span class="qd-title" data-edit="title">${esc(title)}</span>
          </div>
          <span class="qd-phase" data-edit="phase">${esc(startTime)}</span>
        </div>

        <div class="qd-hero" data-edit="metric">
          <div class="qd-num-wrap">
            <span class="qd-val">${fromVal}</span><span class="qd-unit">${esc(unit)}</span>
          </div>
          <div class="qd-meta">
            <span class="qd-sub">剩余可用配额</span>
            <span class="qd-badge" data-edit="alert">${esc(alertText)}</span>
          </div>
        </div>

        <div class="qd-meter" data-edit="meter">
          <div class="qd-track">
            <div class="qd-fill"></div>
          </div>
          <div class="qd-ticks">
            <span>${esc(startTime)}</span>
            <span>${esc(midTime)}</span>
            <span>${esc(endTime)}</span>
          </div>
        </div>

        <div class="qd-culprit" data-edit="culprit">
          <span class="qd-spin" aria-hidden="true">↻</span>
          <span class="qd-culprit-txt">${esc(culprit)}</span>
        </div>

        <div class="qd-foot" data-edit="fix">
          <span class="qd-fix-ico">✓</span>
          <span class="qd-fix-txt">${esc(fixText)}</span>
        </div>
      `, e);

      return {
        card,
        val: card.querySelector('.qd-val'),
        fill: card.querySelector('.qd-fill'),
        phase: card.querySelector('.qd-phase'),
        badge: card.querySelector('.qd-badge'),
        culpritRow: card.querySelector('.qd-culprit'),
        spin: card.querySelector('.qd-spin'),
        foot: card.querySelector('.qd-foot'),
        fromVal, toVal, startTime, midTime, endTime
      };
    },
    update(e, lt, p, s) {
      const kIn = prog(lt, 0, 0.55);
      const sp = E.spring(kIn, 0.62, 11);
      s.card.style.opacity = clamp(kIn * 2.5).toFixed(3);
      s.card.style.transform = `translateY(${lerp(3.5, 0, E.outExpo(kIn)).toFixed(2)}cqh) scale(${lerp(0.94, 1, sp).toFixed(4)})`;
      s.card.style.filter = `blur(${lerp(8, 0, E.outQuart(kIn)).toFixed(2)}px)`;

      const drainAt = p.drainAt == null ? 0.7 : p.drainAt;
      const drainDur = p.drainDur == null ? 2.2 : p.drainDur;
      const d = E.inOutCubic(prog(lt, drainAt, drainDur));
      const cur = lerp(s.fromVal, s.toVal, d);
      const curInt = Math.round(cur);
      s.val.textContent = String(curInt);
      const pct = clamp(cur / Math.max(1, Math.max(s.fromVal, 100)) * 100, 0, 100);
      s.fill.style.width = `${pct.toFixed(1)}%`;

      let state = 'ok';
      if (d < 0.15) {
        s.phase.textContent = s.startTime;
      } else if (d < 0.95) {
        s.phase.textContent = s.midTime;
        state = cur <= 35 ? 'danger' : 'warn';
      } else {
        s.phase.textContent = s.endTime;
        state = 'danger';
      }
      s.card.setAttribute('data-state', state);

      const cIn = prog(lt, drainAt + 0.15, 0.4);
      s.culpritRow.style.opacity = clamp(cIn * 2.4).toFixed(3);
      s.culpritRow.style.transform = `translateY(${lerp(2, 0, E.outExpo(cIn)).toFixed(2)}cqh)`;
      const rot = (lt * 220) % 360;
      s.spin.style.transform = `rotate(${rot.toFixed(1)}deg)`;

      const zeroAt = drainAt + drainDur;
      const bIn = prog(lt, zeroAt - 0.1, 0.35);
      const bSp = E.spring(bIn, 0.55, 13);
      s.badge.style.opacity = clamp(bIn * 3).toFixed(3);
      s.badge.style.transform = `scale(${lerp(0.7, 1, bSp).toFixed(4)})`;

      const fixAt = p.fixAt == null ? zeroAt + 0.75 : p.fixAt;
      const fIn = prog(lt, fixAt, 0.45);
      s.foot.style.opacity = clamp(fIn * 2.5).toFixed(3);
      s.foot.style.transform = `translateY(${lerp(2, 0, E.outExpo(fIn)).toFixed(2)}cqh)`;
    },
    sfx(p) {
      const drainAt = p.drainAt == null ? 0.7 : p.drainAt;
      const drainDur = p.drainDur == null ? 2.2 : p.drainDur;
      const zeroAt = drainAt + drainDur;
      const fixAt = p.fixAt == null ? zeroAt + 0.75 : p.fixAt;
      return [
        { at: 0.02, kind: 'card', gain: 0.45 },
        { at: drainAt, kind: 'whoosh', gain: 0.38 },
        { at: zeroAt, kind: 'error', gain: 0.58 },
        { at: fixAt, kind: 'ding', gain: 0.42 }
      ];
    }
  };
})();
