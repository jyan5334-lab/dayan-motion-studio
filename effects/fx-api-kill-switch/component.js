/* API接口连夜拉闸与生态防火墙透视（fx-api-kill-switch）
   支持两种底层机制可视化模式：
   1. guillotine（默认）：12.03 23:00 初代满血开放 → Canvas 2D 红色断路激光闸刀落下斩断 4 项高危写接口（报 28001056 下线），仅放行右侧 3 项只读接口
   2. firewall：顶部展示真实底层路径（高亮 doubao 标识），中部 Canvas 2D 生态防火墙反弹外部写请求、放行只读军师请求，右侧锁死自家生态核心权限 */
(function () {
  'use strict';
  const DMS = window.DMS, C = DMS.components, E = DMS.ease, lerp = DMS.lerp, prog = DMS.prog, clamp = DMS.clamp, el = DMS.el;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  function fmtEndpoint(raw) {
    const s = esc(raw || '');
    return s.replace(/(doubao|28001056|v1\.0\.12|不到24h腰斩)/gi, '<em class="aks-ep-hl">$1</em>');
  }

  function drawGateCanvas(cvs, lt, mode, cutK, keepK) {
    const w = cvs.clientWidth, h = cvs.clientHeight;
    if (!w || !h) return;
    if (cvs.width !== w || cvs.height !== h) {
      cvs.width = w;
      cvs.height = h;
    }
    const ctx = cvs.getContext('2d');
    ctx.clearRect(0, 0, w, h);

    const cx = w * 0.50;
    const isFw = mode === 'firewall';
    const leftY = [0.18, 0.40, 0.62, 0.84].map(r => h * r);
    const rightY = [0.24, 0.52, 0.80].map(r => h * r);

    // 1. 绘制左侧 4 条输入光轨
    for (let i = 0; i < 4; i++) {
      const y = leftY[i];
      const allowedInFw = isFw && i < 2;
      const severed = !allowedInFw && cutK > 0.25;

      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(cx - w * 0.06, y);
      ctx.strokeStyle = severed
        ? `rgba(248, 113, 113, ${(0.35 + 0.25 * cutK).toFixed(3)})`
        : `rgba(52, 211, 153, 0.55)`;
      ctx.lineWidth = Math.max(1.5, h * 0.008);
      ctx.setLineDash(severed ? [4, 5] : []);
      ctx.stroke();
      ctx.setLineDash([]);

      // 粒子运动：被斩断/拦截后在中线弹回或迸出火花
      const phase = (lt * 0.85 + i * 0.23) % 1;
      let px = lerp(w * 0.04, cx - w * 0.08, phase);
      if (severed && phase > 0.65) {
        const back = (phase - 0.65) / 0.35;
        px = lerp(cx - w * 0.08, cx - w * 0.28, back);
      }
      ctx.beginPath();
      ctx.arc(px, y, Math.max(2.5, h * 0.014), 0, Math.PI * 2);
      ctx.fillStyle = severed ? '#F87171' : '#34D399';
      ctx.fill();

      // 拦截点火花环
      if (severed) {
        const pulse = (lt * 1.6 + i * 0.31) % 1;
        const rr = lerp(2, Math.max(8, w * 0.12), pulse);
        ctx.beginPath();
        ctx.arc(cx - w * 0.05, y, rr, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(251, 113, 133, ${(0.7 * (1 - pulse)).toFixed(3)})`;
        ctx.lineWidth = 1.4;
        ctx.stroke();
      }
    }

    // 2. 绘制右侧 3 条输出光轨
    for (let j = 0; j < 3; j++) {
      const ry = rightY[j];
      const sy = isFw ? (j < 2 ? leftY[j] : h * 0.52) : h * 0.52;
      const activeAlpha = 0.25 + 0.65 * keepK;

      ctx.beginPath();
      ctx.moveTo(cx + w * 0.06, sy);
      ctx.bezierCurveTo(cx + w * 0.24, sy, cx + w * 0.26, ry, w, ry);
      ctx.strokeStyle = isFw && j >= 1
        ? `rgba(251, 191, 36, ${activeAlpha.toFixed(3)})`
        : `rgba(34, 211, 238, ${activeAlpha.toFixed(3)})`;
      ctx.lineWidth = Math.max(1.6, h * 0.008);
      ctx.stroke();

      if (keepK > 0.05) {
        const u = (lt * 0.72 + j * 0.33) % 1;
        const inv = 1 - u;
        const x0 = cx + w * 0.06, x1 = cx + w * 0.24, x2 = cx + w * 0.26, x3 = w * 0.96;
        const bx = inv * inv * inv * x0 + 3 * inv * inv * u * x1 + 3 * inv * u * u * x2 + u * u * u * x3;
        const by = inv * inv * inv * sy + 3 * inv * inv * u * sy + 3 * inv * u * u * ry + u * u * u * ry;
        ctx.beginPath();
        ctx.arc(bx, by, Math.max(2.5, h * 0.014), 0, Math.PI * 2);
        ctx.fillStyle = isFw && j >= 1 ? '#FBBF24' : '#22D3EE';
        ctx.fill();
      }
    }

    // 3. 中央核心闸门（激光断路器 / 生态能量盾）
    const gateTop = h * 0.08;
    const gateBot = lerp(h * 0.14, h * 0.92, E.outExpo(cutK));
    ctx.save();
    ctx.strokeStyle = isFw ? 'rgba(34, 211, 238, 0.88)' : 'rgba(244, 63, 94, 0.92)';
    ctx.lineWidth = Math.max(2.5, w * 0.035);
    ctx.beginPath();
    ctx.moveTo(cx, gateTop);
    ctx.lineTo(cx, gateBot);
    ctx.stroke();

    // 中心徽章圆核
    const coreY = h * 0.50;
    const cr = Math.max(11, Math.min(w * 0.24, h * 0.075));
    ctx.beginPath();
    ctx.arc(cx, coreY, cr, 0, Math.PI * 2);
    ctx.fillStyle = isFw ? '#0E7490' : (cutK > 0.3 ? '#BE123C' : '#047857');
    ctx.fill();
    ctx.lineWidth = 1.8;
    ctx.strokeStyle = '#FFFFFF';
    ctx.stroke();

    ctx.fillStyle = '#FFFFFF';
    ctx.font = `900 ${Math.max(9, Math.round(cr * 0.72))}px Consolas, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(isFw ? '盾' : (cutK > 0.3 ? '斩' : '通'), cx, coreY + 0.5);
    ctx.restore();
  }

  C['fx-api-kill-switch'] = {
    build(e, p) {
      e.className += ' fx-api-kill-switch';
      const mode = p.mode === 'firewall' ? 'firewall' : 'guillotine';
      const brand = p.brand || (mode === 'firewall' ? 'doubao' : 'douyin');
      const shell = el('div', `aks-shell is-${mode}`, '', e);

      const logoSrc = p.logo || `engine/logos/${esc(brand)}.svg`;
      const top = el('div', 'aks-top',
        `<div class="aks-top-l">` +
          `<img class="aks-logo" src="${logoSrc}" alt="">` +
          `<span class="aks-title" data-edit="title">${esc(p.title || 'douyin-open-cli 权限拉闸透视')}</span>` +
        `</div>` +
        `<div class="aks-pill" data-edit="pill">${esc(p.pill || 'ERR 28001056 · API已下线')}<span class="aks-sim">机制透视</span></div>`,
        shell);

      const epBar = el('div', 'aks-ep',
        `<span class="aks-ep-tag">${mode === 'firewall' ? 'WIRE PATH' : 'TIMELINE'}</span>` +
        `<span class="aks-ep-txt" data-edit="endpoint">${fmtEndpoint(p.endpoint || '12.03 23:00 满血上线 → v1.0.12 不到24h腰斩')}</span>`,
        shell);

      const body = el('div', 'aks-body', '', shell);
      const colL = el('div', 'aks-col aks-col-l', '', body);
      const mid = el('div', 'aks-mid', '', body);
      const colR = el('div', 'aks-col aks-col-r', '', body);

      el('div', 'aks-col-hd is-l', `<span data-edit="left-hd">${esc(p.leftHead || '已砍掉的高权接口')}</span>`, colL);
      const listL = el('div', 'aks-list', '', colL);

      const cutItems = Array.isArray(p.cutItems) && p.cutItems.length ? p.cutItems : [
        { cmd: 'video upload', desc: '命令行全自动发视频' },
        { cmd: 'comment reply', desc: 'AI 自动秒回评论区' },
        { cmd: 'search all', desc: '全站视频与用户搜索' },
        { cmd: 'watch history', desc: '拉取近30天观看记录' }
      ];
      const leftCards = cutItems.slice(0, 4).map((it, idx) => {
        const allow = !!it.allow;
        const row = el('div', `aks-item is-cut-item${allow ? ' is-allow' : ''}`,
          `<div class="aks-row-top">` +
            `<code class="aks-cmd" data-edit="l-cmd-${idx}">${esc(it.cmd)}</code>` +
            `<span class="aks-state" data-edit="l-st-${idx}">${mode === 'firewall' ? (allow ? 'PASS' : 'BLOCK') : 'OFFLINE'}</span>` +
          `</div>` +
          `<div class="aks-desc" data-edit="l-desc-${idx}">${esc(it.desc)}</div>`,
          listL);
        return { row, allow, stEl: row.querySelector('.aks-state'), origSt: mode === 'firewall' ? (allow ? '只读放行' : '拦截禁入') : '已下线' };
      });

      const cvs = el('canvas', 'aks-canvas', '', mid);
      cvs.setAttribute('data-attach', 'left-hd');

      el('div', 'aks-col-hd is-r', `<span data-edit="right-hd">${esc(p.rightHead || 'v1.0.12 仅剩只读功能')}</span>`, colR);
      const listR = el('div', 'aks-list', '', colR);

      const keepItems = Array.isArray(p.keepItems) && p.keepItems.length ? p.keepItems : [
        { cmd: 'video list', desc: '查询自己的作品列表' },
        { cmd: 'video text', desc: '提取视频口播逐字稿' },
        { cmd: 'user favorites', desc: '查询自己的收藏夹' }
      ];
      const rightCards = keepItems.slice(0, 3).map((it, idx) => {
        const row = el('div', 'aks-item is-keep-item',
          `<div class="aks-row-top">` +
            `<code class="aks-cmd" data-edit="r-cmd-${idx}">${esc(it.cmd)}</code>` +
            `<span class="aks-state is-ok" data-edit="r-st-${idx}">${mode === 'firewall' ? '内部锁死' : '只读可用'}</span>` +
          `</div>` +
          `<div class="aks-desc" data-edit="r-desc-${idx}">${esc(it.desc)}</div>`,
          listR);
        return row;
      });

      return { shell, top, epBar, cvs, leftCards, rightCards, mode, pillEl: top.querySelector('.aks-pill') };
    },

    update(e, lt, p, s) {
      const k = prog(lt, 0, 0.52), sp = E.spring(k, 0.65, 11);
      s.shell.style.opacity = clamp(k * 2.4).toFixed(3);
      s.shell.style.transform = `translateY(${lerp(3.5, 0, E.outExpo(k)).toFixed(2)}cqh) scale(${lerp(0.95, 1, sp).toFixed(4)})`;

      const cutAt = p.cutAt == null ? 1.6 : p.cutAt;
      const keepAt = p.keepAt == null ? 3.2 : p.keepAt;
      const cutK = clamp(prog(lt, cutAt, 0.65));
      const keepK = clamp(prog(lt, keepAt, 0.75));

      s.leftCards.forEach((obj, idx) => {
        const itemIn = clamp(prog(lt, 0.18 + idx * 0.12, 0.42));
        const itemCut = clamp(prog(lt, cutAt + idx * 0.10, 0.38));
        obj.row.style.opacity = itemIn.toFixed(3);
        const severed = !obj.allow && itemCut > 0.35;
        obj.row.classList.toggle('is-severed', severed);
        if (s.mode === 'guillotine') {
          obj.stEl.textContent = severed ? '已砍下线' : '初版开放';
        }
      });

      s.rightCards.forEach((row, idx) => {
        const rk = clamp(prog(lt, keepAt + idx * 0.18, 0.45));
        row.style.opacity = lerp(0.32, 1, rk).toFixed(3);
        row.classList.toggle('is-lit', rk > 0.3);
      });

      s.pillEl.classList.toggle('is-hot', cutK > 0.3);
      drawGateCanvas(s.cvs, lt, s.mode, cutK, keepK);
    },

    sfx(p) {
      const cutAt = p.cutAt == null ? 1.6 : p.cutAt;
      const keepAt = p.keepAt == null ? 3.2 : p.keepAt;
      return [
        { at: 0, kind: 'card', gain: 0.45 },
        { at: cutAt, kind: 'impact', gain: 0.55 },
        { at: keepAt, kind: 'pop', gain: 0.42 }
      ];
    }
  };
})();
