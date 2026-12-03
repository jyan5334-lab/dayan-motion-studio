/* 真实Win11此电脑选盘绑定模拟（fx-win-explorer-bind）
   高拟真还原 Windows 11「此电脑」：顶部标签 + 地址栏 + 工具栏 + 左侧系统导航树 + 右侧 C/D/E/F 容量条与独立项目目录
   全动态路径由时间驱动光标完成：1) 选定并绑定 D:\Projects\MyApp（绿色隔离）；2) 反面警示点击左侧「桌面」与右侧「本地磁盘 (C:)」（红色告警）。 */
(function () {
  'use strict';
  const DMS = window.DMS, C = DMS.components, E = DMS.ease, lerp = DMS.lerp, prog = DMS.prog, clamp = DMS.clamp, el = DMS.el;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  const SVG_PC = '<svg viewBox="0 0 24 24" width="1.25em" height="1.25em"><rect x="3" y="4" width="18" height="12" rx="2" fill="#38BDF8" stroke="#0284C7" stroke-width="1.5"/><path d="M8 20h8M12 16v4" stroke="#475569" stroke-width="1.8" stroke-linecap="round"/></svg>';
  const SVG_DESK = '<svg viewBox="0 0 24 24" width="1.2em" height="1.2em"><rect x="3" y="4" width="18" height="13" rx="2" fill="#60A5FA" stroke="#2563EB" stroke-width="1.4"/><rect x="6" y="7" width="4" height="3" rx="0.6" fill="#EFF6FF"/><path d="M9 20h6" stroke="#2563EB" stroke-width="1.8" stroke-linecap="round"/></svg>';
  const SVG_FOLDER = '<svg viewBox="0 0 24 24" width="1.8em" height="1.8em"><path d="M3 6a2 2 0 0 1 2-2h4.2l2 2H19a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6z" fill="#FBBF24" stroke="#D97706" stroke-width="1.2"/><path d="M3 9h18v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V9z" fill="#FDE047"/></svg>';
  const SVG_DRIVE = (isSys) => `<svg viewBox="0 0 24 24" width="2.1em" height="2.1em"><rect x="3" y="6" width="18" height="11" rx="2" fill="#CBD5E1" stroke="#64748B" stroke-width="1.3"/><rect x="5" y="13" width="14" height="2.2" rx="1" fill="#475569"/><circle cx="17" cy="14.1" r="0.9" fill="${isSys ? '#38BDF8' : '#22C55E'}"/>${isSys ? '<path d="M5 4h3v3H5zM9 4h3v3H9zM5 8h3v3H5zM9 8h3v3H9z" fill="#0078D4"/>' : ''}</svg>`;
  const SVG_MINI = (col) => `<svg viewBox="0 0 20 20" width="1.1em" height="1.1em"><rect x="3" y="3" width="14" height="14" rx="3" fill="${col}"/></svg>`;

  function boxRel(win, node) {
    const wr = win.getBoundingClientRect();
    const nr = node.getBoundingClientRect();
    if (!wr.width || !wr.height) return { x: 50, y: 50 };
    return {
      x: ((nr.left - wr.left + nr.width * 0.56) / wr.width) * 100,
      y: ((nr.top - wr.top + nr.height * 0.56) / wr.height) * 100
    };
  }

  C['fx-win-explorer-bind'] = {
    enter: 'none',
    build(e, p) {
      e.classList.add('fx-win-explorer-bind');
      const goodTitle = p.goodTitle || 'MyApp';
      const goodPath = p.goodPath || 'D:\\Projects\\MyApp';
      const goodSub = p.goodSub || '12 个项目文件 · 干净隔离';
      const goodBadge = p.goodBadge || '✓ 独立项目目录';
      const badDeskTxt = p.badDesktopTitle || '✕ 暴露全桌面杂乱文件';
      const badCDiskTxt = p.badCDriveTitle || '✕ 含海量系统文件 · 高危';

      const win = el('div', 'wex-win', '', e);

      // 1. 顶部标签栏
      const tabs = el('div', 'wex-tabs',
        `<div class="wex-tab-left">` +
        `<div class="wex-tab">${SVG_PC}<span class="wex-tab-txt" data-edit="tab-title">此电脑</span><span class="wex-tab-x">×</span></div>` +
        `<span class="wex-tab-plus">+</span>` +
        `</div>` +
        `<div class="wex-winbtns"><span>—</span><span>□</span><span>×</span></div>`,
        win);
      const tabTxt = tabs.querySelector('.wex-tab-txt');

      // 2. 地址栏
      const addr = el('div', 'wex-addr',
        `<div class="wex-nav-btns"><span>←</span><span>→</span><span>↑</span><span>↻</span></div>` +
        `<div class="wex-crumb" data-edit="address-bar">${SVG_PC}<span class="wex-crumb-path">此电脑  &gt;</span></div>` +
        `<div class="wex-search"><span>在 此电脑 中搜索</span><span>🔍</span></div>`,
        win);
      const crumb = addr.querySelector('.wex-crumb');
      const crumbPath = addr.querySelector('.wex-crumb-path');

      // 3. 工具栏
      const cmd = el('div', 'wex-cmd',
        `<div class="wex-cmd-new" data-edit="cmd-new"><span>+</span><span>新建文件夹</span></div>` +
        `<div class="wex-cmd-sep"></div>` +
        `<div class="wex-cmd-item"><span>✂</span><span>剪切</span></div>` +
        `<div class="wex-cmd-item"><span>❐</span><span>复制</span></div>` +
        `<div class="wex-cmd-item"><span>⇅</span><span>排序</span></div>` +
        `<div class="wex-cmd-item"><span>▤</span><span>查看</span></div>`,
        win);
      const cmdNew = cmd.querySelector('.wex-cmd-new');

      // 4. 主体左右分栏
      const body = el('div', 'wex-body', '', win);

      // 左侧系统导航树
      const side = el('div', 'wex-side', '', body);
      const navHome = el('div', 'wex-nav-item', `${SVG_MINI('#F59E0B')}<span>主文件夹</span>`, side);
      const navCloud = el('div', 'wex-nav-item', `${SVG_MINI('#0EA5E9')}<span>OneDrive</span>`, side);
      const navDeskWrap = el('div', 'wex-nav-desk-wrap', '', side);
      const navDesk = el('div', 'wex-nav-item', `${SVG_DESK}<span data-edit="nav-desktop">桌面</span>`, navDeskWrap);
      const deskBadge = el('div', 'wex-nav-badge', esc(badDeskTxt), navDeskWrap);
      el('div', 'wex-nav-item', `${SVG_MINI('#2563EB')}<span>下载</span>`, side);
      el('div', 'wex-nav-item', `${SVG_MINI('#3B82F6')}<span>文档</span>`, side);
      el('div', 'wex-nav-item', `${SVG_MINI('#EC4899')}<span>图片</span>`, side);
      const navPC = el('div', 'wex-nav-item is-active wex-nav-sep-top', `${SVG_PC}<span>此电脑</span>`, side);
      el('div', 'wex-nav-item', `${SVG_MINI('#14B8A6')}<span>网络</span>`, side);

      // 右侧驱动器与独立目录区
      const main = el('div', 'wex-main', '', body);
      el('div', 'wex-sec-hd', `<span>▾ 设备和驱动器 (4)</span><span class="wex-sec-sub">Windows 11 资源管理器</span>`, main);

      const drives = el('div', 'wex-drives', '', main);
      const drvC = el('div', 'wex-drv',
        `${SVG_DRIVE(true)}<div class="wex-drv-info"><div class="wex-drv-name" data-edit="drive-c">本地磁盘 (C:)</div>` +
        `<div class="wex-bar-bg"><div class="wex-bar-fill" style="width:87%"></div></div>` +
        `<div class="wex-drv-cap">25.6 GB 可用，共 201 GB</div>` +
        `<div class="wex-drv-tag">${esc(badCDiskTxt)}</div></div>`,
        drives);
      const cTag = drvC.querySelector('.wex-drv-tag');

      const drvD = el('div', 'wex-drv',
        `${SVG_DRIVE(false)}<div class="wex-drv-info"><div class="wex-drv-name">本地磁盘 (D:)</div>` +
        `<div class="wex-bar-bg"><div class="wex-bar-fill" style="width:64%"></div></div>` +
        `<div class="wex-drv-cap">264 GB 可用，共 728 GB</div></div>`,
        drives);

      el('div', 'wex-drv',
        `${SVG_DRIVE(false)}<div class="wex-drv-info"><div class="wex-drv-name">工作数据 (E:)</div>` +
        `<div class="wex-bar-bg"><div class="wex-bar-fill" style="width:58%"></div></div>` +
        `<div class="wex-drv-cap">412 GB 可用，共 1.00 TB</div></div>`,
        drives);

      el('div', 'wex-drv',
        `${SVG_DRIVE(false)}<div class="wex-drv-info"><div class="wex-drv-name">备份盘 (F:)</div>` +
        `<div class="wex-bar-bg"><div class="wex-bar-fill" style="width:32%"></div></div>` +
        `<div class="wex-drv-cap">680 GB 可用，共 1.00 TB</div></div>`,
        drives);

      el('div', 'wex-sec-hd', `<span>▾ 当前绑定工作区目标</span><span class="wex-sec-sub">界面示意 · 选盘对照</span>`, main);

      const projBox = el('div', 'wex-proj-box',
        `<div class="wex-proj-left">${SVG_FOLDER}<div class="wex-proj-txt">` +
        `<div class="wex-proj-title" data-edit="good-path">${esc(goodPath)}</div>` +
        `<div class="wex-proj-sub" data-edit="good-sub">${esc(goodSub)}</div>` +
        `</div></div><div class="wex-proj-badge" data-edit="good-badge">${esc(goodBadge)}</div>`,
        main);
      const projBadge = projBox.querySelector('.wex-proj-badge');

      // 5. 底部状态栏
      const status = el('div', 'wex-status',
        `<span class="wex-status-msg" data-edit="status-msg">4 个驱动器 · 请选择隔离的项目文件夹</span><span>Antigravity Workspace</span>`,
        win);
      const statusMsg = status.querySelector('.wex-status-msg');

      // 6. 鼠标指针（附着 win，使用 data-attach="cursor"）
      const cursor = el('div', 'wex-cursor',
        `<div class="wex-ripple"></div><svg viewBox="0 0 24 24"><path d="M4 2l14.5 9.2-6.1 1.5L15.8 20l-2.9 1.3-3.4-7.3L4 17.8z" fill="#FFFFFF" stroke="#0F172A" stroke-width="1.6" stroke-linejoin="round"/></svg>`,
        win);
      cursor.setAttribute('data-attach', 'good-path');
      const ripple = cursor.querySelector('.wex-ripple');

      return {
        win, tabTxt, crumb, crumbPath, cmdNew,
        navHome, navCloud, navDesk, deskBadge, navPC,
        drvC, cTag, drvD, projBox, projBadge, statusMsg,
        cursor, ripple, goodPath, goodTitle
      };
    },

    update(e, lt, p, s) {
      // 1. 窗口入场
      const k = prog(lt, 0, 0.55), sp = E.spring(k, 0.62, 11);
      s.win.style.opacity = clamp(k * 2.4).toFixed(3);
      s.win.style.transform = `translateY(${lerp(4, 0, E.outExpo(k)).toFixed(2)}cqh) scale(${lerp(0.94, 1, sp).toFixed(4)})`;
      s.win.style.filter = `blur(${lerp(7, 0, E.outQuart(k)).toFixed(2)}px)`;

      const goodAt = p.goodAt == null ? 1.4 : p.goodAt;
      const warnAt = p.warnAt == null ? 5.3 : p.warnAt;
      const badAt1 = p.badAt1 == null ? 7.6 : p.badAt1;
      const badAt2 = p.badAt2 == null ? 8.6 : p.badAt2;

      // 计算目标控件相对百分比坐标（适配任意画幅与文字长度）
      const ptStart = { x: 46, y: 42 };
      const ptGood = boxRel(s.win, s.projBox);
      const ptDesk = boxRel(s.win, s.navDesk);
      const ptDrvC = boxRel(s.win, s.drvC);

      let cx = ptStart.x, cy = ptStart.y, click = 0, rip = 0, ripCol = '#10B981';

      if (lt < warnAt - 0.5) {
        const mv = E.inOutCubic(prog(lt, 0.4, Math.max(0.4, goodAt - 0.5)));
        cx = lerp(ptStart.x, ptGood.x, mv);
        cy = lerp(ptStart.y, ptGood.y, mv);
        const ck = prog(lt, goodAt, 0.22);
        if (lt >= goodAt) {
          click = Math.sin(Math.PI * ck);
          rip = prog(lt, goodAt, 0.55);
          ripCol = '#10B981';
        }
      } else if (lt < badAt2 - 0.6) {
        const mv1 = E.inOutCubic(prog(lt, badAt1 - 0.85, 0.75));
        cx = lerp(ptGood.x, ptDesk.x, mv1);
        cy = lerp(ptGood.y, ptDesk.y, mv1);
        const ck1 = prog(lt, badAt1, 0.22);
        if (lt >= badAt1) {
          click = Math.sin(Math.PI * ck1);
          rip = prog(lt, badAt1, 0.55);
          ripCol = '#EF4444';
        }
      } else {
        const mv2 = E.inOutCubic(prog(lt, badAt2 - 0.65, 0.55));
        cx = lerp(ptDesk.x, ptDrvC.x, mv2);
        cy = lerp(ptDesk.y, ptDrvC.y, mv2);
        const ck2 = prog(lt, badAt2, 0.22);
        if (lt >= badAt2) {
          click = Math.sin(Math.PI * ck2);
          rip = prog(lt, badAt2, 0.55);
          ripCol = '#EF4444';
        }
      }

      s.cursor.style.opacity = clamp(prog(lt, 0.25, 0.25)).toFixed(3);
      s.cursor.style.left = cx.toFixed(2) + '%';
      s.cursor.style.top = cy.toFixed(2) + '%';
      s.cursor.style.transform = `scale(${(1 - 0.22 * click).toFixed(3)})`;

      if (rip > 0.001 && rip < 0.999) {
        s.ripple.style.opacity = (1 - rip).toFixed(3);
        s.ripple.style.borderColor = ripCol;
        s.ripple.style.transform = `scale(${lerp(0.4, 2.2, E.outCubic(rip)).toFixed(3)})`;
      } else {
        s.ripple.style.opacity = '0';
      }

      // 状态切换：独立文件夹选中 → 桌面警告 → C盘警告
      const isGood = lt >= goodAt && lt < badAt1;
      const isBadDesk = lt >= badAt1;
      const isBadC = lt >= badAt2;

      s.cmdNew.classList.toggle('is-lit', lt >= goodAt - 0.3 && lt < warnAt);
      s.projBox.classList.toggle('is-good', isGood);
      s.projBox.classList.toggle('is-dim', isBadDesk);
      s.projBadge.style.opacity = isGood ? clamp(prog(lt, goodAt + 0.08, 0.25)).toFixed(3) : '0';

      s.navPC.classList.toggle('is-active', !isBadDesk);
      s.navDesk.classList.toggle('is-danger', isBadDesk);
      s.deskBadge.style.opacity = isBadDesk ? clamp(prog(lt, badAt1 + 0.06, 0.22)).toFixed(3) : '0';

      s.drvC.classList.toggle('is-danger', isBadC);
      s.cTag.style.opacity = isBadC ? clamp(prog(lt, badAt2 + 0.06, 0.22)).toFixed(3) : '0';

      s.crumb.classList.toggle('is-good', isGood);
      s.crumb.classList.toggle('is-bad', isBadDesk || isBadC);

      if (isBadC) {
        s.tabTxt.textContent = '本地磁盘 (C:) — 高危';
        s.crumbPath.textContent = '此电脑  >  本地磁盘 (C:\\)';
        s.statusMsg.textContent = '⚠ 错误绑定 C 盘：即将扫描数千个系统目录！';
      } else if (isBadDesk) {
        s.tabTxt.textContent = '桌面 — 请勿偷懒绑定';
        s.crumbPath.textContent = '此电脑  >  桌面 (Desktop)';
        s.statusMsg.textContent = '⚠ 错误绑定桌面：桌面所有杂项都会暴露给 AI！';
      } else if (isGood) {
        s.tabTxt.textContent = s.goodTitle + ' — 已安全隔离';
        s.crumbPath.textContent = '此电脑  >  本地磁盘 (D:)  >  Projects  >  ' + s.goodTitle;
        s.statusMsg.textContent = '✓ 已绑定独立项目目录（仅扫描 12 个项目文件）';
      } else {
        s.tabTxt.textContent = '此电脑';
        s.crumbPath.textContent = '此电脑  >';
        s.statusMsg.textContent = '4 个驱动器 · 请选择隔离的项目文件夹';
      }
    },

    sfx(p) {
      const goodAt = p.goodAt == null ? 1.4 : p.goodAt;
      const badAt1 = p.badAt1 == null ? 7.6 : p.badAt1;
      const badAt2 = p.badAt2 == null ? 8.6 : p.badAt2;
      return [
        { at: 0, kind: 'card', gain: 0.45 },
        { at: goodAt, kind: 'click', gain: 0.5 },
        { at: goodAt + 0.14, kind: 'ding', gain: 0.4 },
        { at: badAt1, kind: 'click', gain: 0.5 },
        { at: badAt1 + 0.12, kind: 'alert', gain: 0.42 },
        { at: badAt2, kind: 'click', gain: 0.5 },
        { at: badAt2 + 0.12, kind: 'alert', gain: 0.48 }
      ];
    }
  };
})();
