/* 人物背后嵌入文字（fx-depth-word）—— v1.18.6 精修升级（新增逐字弹性 arch 拱形环绕模式）
   什么时候用：开场钩子、关键重点、数字/关键词强调：在抠像人物后方嵌入巨字、标题、数字或关键词（配合 scene.personFront: true），
   支持直接出现（mode:"pop"）、横向滚动（mode:"scroll"）或头顶拱形环绕（mode:"arch"），停留后平滑消失。
   字段：
     word       文字内容（数字 / 巨字 / 关键词 / 短标题，自动按字数调字号）
     mode       "pop"（默认，砸入/淡出）| "scroll"（横向滚动穿过）| "arch"（头顶弧形/拱形逐字弹起环绕）
     pos        "center"（居中）| "left"（默认，偏左）| "right"（偏右）
     dir        scroll 方向："left"（默认）| "right"
     speed      scroll 速度（cqw/s，默认 20）
     y          垂直位置百分比（0–100，pop 默认 36 稳过 lint 额头区，arch 默认 30）
     archCurve  arch 拱形下垂高度（cqh，默认 16，越大拱形越明显）
     archSpan   arch 横向跨度（cqw，默认 86）
     archTilt   arch 两端最大切线倾角（deg，默认 16）
     color      字色（默认 #FFFFFF）
     glow       可选微发光色（如 impact-gold 暖金发光）
     hold       可选：停留秒数后自动淡出消失
     side       可选：[{t, hl}] 旁边辅助小标题；sideAt 出现时刻
     tilt       倾角（pop 模式默认 -3，pos:"center" 默认 0） */
