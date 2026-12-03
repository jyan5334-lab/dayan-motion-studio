/* 手机评论区（fx-phone-comments）—— 苹果最新款钛金属原型机统一承载
   什么时候用：讲"评论区天天有人问""大家在说什么"：一部苹果旗舰原型机，顶部是帖子标题，评论一条条从底部顶上来（头像、昵称、内容、点赞），最后高亮其中一条
   字段：title 帖子标题；comments:[{name, t 内容, likes}]；every 间隔；focus 高亮第几条；label 手机旁的标签（可选） */
(function () {
  'use strict';
  const DMS = window.DMS, C = DMS.components, E = DMS.ease, lerp = DMS.lerp, prog = DMS.prog, clamp = DMS.clamp, el = DMS.el;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const sp = (q, d, f) => E.spring(q, d == null ? 0.5 : d, f == null ? 12 : f);
  const IOS_SIG = `<svg viewBox="0 0 18 12" fill="currentColor"><rect x="1" y="8" width="2.6" height="3.5" rx="0.8"/><rect x="5.2" y="6" width="2.6" height="5.5" rx="0.8"/><rect x="9.4" y="3.5" width="2.6" height="8" rx="0.8"/><rect x="13.6" y="1" width="2.6" height="10.5" rx="0.8"/></svg>`;
  const IOS_BAT = `<svg viewBox="0 0 26 13" fill="none"><rect x="1" y="1.5" width="21" height="10" rx="2.8" stroke="rgba(255,255,255,0.6)" stroke-width="1.4"/><rect x="3" y="3.5" width="16" height="6" rx="1.4" fill="#34D399"/><rect x="23" y="4.5" width="2" height="4" rx="1" fill="rgba(255,255,255,0.55)"/></svg>`;

  C['fx-phone-comments'] = {
    enter: 'none',
    build(e, p) {
      e.classList.add('fx-phone-comments');
      const wrap = el('div', 'ph-wrap', '', e);
      const hw = el('svg', 'ph-hw', '', wrap);
      hw.setAttribute('data-attach', 'post-title');
      hw.setAttribute('viewBox', '0 0 400 820');
      hw.setAttribute('preserveAspectRatio', 'none');
      hw.innerHTML =
        `<defs><linearGradient id="tiBtnC" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#9CA3AF"/><stop offset="50%" stop-color="#4B5563"/><stop offset="100%" stop-color="#D1D5DB"/></linearGradient></defs>` +
        `<rect x="0" y="138" width="6" height="28" rx="3" fill="url(#tiBtnC)"/>` +
        `<rect x="0" y="188" width="6" height="58" rx="3" fill="url(#tiBtnC)"/>` +
        `<rect x="0" y="258" width="6" height="58" rx="3" fill="url(#tiBtnC)"/>` +
        `<rect x="394" y="210" width="6" height="84" rx="3" fill="url(#tiBtnC)"/>` +
        `<rect x="394" y="455" width="5" height="62" rx="2.5" fill="url(#tiBtnC)"/>`;

      const ph = el('div', 'ph', '', wrap);
      const bz = el('div', 'ph-bezel', '', ph);
      const sc = el('div', 'sc',
        `<div class="ph-sb"><span data-edit="ios-time">9:41</span><div class="nt" data-attach="ios-time"><i class="nt-ir"></i><i class="nt-lens"></i></div><span class="ph-sig">${IOS_SIG}<span>5G</span>${IOS_BAT}</span></div>` +
        `<div class="pt" data-edit="post-title">${esc(p.title || '')}</div>` +
        `<div class="ch">${DMS.icon('chat')} 评论</div><div class="ls"></div>`,
        bz);
      const ls = sc.querySelector('.ls');
      const rows = (p.comments || []).map((c, i) => el('div', 'cm' + (i === p.focus ? ' fo' : ''), `<i>${esc(String(c.name || '?').slice(0, 1))}</i><div><small>${esc(c.name || '')}</small><span>${esc(c.t)}</span></div><b>${DMS.icon('heart')}${esc(c.likes || '')}</b>`, ls));
      return { wrap, ph, rows };
    },
    update(e, lt, p, s) {
      const q = prog(lt, 0, 0.6);
      s.wrap.style.opacity = clamp(q * 3).toFixed(3);
      s.wrap.style.transform = `translateY(${lerp(12, 0, E.outExpo(q)).toFixed(2)}cqh) rotate(${lerp(-4, 0, E.outExpo(q)).toFixed(2)}deg)`;
      const ev = p.every == null ? 0.7 : p.every;
      s.rows.forEach((r, i) => {
        const q2 = prog(lt, 0.6 + i * ev, 0.4);
        r.style.opacity = clamp(q2 * 3).toFixed(3);
        r.style.transform = `translateY(${lerp(5, 0, E.outBack(q2, 1.2)).toFixed(2)}cqh) scale(${lerp(0.9, 1, sp(q2)).toFixed(3)})`;
      });
      const fq = prog(lt, 0.6 + s.rows.length * ev + 0.2, 0.4);
      e.style.setProperty('--fk', fq.toFixed(3));
    },
    sfx(p) {
      const ev = p.every == null ? 0.7 : p.every;
      return [{ at: 0, kind: 'swoosh-in', gain: 0.35 }].concat((p.comments || []).map((c, i) => ({ at: 0.6 + i * ev, kind: 'receive', gain: 0.35 })));
    },
  };
})();
