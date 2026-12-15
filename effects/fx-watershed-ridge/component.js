(function () {
  'use strict';
  const DMS = window.DMS, C = DMS.components, E = DMS.ease, prog = DMS.prog, clamp = DMS.clamp;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  C['fx-watershed-ridge'] = {
    enter: 'none',
    build(el, p) {
      el.classList.add('fx-watershed-ridge');
      el.innerHTML = `
        <div class="wr-root" data-edit="wr-root">
          <div class="wr-head" data-edit="wr-head">
            <span class="wr-title" data-edit="wr-title">${esc(p.title || 'AI 时代 · 三道分水岭')}</span>
            <span class="wr-tag" data-edit="wr-tag">${p.stage ? `第 0${p.stage} 道聚焦` : '全景三阶跃迁'}</span>
          </div>
          <div class="wr-stage" data-edit="wr-stage">
            <canvas class="wr-cv" data-attach="wr-stage"></canvas>
          </div>
          <div class="wr-foot" data-edit="wr-foot">
            <span class="wr-sub" data-edit="wr-sub">${esc(p.sub || '用与不用 → 人机双循环 → 硬实力决定上限')}</span>
          </div>
        </div>
      `;
      return { stage: el.querySelector('.wr-stage'), cv: el.querySelector('.wr-cv') };
    },
    update(el, lt, p, s) {
      const box = s.stage, cv = s.cv;
      if (!box || !cv) return;
      const W = Math.max(220, Math.round(box.clientWidth));
      const H = Math.max(140, Math.round(box.clientHeight));
      if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
      const ctx = cv.getContext('2d');
      ctx.clearRect(0, 0, W, H);

      const stg = Number(p.stage || 0);
      const drawP = E.outCubic(prog(lt, 0.08, 1.4));

      // 等高线背景山脉层
      for (let layer = 0; layer < 4; layer++) {
        ctx.beginPath();
        const baseY = H * (0.86 - layer * 0.14);
        ctx.moveTo(0, H);
        for (let i = 0; i <= 80; i++) {
          const u = i / 80;
          const ridge = Math.sin(u * 4.5 + layer * 0.9) * H * 0.05 + u * H * (0.28 + layer * 0.08);
          ctx.lineTo(u * W, baseY - ridge);
        }
        ctx.lineTo(W, H); ctx.closePath();
        ctx.fillStyle = `rgba(56, 189, 248, ${(0.05 + layer * 0.025).toFixed(3)})`;
        ctx.fill();
        ctx.strokeStyle = `rgba(148, 163, 184, ${(0.12 + layer * 0.05).toFixed(2)})`;
        ctx.lineWidth = 1; ctx.stroke();
      }

      // 底部传统惯性平线（死守老办法 / 小白）
      ctx.save();
      ctx.setLineDash([6, 6]);
      ctx.strokeStyle = 'rgba(148, 163, 184, 0.65)';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      const flatEnd = W * (0.08 + 0.84 * drawP);
      ctx.moveTo(W * 0.08, H * 0.80);
      ctx.lineTo(flatEnd, H * 0.74);
      ctx.stroke();
      ctx.restore();

      // 主跃升山脊线（过三道分水岭节节攀升）
      const peaks = [
        { x: W * 0.28, y: H * 0.62, no: '01', name: '用与不用', desc: '快出一个量级' },
        { x: W * 0.56, y: H * 0.42, no: '02', name: '人机双循环', desc: '校验 · 吸收 · 进化' },
        { x: W * 0.84, y: H * 0.19, no: '03', name: '硬实力与经验', desc: '决定最终高度上限' },
      ];

      ctx.beginPath();
      ctx.moveTo(W * 0.08, H * 0.80);
      const segPts = [{ x: W * 0.08, y: H * 0.80 }, ...peaks];
      const totalSeg = segPts.length - 1;
      const curSeg = drawP * totalSeg;
      for (let i = 0; i < totalSeg; i++) {
        const a = segPts[i], b = segPts[i + 1];
        const t = clamp(curSeg - i);
        if (t <= 0) break;
        const ex = a.x + (b.x - a.x) * t;
        const ey = a.y + (b.y - a.y) * t;
        ctx.lineTo(ex, ey);
      }
      const gLine = ctx.createLinearGradient(0, H, W, 0);
      gLine.addColorStop(0, '#38BDF8');
      gLine.addColorStop(0.55, '#F59E0B');
      gLine.addColorStop(1, '#FDE68A');
      ctx.strokeStyle = gLine;
      ctx.lineWidth = Math.max(3.5, H * 0.018);
      ctx.shadowColor = 'rgba(251, 191, 36, 0.55)'; ctx.shadowBlur = 14;
      ctx.stroke(); ctx.shadowBlur = 0;

      // 标注平线含义（不重叠）
      const fsS = Math.max(11, Math.round(H * 0.052));
      ctx.font = `700 ${fsS}px "Microsoft YaHei", sans-serif`;
      ctx.fillStyle = '#CBD5E1'; ctx.textAlign = 'left';
      ctx.fillText(stg === 3 ? '同款模型 + 小白（平缓停滞）' : '死守老办法（惯性滞后）', W * 0.10, H * 0.88);

      // 三道分水岭高光节点
      peaks.forEach((pk, idx) => {
        const isFocus = stg === 0 || stg === idx + 1;
        const ap = E.outBack(prog(lt, 0.35 + idx * 0.42, 0.42), 1.3);
        if (ap <= 0.01) return;
        const alpha = isFocus ? clamp(ap) : 0.36 * clamp(ap);
        ctx.save();
        ctx.globalAlpha = alpha;
        const r = Math.max(12, H * (isFocus ? 0.068 : 0.048));

        if (isFocus) {
          const pulse = (lt * 1.1 + idx * 0.3) % 1;
          ctx.beginPath(); ctx.arc(pk.x, pk.y, r + pulse * 18, 0, Math.PI * 2);
          ctx.strokeStyle = idx === 2 ? '#FBBF24' : '#38BDF8';
          ctx.globalAlpha = (1 - pulse) * 0.5 * alpha; ctx.lineWidth = 2; ctx.stroke();
          ctx.globalAlpha = alpha;
        }

        ctx.beginPath(); ctx.arc(pk.x, pk.y, r, 0, Math.PI * 2);
        ctx.fillStyle = idx === 2 ? '#F59E0B' : '#0EA5E9'; ctx.fill();
        ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 2; ctx.stroke();

        ctx.font = `900 ${Math.max(11, Math.round(r * 0.9))}px ui-monospace, monospace`;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillStyle = idx === 2 ? '#0B0F19' : '#FFFFFF';
        ctx.fillText(pk.no, pk.x, pk.y);

        // 节点上方单行标题 + 副标
        ctx.font = `900 ${Math.max(13, Math.round(H * 0.064))}px "Microsoft YaHei", sans-serif`;
        ctx.fillStyle = '#FFFFFF';
        ctx.fillText(pk.name, pk.x, pk.y - r - 18);
        ctx.font = `700 ${Math.max(11, Math.round(H * 0.048))}px "Microsoft YaHei", sans-serif`;
        ctx.fillStyle = idx === 2 ? '#FDE68A' : '#7DD3FC';
        ctx.fillText(pk.desc, pk.x, pk.y + r + 18);
        ctx.restore();
      });
    },
    sfx() {
      return [
        { at: 0.12, kind: 'swoosh-in', gain: 0.32 },
        { at: 0.78, kind: 'tick', gain: 0.25 },
        { at: 1.25, kind: 'ding', gain: 0.34 }
      ];
    }
  };
})();
