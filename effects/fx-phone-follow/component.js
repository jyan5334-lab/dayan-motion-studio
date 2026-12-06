/* 真实手机关注主页交互（fx-phone-follow v1.0.0）
   苹果最新款 Pro 钛金属原型机承载 · 全平台去平台化（无抖音/小红书/视频号标识与水印）
   内置 3 套真实短视频交互样式：
   1. profile（默认）：1:1 真实个人主页（暗色科技横幅 + 圆形头像 + 白色圆角主页卡 + 获赞/关注/粉丝 + 简介 + 访客红「+ 关注」按钮 + 3列作品网格）
   2. feed-plus：1:1 真实刷视频信息流（顶部推荐栏 + 左下角作者文案 + 右侧头像下方红「+」号点击变✓收起 + 爱心点亮）
   3. popup-card：看片时底部滑出半屏作者主页抽屉（代表作缩略卡 + 通栏红「+ 关注」点击秒变已关注） */
(function () {
  'use strict';
  const DMS = window.DMS, C = DMS.components, E = DMS.ease, lerp = DMS.lerp, prog = DMS.prog, clamp = DMS.clamp, el = DMS.el;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  const IOS_SIG = `<svg viewBox="0 0 18 12" fill="currentColor"><rect x="1" y="8" width="2.6" height="3.5" rx="0.8"/><rect x="5.2" y="6" width="2.6" height="5.5" rx="0.8"/><rect x="9.4" y="3.5" width="2.6" height="8" rx="0.8"/><rect x="13.6" y="1" width="2.6" height="10.5" rx="0.8"/></svg>`;
  const IOS_BAT = `<svg viewBox="0 0 26 13" fill="none"><rect x="1" y="1.5" width="21" height="10" rx="2.8" stroke="rgba(255,255,255,0.62)" stroke-width="1.4"/><rect x="3" y="3.5" width="17" height="6" rx="1.4" fill="#34D399"/><rect x="23" y="4.5" width="2" height="4" rx="1" fill="rgba(255,255,255,0.55)"/></svg>`;

  function resolveFansPair(raw, rawAfter) {
    const before = raw == null || raw === '' ? '99,999' : String(raw);
    if (rawAfter != null && rawAfter !== '') return { before, after: String(rawAfter) };
    const cleanNum = Number(before.replace(/,/g, ''));
    if (cleanNum === 99999) return { before: '99,999', after: '10万+' };
    if (Number.isFinite(cleanNum)) return { before, after: String(Math.round(cleanNum + 1)) };
    return { before, after: '+1' };
  }

  function avatarHtml(avatar, name, cls) {
    if (avatar) return `<img class="${cls}" src="${esc(avatar)}" alt="">`;
    const ch = esc((name || 'A').slice(0, 1));
    return `<div class="${cls} pf-av-fallback">${ch}</div>`;
  }

  C['fx-phone-follow'] = {
    enter: 'none',
    build(e, p) {
      e.classList.add('fx-phone-follow');
      const mode = (p.mode === 'feed-plus' || p.mode === 'popup-card') ? p.mode : 'profile';
      const name = p.name || 'AI实战工坊';
      const handle = p.handle || 'ID: AI_STUDIO_01';
      const avatar = p.avatar || '';
      const bannerTitle = p.bannerTitle || '全场景 AI 实战 · 效率进阶';
      const bannerTags = Array.isArray(p.bannerTags) && p.bannerTags.length
        ? p.bannerTags.slice(0, 3)
        : ['01 办公自动化提效', '02 AI 工作流拆解', '03 智能体实战技巧'];
      const likes = p.likes || '99.9万+';
      const following = p.following == null ? '0' : String(p.following);
      const fansPair = resolveFansPair(p.fans, p.fansAfter);
      const bioArr = Array.isArray(p.bio)
        ? p.bio
        : String(p.bio || '分享更多有用的 AI 使用技巧\n专注智能体与自动化工作流实战').split('\n').filter(Boolean);
      const works = Array.isArray(p.works) && p.works.length ? p.works.slice(0, 3) : [
        { t: 'CLI 深度拆解', views: '12.8w', tag: '置顶' },
        { t: '省额度三招', views: '8.6w', tag: '干货' },
        { t: '效率工作流', views: '6.4w', tag: '合集' }
      ];
      const videoTitle = p.videoTitle || '分享更多有用的 AI 使用技巧！';
      const toastText = p.toast || `已关注 ${name} · 不错过下期干货`;

      const wrap = el('div', 'pf-wrap', '', e);
      // 苹果最新款旗舰 Pro 物理侧键 SVG
      const hwEl = el('svg', 'pf-hw-svg', '', wrap);
      hwEl.setAttribute('data-attach', 'pf-name');
      hwEl.setAttribute('viewBox', '0 0 400 820');
      hwEl.setAttribute('preserveAspectRatio', 'none');
      hwEl.innerHTML =
        `<defs><linearGradient id="pfTiBtn" x1="0" y1="0" x2="1" y2="0"><stop offset="0%" stop-color="#9CA3AF"/><stop offset="50%" stop-color="#4B5563"/><stop offset="100%" stop-color="#D1D5DB"/></linearGradient></defs>` +
        `<rect x="0" y="138" width="6" height="28" rx="3" fill="url(#pfTiBtn)"/>` +
        `<rect x="0" y="188" width="6" height="58" rx="3" fill="url(#pfTiBtn)"/>` +
        `<rect x="0" y="258" width="6" height="58" rx="3" fill="url(#pfTiBtn)"/>` +
        `<rect x="394" y="210" width="6" height="84" rx="3" fill="url(#pfTiBtn)"/>` +
        `<rect x="394" y="455" width="5" height="62" rx="2.5" fill="url(#pfTiBtn)"/>`;

      const phone = el('div', 'pf-phone', '', wrap);
      const bezel = el('div', 'pf-bezel', '', phone);
      const screen = el('div', `pf-screen is-${mode}`, '', bezel);

      // 顶部原生 iOS 状态栏 + 光学灵动岛
      el('div', 'pf-status',
        `<span class="pf-time" data-edit="ios-time">9:41</span>` +
        `<div class="pf-island" data-attach="ios-time"><i class="pf-ir"></i><i class="pf-lens"></i></div>` +
        `<span class="pf-sig">${IOS_SIG}<span>5G</span>${IOS_BAT}</span>`,
        screen);

      // 顶部 Toast 提示（关注成功后从灵动岛下方滑出）
      const toast = el('div', 'pf-toast', `<span class="pf-toast-dot">✓</span><span data-edit="toast">${esc(toastText)}</span>`, screen);
      toast.setAttribute('data-attach', 'pf-name');

      const state = { wrap, mode, toast, fansPair, fansEl: null, followBtn: null, msgBtn: null, tap: null, plusBtn: null, likeEl: null, likeCntEl: null, sheet: null, ring: null };

      if (mode === 'profile') {
        // ===== 样式 A：1:1 真实短视频个人主页（无平台标识）=====
        const hero = el('div', 'pf-hero',
          `<div class="pf-nav">` +
            `<span class="pf-nav-btn">‹</span>` +
            `<div class="pf-nav-r"><span class="pf-nav-btn">⌕</span><span class="pf-nav-btn">⋯</span></div>` +
          `</div>` +
          `<div class="pf-banner-grid">` +
            `<div class="pf-banner-l"><div class="pf-banner-pill">AI 实战主页</div><div class="pf-banner-ttl" data-edit="banner">${esc(bannerTitle)}</div></div>` +
            `<div class="pf-banner-r">${bannerTags.map(t => `<div class="pf-btag">${esc(t)}</div>`).join('')}</div>` +
          `</div>` +
          `<div class="pf-id-row">` +
            `<div class="pf-av-box">${avatarHtml(avatar, name, 'pf-av-img')}</div>` +
            `<div class="pf-id-txt">` +
              `<div class="pf-name" data-edit="pf-name">${esc(name)}</div>` +
              `<div class="pf-handle" data-edit="pf-handle">${esc(handle)}</div>` +
            `</div>` +
          `</div>`,
          screen);

        const body = el('div', 'pf-sheet-white',
          `<div class="pf-stats">` +
            `<div class="pf-st"><b>${esc(likes)}</b><span>获赞</span></div>` +
            `<div class="pf-st"><b>${esc(following)}</b><span>关注</span></div>` +
            `<div class="pf-st"><b class="pf-fans-num">${esc(fansPair.before)}</b><span>粉丝</span></div>` +
          `</div>` +
          `<div class="pf-bio">${bioArr.slice(0, 3).map((b, i) => `<p data-edit="bio-${i}">${esc(b)}</p>`).join('')}</div>` +
          `<div class="pf-actions">` +
            `<div class="pf-follow-btn" data-edit="follow-btn"><span class="pf-btn-lbl">+ 关注</span><span class="pf-tap" data-attach="pf-name"></span></div>` +
            `<div class="pf-msg-btn">私信</div>` +
          `</div>` +
          `<div class="pf-tabs"><span class="is-on">作品</span><span>合集</span><span>推荐</span></div>` +
          `<div class="pf-works">` +
            works.map((wk, idx) =>
              `<div class="pf-wk is-w${idx}">` +
                `<span class="pf-wk-tag">${esc(wk.tag || '精选')}</span>` +
                `<div class="pf-wk-t">${esc(wk.t)}</div>` +
                `<div class="pf-wk-v">▶ ${esc(wk.views || '5.2w')}</div>` +
              `</div>`
            ).join('') +
          `</div>`,
          screen);

        state.fansEl = body.querySelector('.pf-fans-num');
        state.followBtn = body.querySelector('.pf-follow-btn');
        state.msgBtn = body.querySelector('.pf-msg-btn');
        state.tap = body.querySelector('.pf-tap');
      } else if (mode === 'feed-plus') {
        // ===== 样式 B：真实刷短视频右侧头像红「+」号点击关注 + 红心点赞（无平台标识）=====
        const feed = el('div', 'pf-feed',
          `<div class="pf-feed-top"><span>关注</span><span class="is-on">推荐</span></div>` +
          `<div class="pf-feed-stage">` +
            `<div class="pf-feed-badge">精选实战干货</div>` +
            `<div class="pf-feed-title" data-edit="video-title">${esc(videoTitle)}</div>` +
            `<div class="pf-feed-hint">👉 点击右侧头像「+」号关注不迷路</div>` +
          `</div>` +
          `<div class="pf-feed-meta">` +
            `<div class="pf-feed-author" data-edit="pf-name">@${esc(name)}</div>` +
            `<div class="pf-feed-cap" data-edit="bio-0">${esc(bioArr[0] || '分享更多有用的 AI 使用技巧')} #AI技巧 #干货</div>` +
          `</div>` +
          `<div class="pf-rail">` +
            `<div class="pf-rail-av">` +
              `${avatarHtml(avatar, name, 'pf-rail-img')}` +
              `<div class="pf-halo" data-attach="pf-name"></div>` +
              `<div class="pf-plus-btn">+<span class="pf-tap" data-attach="pf-name"></span></div>` +
            `</div>` +
            `<div class="pf-ract pf-ract-like">${DMS.icon('heart')}<span class="pf-like-cnt">${esc(likes)}</span></div>` +
            `<div class="pf-ract">${DMS.icon('chat')}<span>342</span></div>` +
            `<div class="pf-ract">${DMS.icon('star')}<span>1.1w</span></div>` +
            `<div class="pf-ract"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M14 5v4.2C7.8 9.6 4.5 13.5 3.5 19c2.5-3.2 5.9-4.7 10.5-4.7V18l7-6.5L14 5z"/></svg><span>4.6k</span></div>` +
          `</div>` +
          `<div class="pf-fnav"><span class="is-on">首页</span><span>发现</span><span class="pf-fnav-add">+</span><span>消息</span><span>我</span></div>`,
          screen);

        state.plusBtn = feed.querySelector('.pf-plus-btn');
        state.tap = feed.querySelector('.pf-tap');
        state.ring = feed.querySelector('.pf-halo');
        state.likeEl = feed.querySelector('.pf-ract-like');
        state.likeCntEl = feed.querySelector('.pf-like-cnt');
      } else {
        // ===== 样式 C：看片底部滑出半屏作者主页名片抽屉（无平台标识）=====
        el('div', 'pf-pop-bg',
          `<div class="pf-pop-tag">正在播放 · 干货合集</div>` +
          `<div class="pf-pop-vt" data-edit="video-title">${esc(videoTitle)}</div>`,
          screen);

        const sheet = el('div', 'pf-drawer',
          `<div class="pf-handle-bar"></div>` +
          `<div class="pf-dr-head">` +
            `<div class="pf-dr-av">${avatarHtml(avatar, name, 'pf-av-img')}</div>` +
            `<div class="pf-dr-info">` +
              `<div class="pf-dr-name" data-edit="pf-name">${esc(name)}</div>` +
              `<div class="pf-dr-id" data-edit="pf-handle">${esc(handle)}</div>` +
              `<div class="pf-dr-stats"><b>${esc(likes)}</b> 获赞 · <b class="pf-fans-num">${esc(fansPair.before)}</b> 粉丝</div>` +
            `</div>` +
          `</div>` +
          `<div class="pf-dr-bio" data-edit="bio-0">${esc(bioArr[0] || '分享更多有用的 AI 使用技巧')}</div>` +
          `<div class="pf-dr-sec">最新精选作品</div>` +
          `<div class="pf-works is-compact">` +
            works.map((wk, idx) =>
              `<div class="pf-wk is-w${idx}">` +
                `<span class="pf-wk-tag">${esc(wk.tag || '干货')}</span>` +
                `<div class="pf-wk-t">${esc(wk.t)}</div>` +
                `<div class="pf-wk-v">▶ ${esc(wk.views || '6.2w')}</div>` +
              `</div>`
            ).join('') +
          `</div>` +
          `<div class="pf-follow-btn is-full" data-edit="follow-btn"><span class="pf-btn-lbl">+ 关注作者</span><span class="pf-tap" data-attach="pf-name"></span></div>`,
          screen);

        state.sheet = sheet;
        state.fansEl = sheet.querySelector('.pf-fans-num');
        state.followBtn = sheet.querySelector('.pf-follow-btn');
        state.tap = sheet.querySelector('.pf-tap');
      }

      return state;
    },

    update(e, lt, p, s) {
      const k = prog(lt, 0, 0.48), sp = E.spring(k, 0.65, 11);
      s.wrap.style.opacity = clamp(k * 2.4).toFixed(3);
      s.wrap.style.transform = `translateY(${lerp(6, 0, E.outExpo(k)).toFixed(2)}cqh) scale(${lerp(0.92, 1, sp).toFixed(4)})`;

      const clickAt = p.clickAt == null ? 1.0 : p.clickAt;
      const tapPre = prog(lt, clickAt - 0.35, 0.35);
      const tapHit = prog(lt, clickAt, 0.24);
      const done = lt >= clickAt + 0.14;

      // 触控光环点击反馈
      if (s.tap) {
        const tapA = lt < clickAt - 0.35 ? 0 : (lt < clickAt + 0.35 ? Math.sin(clamp((lt - (clickAt - 0.35)) / 0.70) * Math.PI) : 0);
        const tapSc = lt < clickAt ? lerp(1.45, 0.92, E.outQuad(tapPre)) : lerp(0.92, 1.55, E.outCubic(tapHit));
        s.tap.style.opacity = clamp(tapA).toFixed(3);
        s.tap.style.transform = `translate(-50%,-50%) scale(${tapSc.toFixed(3)})`;
      }

      // 顶部 Toast 下滑入场
      const toastK = prog(lt, clickAt + 0.18, 0.42);
      s.toast.style.opacity = clamp(toastK * 2).toFixed(3);
      s.toast.style.transform = `translate(-50%, ${lerp(-120, 0, E.outBack(toastK)).toFixed(1)}%)`;

      if (s.mode === 'profile' || s.mode === 'popup-card') {
        if (s.sheet) {
          const sk = prog(lt, 0.18, 0.55);
          s.sheet.style.transform = `translateY(${lerp(100, 0, E.outExpo(sk)).toFixed(1)}%)`;
        }
        const pressSc = (lt >= clickAt - 0.05 && lt <= clickAt + 0.14) ? 0.93 : 1;
        s.followBtn.style.transform = `scale(${pressSc})`;
        s.followBtn.classList.toggle('is-done', done);
        const lbl = s.followBtn.querySelector('.pf-btn-lbl');
        if (lbl) lbl.textContent = done ? '✓ 已关注' : (s.mode === 'popup-card' ? '+ 关注作者' : '+ 关注');
        if (s.fansEl) {
          s.fansEl.textContent = done ? s.fansPair.after : s.fansPair.before;
          s.fansEl.classList.toggle('is-milestone', done);
          const mk = prog(lt, clickAt + 0.14, 0.36);
          const mSc = done ? (1 + Math.sin(mk * Math.PI) * 0.24) : 1;
          s.fansEl.style.transform = `scale(${mSc.toFixed(3)})`;
        }
        if (s.msgBtn) s.msgBtn.classList.toggle('is-active', done);
      } else if (s.mode === 'feed-plus') {
        const doneK = prog(lt, clickAt + 0.12, 0.45);
        s.plusBtn.classList.toggle('is-done', done);
        s.plusBtn.childNodes[0].nodeValue = done ? '✓' : '+';
        const pSc = lt < clickAt ? 1 : (lt < clickAt + 0.12 ? 0.82 : lerp(1.12, 0.92, E.outQuad(doneK)));
        s.plusBtn.style.transform = `translateX(-50%) scale(${pSc.toFixed(3)}) rotate(${(done ? 0 : lerp(0, 90, clamp(tapHit))).toFixed(1)}deg)`;
        if (s.ring) {
          const rk = prog(lt, clickAt + 0.08, 0.55);
          s.ring.style.opacity = (Math.sin(rk * Math.PI) * 0.9).toFixed(3);
          s.ring.style.transform = `scale(${lerp(0.95, 1.48, E.outQuad(rk)).toFixed(3)})`;
        }
        const liked = lt >= clickAt + 0.45;
        if (s.likeEl) {
          s.likeEl.classList.toggle('is-liked', liked);
          const lk = prog(lt, clickAt + 0.45, 0.28);
          const lSc = liked ? (1 + Math.sin(lk * Math.PI) * 0.28) : 1;
          s.likeEl.style.transform = `scale(${lSc.toFixed(3)})`;
        }
      }
    },

    sfx(p) {
      const clickAt = p.clickAt == null ? 1.0 : p.clickAt;
      const list = [
        { at: 0, kind: 'card', gain: 0.42 },
        { at: clickAt, kind: 'click', gain: 0.55 },
        { at: clickAt + 0.16, kind: 'ding', gain: 0.45 }
      ];
      if (p.mode === 'feed-plus') list.push({ at: clickAt + 0.45, kind: 'pop', gain: 0.42 });
      return list;
    }
  };
})();
