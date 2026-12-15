/* 无穷大持久自主循环台（fx-persistent-loop）—— 时间的纯函数，支持 16:9 / 4:3 / 3:4 / 9:16 */
(function () {
  'use strict';
  const DMS = window.DMS, C = DMS.components, E = DMS.ease, lerp = DMS.lerp, prog = DMS.prog, clamp = DMS.clamp, el = DMS.el;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  C['fx-persistent-loop'] = {
    enter: 'none',
    build(e, p) {
      e.classList.add('fx-persistent-loop');
      const items = p.items || [
        { title: '开发游戏试玩', sub: '调参数 · 重测试 · 反复优化', countLabel: '3,480 遍', at: 1.5 },
        { title: '自建动画渲染器', sub: '反复调整光照直到满意', countLabel: '128 轮', at: 2.8 },
        { title: '数学难题切换解法', sub: '死胡同自动切换下一思路', countLabel: '19 套', at: 4.1 },
      ];
      const rowsHtml = items.map((it, i) => `
        <div class="pl-task" data-idx="${i}">
          <div class="pl-task-l">
            <span class="pl-dot"></span>
            <div>
              <b data-edit="task_t_${i}">${esc(it.title)}</b>
              <small data-edit="task_s_${i}">${esc(it.sub || '')}</small>
            </div>
          </div>
          <span class="pl-stat" data-edit="task_c_${i}">${esc(it.countLabel || '')}</span>
        </div>
      `).join('');

      const card = el('div', 'pl-shell', `
        <div class="pl-top">
          <div class="pl-brand">
            <span class="pl-inf">∞</span>
            <div>
              <b data-edit="pl_title">Persistent Mode</b>
              <small data-edit="pl_sub">自主持续工作模式</small>
            </div>
          </div>
          <div class="pl-switch-wrap">
            <span class="pl-switch-lbl">OFF</span>
            <div class="pl-switch"><i class="pl-knob"></i></div>
          </div>
        </div>
        <div class="pl-mid">
          <div class="pl-clock-box">
            <canvas class="pl-ring" width="220" height="220"></canvas>
            <div class="pl-clock-txt">
              <strong class="pl-hours">0h</strong>
              <span>MAX 24H</span>
            </div>
          </div>
          <div class="pl-tasks">${rowsHtml}</div>
        </div>
      `, e);

      return {
        card,
        inf: card.querySelector('.pl-inf'),
        sw: card.querySelector('.pl-switch'),
        knob: card.querySelector('.pl-knob'),
        swLbl: card.querySelector('.pl-switch-lbl'),
        ring: card.querySelector('.pl-ring'),
        hoursEl: card.querySelector('.pl-hours'),
        tasks: [...card.querySelectorAll('.pl-task')],
      };
    },
    update(e, lt, p, s) {
      const kIn = prog(lt, 0, 0.55);
      const sp = E.spring(kIn, 0.58, 11);
      s.card.style.opacity = clamp(kIn * 2.5).toFixed(3);
      s.card.style.transform = `translateY(${lerp(3.5, 0, E.outExpo(kIn)).toFixed(2)}cqh) scale(${lerp(0.95, 1, sp).toFixed(4)})`;

      const swAt = p.switchAt == null ? 0.9 : p.switchAt;
      const swP = E.inOutCubic(prog(lt, swAt, 0.45));
      const isOn = swP > 0.5;
      s.sw.style.background = isOn ? 'linear-gradient(90deg, #F59E0B, #FBBF24)' : 'rgba(255,255,255,0.16)';
      s.knob.style.transform = `translateX(${lerp(0, 100, swP).toFixed(1)}%)`;
      s.swLbl.textContent = isOn ? 'ACTIVE' : 'STANDBY';
      s.swLbl.style.color = isOn ? '#FBBF24' : '#94A3B8';
      s.inf.style.transform = `scale(${(1 + 0.16 * swP * Math.sin(Math.max(0, lt - swAt) * 3.2)).toFixed(3)})`;
      s.inf.style.boxShadow = `0 0 ${(2.5 * swP).toFixed(2)}cqmin rgba(251, 191, 36, ${(0.65 * swP).toFixed(2)})`;

      const maxH = p.hours || 24;
      const hProg = E.outCubic(prog(lt, swAt + 0.25, 2.8));
      const curH = Math.round(lerp(0, maxH, hProg));
      s.hoursEl.textContent = `${curH}h`;

      // Canvas 2D deterministic 24-hour loop ring
      const cv = s.ring, ctx = cv.getContext('2d');
      const W = cv.width, H = cv.height, cx = W / 2, cy = H / 2, r = 82;
      ctx.clearRect(0, 0, W, H);
      ctx.strokeStyle = 'rgba(255,255,255,0.12)';
      ctx.lineWidth = 14;
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();

      const ang = -Math.PI / 2 + hProg * Math.PI * 2;
      const grad = ctx.createLinearGradient(0, 0, W, H);
      grad.addColorStop(0, '#38BDF8');
      grad.addColorStop(1, '#FBBF24');
      ctx.strokeStyle = grad;
      ctx.lineWidth = 14;
      ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(cx, cy, r, -Math.PI / 2, ang); ctx.stroke();

      // Orbiting pulse dot
      if (swP > 0.1) {
        const dx = cx + r * Math.cos(ang), dy = cy + r * Math.sin(ang);
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath(); ctx.arc(dx, dy, 8, 0, Math.PI * 2); ctx.fill();
      }

      const items = p.items || [];
      s.tasks.forEach((node, idx) => {
        const at = (items[idx] && items[idx].at != null) ? items[idx].at : (1.5 + idx * 1.25);
        const tk = prog(lt, at, 0.45);
        node.style.opacity = clamp(0.18 + 0.82 * tk).toFixed(3);
        node.style.transform = `translateX(${lerp(2.5, 0, E.outExpo(tk)).toFixed(2)}cqw)`;
        const active = tk > 0.7;
        node.classList.toggle('is-on', active);
      });
    },
    sfx: p => {
      const swAt = p.switchAt == null ? 0.9 : p.switchAt;
      return [{ at: 0, kind: 'card', gain: 0.35 }, { at: swAt, kind: 'pop', gain: 0.5 }, { at: swAt + 1.2, kind: 'ding', gain: 0.35 }];
    },
  };
})();
