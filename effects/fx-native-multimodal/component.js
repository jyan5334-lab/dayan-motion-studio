/* 原生视听多模态融合（fx-native-multimodal）—— 时间的纯函数，支持 16:9 / 4:3 / 3:4 / 9:16 */
(function () {
  'use strict';
  const DMS = window.DMS, C = DMS.components, E = DMS.ease, lerp = DMS.lerp, prog = DMS.prog, clamp = DMS.clamp, el = DMS.el;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  C['fx-native-multimodal'] = {
    enter: 'none',
    build(e, p) {
      e.classList.add('fx-native-multimodal');
      const leftTitle = esc(p.leftTitle || '旧方式 · 拼凑猜');
      const rightTitle = esc(p.rightTitle || 'GPT-6.3 · 原生视听流');
      const card = el('div', 'mm-shell', `
        <div class="mm-pane mm-old">
          <div class="mm-head">
            <span class="mm-badge bad" data-edit="old_badge">OLD · 信息丢失</span>
            <strong data-edit="old_title">${leftTitle}</strong>
          </div>
          <div class="mm-old-body">
            <div class="mm-frames">
              <div class="mm-frame"><i>01</i><span>静止截图</span></div>
              <div class="mm-frame"><i>02</i><span>静止截图</span></div>
              <div class="mm-frame"><i>03</i><span>静止截图</span></div>
            </div>
            <div class="mm-text-strip" data-edit="old_asr">语音转文字：你好 今天 那个 球...</div>
            <div class="mm-lost-row">
              <span class="lost-chip">✕ 语气语调丢失</span>
              <span class="lost-chip">✕ 环境音丢失</span>
              <span class="lost-chip">✕ 动作断层</span>
            </div>
          </div>
        </div>
        <div class="mm-pane mm-new">
          <div class="mm-head">
            <span class="mm-badge good" data-edit="new_badge">NATIVE TOKEN STREAM</span>
            <strong data-edit="new_title">${rightTitle}</strong>
          </div>
          <div class="mm-new-body">
            <canvas class="mm-canvas" width="720" height="240"></canvas>
            <div class="mm-ok-row">
              <span class="ok-chip">✓ 画面动作同步</span>
              <span class="ok-chip">✓ 语气重音感知</span>
              <span class="ok-chip">✓ 背景音解析</span>
            </div>
          </div>
        </div>
        <div class="mm-sweep"></div>
      `, e);
      return {
        card,
        paneNew: card.querySelector('.mm-new'),
        paneOld: card.querySelector('.mm-old'),
        sweep: card.querySelector('.mm-sweep'),
        canvas: card.querySelector('.mm-canvas'),
        lostChips: [...card.querySelectorAll('.lost-chip')],
        okChips: [...card.querySelectorAll('.ok-chip')],
      };
    },
    update(e, lt, p, s) {
      const kIn = prog(lt, 0, 0.55);
      const sp = E.spring(kIn, 0.58, 11);
      s.card.style.opacity = clamp(kIn * 2.4).toFixed(3);
      s.card.style.transform = `translateY(${lerp(3.5, 0, E.outExpo(kIn)).toFixed(2)}cqh) scale(${lerp(0.95, 1, sp).toFixed(4)})`;

      const ra = p.revealAt == null ? 2.4 : p.revealAt;
      const dur = p.revealDur || 0.85;
      const w = E.inOutCubic(prog(lt, ra, dur));
      const cutX = lerp(100, 0, w);

      s.paneNew.style.clipPath = `inset(0 0 0 ${cutX.toFixed(2)}%)`;
      s.paneOld.style.filter = `grayscale(${(0.25 + 0.65 * w).toFixed(2)}) brightness(${(1 - 0.35 * w).toFixed(2)})`;
      s.sweep.style.left = `${cutX.toFixed(2)}%`;
      const swOp = w > 0.002 && w < 0.998 ? 1 : (w >= 0.998 ? clamp(1 - (lt - ra - dur) * 3.5) : 0);
      s.sweep.style.opacity = swOp.toFixed(3);

      s.lostChips.forEach((ch, idx) => {
        const ck = prog(lt, 0.45 + idx * 0.32, 0.32);
        ch.style.opacity = ck.toFixed(3);
        ch.style.transform = `translateY(${lerp(1.2, 0, E.outCubic(ck)).toFixed(2)}cqh)`;
      });
      s.okChips.forEach((ch, idx) => {
        const ck = prog(lt, ra + 0.35 + idx * 0.28, 0.32);
        ch.style.opacity = ck.toFixed(3);
        ch.style.transform = `translateY(${lerp(1.2, 0, E.outCubic(ck)).toFixed(2)}cqh)`;
      });

      // Deterministic Canvas 2D unified native audio-video token stream
      const cv = s.canvas, ctx = cv.getContext('2d');
      const W = cv.width, H = cv.height;
      ctx.clearRect(0, 0, W, H);
      ctx.fillStyle = 'rgba(8, 19, 36, 0.9)';
      ctx.fillRect(0, 0, W, H);

      // Grid lines
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.14)';
      ctx.lineWidth = 1;
      for (let gx = 40; gx < W; gx += 60) {
        ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, H); ctx.stroke();
      }

      // Synchronized video frames track (top)
      const nFrames = 6;
      const fw = (W - 60) / nFrames - 10;
      for (let i = 0; i < nFrames; i++) {
        const fx = 30 + i * (fw + 10);
        const phase = (lt * 2.4 - i * 0.35);
        const pulse = 0.5 + 0.5 * Math.sin(phase);
        ctx.fillStyle = `rgba(30, 64, 115, ${(0.55 + 0.35 * pulse).toFixed(2)})`;
        ctx.strokeStyle = `rgba(56, 189, 248, ${(0.45 + 0.5 * pulse).toFixed(2)})`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(fx, 18, fw, 64, 8);
        ctx.fill();
        ctx.stroke();

        // Moving ball trajectory inside synced frames
        const bx = fx + 14 + (fw - 28) * (0.5 + 0.42 * Math.sin(lt * 2.2 + i * 0.55));
        const by = 50 - 16 * Math.abs(Math.sin(lt * 3.1 + i * 0.7));
        ctx.fillStyle = '#FBBF24';
        ctx.beginPath();
        ctx.arc(bx, by, 5.5, 0, Math.PI * 2);
        ctx.fill();
      }

      // Unified audio + tone waveform (middle)
      ctx.strokeStyle = '#38BDF8';
      ctx.lineWidth = 3;
      ctx.beginPath();
      for (let x = 24; x <= W - 24; x += 4) {
        const nx = (x - 24) / (W - 48);
        const env = Math.sin(nx * Math.PI);
        const amp = (22 * Math.sin(nx * 24 - lt * 5.2) + 12 * Math.cos(nx * 41 + lt * 3.6)) * env;
        const y = 136 + amp;
        if (x === 24) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();

      // Secondary ambient sound wave
      ctx.strokeStyle = 'rgba(251, 191, 36, 0.85)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let x = 24; x <= W - 24; x += 4) {
        const nx = (x - 24) / (W - 48);
        const env = Math.sin(nx * Math.PI);
        const amp = (14 * Math.cos(nx * 18 + lt * 4.4) + 8 * Math.sin(nx * 31 - lt * 6.0)) * env;
        const y = 178 + amp;
        if (x === 24) ctx.moveTo(x, y); else ctx.lineTo(x, y);
      }
      ctx.stroke();

      // Token sync playhead bar
      const headX = 30 + ((lt * 110) % (W - 60));
      ctx.strokeStyle = 'rgba(52, 211, 153, 0.9)';
      ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.moveTo(headX, 12); ctx.lineTo(headX, H - 12); ctx.stroke();

      ctx.fillStyle = '#94A3B8';
      ctx.font = 'bold 14px sans-serif';
      ctx.fillText('VIDEO TOKENS', 30, 102);
      ctx.fillText('VOICE TONE + AMBIENCE TOKENS', 30, 224);
    },
    sfx: p => {
      const ra = p.revealAt == null ? 2.4 : p.revealAt;
      return [{ at: 0, kind: 'card', gain: 0.38 }, { at: ra, kind: 'whoosh', gain: 0.45 }, { at: ra + 0.85, kind: 'ding', gain: 0.42 }];
    },
  };
})();
