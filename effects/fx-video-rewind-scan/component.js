(function () {
  'use strict';
  const DMS = window.DMS, C = DMS.components, E = DMS.ease, lerp = DMS.lerp, prog = DMS.prog, clamp = DMS.clamp;
  C['fx-video-rewind-scan'] = {
    enter: 'fade',
    build(e, p) {
      e.classList.add('fx-vrs');
      const bars = [];
      for (let i = 0; i < 42; i++) {
        const h = 28 + Math.round(52 * Math.abs(Math.sin(i * 0.71 + 0.5)));
        const hi = (i >= 24 && i <= 28) ? ' class="hi"' : '';
        bars.push(`<s${hi} style="height:${h}%"></s>`);
      }
      e.innerHTML = `
        <div class="fx-vrs-hd">
          <div class="fx-vrs-dots"><i></i><i></i><i></i><span class="fx-vrs-title">VIDEO INSPECTOR</span></div>
          <div class="fx-vrs-tc">00:00:00 / 01:00:00</div>
          <div class="fx-vrs-badge">32× FAST SCAN</div>
        </div>
        <div class="fx-vrs-vp">
          <canvas class="fx-vrs-svg" width="640" height="280"></canvas>
          <div class="fx-vrs-loupe"><b>2.4×</b><span>细节已锁定</span></div>
        </div>
        <div class="fx-vrs-tl">
          <div class="fx-vrs-tlm"><span>00:00:00</span><span>00:30:00</span><span>00:38:14 ★</span><span>01:00:00</span></div>
          <div class="fx-vrs-bar">${bars.join('')}<div class="fx-vrs-win"></div><div class="fx-vrs-head"></div></div>
          <div class="fx-vrs-cap">${p.label || '1 小时超长视频扫描 · 发现快闪模糊帧自动倒带复查'}</div>
        </div>
      `;
      const cv = e.querySelector('canvas');
      return {
        tc: e.querySelector('.fx-vrs-tc'),
        badge: e.querySelector('.fx-vrs-badge'),
        cv, ctx: cv.getContext('2d'),
        loupe: e.querySelector('.fx-vrs-loupe'),
        loupeB: e.querySelector('.fx-vrs-loupe b'),
        loupeS: e.querySelector('.fx-vrs-loupe span'),
        head: e.querySelector('.fx-vrs-head'),
      };
    },
    update(e, lt, p, s) {
      const mode = p.mode || 'rewind';
      let pos = 0.08, blur = 0, loupeOp = 0, loupeSc = 0.7;
      if (mode === 'scan') {
        const q = E.inOutCubic(prog(lt, 0.1, 3.6));
        pos = lerp(0.05, 0.78, q);
        blur = lt < 3.4 ? 3.0 : 1.0;
        if (lt < 3.2) {
          s.badge.className = 'fx-vrs-badge';
          s.badge.textContent = '32× FAST SCAN';
        } else {
          s.badge.className = 'fx-vrs-badge warn';
          s.badge.textContent = '⚠ 38:14 画面太快没看清';
          loupeOp = clamp(prog(lt, 3.3, 0.4));
          loupeSc = lerp(0.75, 1.0, E.outBack(prog(lt, 3.3, 0.45)));
          s.loupeB.textContent = '?!';
          s.loupeS.textContent = '标记倒带复查';
        }
      } else {
        const rewAt = p.rewindAt != null ? p.rewindAt : 0.7;
        const lockAt = p.lockAt != null ? p.lockAt : 2.6;
        if (lt < rewAt) {
          pos = lerp(0.74, 0.79, prog(lt, 0, rewAt));
          blur = 2.8;
          s.badge.className = 'fx-vrs-badge warn';
          s.badge.textContent = '⚠ 触发自动倒带';
        } else if (lt < lockAt) {
          const rq = E.inOutCubic(prog(lt, rewAt, lockAt - rewAt));
          pos = lerp(0.79, 0.625, rq);
          blur = lerp(2.8, 0.0, rq);
          s.badge.className = 'fx-vrs-badge rew';
          s.badge.textContent = '◀◀ 0.25× 自动倒带中';
          loupeOp = clamp(prog(lt, rewAt + 0.4, 0.5));
          loupeSc = lerp(0.8, 1.08, rq);
          s.loupeB.textContent = '◀◀ 0.25×';
          s.loupeS.textContent = '逐帧重检中';
        } else {
          pos = 0.625 + Math.sin((lt - lockAt) * 2.4) * 0.008;
          blur = 0;
          s.badge.className = 'fx-vrs-badge ok';
          s.badge.textContent = '✓ 高帧率细节锁定';
          loupeOp = 1;
          loupeSc = 1.0 + Math.sin((lt - lockAt) * 3.5) * 0.03;
          s.loupeB.textContent = '2.4× HD';
          s.loupeS.textContent = '彻底告别看走眼';
        }
      }
      const totalSec = Math.round(pos * 3600);
      const mm = String(Math.floor(totalSec / 60)).padStart(2, '0');
      const ss = String(totalSec % 60).padStart(2, '0');
      s.tc.textContent = `00:${mm}:${ss} / 01:00:00`;
      s.head.style.left = (pos * 100).toFixed(2) + '%';

      const ctx = s.ctx, W = 640, H = 280;
      ctx.clearRect(0, 0, W, H);
      const grad = ctx.createLinearGradient(0, 0, W, H);
      grad.addColorStop(0, '#0F1D3A'); grad.addColorStop(1, '#081225');
      ctx.fillStyle = grad; ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = 'rgba(56,189,248,0.14)'; ctx.lineWidth = 1;
      for (let y = 70; y < H; y += 70) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }
      for (let x = 160; x < W; x += 160) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }

      ctx.save();
      if (blur > 0.1) ctx.filter = `blur(${blur.toFixed(1)}px)`;
      const boxes = [[30, '#13233F', 'rgba(148,163,184,0.32)', '38:12'], [178, '#13233F', 'rgba(148,163,184,0.32)', '38:13'], [326, '#182C4E', '#FACC15', '38:14 ★'], [486, '#13233F', 'rgba(148,163,184,0.32)', '38:15']];
      boxes.forEach(([bx, fill, stroke, tag], idx) => {
        ctx.fillStyle = fill; ctx.strokeStyle = stroke; ctx.lineWidth = idx === 2 ? 2.5 : 1.2;
        ctx.beginPath(); ctx.roundRect(bx, 30, 132, 220, 10); ctx.fill(); ctx.stroke();
        ctx.fillStyle = idx === 2 ? '#FDE047' : '#94A3B8';
        ctx.font = 'bold 13px monospace'; ctx.textAlign = 'center';
        ctx.fillText(tag, bx + 66, 236);
      });
      // Motion arc inside key frame
      ctx.strokeStyle = '#FACC15'; ctx.lineWidth = 3.5; ctx.setLineDash([7, 5]);
      ctx.beginPath(); ctx.moveTo(344, 182); ctx.quadraticCurveTo(392, 92, 442, 162); ctx.stroke();
      ctx.setLineDash([]);
      const oy = 136 + Math.sin(lt * 4.5) * 18;
      ctx.fillStyle = '#38BDF8'; ctx.beginPath(); ctx.arc(392, oy, 20, 0, Math.PI * 2); ctx.fill();
      ctx.restore();

      const sx = pos * W;
      ctx.strokeStyle = '#38BDF8'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(sx, 0); ctx.lineTo(sx, H); ctx.stroke();

      s.loupe.style.left = '62%';
      s.loupe.style.top = '50%';
      s.loupe.style.opacity = loupeOp.toFixed(3);
      s.loupe.style.transform = `translate(-50%,-50%) scale(${loupeSc.toFixed(3)})`;
    },
    sfx(p) {
      if ((p.mode || 'rewind') === 'scan') {
        return [{ at: 0.2, kind: 'whoosh-soft', gain: 0.4 }, { at: 3.3, kind: 'ding', gain: 0.65 }];
      }
      return [{ at: 0.7, kind: 'swoosh-soft', gain: 0.6 }, { at: 2.6, kind: 'tick-ok', gain: 0.75 }];
    }
  };
})();
