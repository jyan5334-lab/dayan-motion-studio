/* 手机评论区打字留言（fx-phone-comment-send）
   什么时候用：讲"评论区打某某关键词""评论区留言领取资料"时，
   出现真实模拟手机评论区页面：顶部状态栏与视频标题、粉丝留言列表、底部输入框逐字敲出关键词、
   手指点击高亮「发送」按钮、本人评论顶上列表第一条并弹出进群/领取提示。 */
(function () {
  'use strict';
  const DMS = window.DMS, C = DMS.components, E = DMS.ease, lerp = DMS.lerp, prog = DMS.prog, clamp = DMS.clamp, el = DMS.el;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const PAL = ['#F59E0B', '#38BDF8', '#34D399', '#A78BFA', '#F472B6', '#FB7185'];

  C['fx-phone-comment-send'] = {
    enter: 'none',
    build(e, p) {
      e.classList.add('fx-phone-comment-send');
      const title = p.title || '评论区留言领取';
      const count = p.count == null ? 128 : p.count;
      const kw = String(p.keyword || '调教');
      const phText = p.placeholder || '输入关键词评论…';
      const sendText = p.sendText || '发送';
      const myName = p.myName || '我';
      const toastText = p.toast || '已留言 · 进群免费领取';
      const comments = Array.isArray(p.comments) && p.comments.length ? p.comments : [
        { name: '阿杰', t: kw + '！太实用了', likes: 86 },
        { name: '林夕', t: '已三连，' + kw, likes: 64 },
        { name: '小周', t: kw + '，求工具箱', likes: 42 }
      ];

      const phone = el('div', 'pcs-phone', '', e);
      const status = el('div', 'pcs-status',
        '<span class="pcs-time">9:41</span><i class="pcs-island"></i><span class="pcs-sig">5G <b>100%</b></span>',
        phone);
      const head = el('div', 'pcs-head',
        `<div class="pcs-ht">${esc(title)}</div><div class="pcs-hc">${DMS.icon('chat')} <span class="pcs-num">${count}</span> 条评论</div>`,
        phone);
      const numEl = head.querySelector('.pcs-num');

      const body = el('div', 'pcs-body', '', phone);
      const myRow = el('div', 'pcs-cm pcs-mine',
        `<i class="pcs-av" style="background:#F59E0B">${esc(myName.slice(0, 1))}</i>` +
        `<div class="pcs-tx"><div class="pcs-nm">${esc(myName)}<em>刚刚</em></div><div class="pcs-ct">${esc(kw)}</div></div>` +
        `<div class="pcs-lk">${DMS.icon('heart')}<span>1</span></div>`,
        body);

      const rows = comments.slice(0, 3).map((c, i) => {
        const bg = PAL[i % PAL.length];
        const nm = String(c.name || '网友');
        return el('div', 'pcs-cm',
          `<i class="pcs-av" style="background:${bg}">${esc(nm.slice(0, 1))}</i>` +
          `<div class="pcs-tx"><div class="pcs-nm">${esc(nm)}</div><div class="pcs-ct">${esc(c.t || '')}</div></div>` +
          `<div class="pcs-lk">${DMS.icon('heart')}<span>${esc(c.likes || '')}</span></div>`,
          body);
      });

      const toast = el('div', 'pcs-toast', `${DMS.icon('check')}<span>${esc(toastText)}</span>`, phone);

      const bar = el('div', 'pcs-bar',
        `<div class="pcs-inp"><span class="pcs-ph">${esc(phText)}</span><span class="pcs-typed"></span><i class="pcs-cur"></i></div>` +
        `<div class="pcs-btn"><span>${esc(sendText)}</span><i class="pcs-tap"></i></div>`,
        phone);
      const phEl = bar.querySelector('.pcs-ph');
      const typedEl = bar.querySelector('.pcs-typed');
      const curEl = bar.querySelector('.pcs-cur');
      const btnEl = bar.querySelector('.pcs-btn');
      const tapEl = bar.querySelector('.pcs-tap');

      return { phone, numEl, myRow, rows, toast, phEl, typedEl, curEl, btnEl, tapEl, kw, count };
    },

    update(e, lt, p, s) {
      const typeAt = p.typeAt == null ? 1.5 : p.typeAt;
      const typeDur = p.typeDur == null ? 0.9 : p.typeDur;
      const sendAt = p.sendAt == null ? (typeAt + typeDur + 0.45) : p.sendAt;

      // 1. 手机整体弹性入场
      const q0 = prog(lt, 0, 0.55);
      const k0 = E.outExpo(q0);
      s.phone.style.opacity = clamp(q0 * 3).toFixed(3);
      s.phone.style.transform = `translateY(${lerp(9, 0, k0).toFixed(2)}cqh) scale(${lerp(0.94, 1, k0).toFixed(4)})`;

      // 2. 已有评论逐条滑入
      s.rows.forEach((r, i) => {
        const qr = prog(lt, 0.35 + i * 0.28, 0.38);
        const kr = E.outBack(qr, 1.15);
        r.style.opacity = clamp(qr * 3).toFixed(3);
        r.style.transform = `translateY(${lerp(4, 0, kr).toFixed(2)}cqh)`;
      });

      // 3. 底部输入框逐字输入关键词 -> 点击发送后清空
      const sent = lt >= sendAt + 0.16;
      const qt = prog(lt, typeAt, typeDur);
      const chars = [...s.kw];
      const shown = sent ? 0 : (lt < typeAt ? 0 : Math.min(chars.length, Math.max(1, Math.ceil(qt * chars.length))));
      s.typedEl.textContent = shown ? chars.slice(0, shown).join('') : '';
      s.phEl.style.display = shown > 0 ? 'none' : 'inline';
      const blink = Math.floor(lt * 3.2) % 2 === 0;
      s.curEl.style.opacity = (!sent && lt >= typeAt - 0.25 && blink) ? '1' : '0';

      // 4. 发送按钮点亮 & 点击波纹反馈
      const ready = shown === chars.length && !sent;
      s.btnEl.classList.toggle('is-ready', ready || (lt >= sendAt && lt < sendAt + 0.35));
      const qTap = prog(lt, sendAt, 0.32);
      const press = qTap > 0 && qTap < 0.6 ? Math.sin((qTap / 0.6) * Math.PI) : 0;
      s.btnEl.style.transform = `scale(${(1 - press * 0.12).toFixed(3)})`;
      s.tapEl.style.opacity = (qTap > 0 && qTap < 1 ? (1 - qTap) * 0.9 : 0).toFixed(3);
      s.tapEl.style.transform = `scale(${lerp(0.4, 2.0, E.outCubic(qTap)).toFixed(3)})`;

      // 5. 发送后本人评论顶入评论区第一条 + 总数 +1
      const qMine = prog(lt, sendAt + 0.18, 0.45);
      const kMine = E.outBack(qMine, 1.25);
      if (qMine <= 0.001) {
        s.myRow.style.maxHeight = '0px';
        s.myRow.style.marginBottom = '0px';
        s.myRow.style.paddingTop = '0px';
        s.myRow.style.paddingBottom = '0px';
        s.myRow.style.opacity = '0';
        s.myRow.style.borderWidth = '0px';
      } else {
        s.myRow.style.maxHeight = '18cqh';
        s.myRow.style.marginBottom = '';
        s.myRow.style.paddingTop = '';
        s.myRow.style.paddingBottom = '';
        s.myRow.style.borderWidth = '';
        s.myRow.style.opacity = clamp(qMine * 2.6).toFixed(3);
        s.myRow.style.transform = `translateY(${lerp(-3, 0, kMine).toFixed(2)}cqh) scale(${lerp(0.92, 1, kMine).toFixed(3)})`;
      }
      s.numEl.textContent = String(s.count + (qMine > 0.2 ? 1 : 0));

      // 6. 底部回复领取提示条平滑弹出
      const qToast = prog(lt, sendAt + 0.65, 0.42);
      const kToast = E.outExpo(qToast);
      s.toast.style.opacity = clamp(qToast * 3).toFixed(3);
      s.toast.style.transform = `translateY(${lerp(3.5, 0, kToast).toFixed(2)}cqh)`;
    },

    sfx(p) {
      const typeAt = p.typeAt == null ? 1.5 : p.typeAt;
      const typeDur = p.typeDur == null ? 0.9 : p.typeDur;
      const sendAt = p.sendAt == null ? (typeAt + typeDur + 0.45) : p.sendAt;
      return [
        { at: 0.02, kind: 'swoosh-in', gain: 0.35 },
        { at: typeAt, kind: 'tick', gain: 0.32 },
        { at: typeAt + typeDur * 0.55, kind: 'tick', gain: 0.32 },
        { at: sendAt, kind: 'pop-big', gain: 0.52 },
        { at: sendAt + 0.22, kind: 'receive', gain: 0.44 },
        { at: sendAt + 0.68, kind: 'ding', gain: 0.38 }
      ];
    },
  };
})();
