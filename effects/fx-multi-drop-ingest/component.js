/* 多源真实界面连线汇入 AI（fx-multi-drop-ingest）
   严格纯时间函数，零 Math.random，零 CSS transition */
(function () {
  'use strict';
  const DMS = window.DMS, C = DMS.components, E = DMS.ease, lerp = DMS.lerp, prog = DMS.prog, clamp = DMS.clamp, el = DMS.el, esc = DMS.esc;

  const CUR_SVG = '<svg viewBox="0 0 28 28"><path d="M4 3l19 10-8 2.5L12 24z" fill="#FFFFFF" stroke="#0F172A" stroke-width="2.2" stroke-linejoin="round"/></svg>';

  const DEF_ITEMS = [
    { img: 'media/sim_word_folder.png', tag: '01 · Word 周报文件夹（14 份）', short: '14 份 Word 周报 (.docx)', color: '#38BDF8', at: 0.0, sel: [0.16, 0.22, 0.56, 0.58] },
    { img: 'media/sim_excel_folder.png', tag: '02 · Excel 统计表文件夹（10 份）', short: '10 份 Excel 台账 (.xlsx)', color: '#10B981', at: 2.35, sel: [0.38, 0.20, 0.56, 0.52] },
    { img: 'media/sim_feishu_doc.png', tag: '03 · 飞书群聊与云文档', short: '飞书群复盘 + 云文档', color: '#818CF8', at: 3.75, sel: [0.24, 0.16, 0.72, 0.52] },
    { img: 'media/sim_amount_screenshot.png', tag: '04 · 财务后台金额打码截图', short: '金税后台打码截图 (.png)', color: '#F59E0B', at: 5.05, sel: [0.66, 0.17, 0.30, 0.20] },
  ];

  // 4 条从左侧 2x2 真实窗口右缘汇入右侧 AI 框的贝塞尔连接线（1000x600 逻辑坐标系）
  const WIRES = [
    { x0: 250, y0: 155, cx1: 450, cy1: 155, cx2: 495, cy2: 245, x1: 605, y1: 245 },
    { x0: 490, y0: 155, cx1: 550, cy1: 155, cx2: 545, cy2: 275, x1: 605, y1: 275 },
    { x0: 250, y0: 445, cx1: 450, cy1: 445, cx2: 495, cy2: 335, x1: 605, y1: 335 },
    { x0: 490, y0: 445, cx1: 550, cy1: 445, cx2: 545, cy2: 365, x1: 605, y1: 365 },
  ];

  function cubicPt(w, u) {
    const m = 1 - u;
    const x = m*m*m*w.x0 + 3*m*m*u*w.cx1 + 3*m*u*u*w.cx2 + u*u*u*w.x1;
    const y = m*m*m*w.y0 + 3*m*m*u*w.cy1 + 3*m*u*u*w.cy2 + u*u*u*w.y1;
    return [x, y];
  }

  C['fx-multi-drop-ingest'] = {
    enter: 'none',
    build(e, p) {
      e.classList.add('fx-mdi');
      const items = (p.items && p.items.length ? p.items : DEF_ITEMS).slice(0, 4);
      const stage = el('div', 'mdi-stage', '', e);

      const svgNS = 'http://www.w3.org/2000/svg';
      const svg = document.createElementNS(svgNS, 'svg');
      svg.setAttribute('class', 'mdi-svg');
      svg.setAttribute('viewBox', '0 0 1000 600');
      svg.setAttribute('preserveAspectRatio', 'none');
      stage.appendChild(svg);

      const wires = items.map((it, i) => {
        const w = WIRES[i];
        const d = `M ${w.x0} ${w.y0} C ${w.cx1} ${w.cy1}, ${w.cx2} ${w.cy2}, ${w.x1} ${w.y1}`;
        const bg = document.createElementNS(svgNS, 'path');
        bg.setAttribute('d', d); bg.setAttribute('class', 'mdi-wire-bg');
        const fg = document.createElementNS(svgNS, 'path');
        fg.setAttribute('d', d); fg.setAttribute('class', 'mdi-wire');
        fg.setAttribute('stroke', it.color || '#38BDF8');
        fg.setAttribute('pathLength', '100');
        fg.setAttribute('stroke-dasharray', '100');
        fg.setAttribute('stroke-dashoffset', '100');
        const dot = document.createElementNS(svgNS, 'circle');
        dot.setAttribute('r', '7'); dot.setAttribute('fill', it.color || '#38BDF8');
        dot.setAttribute('class', 'mdi-pkt');
        svg.appendChild(bg); svg.appendChild(fg); svg.appendChild(dot);
        return { bg, fg, dot, w };
      });

      const wins = items.map((it, i) => {
        const box = el('div', 'mdi-win', `
          <img src="${esc(it.img)}">
          <div class="mdi-pill" style="--c:${esc(it.color || '#38BDF8')}"><i></i><span>${esc(it.tag)}</span></div>
          <div class="mdi-selbox" style="--c:${esc(it.color || '#38BDF8')}"></div>
          <div class="mdi-cur">${CUR_SVG}</div>
        `, stage);
        return {
          el: box,
          pill: box.querySelector('.mdi-pill'),
          sel: box.querySelector('.mdi-selbox'),
          cur: box.querySelector('.mdi-cur'),
          it,
          at: it.at == null ? i * 1.5 : Number(it.at),
        };
      });

      const hub = el('div', 'mdi-hub', `
        <div class="mdi-hub-hd">
          <div class="mdi-hub-ico">AI</div>
          <div>
            <div class="mdi-hub-tit">${esc(p.aiTitle || 'dayan-year-end-review')}</div>
            <div class="mdi-hub-sub">${esc(p.aiSub || '多格式原始资料直读引擎')}</div>
          </div>
        </div>
        <div class="mdi-drop">
          ${items.map(it => `<div class="mdi-chip"><span>${esc(it.short || it.tag)}</span><b>✓ 已挂载</b></div>`).join('')}
        </div>
        <div class="mdi-done">${esc(p.doneText || '免整理 · 4 类资料一键直读 ✓')}</div>
      `, stage);

      return {
        wins,
        wires,
        svg,
        hub,
        drop: hub.querySelector('.mdi-drop'),
        chips: [...hub.querySelectorAll('.mdi-chip')],
        done: hub.querySelector('.mdi-done'),
      };
    },

    update(e, lt, p, s) {
      const convAt = p.convergeAt == null ? 6.65 : Number(p.convergeAt);
      const convK = E.inOutCubic(prog(lt, convAt, 0.72));

      // 左侧 2x2 真实窗口在汇入阶段的目标位置（%）
      const grid = [
        { x: 2.0, y: 6.0, w: 23.0, h: 41.0 },
        { x: 26.5, y: 6.0, w: 23.0, h: 41.0 },
        { x: 2.0, y: 52.0, w: 23.0, h: 41.0 },
        { x: 26.5, y: 52.0, w: 23.0, h: 41.0 },
      ];

      // 确定当前活跃的展示项（Phase A）
      let activeIdx = 0;
      s.wins.forEach((W, i) => { if (lt >= W.at) activeIdx = i; });

      s.wins.forEach((W, i) => {
        const g = grid[i];
        const nextAt = i < s.wins.length - 1 ? s.wins[i + 1].at : convAt;
        if (convK <= 0.001) {
          // Phase A：按口播节拍单窗大图居中展示 + 真实框选光标动画
          const isCur = i === activeIdx;
          const local = lt - W.at;
          if (!isCur) {
            W.el.style.opacity = '0';
            return;
          }
          const inK = E.outExpo(prog(local, 0, 0.36));
          const x = lerp(18, 9, inK);
          W.el.style.left = x.toFixed(2) + '%';
          W.el.style.top = '4%';
          W.el.style.width = '82%';
          W.el.style.height = '92%';
          W.el.style.opacity = clamp(inK * 2.5).toFixed(3);
          W.el.style.transform = `scale(${lerp(0.95, 1.0, inK).toFixed(4)})`;
          W.el.style.zIndex = '3';
          W.pill.style.opacity = '1';

          // 动态框选矩形 + 鼠标光标跟随扫选
          const sb = W.it.sel || [0.18, 0.22, 0.56, 0.52];
          const dur = Math.max(0.55, (nextAt - W.at) * 0.65);
          const sk = E.inOutCubic(prog(local, 0.18, dur));
          W.sel.style.opacity = sk > 0.02 ? '1' : '0';
          W.sel.style.left = (sb[0] * 100).toFixed(1) + '%';
          W.sel.style.top = (sb[1] * 100).toFixed(1) + '%';
          W.sel.style.width = (sb[2] * 100 * sk).toFixed(1) + '%';
          W.sel.style.height = (sb[3] * 100 * sk).toFixed(1) + '%';
          W.cur.style.opacity = clamp(prog(local, 0.1, 0.18)).toFixed(3);
          W.cur.style.left = ((sb[0] + sb[2] * sk) * 100).toFixed(1) + '%';
          W.cur.style.top = ((sb[1] + sb[3] * sk) * 100).toFixed(1) + '%';
        } else {
          // Phase B：全部 4 个真实界面缩聚为左侧 2x2 矩阵并沿连线汇入右侧 AI 框
          const startX = i === 3 ? 9 : g.x - 10;
          const startY = i === 3 ? 4 : g.y;
          const startW = i === 3 ? 82 : g.w;
          const startH = i === 3 ? 92 : g.h;
          W.el.style.left = lerp(startX, g.x, convK).toFixed(2) + '%';
          W.el.style.top = lerp(startY, g.y, convK).toFixed(2) + '%';
          W.el.style.width = lerp(startW, g.w, convK).toFixed(2) + '%';
          W.el.style.height = lerp(startH, g.h, convK).toFixed(2) + '%';
          W.el.style.opacity = (i === 3 ? 1 : clamp(convK * 2)).toFixed(3);
          W.el.style.transform = 'scale(1)';
          W.el.style.zIndex = String(2 + i);
          W.sel.style.opacity = '0';
          W.cur.style.opacity = '0';
          W.pill.style.opacity = convK > 0.5 ? '0.92' : '0';
        }
      });

      // 连接线与粒子流（在汇入阶段画出）
      const wireStart = convAt + 0.35;
      s.svg.style.opacity = convK > 0.2 ? clamp((convK - 0.2) * 2).toFixed(3) : '0';
      s.wires.forEach((W, i) => {
        const wk = E.inOutCubic(prog(lt, wireStart + i * 0.14, 0.55));
        W.fg.style.strokeDashoffset = ((1 - wk) * 100).toFixed(2);
        const pk = ((lt - wireStart - i * 0.14) * 1.15) % 1;
        if (wk > 0.25 && pk >= 0) {
          const u = clamp(pk, 0, wk);
          const [px, py] = cubicPt(W.w, u);
          W.dot.setAttribute('cx', px.toFixed(1));
          W.dot.setAttribute('cy', py.toFixed(1));
          W.dot.style.opacity = String(Math.sin(Math.PI * u).toFixed(3));
        } else {
          W.dot.style.opacity = '0';
        }
      });

      // 右侧 AI 上传接收框滑入 + 逐项挂载绿勾
      const hk = E.outExpo(prog(lt, convAt + 0.15, 0.55));
      s.hub.style.opacity = clamp(hk * 2).toFixed(3);
      s.hub.style.transform = `translateX(${lerp(22, 0, hk).toFixed(1)}%)`;

      s.chips.forEach((ch, i) => {
        const ck = E.outBack(prog(lt, wireStart + 0.42 + i * 0.18, 0.38), 1.3);
        ch.style.opacity = clamp(ck * 2.5).toFixed(3);
        ch.style.transform = `translateX(${lerp(-18, 0, ck).toFixed(1)}px)`;
      });
      const dk = E.outBack(prog(lt, wireStart + 1.25, 0.4), 1.3);
      s.drop.classList.toggle('ok', dk > 0.4);
      s.done.style.opacity = clamp(dk * 2.5).toFixed(3);
      s.done.style.transform = `scale(${lerp(0.86, 1, dk).toFixed(4)})`;
    },

    sfx(p) {
      const items = (p.items && p.items.length ? p.items : DEF_ITEMS).slice(0, 4);
      const convAt = p.convergeAt == null ? 6.65 : Number(p.convergeAt);
      const out = items.map((it, i) => ({ at: it.at == null ? i * 1.5 : Number(it.at), kind: 'card', gain: 0.38 }));
      out.push({ at: convAt, kind: 'whoosh', gain: 0.48 });
      out.push({ at: convAt + 0.45, kind: 'tick', gain: 0.32 });
      out.push({ at: convAt + 0.85, kind: 'tick', gain: 0.32 });
      out.push({ at: convAt + 1.60, kind: 'ding', gain: 0.55 });
      return out;
    },
  };
})();
