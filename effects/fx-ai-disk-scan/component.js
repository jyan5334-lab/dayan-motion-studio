/* AI盲扫全盘无关文件可视化（fx-ai-disk-scan）
   左栏：真实 C:\Windows\System32、Desktop、AppData 磁盘目录树 + 红色激光扫描 + 终端实时命令流
   右栏：Canvas 2D 无关文件粒子流沿着贝塞尔曲线吸入 AI 上下文核心 + 实时误扫文件数狂飙 + 5h 额度肉眼掉血 */
(function () {
  'use strict';
  const DMS = window.DMS, C = DMS.components, E = DMS.ease, lerp = DMS.lerp, prog = DMS.prog, clamp = DMS.clamp, el = DMS.el;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  const EXTS = ['.dll', '.sys', '.tmp', '.mp4', '.zip', '.log', '.exe', '.dat', '.bak'];
  const LOG_POOL = [
    '> scan C:\\Windows\\System32\\drivers\\acpi.sys',
    '> scan Desktop\\微信接收文件\\群视频_84.mp4',
    '> scan C:\\Users\\AppData\\Local\\Temp\\cache.dat',
    '> inject C:\\Windows\\WinSxS\\amd64_core.dll',
    '> inject Desktop\\旧安装包\\setup_v3.exe',
    '> warn [Context Overflow] 3,482 unrelated files'
  ];

  function drawScanCanvas(cvs, lt, scanK, surgeK, drainK) {
    const w = cvs.clientWidth, h = cvs.clientHeight;
    if (!w || !h) return;
    if (cvs.width !== w || cvs.height !== h) {
      cvs.width = w;
      cvs.height = h;
    }
    const ctx = cvs.getContext('2d');
    ctx.clearRect(0, 0, w, h);

    const tx = w * 0.72, ty = h * 0.50;
    const sources = [
      { x: w * 0.04, y: h * 0.20, cy: h * 0.12 },
      { x: w * 0.04, y: h * 0.50, cy: h * 0.50 },
      { x: w * 0.04, y: h * 0.80, cy: h * 0.88 }
    ];

    // 1. 发射波纹与脉冲弧
    const ringCount = 3;
    for (let i = 0; i < ringCount; i++) {
      const p = ((lt * 0.65 + i / ringCount) % 1);
      const r = lerp(w * 0.06, w * 0.25, p);
      ctx.beginPath();
      ctx.arc(tx, ty, r, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(248, 113, 113, ${(0.36 * (1 - p) * scanK).toFixed(3)})`;
      ctx.lineWidth = 1.6;
      ctx.stroke();
    }

    // 2. 吸入导管虚线光路
    sources.forEach((src, si) => {
      ctx.beginPath();
      ctx.moveTo(src.x, src.y);
      ctx.quadraticCurveTo(w * 0.36, src.cy, tx - w * 0.06, ty);
      ctx.strokeStyle = `rgba(251, 191, 36, ${(0.22 * scanK).toFixed(3)})`;
      ctx.setLineDash([5, 6]);
      ctx.lineDashOffset = -lt * 48;
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.setLineDash([]);
    });

    // 3. 确定性无关文件粒子流（3 条轨道错峰等距排布，互不撞车，仅由 lt 驱动）
    const lanes = 3, perLane = 3;
    const speed = lerp(0.38, 0.72, surgeK);
    for (let lane = 0; lane < lanes; lane++) {
      const src = sources[lane];
      for (let slot = 0; slot < perLane; slot++) {
        const i = lane * perLane + slot;
        const phase = ((lt * speed + slot / perLane + lane * 0.11) % 1);
        const u = E.inQuad(phase);
        const inv = 1 - u;
        const px = inv * inv * src.x + 2 * inv * u * (w * 0.36) + u * u * (tx - w * 0.08);
        const py = inv * inv * src.y + 2 * inv * u * src.cy + u * u * ty;
        const alpha = scanK * Math.sin(Math.PI * clamp(phase));
        if (alpha <= 0.04) continue;

        const label = EXTS[i % EXTS.length];
        const bw = Math.max(40, w * 0.105), bh = Math.max(18, h * 0.10);
        const isHot = drainK > 0.2 || i % 2 === 0;
        ctx.save();
        ctx.translate(px, py);
        ctx.scale(lerp(1.0, 0.64, u), lerp(1.0, 0.64, u));
        ctx.fillStyle = isHot ? `rgba(220, 38, 38, ${(0.90 * alpha).toFixed(3)})` : `rgba(245, 158, 11, ${(0.88 * alpha).toFixed(3)})`;
        ctx.strokeStyle = `rgba(255, 255, 255, ${(0.55 * alpha).toFixed(3)})`;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.roundRect(-bw / 2, -bh / 2, bw, bh, 5);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = `rgba(255, 255, 255, ${(0.98 * alpha).toFixed(3)})`;
        ctx.font = `700 ${Math.max(10, Math.round(bh * 0.50))}px Consolas, monospace`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(label, 0, 0.5);
        ctx.restore();
      }
    }
  }

  C['fx-ai-disk-scan'] = {
    enter: 'none',
    build(e, p) {
      e.classList.add('fx-ai-disk-scan');
      const brand = p.brand || 'antigravity';
      const logoSrc = p.logo || `engine/logos/${brand}.svg`;
      const title = p.title || 'AI 本地扫描透视控制台';
      const scanTarget = p.scanTarget || 'C:\\ & Desktop 全盘目录';
      const fileCount = Number(p.fileCount == null ? 3482 : p.fileCount);
      const quotaEnd = Number(p.quotaEnd == null ? 42 : p.quotaEnd);
      const lossBadge = p.lossBadge || '去了一大半';

      const shell = el('div', 'ads-shell', '', e);

      // 顶部控制台标题栏
      const top = el('div', 'ads-top',
        `<div class="ads-top-l"><img class="ads-brand-ico" src="${esc(logoSrc)}" alt="">` +
        `<span class="ads-title" data-edit="title">${esc(title)}</span></div>` +
        `<div class="ads-top-r"><span class="ads-pill" data-edit="target">${esc(scanTarget)}</span><span class="ads-sim">界面示意</span></div>`,
        shell);

      const body = el('div', 'ads-body', '', shell);

      // 左栏：目录树 + 终端命令流
      const left = el('div', 'ads-left', '', body);
      const tree = el('div', 'ads-tree',
        `<div class="ads-tree-hd"><span>本地盘符扫描目标</span><span class="ads-scan-state">SCANNING</span></div>`,
        left);

      const dirs = [
        { name: 'C:\\Windows\\System32\\', cnt: '1,420 个', files: 'ntoskrnl.exe · kernel32.dll · drivers/' },
        { name: 'Desktop\\桌面杂项\\', cnt: '890 个', files: '微信接收文件/ · 截图/ · 安装包.exe' },
        { name: 'C:\\Users\\AppData\\Local\\', cnt: '1,172 个', files: 'Temp/ · Cache/ · CrashLogs/' }
      ].map((d, idx) => el('div', 'ads-dir',
        `<div class="ads-dir-top"><span class="ads-dir-name" data-edit="dir-${idx}">${esc(d.name)}</span><span class="ads-dir-cnt">${esc(d.cnt)}</span></div>` +
        `<div class="ads-dir-files">${esc(d.files)}</div>`,
        tree));

      const laser = el('div', 'ads-laser', '', tree);
      laser.setAttribute('data-attach', 'dir-0');

      const term = el('div', 'ads-term',
        `<div class="ads-term-line ads-t1" data-edit="term-1">${esc(LOG_POOL[0])}</div>` +
        `<div class="ads-term-line ads-t2">${esc(LOG_POOL[1])}</div>` +
        `<div class="ads-term-line is-warn ads-t3">${esc(LOG_POOL[5])}</div>`,
        left);

      // 右栏：吸入粒子舞台 + 双仪表
      const right = el('div', 'ads-right', '', body);
      const stage = el('div', 'ads-stage', '', right);
      const cvs = el('canvas', 'ads-cvs', '', stage);
      cvs.setAttribute('data-attach', 'core-name');
      const coreCard = el('div', 'ads-core-card',
        `<img class="ads-core-logo" src="${esc(logoSrc)}" alt="">` +
        `<div class="ads-core-name" data-edit="core-name">AI 上下文核心</div>` +
        `<div class="ads-core-tag" data-edit="core-tag">盲扫注入中</div>`,
        stage);

      const meters = el('div', 'ads-meters', '', right);
      const mFiles = el('div', 'ads-meter',
        `<div class="ads-m-hd"><span>已误扫无关文件</span><span>实时计数</span></div>` +
        `<div class="ads-m-val ads-fval" data-edit="file-val">0 个</div>` +
        `<div class="ads-m-sub" data-edit="file-sub">${esc(p.fileSub || '系统与桌面无关的文件涌入')}</div>`,
        meters);

      const mQuota = el('div', 'ads-meter',
        `<div class="ads-m-hd"><span>5h 剩余额度</span><span class="ads-q-loss">${esc(lossBadge)}</span></div>` +
        `<div class="ads-m-val ads-qval" data-edit="quota-val">100%</div>` +
        `<div class="ads-q-bar"><div class="ads-q-fill"></div></div>` +
        `<div class="ads-m-sub" data-edit="quota-sub">一句话还没干完 · 额度骤降</div>`,
        meters);

      return {
        shell, top, tree, dirs, laser,
        t1: term.querySelector('.ads-t1'),
        t2: term.querySelector('.ads-t2'),
        t3: term.querySelector('.ads-t3'),
        cvs, coreCard,
        coreTag: coreCard.querySelector('.ads-core-tag'),
        mFiles, fval: mFiles.querySelector('.ads-fval'),
        mQuota, qval: mQuota.querySelector('.ads-qval'),
        qfill: mQuota.querySelector('.ads-q-fill'),
        qsub: mQuota.querySelector('.ads-m-sub'),
        fileCount, quotaEnd, lossBadge
      };
    },

    update(e, lt, p, s) {
      const k = prog(lt, 0, 0.55), sp = E.spring(k, 0.62, 11);
      s.shell.style.opacity = clamp(k * 2.4).toFixed(3);
      s.shell.style.transform = `translateY(${lerp(4, 0, E.outExpo(k)).toFixed(2)}cqh) scale(${lerp(0.94, 1, sp).toFixed(4)})`;
      s.shell.style.filter = `blur(${lerp(7, 0, E.outQuart(k)).toFixed(2)}px)`;

      const scanAt = p.scanAt == null ? 0.6 : p.scanAt;
      const surgeAt = p.surgeAt == null ? 2.4 : p.surgeAt;
      const drainAt = p.drainAt == null ? 6.4 : p.drainAt;

      const scanK = clamp(prog(lt, scanAt, 0.5));
      const surgeK = clamp(prog(lt, surgeAt, 3.6));
      const drainK = clamp(prog(lt, drainAt, 2.2));

      // 激光扫描横梁往复扫过 3 个目录块
      const sweep = (lt * 0.72) % 1;
      const pos = sweep < 0.5 ? sweep * 2 : (1 - sweep) * 2;
      s.laser.style.top = lerp(18, 92, pos).toFixed(1) + '%';
      s.laser.style.opacity = (0.35 + 0.65 * scanK).toFixed(3);

      const hotIdx = Math.min(2, Math.floor(pos * 3));
      s.dirs.forEach((d, idx) => {
        d.classList.toggle('is-hot', scanK > 0.1 && (idx === hotIdx || surgeK > 0.55));
      });

      // 终端命令轮播（仅随 lt 推进）
      const step = Math.floor(Math.max(0, lt - scanAt) * 1.4);
      s.t1.textContent = LOG_POOL[step % 4];
      s.t2.textContent = LOG_POOL[(step + 1) % 5];
      s.t3.textContent = drainK > 0.4
        ? `> alert [Quota Drain] 100% -> ${s.quotaEnd}% (${s.lossBadge})`
        : `> inject [${Math.round(lerp(0, s.fileCount, E.outCubic(surgeK))).toLocaleString()} files]`;

      // Canvas 2D 吸入文件流
      drawScanCanvas(s.cvs, lt, scanK, surgeK, drainK);

      // 计数与额度掉血联动
      const curFiles = Math.round(lerp(0, s.fileCount, E.outCubic(surgeK)));
      s.fval.textContent = `${curFiles.toLocaleString()} 个`;
      s.mFiles.classList.toggle('is-alert', surgeK > 0.45);

      const curQ = Math.round(lerp(100, s.quotaEnd, E.inOutCubic(drainK)));
      s.qval.textContent = `${curQ}%`;
      s.qfill.style.width = `${curQ}%`;
      if (drainK > 0.2) {
        s.qfill.style.background = curQ < 60
          ? 'linear-gradient(90deg, #DC2626, #F87171)'
          : 'linear-gradient(90deg, #F59E0B, #FBBF24)';
      } else {
        s.qfill.style.background = 'linear-gradient(90deg, #10B981, #34D399)';
      }
      s.mQuota.classList.toggle('is-alert', drainK > 0.35);
      s.coreTag.textContent = drainK > 0.5 ? `上下文过载 · ${curFiles.toLocaleString()} 文件` : '盲扫无关文件注入中';
      s.qsub.textContent = drainK > 0.5 ? `一句话还没说 · 额度仅剩 ${curQ}%` : '大量无关上下文持续扣费';
    },

    sfx(p) {
      const scanAt = p.scanAt == null ? 0.6 : p.scanAt;
      const surgeAt = p.surgeAt == null ? 2.4 : p.surgeAt;
      const drainAt = p.drainAt == null ? 6.4 : p.drainAt;
      return [
        { at: 0, kind: 'card', gain: 0.45 },
        { at: scanAt, kind: 'whoosh', gain: 0.4 },
        { at: surgeAt, kind: 'tick', gain: 0.4 },
        { at: drainAt, kind: 'alert', gain: 0.5 }
      ];
    }
  };
})();
