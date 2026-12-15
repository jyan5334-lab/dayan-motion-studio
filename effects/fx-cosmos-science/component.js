(function () {
  'use strict';
  const DMS = window.DMS, C = DMS.components, E = DMS.ease, prog = DMS.prog, clamp = DMS.clamp;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  C['fx-cosmos-science'] = {
    enter: 'none',
    build(el, p) {
      el.classList.add('fx-cosmos-science');
      const bgStyle = p.bgImg ? `background-image:url('${esc(p.bgImg)}')` : '';
      el.innerHTML = `
        <div class="cs-root" data-edit="cs-root">
          ${p.bgImg ? `<div class="cs-bg-img" style="${bgStyle}" data-attach="cs-root"></div>` : ''}
          <div class="cs-top" data-edit="cs-top">
            <span class="cs-title" data-edit="cs-title">${esc(p.title || '生命科学 × 黑洞宇宙推演')}</span>
          </div>
          <div class="cs-stage" data-edit="cs-stage">
            <canvas class="cs-cv" data-attach="cs-stage"></canvas>
          </div>
          <div class="cs-foot" data-edit="cs-foot">
            <span class="cs-pill cs-l" data-edit="cs-l">${esc(p.leftTag || '生命科学 · DNA 基因')}</span>
            <span class="cs-pill cs-r" data-edit="cs-r">${esc(p.rightTag || '天文学 · 黑洞吸积盘')}</span>
          </div>
        </div>
      `;
      return {
        stage: el.querySelector('.cs-stage'),
        cv: el.querySelector('.cs-cv'),
        footL: el.querySelector('.cs-l'),
        footR: el.querySelector('.cs-r'),
      };
    },
    update(el, lt, p, s) {
      const box = s.stage, cv = s.cv;
      if (!box || !cv) return;
      const W = Math.max(220, Math.round(box.clientWidth));
      const H = Math.max(140, Math.round(box.clientHeight));
      if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
      const ctx = cv.getContext('2d');
      ctx.clearRect(0, 0, W, H);

      const mode = p.mode || 'dna-cosmos';
      const inP = E.outCubic(prog(lt, 0, 0.6));

      // 确定性星空微尘（严禁 Math.random，纯 sin 哈希）
      for (let i = 0; i < 42; i++) {
        const sx = ((Math.sin(i * 127.1) * 43758.5453) % 1 + 1) % 1;
        const sy = ((Math.sin(i * 311.7) * 43758.5453) % 1 + 1) % 1;
        const tw = 0.35 + 0.65 * Math.abs(Math.sin(lt * 1.4 + i));
        ctx.fillStyle = `rgba(226, 232, 240, ${(tw * 0.55 * inP).toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(sx * W, sy * H, (i % 3 === 0 ? 1.8 : 1.1), 0, Math.PI * 2);
        ctx.fill();
      }

      if (mode === 'dna-cosmos') {
        // === 左半：3D 旋转发光 DNA 双螺旋基因链（含连续双主链光带 + 碱基对横梁） ===
        const dnaCx = W * 0.27;
        const amp = Math.min(W * 0.13, H * 0.26);
        const topY = H * 0.10, botY = H * 0.90;
        const pairs = 15;
        const rot = lt * 2.1;

        // 先绘两条连续发光主链正弦丝带（青蓝链 & 琥珀金链）
        for (let strand = 0; strand < 2; strand++) {
          ctx.beginPath();
          const steps = 64;
          for (let j = 0; j <= steps; j++) {
            const u = j / steps;
            const y = topY + (botY - topY) * u;
            const ang = u * Math.PI * 3.1 + rot + (strand === 1 ? Math.PI : 0);
            const x = dnaCx + Math.sin(ang) * amp;
            if (j === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
          }
          ctx.strokeStyle = strand === 0 ? 'rgba(56, 189, 248, 0.85)' : 'rgba(251, 191, 36, 0.85)';
          ctx.lineWidth = Math.max(3, H * 0.012);
          ctx.shadowColor = strand === 0 ? '#38BDF8' : '#FBBF24';
          ctx.shadowBlur = 12;
          ctx.stroke();
          ctx.shadowBlur = 0;
        }

        for (let i = 0; i < pairs; i++) {
          const u = i / (pairs - 1);
          const y = topY + (botY - topY) * u;
          const ang = u * Math.PI * 3.1 + rot;
          const x1 = dnaCx + Math.sin(ang) * amp;
          const z1 = Math.cos(ang);
          const x2 = dnaCx + Math.sin(ang + Math.PI) * amp;
          const z2 = Math.cos(ang + Math.PI);

          // 碱基对横梁
          ctx.beginPath();
          ctx.moveTo(x1, y); ctx.lineTo(x2, y);
          ctx.strokeStyle = i % 2 === 0 ? 'rgba(56, 189, 248, 0.55)' : 'rgba(251, 191, 36, 0.50)';
          ctx.lineWidth = 2.2;
          ctx.stroke();

          // 双链骨架发光球（按景深缩放与亮度）
          const r1 = (4.5 + z1 * 2.2) * inP;
          const r2 = (4.5 + z2 * 2.2) * inP;
          ctx.beginPath(); ctx.arc(x1, y, Math.max(2, r1), 0, Math.PI * 2);
          ctx.fillStyle = z1 > 0 ? '#38BDF8' : '#0284C7';
          ctx.fill();

          ctx.beginPath(); ctx.arc(x2, y, Math.max(2, r2), 0, Math.PI * 2);
          ctx.fillStyle = z2 > 0 ? '#FBBF24' : '#B45309';
          ctx.fill();
        }

        // === 中央分隔细微光丝 ===
        ctx.strokeStyle = 'rgba(255,255,255,0.12)';
        ctx.beginPath(); ctx.moveTo(W * 0.52, H * 0.14); ctx.lineTo(W * 0.52, H * 0.86); ctx.stroke();

        // === 右半：电影级旋转黑洞事件视界 + 引力透镜吸积盘 ===
        const bhX = W * 0.75, bhY = H * 0.50;
        const bhR = Math.min(W * 0.13, H * 0.25) * inP;

        // 外围引力光晕
        const halo = ctx.createRadialGradient(bhX, bhY, bhR * 0.6, bhX, bhY, bhR * 2.3);
        halo.addColorStop(0, 'rgba(0,0,0,0)');
        halo.addColorStop(0.45, 'rgba(245, 158, 11, 0.55)');
        halo.addColorStop(0.68, 'rgba(234, 88, 12, 0.24)');
        halo.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = halo;
        ctx.beginPath(); ctx.arc(bhX, bhY, bhR * 2.3, 0, Math.PI * 2); ctx.fill();

        // 倾斜旋转吸积盘粒子环
        ctx.save();
        ctx.translate(bhX, bhY);
        ctx.rotate(-0.22);
        for (let ring = 0; ring < 3; ring++) {
          const rx = bhR * (1.55 + ring * 0.28);
          const ry = bhR * (0.42 + ring * 0.08);
          ctx.beginPath();
          ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
          ctx.strokeStyle = ring === 0 ? 'rgba(253, 230, 138, 0.85)' : 'rgba(245, 158, 11, 0.42)';
          ctx.lineWidth = ring === 0 ? 3.5 : 1.8;
          ctx.stroke();
        }
        // 高速轨道粒子
        for (let k = 0; k < 24; k++) {
          const a = lt * (1.6 + (k % 3) * 0.5) + k * 0.7;
          const rx = bhR * (1.45 + (k % 4) * 0.22);
          const ry = rx * 0.28;
          ctx.fillStyle = k % 2 === 0 ? '#FEF3C7' : '#38BDF8';
          ctx.beginPath();
          ctx.arc(Math.cos(a) * rx, Math.sin(a) * ry, 2.2, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();

        // 中央纯黑事件视界 + 光子环
        ctx.beginPath(); ctx.arc(bhX, bhY, bhR * 0.86, 0, Math.PI * 2);
        ctx.fillStyle = '#02040A'; ctx.fill();
        ctx.strokeStyle = '#FDE68A'; ctx.lineWidth = 2.4;
        ctx.shadowColor = '#F59E0B'; ctx.shadowBlur = 18;
        ctx.stroke(); ctx.shadowBlur = 0;
      } else {
        // === mode: 'century-solve' 百年手算公式瀑布 vs AI 高能算力光束一举算通 ===
        const beamP = E.outExpo(prog(lt, 1.35, 1.1));
        const formulas = ['∫ Gμν + Λgμν = 8πTμν', '∂ψ/∂t = -iĤψ/ħ', 'ΔS = k ln Ω', 'E² = (pc)² + (mc²)²', '∇·E = ρ/ε₀'];
        ctx.font = `600 ${Math.max(12, Math.round(H * 0.068))}px ui-monospace, monospace`;
        formulas.forEach((fm, i) => {
          const y = H * (0.18 + i * 0.16);
          const x = W * 0.06 + Math.sin(lt * 0.8 + i) * 8;
          ctx.fillStyle = `rgba(148, 163, 184, ${(0.85 - beamP * 0.35).toFixed(2)})`;
          ctx.fillText(fm, x, y);
        });

        // 中央 AI 算力光束贯通
        const bStart = W * 0.44, bEnd = W * 0.88;
        const curX = bStart + (bEnd - bStart) * beamP;
        const gBeam = ctx.createLinearGradient(bStart, 0, curX, 0);
        gBeam.addColorStop(0, 'rgba(56, 189, 248, 0.2)');
        gBeam.addColorStop(0.7, '#38BDF8');
        gBeam.addColorStop(1, '#FDE68A');
        ctx.strokeStyle = gBeam;
        ctx.lineWidth = Math.max(4, H * 0.025);
        ctx.shadowColor = '#38BDF8'; ctx.shadowBlur = 20;
        ctx.beginPath(); ctx.moveTo(bStart, H * 0.50); ctx.lineTo(curX, H * 0.50); ctx.stroke();
        ctx.shadowBlur = 0;

        // 终点解算星芒
        if (beamP > 0.65) {
          const sp = clamp((beamP - 0.65) / 0.35);
          ctx.beginPath(); ctx.arc(bEnd, H * 0.50, (14 + Math.sin(lt * 4) * 3) * sp, 0, Math.PI * 2);
          ctx.fillStyle = '#FBBF24'; ctx.fill();
          ctx.font = `900 ${Math.max(14, Math.round(H * 0.085))}px "Microsoft YaHei", sans-serif`;
          ctx.fillStyle = '#FFFFFF';
          ctx.fillText('AI 极速算通 ✓', bStart + (bEnd - bStart) * 0.25, H * 0.34);
        }
      }

      const f1 = E.outCubic(prog(lt, 0.35, 0.4));
      const f2 = E.outCubic(prog(lt, 0.75, 0.4));
      if (s.footL) s.footL.style.opacity = f1.toFixed(3);
      if (s.footR) s.footR.style.opacity = f2.toFixed(3);
    },
    sfx(p) {
      return [
        { at: 0.1, kind: 'air', gain: 0.35 },
        { at: p.mode === 'century-solve' ? 1.38 : 0.8, kind: 'ding', gain: 0.36 }
      ];
    }
  };
})();
