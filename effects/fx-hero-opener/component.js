/* 高定大标题开场页（fx-hero-opener v1.1）
   顶部官方彩色矢量 Logo + 英文徽章，下方三级层次巨幅主标题（line0 超大单行主标 > line1 副主标 + line2 琥珀金扫光大字）+ 底部 3 枚精致动效标签。 */
(function () {
  'use strict';
  const DMS = window.DMS, C = DMS.components, E = DMS.ease, lerp = DMS.lerp, prog = DMS.prog, clamp = DMS.clamp, el = DMS.el;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  C['fx-hero-opener'] = {
    enter: 'none',
    build(e, p) {
      e.classList.add('fx-hero-opener');
      const brand = p.brand || 'antigravity';
      const logoSrc = p.logo || (brand ? `engine/logos/${brand}.svg` : '');
      const eyebrow = p.eyebrow || 'GOOGLE ANTIGRAVITY';
      const line0 = p.line0 == null ? '谷歌反重力新手调教指南' : p.line0;
      const line1 = p.line1 || '黄金设置 & 避坑指南';
      const line2 = p.line2 || '六项神仙设置';
      const footer = p.footer || '';
      const tags = Array.isArray(p.tags) && p.tags.length ? p.tags : [
        { t: '沙箱锁目录', icon: 'lock', tone: 'green', at: 0.9 },
        { t: '省一半额度', icon: 'bolt', tone: 'amber', at: 1.4 },
        { t: '保姆级调教', icon: 'spark', tone: 'cyan', at: 1.9 }
      ];

      const stage = el('div', 'ho-stage', '', e);
      const aura = el('div', 'ho-aura', '', stage);
      const frame = el('div', 'ho-frame', '', stage);

      const badge = el('div', 'ho-badge',
        (logoSrc ? `<span class="ho-lwrap"><img class="ho-logo" src="${esc(logoSrc)}" alt=""></span>` : '') +
        `<span class="ho-eye">${esc(eyebrow)}</span>`,
        frame);

      const title = el('div', 'ho-title',
        (line0 ? `<div class="ho-l0">${esc(line0)}</div>` : '') +
        `<div class="ho-l1">${esc(line1)}</div>` +
        `<div class="ho-l2"><span class="ho-l2-txt">${esc(line2)}</span><i class="ho-sheen"></i></div>`,
        frame);

      const tagRow = el('div', 'ho-tags', '', frame);
      const tagEls = tags.map((tg, i) => {
        const tone = tg.tone || (i === 0 ? 'green' : i === 1 ? 'amber' : 'cyan');
        const ico = tg.icon ? DMS.icon(tg.icon) : DMS.icon('spark');
        const node = el('div', 'ho-tag t-' + tone, `${ico}<span>${esc(tg.t || '')}</span>`, tagRow);
        return { node, at: tg.at == null ? (0.85 + i * 0.42) : tg.at };
      });

      const footEl = footer ? el('div', 'ho-foot', `<span class="ho-foot-txt">${esc(footer)}</span>`, frame) : null;

      return {
        aura, frame, badge,
        l0: title.querySelector('.ho-l0'),
        l1: title.querySelector('.ho-l1'),
        l2: title.querySelector('.ho-l2'),
        sheen: title.querySelector('.ho-sheen'),
        titleEl: title, tagEls, footEl
      };
    },

    update(e, lt, p, s) {
      const q0 = prog(lt, 0, 0.45);
      const k0 = E.outExpo(q0);
      s.aura.style.opacity = (0.55 + 0.45 * k0).toFixed(3);
      s.aura.style.transform = `scale(${lerp(0.86, 1.04 + Math.sin(lt * 1.4) * 0.025, k0).toFixed(4)})`;

      const qb = prog(lt, 0.04, 0.42);
      const kb = E.outBack(qb, 1.3);
      s.badge.style.opacity = clamp(qb * 3.2).toFixed(3);
      s.badge.style.transform = `translateY(${lerp(-4, 0, kb).toFixed(2)}cqh) scale(${lerp(0.90, 1, kb).toFixed(4)})`;

      if (s.l0) {
        const qL0 = prog(lt, 0.14, 0.45);
        const kL0 = E.outExpo(qL0);
        s.l0.style.opacity = clamp(qL0 * 3.5).toFixed(3);
        s.l0.style.transform = `translateY(${lerp(5.5, 0, kL0).toFixed(2)}cqh) scale(${lerp(1.10, 1, kL0).toFixed(4)})`;
      }

      const q1 = prog(lt, 0.28, 0.44);
      const k1 = E.outExpo(q1);
      s.l1.style.opacity = clamp(q1 * 3.5).toFixed(3);
      s.l1.style.transform = `translateY(${lerp(5, 0, k1).toFixed(2)}cqh) scale(${lerp(1.08, 1, k1).toFixed(4)})`;

      const q2 = prog(lt, 0.46, 0.48);
      const k2 = E.outBack(q2, 1.2);
      s.l2.style.opacity = clamp(q2 * 3.5).toFixed(3);
      s.l2.style.transform = `translateY(${lerp(6.5, 0, k2).toFixed(2)}cqh) scale(${lerp(1.16, 1, k2).toFixed(4)})`;

      const swAt = p.sweepAt == null ? 1.2 : p.sweepAt;
      const qSw = prog(lt, swAt, 0.85);
      if (qSw > 0 && qSw < 1) {
        s.sheen.style.opacity = (Math.sin(qSw * Math.PI) * 0.85).toFixed(3);
        s.sheen.style.transform = `translateX(${lerp(-130, 140, E.inOutCubic(qSw)).toFixed(1)}%) skewX(-22deg)`;
      } else {
        s.sheen.style.opacity = '0';
      }

      const qr = prog(lt, 0.68, 0.45);
      s.titleEl.style.setProperty('--rk', E.outExpo(qr).toFixed(4));

      s.tagEls.forEach(({ node, at }) => {
        const qt = prog(lt, at, 0.42);
        const kt = E.outBack(qt, 1.45);
        node.style.opacity = clamp(qt * 3.2).toFixed(3);
        node.style.transform = `translateY(${lerp(4.5, 0, kt).toFixed(2)}cqh) scale(${lerp(0.84, 1, kt).toFixed(4)})`;
      });

      if (s.footEl) {
        const qf = prog(lt, 1.55, 0.48);
        const kf = E.outExpo(qf);
        s.footEl.style.opacity = clamp(qf * 2.8).toFixed(3);
        s.footEl.style.transform = `translateY(${lerp(3.5, 0, kf).toFixed(2)}cqh)`;
      }
    },

    sfx(p) {
      const ev = [
        { at: 0.04, kind: 'swoosh-in', gain: 0.42 },
        { at: 0.46, kind: 'impact', gain: 0.62 }
      ];
      const tags = Array.isArray(p.tags) ? p.tags : [{ at: 0.9 }, { at: 1.4 }, { at: 1.9 }];
      tags.forEach((tg, i) => {
        ev.push({ at: tg.at == null ? (0.85 + i * 0.42) : tg.at, kind: 'pop-soft', gain: 0.36 });
      });
      return ev;
    },
  };
})();
