/* AI 黑话实时拦截改写机（fx-slop-filter）
   严格纯时间函数，零 Math.random，零 CSS transition */
(function () {
  'use strict';
  const DMS = window.DMS, C = DMS.components, E = DMS.ease, lerp = DMS.lerp, prog = DMS.prog, clamp = DMS.clamp, el = DMS.el, esc = DMS.esc;

  C['fx-slop-filter'] = {
    enter: 'none',
    build(e, p) {
      e.classList.add('fx-sf');
      const bw = p.buzzwords || ['深度赋能', '核心抓手', '全链路闭环'];
      const rewrites = p.rewrites || [
        { t: '6 月取消原定 2 名初级会计扩招编制', hl: '取消原定 2 名' },
        { t: '按 5,500 元/人/月算，每月直接省下 11,000 元', hl: '每月直接省下 11,000 元' },
      ];
      const wrap = el('div', 'sf-wrap', `
        <div class="sf-card top">
          <div class="sf-hd">
            <span>⛔ 禁词防火墙 · 实时拦截扫描</span>
            <span class="sf-badge cnt">扫描 AI 味…</span>
          </div>
          <div class="sf-text">
            今年以 <span class="sf-bw" data-i="0">${esc(bw[0])}<i class="slash"></i><em class="xtag">✕ 拦死</em></span> 为
            <span class="sf-bw" data-i="1">${esc(bw[1])}<i class="slash"></i><em class="xtag">✕ 拦死</em></span>，打通
            <span class="sf-bw" data-i="2">${esc(bw[2])}<i class="slash"></i><em class="xtag">✕ 拦死</em></span>。
          </div>
          <div class="sf-beam"></div>
        </div>
        <div class="sf-mid">
          <svg viewBox="0 0 600 80" preserveAspectRatio="none">
            <path class="sf-flow" d="M 300 0 L 300 78" stroke="#10B981" stroke-width="5" pathLength="100" stroke-dasharray="100" stroke-dashoffset="100"/>
          </svg>
          <div class="sf-gate">禁词红黑榜 0 容忍 · 自动改写人话 ↓</div>
        </div>
        <div class="sf-card bot">
          <div class="sf-hd">
            <span>✓ 句句说人话 · 主动帮老板算省钱账</span>
            <span class="sf-badge okb">AI 味：0%</span>
          </div>
          <div class="sf-lines">
            ${rewrites.map(r => `<div class="sf-row"><b>✓</b><span>${DMS.hl(r.t, r.hl)}</span></div>`).join('')}
          </div>
        </div>
      `, e);

      return {
        bws: [...wrap.querySelectorAll('.sf-bw')].map(n => ({
          n, slash: n.querySelector('.slash'), xtag: n.querySelector('.xtag'),
        })),
        beam: wrap.querySelector('.sf-beam'),
        cnt: wrap.querySelector('.cnt'),
        flow: wrap.querySelector('.sf-flow'),
        gate: wrap.querySelector('.sf-gate'),
        bot: wrap.querySelector('.sf-card.bot'),
        rows: [...wrap.querySelectorAll('.sf-row')],
        okb: wrap.querySelector('.okb'),
      };
    },

    update(e, lt, p, s) {
      const scanAt = p.scanAt == null ? 0.9 : Number(p.scanAt);
      const scanDur = p.scanDur == null ? 3.2 : Number(p.scanDur);
      const outAt = p.outAt == null ? 4.3 : Number(p.outAt);

      const sk = prog(lt, scanAt, scanDur);
      if (sk > 0 && sk < 1) {
        s.beam.style.opacity = String(Math.sin(Math.PI * sk).toFixed(3));
        s.beam.style.left = (sk * 100).toFixed(2) + '%';
      } else {
        s.beam.style.opacity = '0';
      }

      let blocked = 0;
      const hits = [scanAt + 0.55, scanAt + 1.45, scanAt + 2.35];
      s.bws.forEach((b, i) => {
        const hk = E.outExpo(prog(lt, hits[i], 0.35));
        if (hk > 0.4) blocked++;
        b.slash.style.transform = `scaleX(${hk.toFixed(3)})`;
        const tk = E.outBack(prog(lt, hits[i] + 0.12, 0.32), 1.5);
        b.xtag.style.opacity = clamp(tk * 3).toFixed(3);
        b.xtag.style.transform = `scale(${lerp(0.4, 1, tk).toFixed(4)})`;
        b.n.style.opacity = lerp(1, 0.52, hk).toFixed(3);
      });
      s.cnt.textContent = blocked === 0 ? '正在检索 AI 黑话…' : `已拦截黑话 ${blocked}/3 处`;

      // 中间连接流箭头 + 转化闸门
      const fk = E.inOutCubic(prog(lt, outAt - 0.5, 0.65));
      s.flow.style.strokeDashoffset = ((1 - fk) * 100).toFixed(2);
      const gk = E.outBack(prog(lt, outAt - 0.35, 0.42), 1.3);
      s.gate.style.opacity = clamp(gk * 3).toFixed(3);
      s.gate.style.transform = `scale(${lerp(0.8, 1, gk).toFixed(4)})`;

      // 下半区人话改写逐行吐出
      const bk = E.outExpo(prog(lt, outAt, 0.45));
      s.bot.style.opacity = clamp(bk * 2.5).toFixed(3);
      s.bot.style.transform = `translateY(${lerp(20, 0, bk).toFixed(1)}px)`;
      s.rows.forEach((r, i) => {
        const rk = E.outExpo(prog(lt, outAt + 0.35 + i * 0.75, 0.45));
        r.style.opacity = clamp(rk * 2.5).toFixed(3);
        r.style.transform = `translateX(${lerp(-24, 0, rk).toFixed(1)}px)`;
      });
      s.okb.style.opacity = prog(lt, outAt + 1.5, 0.4).toFixed(3);
    },

    sfx(p) {
      const scanAt = p.scanAt == null ? 0.9 : Number(p.scanAt);
      const outAt = p.outAt == null ? 4.3 : Number(p.outAt);
      return [
        { at: scanAt + 0.55, kind: 'tick', gain: 0.42 },
        { at: scanAt + 1.45, kind: 'tick', gain: 0.42 },
        { at: scanAt + 2.35, kind: 'tick', gain: 0.45 },
        { at: outAt - 0.3, kind: 'swoosh-soft', gain: 0.45 },
        { at: outAt + 1.4, kind: 'ding', gain: 0.55 },
      ];
    },
  };
})();
