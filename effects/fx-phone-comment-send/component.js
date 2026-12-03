/* 抖音真实手机动态评论区互动（fx-phone-comment-send v2.1）
   1. 抖音主页（探索/关注/推荐顶栏 + 口播视频卡片 + @作者文案 + 右侧头像红加号/赞/评/藏/转 + 底部导航）
   2. 点击评论气泡 → 半屏评论抽屉弹起（上方完整保留微缩视频小窗不截断，底部导航退场避免碰撞）
   3. 聚焦输入框 + 拼音候选条 + 三排全键盘逐字打出关键词
   4. 点击抖音玫红发送 → 本人评论置顶 + 评论数+1 + 作者回复 */
(function () {
  'use strict';
  const DMS = window.DMS, C = DMS.components, E = DMS.ease, lerp = DMS.lerp, prog = DMS.prog, clamp = DMS.clamp, el = DMS.el;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const PAL = ['#38BDF8', '#34D399', '#A78BFA', '#F472B6'];

  C['fx-phone-comment-send'] = {
    enter: 'none',
    build(e, p) {
      e.classList.add('fx-phone-comment-send');
      const brand = p.brand || 'antigravity';
      const logoSrc = p.logo || (brand ? `engine/logos/${brand}.svg` : '');
      const author = p.author || '大琰DAYAN';
      const videoTitle = p.videoTitle || p.title || '如果感兴趣，评论区打「想要」，我教你！';
      const likes = p.likes || '1.2w';
      const count = p.count == null ? 128 : p.count;
      const favs = p.favs || '8.6k';
      const shares = p.shares || '3.4k';
      const kw = String(p.keyword || '想要');
      const pinyin = p.pinyin || 'xiang yao';
      const cand2 = p.cand2 || (kw + '学');
      const phText = p.placeholder || `善语结善缘，评论区打“${kw}”…`;
      const sendText = p.sendText || '发送';
      const myName = p.myName || '我';
      const authorReply = p.authorReply || p.toast || '已发教程入口！记得点关注不错过下期干货';
      const comments = Array.isArray(p.comments) && p.comments.length ? p.comments : [
        { name: '阿杰', loc: '广东 · 2分钟前', t: kw + '！老师教得太清楚了', likes: 86, liked: true },
        { name: '林夕', loc: '浙江 · 5分钟前', t: '已点赞收藏，' + kw + '学习！', likes: 64 },
        { name: '小周同学', loc: '江苏 · 9分钟前', t: kw + '，求安排实操', likes: 39 },
        { name: '老K笔记', loc: '北京 · 14分钟前', t: '蹲一个完整版教程！', likes: 21 }
      ];

      const wrap = el('div', 'pcs-wrap', '', e);
      // 苹果最新款原型机物理侧边按键（左：Action动作键 + 音量+-；右：电源键 + 相机控制键）
      const hwEl = el('svg', 'pcs-hw-svg', '', wrap); hwEl.setAttribute('data-attach', 'video-title');
      const hwSvg = wrap.querySelector('.pcs-hw-svg');
      hwSvg.setAttribute('viewBox', '0 0 400 820');
      hwSvg.setAttribute('preserveAspectRatio', 'none');
      hwSvg.innerHTML =
        `<defs><linearGradient id="tiBtn" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#9CA3AF"/><stop offset="50%" stop-color="#4B5563"/><stop offset="100%" stop-color="#D1D5DB"/></linearGradient></defs>` +
        `<rect x="0" y="138" width="6" height="28" rx="3" fill="url(#tiBtn)"/>` +
        `<rect x="0" y="188" width="6" height="58" rx="3" fill="url(#tiBtn)"/>` +
        `<rect x="0" y="258" width="6" height="58" rx="3" fill="url(#tiBtn)"/>` +
        `<rect x="394" y="210" width="6" height="84" rx="3" fill="url(#tiBtn)"/>` +
        `<rect x="394" y="455" width="5" height="62" rx="2.5" fill="url(#tiBtn)"/>`;

      const phone = el('div', 'pcs-phone', '', wrap);
      const bezel = el('div', 'pcs-bezel', '', phone);
      const screen = el('div', 'pcs-screen', '', bezel);

      const IOS_SIG = `<svg viewBox="0 0 18 12" fill="currentColor"><rect x="1" y="8" width="2.6" height="3.5" rx="0.8"/><rect x="5.2" y="6" width="2.6" height="5.5" rx="0.8"/><rect x="9.4" y="3.5" width="2.6" height="8" rx="0.8"/><rect x="13.6" y="1" width="2.6" height="10.5" rx="0.8"/></svg>`;
      const IOS_BAT = `<svg viewBox="0 0 26 13" fill="none"><rect x="1" y="1.5" width="21" height="10" rx="2.8" stroke="rgba(255,255,255,0.6)" stroke-width="1.4"/><rect x="3" y="3.5" width="16" height="6" rx="1.4" fill="#34D399"/><rect x="23" y="4.5" width="2" height="4" rx="1" fill="rgba(255,255,255,0.55)"/></svg>`;
      el('div', 'pcs-status',
        `<span class="pcs-time" data-edit="ios-time">9:41</span>` +
        `<div class="pcs-island" data-attach="ios-time"><i class="pcs-ir"></i><i class="pcs-lens"></i></div>` +
        `<span class="pcs-sig">${IOS_SIG}<span>5G</span>${IOS_BAT}</span>`,
        screen);

      // 1. 抖音动态视频页
      const feed = el('div', 'pcs-feed', '', screen);
      el('div', 'pcs-dy-top',
        `<span>探索</span><div class="pcs-dy-tabs"><span>关注</span><span class="pcs-dy-tab-on">推荐</span></div><span>🔍</span>`,
        feed);

      const vidHero = el('div', 'pcs-vhero',
        `<div class="pcs-vcenter">` +
        `<div class="pcs-vbadge">${logoSrc ? `<img src="${esc(logoSrc)}" alt="">` : ''}<span>抖音 · 实战教学</span></div>` +
        `<div class="pcs-vtitle" data-edit="video-title">${esc(videoTitle)}</div>` +
        `<div class="pcs-vhint">👇 评论区打「${esc(kw)}」我教你</div>` +
        `</div>` +
        `<div class="pcs-vmeta">` +
        `<div class="pcs-vauthor" data-edit="author">@${esc(author)}</div>` +
        `<div class="pcs-vcap">评论区扣「${esc(kw)}」安排保姆级实操教学 #AI工具 #实操分享</div>` +
        `</div>`,
        feed);
      const vMeta = vidHero.querySelector('.pcs-vmeta');

      const rail = el('div', 'pcs-rail',
        `<div class="pcs-av-wrap">${esc(author.slice(0, 1))}<span class="pcs-av-plus">+</span></div>` +
        `<div class="pcs-act pcs-act-like">${DMS.icon('heart')}<span>${esc(likes)}</span></div>` +
        `<div class="pcs-act pcs-act-cmt">${DMS.icon('chat')}<span class="pcs-rcnt">${count}</span><span class="pcs-rtap" data-attach="author"></span></div>` +
        `<div class="pcs-act pcs-act-fav">${DMS.icon('star')}<span>${esc(favs)}</span></div>` +
        `<div class="pcs-act"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M14 5v4.2C7.8 9.6 4.5 13.5 3.5 19c2.5-3.2 5.9-4.7 10.5-4.7V18l7-6.5L14 5z"/></svg><span>${esc(shares)}</span></div>` +
        `<div class="pcs-disc">♪</div>`,
        feed);
      const cmtAct = rail.querySelector('.pcs-act-cmt');
      const cmtTap = rail.querySelector('.pcs-rtap');
      const railCnt = rail.querySelector('.pcs-rcnt');

      const bottomBar = el('div', 'pcs-bottom-bar',
        `<div class="pcs-nav"><span class="pcs-nav-on">首页</span><span>朋友</span><span class="pcs-nav-plus">+</span><span>消息</span><span>我</span></div>`,
        feed);

      // 2. 抖音半屏抽屉评论区
      const sheet = el('div', 'pcs-sheet', '', screen);
      const shHead = el('div', 'pcs-shead',
        `<span class="pcs-shcnt"><b class="pcs-num">${count}</b> 条评论</span><span class="pcs-shx">×</span>`,
        sheet);
      const numEl = shHead.querySelector('.pcs-num');

      const body = el('div', 'pcs-body', '', sheet);

      const myWrap = el('div', 'pcs-mywrap', '', body);
      const myRow = el('div', 'pcs-cm pcs-mine',
        `<i class="pcs-av" style="background:#FE2C55">${esc(myName.slice(0, 1))}</i>` +
        `<div class="pcs-tx"><div class="pcs-nm">${esc(myName)}<em>刚刚 · 本机</em></div><div class="pcs-ct" data-edit="my-comment">${esc(kw)}</div></div>` +
        `<div class="pcs-lk">${DMS.icon('heart')}<span>1</span></div>`,
        myWrap);
      const replyRow = el('div', 'pcs-reply',
        `<i class="pcs-rav">${esc(author.slice(0, 1))}</i>` +
        `<div class="pcs-rtx"><div class="pcs-rnm">${esc(author)}<b>作者</b></div><div class="pcs-rct" data-edit="author-reply">${esc(authorReply)}</div></div>`,
        myWrap);

      const rows = comments.slice(0, 4).map((c, i) => {
        const bg = PAL[i % PAL.length];
        const nm = String(c.name || '网友');
        const loc = c.loc || (i === 0 ? '广东 · 2分钟前' : '浙江 · 5分钟前');
        return el('div', 'pcs-cm',
          `<i class="pcs-av" style="background:${bg}">${esc(nm.slice(0, 1))}</i>` +
          `<div class="pcs-tx"><div class="pcs-nm">${esc(nm)}${c.liked ? '<b class="pcs-liked">作者赞过</b>' : ''}</div>` +
          `<div class="pcs-ct">${esc(c.t || '')}</div><div class="pcs-meta">${esc(loc)} · 回复</div></div>` +
          `<div class="pcs-lk">${DMS.icon('heart')}<span>${esc(c.likes || '')}</span></div>`,
          body);
      });

      const dock = el('div', 'pcs-dock', '', sheet);
      const bar = el('div', 'pcs-bar',
        `<div class="pcs-inp"><div class="pcs-inp-txt"><span class="pcs-ph">${esc(phText)}</span><span class="pcs-typed"></span></div><div class="pcs-inp-icons"><span>@</span><span>☺</span></div></div>` +
        `<div class="pcs-btn"><span>${esc(sendText)}</span><span class="pcs-tap" data-attach="my-comment"></span></div>`,
        dock);
      const kbd = el('div', 'pcs-kbd',
        `<div class="pcs-kpy"><span class="pcs-kcode">${esc(pinyin)}</span><span class="pcs-kcand is-hi">1. ${esc(kw)}</span><span class="pcs-kcand">2. ${esc(cand2)}</span></div>` +
        `<div class="pcs-krow"><span>Q</span><span>W</span><span>E</span><span>R</span><span>T</span><span>Y</span><span>U</span><span>I</span><span>O</span><span>P</span></div>` +
        `<div class="pcs-krow"><span>A</span><span>S</span><span>D</span><span>F</span><span>G</span><span>H</span><span>J</span><span>K</span><span>L</span></div>` +
        `<div class="pcs-krow"><span>⇧</span><span>Z</span><span>X</span><span>C</span><span>V</span><span>B</span><span>N</span><span>M</span><span>⌫</span></div>`,
        dock);

      return {
        wrap, phone, feed, vidHero, vMeta, rail, bottomBar, cmtAct, cmtTap, railCnt,
        sheet, numEl, myWrap, myRow, replyRow, rows,
        inpEl: bar.querySelector('.pcs-inp'),
        phEl: bar.querySelector('.pcs-ph'),
        typedEl: bar.querySelector('.pcs-typed'),
        btnEl: bar.querySelector('.pcs-btn'),
        tapEl: bar.querySelector('.pcs-tap'),
        kbd, kKeys: [...kbd.querySelectorAll('.pcs-krow span')],
        kw, count
      };
    },

    update(e, lt, p, s) {
      const openAt = p.openAt == null ? 0.65 : p.openAt;
      const typeAt = p.typeAt == null ? 1.75 : p.typeAt;
      const typeDur = p.typeDur == null ? 0.90 : p.typeDur;
      const sendAt = p.sendAt == null ? (typeAt + typeDur + 0.45) : p.sendAt;

      const q0 = prog(lt, 0, 0.50);
      const k0 = E.outExpo(q0);
      s.wrap.style.opacity = clamp(q0 * 3).toFixed(3);
      s.wrap.style.transform = `translateY(${lerp(8, 0, k0).toFixed(2)}cqh) scale(${lerp(0.94, 1, k0).toFixed(4)})`;
      s.bottomBar.style.setProperty('--pcs-prog', (clamp(0.18 + lt * 0.09, 0, 0.96) * 100).toFixed(1) + '%');

      // 1. 点击右侧抖音「评论」图标
      const qClickCmt = prog(lt, openAt - 0.18, 0.36);
      const cPress = qClickCmt > 0 && qClickCmt < 0.6 ? Math.sin((qClickCmt / 0.6) * Math.PI) : 0;
      s.cmtAct.style.transform = `scale(${(1 - cPress * 0.16).toFixed(3)})`;
      s.cmtTap.style.opacity = (qClickCmt > 0 && qClickCmt < 1 ? (1 - qClickCmt) * 0.95 : 0).toFixed(3);
      s.cmtTap.style.transform = `scale(${lerp(0.45, 2.1, E.outCubic(qClickCmt)).toFixed(3)})`;

      // 2. 半屏评论抽屉弹起；底层导航/作者文案完全让位，上方紧凑微缩展示不截断
      const qOpen = prog(lt, openAt, 0.52);
      const kOpen = E.outExpo(qOpen);
      if (qOpen <= 0.001) {
        s.sheet.style.display = 'none';
      } else {
        s.sheet.style.display = 'flex';
        s.sheet.style.transform = `translateY(${lerp(102, 0, kOpen).toFixed(2)}%)`;
        s.sheet.style.opacity = clamp(qOpen * 4).toFixed(3);
      }

      const drawerOn = qOpen >= 0.35;
      s.vidHero.classList.toggle('is-mini', drawerOn);
      s.vidHero.style.transform = drawerOn ? 'scale(0.96)' : `scale(${lerp(1, 0.90, kOpen).toFixed(4)})`;
      s.vMeta.style.display = drawerOn ? 'none' : 'flex';
      s.bottomBar.style.display = drawerOn ? 'none' : 'block';
      if (drawerOn) {
        s.rail.style.display = 'none';
      } else {
        s.rail.style.display = 'flex';
        s.rail.style.opacity = clamp(1 - qOpen / 0.35).toFixed(3);
      }

      s.rows.forEach((r, i) => {
        const qr = prog(lt, openAt + 0.15 + i * 0.14, 0.34);
        const kr = E.outBack(qr, 1.15);
        r.style.opacity = clamp(qr * 3).toFixed(3);
        r.style.transform = `translateY(${lerp(2.8, 0, kr).toFixed(2)}cqh)`;
      });

      // 3. 输入框聚焦 + 拼音候选条弹出 + 三排全键盘逐字打字
      const sent = lt >= sendAt + 0.16;
      const typingActive = lt >= typeAt - 0.30 && !sent;
      s.inpEl.classList.toggle('is-focus', typingActive);
      const qKbdIn = prog(lt, typeAt - 0.32, 0.30);
      const qKbdOut = sent ? prog(lt, sendAt + 0.16, 0.28) : 0;
      const kbdVis = clamp(E.outCubic(qKbdIn) * (1 - E.outCubic(qKbdOut)));
      if (kbdVis <= 0.01) {
        s.kbd.style.display = 'none';
      } else {
        s.kbd.style.display = 'flex';
        s.kbd.style.opacity = kbdVis.toFixed(3);
        s.kbd.style.transform = `translateY(${lerp(3, 0, kbdVis).toFixed(2)}cqh)`;
      }
      // 模拟按到 X-I-A-N-G-Y-A-O 对应按键亮起
      const hitSeq = [21, 7, 10, 26, 14, 5, 10, 8];
      const stepIdx = typingActive ? Math.floor((lt - typeAt + 0.3) * 7.5) % hitSeq.length : -1;
      const activeKeyIdx = stepIdx >= 0 ? hitSeq[stepIdx] : -1;
      s.kKeys.forEach((kn, i) => kn.classList.toggle('is-hit', i === activeKeyIdx));

      const qt = prog(lt, typeAt, typeDur);
      const chars = [...s.kw];
      const shown = sent ? 0 : (lt < typeAt ? 0 : Math.min(chars.length, Math.max(1, Math.ceil(qt * chars.length))));
      s.typedEl.textContent = shown ? chars.slice(0, shown).join('') : '';
      s.phEl.style.display = shown > 0 ? 'none' : 'inline';
      const blink = Math.floor(lt * 3.4) % 2 === 0;
      s.typedEl.classList.toggle('is-cur', typingActive && blink);

      // 4. 抖音红「发送」按钮亮起 + 点击波纹
      const ready = shown === chars.length && !sent;
      s.btnEl.classList.toggle('is-ready', ready || (lt >= sendAt && lt < sendAt + 0.35));
      const qTap = prog(lt, sendAt, 0.34);
      const press = qTap > 0 && qTap < 0.6 ? Math.sin((qTap / 0.6) * Math.PI) : 0;
      s.btnEl.style.transform = `scale(${(1 - press * 0.14).toFixed(3)})`;
      s.tapEl.style.opacity = (qTap > 0 && qTap < 1 ? (1 - qTap) * 0.95 : 0).toFixed(3);
      s.tapEl.style.transform = `scale(${lerp(0.4, 2.1, E.outCubic(qTap)).toFixed(3)})`;

      // 5. 发送后本人评论「想要」置顶 + 总数+1 + 作者回复
      const qMine = prog(lt, sendAt + 0.18, 0.44);
      const kMine = E.outBack(qMine, 1.2);
      if (qMine <= 0.001) {
        s.myWrap.style.display = 'none';
      } else {
        s.myWrap.style.display = 'flex';
        s.myWrap.style.opacity = clamp(qMine * 2.8).toFixed(3);
        s.myRow.style.transform = `translateY(${lerp(-2.5, 0, kMine).toFixed(2)}cqh) scale(${lerp(0.93, 1, kMine).toFixed(3)})`;
      }
      const curCnt = String(s.count + (qMine > 0.2 ? 1 : 0));
      s.numEl.textContent = curCnt;
      s.railCnt.textContent = curCnt;

      const qRep = prog(lt, sendAt + 0.72, 0.42);
      const kRep = E.outExpo(qRep);
      if (qRep <= 0.001) {
        s.replyRow.style.display = 'none';
      } else {
        s.replyRow.style.display = 'flex';
        s.replyRow.style.opacity = clamp(qRep * 3).toFixed(3);
        s.replyRow.style.transform = `translateY(${lerp(2.2, 0, kRep).toFixed(2)}cqh)`;
      }
    },

    sfx(p) {
      const openAt = p.openAt == null ? 0.65 : p.openAt;
      const typeAt = p.typeAt == null ? 1.75 : p.typeAt;
      const typeDur = p.typeDur == null ? 0.90 : p.typeDur;
      const sendAt = p.sendAt == null ? (typeAt + typeDur + 0.45) : p.sendAt;
      return [
        { at: 0.02, kind: 'swoosh-in', gain: 0.35 },
        { at: openAt - 0.12, kind: 'pop-soft', gain: 0.42 },
        { at: openAt, kind: 'swoosh-soft', gain: 0.36 },
        { at: typeAt, kind: 'tick', gain: 0.34 },
        { at: typeAt + typeDur * 0.5, kind: 'tick', gain: 0.34 },
        { at: sendAt, kind: 'pop-big', gain: 0.52 },
        { at: sendAt + 0.22, kind: 'receive', gain: 0.42 },
        { at: sendAt + 0.75, kind: 'ding', gain: 0.40 }
      ];
    },
  };
})();
