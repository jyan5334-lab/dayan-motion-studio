/* 真实手机动态评论区互动（fx-phone-comment-send v2.0）
   全流程真实拟真交互：
   1. 上半屏呈现真实短视频动态画面（官方 Logo 播放封面 + 播放进度条 + 作者 @账号 + 右侧点赞/评论/收藏竖排按钮）
   2. 手指点击波纹点中右侧「评论 128」图标 → 底部半屏抽屉式评论区从下方丝滑弹起
   3. 底部评论输入框自动聚焦 + 弹出拟真拼音候选条逐字敲出关键词（如「调教」）
   4. 手指波纹点击亮起的「发送」按钮 → 本人评论顶入第一条 + 评论数跳涨 + 弹出作者楼中楼回复！ */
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
      const videoTitle = p.videoTitle || p.title || '谷歌反重力 · 6项神仙设置';
      const likes = p.likes || '1.2w';
      const count = p.count == null ? 128 : p.count;
      const kw = String(p.keyword || '调教');
      const pinyin = p.pinyin || 'tiao jiao';
      const phText = p.placeholder || '善语结善缘，说点什么…';
      const sendText = p.sendText || '发送';
      const myName = p.myName || '我';
      const authorReply = p.authorReply || p.toast || '已发群口令！进粉丝群免费领全套工具箱';
      const comments = Array.isArray(p.comments) && p.comments.length ? p.comments : [
        { name: '阿杰', loc: '广东 · 2分钟前', t: kw + '！太实用了', likes: 86, liked: true },
        { name: '林夕', loc: '浙江 · 5分钟前', t: '已三连，' + kw + '求工具箱', likes: 64 }
      ];

      const phone = el('div', 'pcs-phone', '', e);
      // 顶部状态栏（时间 + 灵动岛 + 5G电量）
      el('div', 'pcs-status',
        '<span class="pcs-time">9:41</span><i class="pcs-island"></i><span class="pcs-sig">5G <b>100%</b></span>',
        phone);

      // 屏幕视口（上层视频动态 + 下层半屏弹起评论区抽屉）
      const screen = el('div', 'pcs-screen', '', phone);

      // 1. 真实短视频动态层
      const feed = el('div', 'pcs-feed', '', screen);
      const vidHero = el('div', 'pcs-vhero',
        `<div class="pcs-vbadge">${logoSrc ? `<img src="${esc(logoSrc)}" alt="">` : ''}<span>LIVE · 实战教程</span></div>` +
        `<div class="pcs-vtitle">${esc(videoTitle)}</div>` +
        `<div class="pcs-vauthor">@${esc(author)} <em>原创</em></div>`,
        feed);
      const rail = el('div', 'pcs-rail',
        `<div class="pcs-act pcs-act-like">${DMS.icon('heart')}<span>${esc(likes)}</span></div>` +
        `<div class="pcs-act pcs-act-cmt">${DMS.icon('chat')}<span class="pcs-rcnt">${count}</span><span class="pcs-rtap"></span></div>` +
        `<div class="pcs-act pcs-act-fav">${DMS.icon('star')}<span>8.6k</span></div>`,
        feed);
      const cmtAct = rail.querySelector('.pcs-act-cmt');
      const cmtTap = rail.querySelector('.pcs-rtap');
      const railCnt = rail.querySelector('.pcs-rcnt');

      // 2. 底部半屏抽屉式评论区
      const sheet = el('div', 'pcs-sheet', '', screen);
      const shHead = el('div', 'pcs-shead',
        `<span class="pcs-shcnt"><b class="pcs-num">${count}</b> 条评论</span><span class="pcs-shx">×</span>`,
        sheet);
      const numEl = shHead.querySelector('.pcs-num');

      const body = el('div', 'pcs-body', '', sheet);

      // 本人新发评论 + 楼中楼作者回复（发送后滑入置顶）
      const myWrap = el('div', 'pcs-mywrap', '', body);
      const myRow = el('div', 'pcs-cm pcs-mine',
        `<i class="pcs-av" style="background:#F59E0B">${esc(myName.slice(0, 1))}</i>` +
        `<div class="pcs-tx"><div class="pcs-nm">${esc(myName)}<em>刚刚 · 本机</em></div><div class="pcs-ct">${esc(kw)}</div></div>` +
        `<div class="pcs-lk">${DMS.icon('heart')}<span>1</span></div>`,
        myWrap);
      const replyRow = el('div', 'pcs-reply',
        `<i class="pcs-rav">${esc(author.slice(0, 1))}</i>` +
        `<div class="pcs-rtx"><div class="pcs-rnm">${esc(author)}<b>作者</b></div><div class="pcs-rct">${esc(authorReply)}</div></div>`,
        myWrap);

      // 已有粉丝评论列表
      const rows = comments.slice(0, 2).map((c, i) => {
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

      // 底部真实评论输入栏 + 拟真输入法候选条
      const dock = el('div', 'pcs-dock', '', sheet);
      const bar = el('div', 'pcs-bar',
        `<div class="pcs-inp"><span class="pcs-ph">${esc(phText)}</span><span class="pcs-typed"></span></div>` +
        `<div class="pcs-btn"><span>${esc(sendText)}</span><span class="pcs-tap"></span></div>`,
        dock);
      const kbd = el('div', 'pcs-kbd',
        `<div class="pcs-kpy"><span class="pcs-kcode">${esc(pinyin)}</span><span class="pcs-kcand is-hi">1. ${esc(kw)}</span><span class="pcs-kcand">2. 调教指南</span></div>` +
        `<div class="pcs-kkeys"><span>Q</span><span>W</span><span>E</span><span>R</span><span>T</span><span>Y</span><span>U</span><span>I</span><span>O</span><span>P</span></div>`,
        dock);

      return {
        phone, feed, vidHero, rail, cmtAct, cmtTap, railCnt,
        sheet, numEl, myWrap, myRow, replyRow, rows,
        inpEl: bar.querySelector('.pcs-inp'),
        phEl: bar.querySelector('.pcs-ph'),
        typedEl: bar.querySelector('.pcs-typed'),
        btnEl: bar.querySelector('.pcs-btn'),
        tapEl: bar.querySelector('.pcs-tap'),
        kbd, kKeys: [...kbd.querySelectorAll('.pcs-kkeys span')],
        kw, count
      };
    },

    update(e, lt, p, s) {
      const openAt = p.openAt == null ? 0.65 : p.openAt;
      const typeAt = p.typeAt == null ? 1.85 : p.typeAt;
      const typeDur = p.typeDur == null ? 0.95 : p.typeDur;
      const sendAt = p.sendAt == null ? (typeAt + typeDur + 0.45) : p.sendAt;

      // 0. 手机整体立体入场 & 顶部视频播放条持续前进
      const q0 = prog(lt, 0, 0.50);
      const k0 = E.outExpo(q0);
      s.phone.style.opacity = clamp(q0 * 3).toFixed(3);
      s.phone.style.transform = `translateY(${lerp(8, 0, k0).toFixed(2)}cqh) scale(${lerp(0.94, 1, k0).toFixed(4)})`;
      s.feed.style.setProperty('--pcs-prog', (clamp(0.18 + lt * 0.08, 0, 0.96) * 100).toFixed(1) + '%');

      // 1. 手指波纹点击右侧「评论」图标
      const qClickCmt = prog(lt, openAt - 0.18, 0.36);
      const cPress = qClickCmt > 0 && qClickCmt < 0.6 ? Math.sin((qClickCmt / 0.6) * Math.PI) : 0;
      s.cmtAct.style.transform = `scale(${(1 - cPress * 0.16).toFixed(3)})`;
      s.cmtTap.style.opacity = (qClickCmt > 0 && qClickCmt < 1 ? (1 - qClickCmt) * 0.95 : 0).toFixed(3);
      s.cmtTap.style.transform = `scale(${lerp(0.45, 2.2, E.outCubic(qClickCmt)).toFixed(3)})`;

      // 2. 半屏抽屉式评论区从底部丝滑弹起 + 上方视频动态微缩 + 右侧按钮退场避让抽屉
      const qOpen = prog(lt, openAt, 0.52);
      const kOpen = E.outExpo(qOpen);
      s.sheet.style.transform = `translateY(${lerp(105, 0, kOpen).toFixed(2)}%)`;
      s.sheet.style.opacity = clamp(qOpen * 4).toFixed(3);
      s.vidHero.style.transform = `scale(${lerp(1, 0.86, kOpen).toFixed(4)}) translateY(${lerp(0, -18, kOpen).toFixed(1)}%)`;
      if (qOpen >= 0.45) {
        s.rail.style.display = 'none';
      } else {
        s.rail.style.display = 'flex';
        s.rail.style.opacity = clamp(1 - qOpen / 0.40).toFixed(3);
      }

      // 已有粉丝评论在抽屉打开后错落滑入
      s.rows.forEach((r, i) => {
        const qr = prog(lt, openAt + 0.18 + i * 0.22, 0.36);
        const kr = E.outBack(qr, 1.15);
        r.style.opacity = clamp(qr * 3).toFixed(3);
        r.style.transform = `translateY(${lerp(3.5, 0, kr).toFixed(2)}cqh)`;
      });

      // 3. 输入框聚焦 + 拟真键盘候选栏弹出 + 逐字敲出关键词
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
      // 模拟键盘按键逐个跳亮反馈
      const activeKeyIdx = typingActive ? (Math.floor((lt - typeAt + 0.3) * 7) % s.kKeys.length) : -1;
      s.kKeys.forEach((kn, i) => kn.classList.toggle('is-hit', i === activeKeyIdx));

      const qt = prog(lt, typeAt, typeDur);
      const chars = [...s.kw];
      const shown = sent ? 0 : (lt < typeAt ? 0 : Math.min(chars.length, Math.max(1, Math.ceil(qt * chars.length))));
      s.typedEl.textContent = shown ? chars.slice(0, shown).join('') : '';
      s.phEl.style.display = shown > 0 ? 'none' : 'inline';
      const blink = Math.floor(lt * 3.4) % 2 === 0;
      s.typedEl.classList.toggle('is-cur', typingActive && blink);

      // 4. 发送按钮高亮 + 手指点击波纹
      const ready = shown === chars.length && !sent;
      s.btnEl.classList.toggle('is-ready', ready || (lt >= sendAt && lt < sendAt + 0.35));
      const qTap = prog(lt, sendAt, 0.34);
      const press = qTap > 0 && qTap < 0.6 ? Math.sin((qTap / 0.6) * Math.PI) : 0;
      s.btnEl.style.transform = `scale(${(1 - press * 0.14).toFixed(3)})`;
      s.tapEl.style.opacity = (qTap > 0 && qTap < 1 ? (1 - qTap) * 0.95 : 0).toFixed(3);
      s.tapEl.style.transform = `scale(${lerp(0.4, 2.1, E.outCubic(qTap)).toFixed(3)})`;

      // 5. 发送后本人评论顶置 + 总数+1 + 作者楼中楼回复展开
      const qMine = prog(lt, sendAt + 0.18, 0.44);
      const kMine = E.outBack(qMine, 1.2);
      if (qMine <= 0.001) {
        s.myWrap.style.display = 'none';
      } else {
        s.myWrap.style.display = 'flex';
        s.myWrap.style.opacity = clamp(qMine * 2.8).toFixed(3);
        s.myRow.style.transform = `translateY(${lerp(-2.8, 0, kMine).toFixed(2)}cqh) scale(${lerp(0.93, 1, kMine).toFixed(3)})`;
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
        s.replyRow.style.transform = `translateY(${lerp(2.4, 0, kRep).toFixed(2)}cqh)`;
      }
    },

    sfx(p) {
      const openAt = p.openAt == null ? 0.65 : p.openAt;
      const typeAt = p.typeAt == null ? 1.85 : p.typeAt;
      const typeDur = p.typeDur == null ? 0.95 : p.typeDur;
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