(function () {
  'use strict';
  const DMS = window.DMS, C = DMS.components, E = DMS.ease, lerp = DMS.lerp, prog = DMS.prog, clamp = DMS.clamp, el = DMS.el;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  C['fx-depth-word'] = {
    enter: 'none',
    build(e, p, L) {
      const mode = p.mode || 'pop';
      const pos = p.pos || (mode === 'scroll' || mode === 'arch' ? 'center' : 'left');
      e.classList.add('fx-depth-word', 'm-' + mode, 'p-' + pos);
      const txt = String(p.word == null ? 'ANTIGRAVITY' : p.word);
      const chars = Array.from(txt);
      const len = Math.max(1, chars.length);

      const w = el('div', 'w', '', e);
      w.setAttribute('data-edit', 'word');
      w.style.setProperty('--wc', p.color || '#FFFFFF');
      if (p.glow) w.style.setProperty('--wglow', p.glow);
      w.style.top = (p.y != null ? p.y : (mode === 'arch' ? 30 : 36)) + '%';

      const archFzCqw = clamp(68 / len, 3.6, 15);
      const fz = p.size || (
        mode === 'arch'
          ? `min(26cqh, ${archFzCqw.toFixed(2)}cqw)`
          : (len <= 1 ? 'min(84cqh, 54cqw)' : len <= 2 ? 'min(78cqh, 44cqw)' : len <= 4 ? 'min(68cqh, 26cqw)' : len <= 8 ? 'min(42cqh, 17cqw)' : 'min(28cqh, 12cqw)')
      );
      w.style.setProperty('--fz', fz);

      let archChars = [];
      if (mode === 'scroll') {
        const rep = p.repeat || 6;
        const unit = `<b>${esc(txt)}</b>`;
        w.innerHTML = `<div class="track">${new Array(rep).fill(unit).join('<span class="dot">·</span>')}</div>`;
      } else if (mode === 'arch') {
        const archBox = el('div', 'arch-box', '', w);
        const spanW = p.archSpan == null ? Math.min(82, Math.max(40, (len - 1) * archFzCqw * 1.08)) : Number(p.archSpan);
        const curveH = p.archCurve == null ? 14 : Number(p.archCurve);
        const maxTilt = p.archTilt == null ? 14 : Number(p.archTilt);
        archChars = chars.map((ch, i) => {
          const u = len === 1 ? 0 : (i / (len - 1)) * 2 - 1; // -1 .. +1
          const x = u * (spanW / 2);
          const y = u * u * curveH; // 抛物线拱形：中间高，两侧低
          const rot = u * maxTilt;
          const sp = el('span', 'arch-ch', ch === ' ' ? '&nbsp;' : esc(ch), archBox);
          return { el: sp, x, y, rot, idx: i };
        });
      } else {
        w.innerHTML = `<b>${esc(txt)}</b>`;
      }

      const side = el('div', 'sd', (p.side || []).map((o, idx) => `<div data-edit="side-${idx}" class="${o.hl ? 'hl' : ''}">${esc(o.t)}</div>`).join(''), e);
      side.setAttribute('data-edit', 'side');
      if (mode === 'pop' && L && L.def && p.shake !== false) DMS.shake((L.def.at || 0) + 0.12, 7, 0.28);
      return { w, mode, pos, track: w.querySelector('.track'), archBox: w.querySelector('.arch-box'), archChars, rows: [...side.children] };
    },
    update(e, lt, p, s) {
      const hold = p.hold;
      const outFade = hold != null ? (1 - E.outCubic(prog(lt, hold, 0.42))) : 1;
      if (s.mode === 'scroll') {
        const fin = E.outCubic(prog(lt, 0, 0.35));
        const op = clamp(fin * outFade);
        const dir = p.dir === 'right' ? 1 : -1;
        const spd = p.speed == null ? 20 : p.speed;
        const startX = dir < 0 ? 18 : -48;
        const x = startX + dir * lt * spd;
        s.w.style.opacity = op.toFixed(3);
        s.w.style.filter = `blur(${lerp(8, 0, fin).toFixed(2)}px)`;
        if (s.track) s.track.style.transform = `translateX(${x.toFixed(2)}cqw)`;
      } else if (s.mode === 'arch') {
        const n = Math.max(1, s.archChars.length);
        const step = Math.min(0.065, 0.48 / n);
        const driftScale = 1 + Math.max(0, lt - 0.55) * 0.012;
        s.w.style.opacity = outFade.toFixed(3);
        if (s.archBox) {
          s.archBox.style.transform = `scale(${driftScale.toFixed(4)})`;
        }
        s.archChars.forEach((c) => {
          const st = c.idx * step;
          const q = prog(lt, st, 0.42);
          const k = E.outBack(q, 1.35);
          const op = clamp(q * 3.4);
          const dy = lerp(10, 0, k);
          const sc = lerp(0.55, 1, k);
          const dr = lerp(c.rot < 0 ? -12 : 12, 0, k);
          const blur = lerp(8, 0, E.outCubic(q));
          c.el.style.opacity = op.toFixed(3);
          c.el.style.filter = blur > 0.15 ? `blur(${blur.toFixed(2)}px)` : 'none';
          c.el.style.transform = `translate(-50%, -50%) translate(${c.x.toFixed(2)}cqw, ${(c.y + dy).toFixed(2)}cqh) rotate(${(c.rot + dr).toFixed(2)}deg) scale(${sc.toFixed(4)})`;
        });
      } else {
        const q = prog(lt, 0, 0.32), k = E.outExpo(q);
        const tilt = p.tilt == null ? (s.pos === 'center' ? 0 : -3) : p.tilt;
        const blur = lerp(14, 0, k) + (1 - outFade) * 10;
        const cx = s.pos === 'center' ? '-50%' : '0%';
        s.w.style.opacity = (clamp(q * 4) * outFade).toFixed(3);
        s.w.style.filter = `blur(${blur.toFixed(2)}px)`;
        s.w.style.transform = `translate(${cx}, -50%) translateY(${(Math.sin(lt * 0.9) * 0.6).toFixed(2)}cqh) rotate(${(tilt + lerp(-5, 0, k)).toFixed(2)}deg) scale(${(lerp(1.42, 1, k) + Math.max(0, lt - 0.3) * 0.012).toFixed(4)})`;
      }
      const sa = p.sideAt == null ? 0.6 : p.sideAt;
      s.rows.forEach((r, i) => {
        const u = prog(lt, sa + i * 0.14, 0.45);
        r.style.opacity = (clamp(u * 3) * outFade).toFixed(3);
        r.style.transform = `translateX(${lerp(4, 0, E.outExpo(u)).toFixed(2)}cqw)`;
        r.style.clipPath = `inset(0 ${((1 - E.outCubic(u)) * 100).toFixed(1)}% 0 0)`;
      });
    },
    sfx(p) {
      const ev = [{ at: 0.05, kind: p.mode === 'scroll' ? 'swoosh-in' : (p.mode === 'arch' ? 'swoosh-in' : 'impact'), gain: p.mode === 'pop' || !p.mode ? 0.68 : 0.48 }];
      if (p.side && p.side.length) ev.push({ at: (p.sideAt == null ? 0.6 : p.sideAt), kind: 'swoosh-soft', gain: 0.35 });
      if (p.hold != null) ev.push({ at: p.hold, kind: 'swoosh-out', gain: 0.28 });
      return ev;
    },
  };
})();
