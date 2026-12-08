/* 3D星环旋转抽卡（fx-orbit-cards）
   学习参考视频：3D 绕体卡片星环 + 语义动态生成数量 + 说到哪点旋转抽卡放大 + 金沙粒子大字联动
   双模式：
   - mode: "person"（有人出镜，配 scene.personFront:true，星环在人物身后绕行，抽卡至安全侧放大不压脸）
   - mode: "hub"（无真人，围绕中心产品 Logo/事件标识真 3D 前后穿插环绕，抽卡时星环智能让位不叠压）
   严格纯 lt 时间函数、零 CSS transition、支持四画幅自适应与剪辑台可编辑性。 */
(function () {
  'use strict';
  const DMS = window.DMS, C = DMS.components, E = DMS.ease, lerp = DMS.lerp, prog = DMS.prog, clamp = DMS.clamp, el = DMS.el;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const PALETTE = ['#38BDF8', '#A78BFA', '#F59E0B', '#34D399', '#60A5FA', '#FB7185', '#2DD4BF', '#FBBF24'];

  const logoOf = (brand, custom) => custom || (brand ? `engine/logos/${brand}.svg` : '');

  /* 解析语义抽卡时间线：严格按 items[].at（或 cue 解析后的 at）顺序驱动，绝不凭空编造数量 */
  function buildSchedule(items) {
    const raw = [];
    items.forEach((it, idx) => {
      if (it.at != null && isFinite(Number(it.at))) {
        raw.push({
          idx,
          at: Number(it.at),
          dur: it.dur != null && isFinite(Number(it.dur)) ? Number(it.dur) : null,
          title: it.focusTitle || it.title || `要点 ${idx + 1}`,
          sub: it.sub || '',
        });
      }
    });
    raw.sort((a, b) => a.at - b.at);
    return raw.map((st, k) => {
      const nextAt = k + 1 < raw.length ? raw[k + 1].at : null;
      let end;
      if (st.dur != null) {
        end = st.at + Math.max(0.6, st.dur);
        if (nextAt != null && end > nextAt - 0.14) end = Math.max(st.at + 0.5, nextAt - 0.14);
      } else {
        end = nextAt != null ? Math.max(st.at + 0.6, nextAt - 0.18) : st.at + 2.4;
      }
      return { idx: st.idx, at: st.at, end, title: st.title, sub: st.sub };
    });
  }

  /* 确定性伪随机（严禁 Math.random） */
  function detRand(seed) {
    const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
    return x - Math.floor(x);
  }

  function wrapPi(a) {
    let r = (a + Math.PI) % (Math.PI * 2);
    if (r < 0) r += Math.PI * 2;
    return r - Math.PI;
  }

  C['fx-orbit-cards'] = {
    enter: 'none',
    build(e, p) {
      e.classList.add('fx-orbit-cards');
      const mode = p.mode === 'person' ? 'person' : 'hub';
      const focusSide = (p.focusSide === 'right' || (p.focusSide === 'center' && mode === 'hub')) ? p.focusSide : 'left';
      if (mode === 'person') e.classList.add('is-person');
      e.classList.add(`is-focus-${focusSide}`);

      /* 严格动态数量：有多少语义知识点就生成多少张卡（上限 12，下限至少 1 张防空渲染） */
      const rawItems = Array.isArray(p.items) && p.items.length ? p.items.slice(0, 12) : [
        { brand: 'antigravity', title: '核心模块', sub: '请按实际知识点传入 items', tag: '01', at: 0.6, dur: 2.0 },
      ];
      const items = rawItems.map((it, i) => {
        const o = typeof it === 'string' ? { title: it } : (it || {});
        return {
          title: String(o.title || o.t || `要点 ${i + 1}`),
          sub: String(o.sub || o.d || ''),
          tag: String(o.tag || String(i + 1).padStart(2, '0')),
          brand: o.brand || '',
          logo: o.logo || '',
          img: o.img || '',
          color: o.color || PALETTE[i % PALETTE.length],
          at: o.at,
          dur: o.dur,
          focusTitle: o.focusTitle || '',
          highlight: Array.isArray(o.highlight) && o.highlight.length === 4 ? o.highlight : null,
        };
      });

      const stage = el('div', 'oc-stage', '', e);

      /* 中心世界标识（仅 hub 模式渲染；person 模式中央留给抠像人物） */
      let hubEl = null;
      if (mode === 'hub') {
        const h = p.hub || {};
        const hLogo = logoOf(h.brand, h.img);
        const hTitle = String(h.title || (h.brand ? h.brand.toUpperCase() : 'CORE HUB'));
        const hSub = String(h.sub || '');
        const hColor = h.color || '#4DA3FF';
        hubEl = el('div', 'oc-hub', '', stage);
        hubEl.dataset.edit = 'hub';
        hubEl.style.setProperty('--oc-hub-glow', hColor + '59');
        const coreVisual = hLogo
          ? `<img class="oc-hub-logo" src="${esc(hLogo)}" alt=""/>`
          : `<span class="oc-hub-mono">${esc(hTitle.slice(0, 2))}</span>`;
        hubEl.innerHTML = `
          <div class="oc-hub-core">${coreVisual}</div>
          <div class="oc-hub-meta">
            <div class="oc-hub-title" data-edit="hub-title">${esc(hTitle)}</div>
            ${hSub ? `<div class="oc-hub-sub" data-edit="hub-sub">${esc(hSub)}</div>` : ''}
          </div>`;
      }

      /* 逐个构建动态数量卡片 */
      const cards = items.map((it, i) => {
        const card = el('div', 'oc-card', '', stage);
        card.dataset.edit = `card-${i + 1}`;
        card.style.setProperty('--c-accent', it.color);
        const iconSrc = logoOf(it.brand, it.logo);

        let bodyHtml = '';
        if (it.img) {
          const hlHtml = it.highlight
            ? `<div class="oc-c-hlbox" style="left:${it.highlight[0] * 100}%;top:${it.highlight[1] * 100}%;width:${it.highlight[2] * 100}%;height:${it.highlight[3] * 100}%"></div>`
            : '';
          bodyHtml = `
            <div class="oc-c-media"><img src="${esc(it.img)}" alt=""/>${hlHtml}</div>
            <div class="oc-c-foot">
              <span class="oc-c-foot-t" data-edit="card-${i + 1}-title">${esc(it.title)}</span>
              ${it.sub ? `<span class="oc-c-foot-s" data-edit="card-${i + 1}-sub">${esc(it.sub)}</span>` : ''}
            </div>`;
        } else {
          const iconHtml = iconSrc
            ? `<div class="oc-c-icon"><img src="${esc(iconSrc)}" alt=""/></div>`
            : '';
          bodyHtml = `
            <div class="oc-c-ui">
              <div class="oc-c-head">${iconHtml}<div class="oc-c-ttl" data-edit="card-${i + 1}-title">${esc(it.title)}</div></div>
              ${it.sub ? `<div class="oc-c-sub" data-edit="card-${i + 1}-sub">${esc(it.sub)}</div>` : ''}
            </div>`;
        }

        card.innerHTML = `
          <div class="oc-c-top">
            <span class="oc-c-dots"><i></i><i></i><i></i></span>
            <span class="oc-c-tag">${esc(it.tag)}</span>
          </div>
          ${bodyHtml}`;

        return {
          el: card,
          hlBox: card.querySelector('.oc-c-hlbox'),
          it,
          idx: i,
          tier: items.length >= 7 ? (i % 2 === 0 ? -1 : 1) : 0,
        };
      });

      /* 抽卡联动大字 + 附着在标题卡内的 24 颗金色粒子层 */
      let heading = null;
      const showHeading = p.showHeading !== false;
      if (showHeading) {
        const hw = el('div', 'oc-heading-wrap', '', stage);
        hw.dataset.edit = 'heading';
        hw.innerHTML = `<div class="oc-heading-pill"><span class="oc-heading-txt" data-edit="heading-title"></span><div class="oc-sparks" data-attach="heading"></div></div>`;
        const sparksHost = hw.querySelector('.oc-sparks');
        const sparks = [];
        for (let k = 0; k < 24; k++) {
          const dot = el('i', '', '', sparksHost);
          const sz = (3 + detRand(k + 1) * 4.2).toFixed(1);
          dot.style.width = sz + 'px';
          dot.style.height = sz + 'px';
          dot.style.left = (detRand(k + 31) * 100).toFixed(1) + '%';
          dot.style.top = (detRand(k + 71) * 85).toFixed(1) + '%';
          sparks.push({
            el: dot,
            vx: 14 + detRand(k + 111) * 40,
            vy: -(10 + detRand(k + 151) * 34),
            delay: detRand(k + 191) * 0.35,
          });
        }
        heading = {
          wrap: hw,
          txt: hw.querySelector('.oc-heading-txt'),
          sparks,
        };
      }

      const schedule = buildSchedule(items);
      return { mode, focusSide, items, cards, hubEl, heading, schedule };
    },

    update(e, lt, p, s) {
      const W = e.clientWidth || 1000;
      const H = e.clientHeight || 600;
      const isPort = H > W * 1.05;
      const n = s.cards.length;
      const speed = p.speed == null ? (s.mode === 'person' ? 0.44 : 0.48) : Number(p.speed);

      /* 确定当前激活的抽卡步骤（严格语义对点） */
      let activeStep = null;
      let focusFactor = 0;
      let dissolveFactor = 0;

      for (let k = 0; k < s.schedule.length; k++) {
        const st = s.schedule[k];
        if (lt >= st.at - 0.12 && lt <= st.end + 0.36) {
          activeStep = st;
          const inQ = E.outBack(prog(lt, st.at, 0.46), 1.15);
          const outStart = Math.max(st.at + 0.42, st.end - 0.32);
          const outQ = prog(lt, outStart, 0.34);
          focusFactor = clamp(inQ) * (1 - E.inOutCubic(outQ));
          dissolveFactor = outQ > 0 ? E.outCubic(outQ) : 0;
          break;
        }
      }

      /* 自适应基础卡片尺寸（给足竖向余量以兼容 editcheck 文字加长 60% 不溢卡） */
      const cardW = isPort
        ? clamp(W * (n <= 5 ? 0.32 : 0.28), 140, W * 0.36)
        : clamp(W * (n <= 5 ? 0.21 : 0.185), 165, W * 0.23);
      const cardH = isPort
        ? clamp(H * (n <= 5 ? 0.19 : 0.17), 116, H * 0.22)
        : clamp(H * (n <= 5 ? 0.28 : 0.25), 132, H * 0.31);

      /* 聚焦安全目标位 + 轨道智能让位中心（彻底杜绝抽卡与轨道卡叠压） */
      const focusScale = isPort ? 1.46 : 1.42;
      const fW = cardW * focusScale;
      const fH = cardH * focusScale;

      let fx = 0, fy = 0;
      let orbitCx = 0, orbitCy = 0;
      let rxBase = Math.max(40, (W - cardW) * (isPort ? 0.41 : 0.43));
      let ryBase = Math.max(24, H * (isPort ? 0.11 : 0.155));

      if (isPort) {
        /* 竖屏 3:4 / 9:16：抽卡时自动采用黄金上下分屏（聚焦卡推至上方 C 位、星环与中心平滑下移至下半区） */
        fx = 0;
        fy = -H * 0.13;
        orbitCx = 0;
        orbitCy = H * 0.23 * focusFactor;
        rxBase = lerp(rxBase, Math.max(36, (W - cardW) * 0.38), focusFactor);
        ryBase = lerp(ryBase, H * 0.085, focusFactor);
      } else if (s.focusSide === 'center') {
        fx = 0;
        fy = H * 0.09;
        orbitCx = 0;
        orbitCy = -H * 0.04 * focusFactor;
      } else if (s.focusSide === 'left') {
        /* 横屏 16:9 / 4:3：聚焦卡稳居左侧大舞台，轨道星环整体平滑右移让位，彻底 0 叠压 */
        fx = -(W * 0.5 - fW * 0.5 - W * 0.035);
        fy = H * 0.10;
        const leftZoneRight = fx + fW * 0.5 + W * 0.03;
        const rightSpan = (W * 0.5 - W * 0.03) - leftZoneRight;
        const rightMid = leftZoneRight + rightSpan * 0.5;
        orbitCx = rightMid * focusFactor;
        rxBase = lerp(rxBase, Math.max(38, (rightSpan - cardW) * 0.44), focusFactor);
        ryBase = lerp(ryBase, H * 0.18, focusFactor);
      } else {
        fx = (W * 0.5 - fW * 0.5 - W * 0.035);
        fy = H * 0.10;
        const rightZoneLeft = fx - fW * 0.5 - W * 0.03;
        const leftSpan = rightZoneLeft - (-W * 0.5 + W * 0.03);
        const leftMid = -W * 0.5 + W * 0.03 + leftSpan * 0.5;
        orbitCx = leftMid * focusFactor;
        rxBase = lerp(rxBase, Math.max(38, (leftSpan - cardW) * 0.44), focusFactor);
        ryBase = lerp(ryBase, H * 0.18, focusFactor);
      }

      const maxFy = Math.max(0, H * 0.45 - fH * 0.5);
      fy = clamp(fy, -maxFy, maxFy);
      const tierOffset = n >= 7 ? H * (isPort ? 0.07 : 0.10) : 0;

      /* 语义主动转向：接近目标抽卡时刻，星环微微顺势把目标卡转到抽卡出口侧 */
      let steer = 0;
      const targetAngle = isPort ? -Math.PI * 0.5 : (s.focusSide === 'left' ? Math.PI : (s.focusSide === 'right' ? 0 : Math.PI * 0.5));
      for (let k = 0; k < s.schedule.length; k++) {
        const st = s.schedule[k];
        const pull = E.inOutCubic(prog(lt, st.at - 0.55, 0.55)) * (1 - E.inOutCubic(prog(lt, st.end, 0.45)));
        if (pull > 0.001) {
          const basePos = (st.idx / n) * Math.PI * 2 + lt * speed;
          steer += wrapPi(targetAngle - basePos) * pull * 0.6;
        }
      }

      /* 更新中心世界标识（mode: "hub"）：随轨道中心同步优雅让位 */
      if (s.hubEl) {
        const floatY = Math.sin(lt * 2.1) * H * 0.009;
        let hubX = orbitCx;
        let hubY = orbitCy + floatY;
        let hubScale = 1, hubDim = 1;
        if (activeStep && focusFactor > 0.001) {
          if (s.focusSide === 'center' && !isPort) {
            hubScale = lerp(1, 0.72, focusFactor);
            hubDim = lerp(1, 0.42, focusFactor);
            hubY = floatY - H * 0.08 * focusFactor;
          } else {
            hubScale = lerp(1, isPort ? 0.78 : 0.84, focusFactor);
            hubDim = lerp(1, 0.88, focusFactor);
          }
        }
        const hIn = E.outBack(prog(lt, 0.05, 0.58), 1.2);
        s.hubEl.style.opacity = clamp(hIn * 2.2 * hubDim).toFixed(3);
        s.hubEl.style.transform = `translate3d(calc(-50% + ${hubX.toFixed(1)}px), calc(-50% + ${hubY.toFixed(1)}px), 0) scale(${(lerp(0.68, 1, hIn) * hubScale).toFixed(4)})`;
      }

      /* 逐张更新 3D 轨道卡片 */
      s.cards.forEach((c, i) => {
        const cIn = E.outExpo(prog(lt, 0.06 + i * 0.055, 0.52));
        const theta = (i / n) * Math.PI * 2 + lt * speed + steer;
        const cosT = Math.cos(theta);
        const sinT = Math.sin(theta);

        const radiusScale = lerp(0.55, 1, cIn);
        const ox = orbitCx + cosT * rxBase * radiusScale;
        const waveY = n <= 6 ? Math.sin(i * 2.1 + lt * 0.9) * H * 0.025 : (c.tier * tierOffset);
        const oy = orbitCy + sinT * ryBase * radiusScale + waveY;

        const depthNorm = (sinT + 1) * 0.5;
        const oScale = lerp(0.70, 0.96, depthNorm) * lerp(0.78, 1, cIn) * (activeStep && activeStep.idx !== i ? lerp(1, 0.84, focusFactor) : 1);
        const oRotY = clamp(-cosT * 24, -26, 26);
        const oBlur = lerp(1.3, 0, clamp(depthNorm * 1.6));
        const oBright = lerp(0.66, 1.0, depthNorm) * (activeStep && activeStep.idx !== i ? lerp(1, 0.76, focusFactor) : 1);

        const isMain = !!(activeStep && activeStep.idx === i && focusFactor > 0.001);
        const kF = isMain ? focusFactor : 0;

        const px = lerp(ox, fx, kF);
        const py = lerp(oy, fy, kF);
        const sc = lerp(oScale, focusScale, kF);
        const ryDeg = lerp(oRotY, 0, kF);
        const blur = lerp(oBlur, 0, kF);
        const bright = lerp(oBright, 1.05, kF);

        let z = 30;
        if (isMain && kF > 0.18) {
          z = 120;
        } else if (s.mode === 'hub') {
          z = sinT >= 0 ? (56 + Math.round(sinT * 24)) : (18 + Math.round((sinT + 1) * 24));
        } else {
          z = 20 + Math.round(depthNorm * 40);
        }

        c.el.style.width = cardW.toFixed(1) + 'px';
        c.el.style.height = 'auto';
        c.el.style.minHeight = cardH.toFixed(1) + 'px';
        c.el.style.zIndex = String(z);
        c.el.classList.toggle('is-focus', isMain && kF > 0.45);
        c.el.style.opacity = clamp(cIn * 2.5 * lerp(0.84, 1, depthNorm) + kF * 0.4).toFixed(3);
        c.el.style.transform = `translate3d(calc(-50% + ${px.toFixed(1)}px), calc(-50% + ${py.toFixed(1)}px), 0) rotateY(${ryDeg.toFixed(2)}deg) scale(${sc.toFixed(4)})`;
        c.el.style.filter = (blur > 0.15 ? `blur(${blur.toFixed(2)}px) ` : '') + `brightness(${bright.toFixed(3)})`;

        if (c.hlBox) {
          const hq = isMain ? clamp((kF - 0.55) / 0.35) : 0;
          c.hlBox.style.opacity = hq.toFixed(3);
          c.hlBox.style.transform = `scale(${lerp(1.12, 1, hq).toFixed(3)})`;
        }
      });

      /* 更新抽卡联动大字 + 金色粒子消散 */
      if (s.heading) {
        if (activeStep && (focusFactor > 0.02 || dissolveFactor > 0.01)) {
          s.heading.txt.textContent = activeStep.title;

          const cardTopPx = H * 0.52 + fy - fH * 0.5;
          const topY = Math.max(H * 0.03, cardTopPx - H * (isPort ? 0.12 : 0.155));
          s.heading.wrap.style.top = topY.toFixed(1) + 'px';

          if (isPort || s.focusSide === 'center') {
            s.heading.wrap.style.left = '50%';
            s.heading.wrap.style.right = 'auto';
            s.heading.wrap.style.alignItems = 'center';
            s.heading.wrap.style.transform = `translate3d(-50%, ${lerp(14, 0, clamp(focusFactor * 1.4)).toFixed(1)}px, 0)`;
          } else if (s.focusSide === 'left') {
            s.heading.wrap.style.left = (W * 0.035).toFixed(1) + 'px';
            s.heading.wrap.style.right = 'auto';
            s.heading.wrap.style.alignItems = 'flex-start';
            s.heading.wrap.style.transform = `translate3d(0, ${lerp(14, 0, clamp(focusFactor * 1.4)).toFixed(1)}px, 0)`;
          } else {
            s.heading.wrap.style.left = 'auto';
            s.heading.wrap.style.right = (W * 0.035).toFixed(1) + 'px';
            s.heading.wrap.style.alignItems = 'flex-end';
            s.heading.wrap.style.transform = `translate3d(0, ${lerp(14, 0, clamp(focusFactor * 1.4)).toFixed(1)}px, 0)`;
          }

          const titleAlpha = clamp(focusFactor * 1.8) * (1 - dissolveFactor * 0.92);
          s.heading.wrap.style.opacity = titleAlpha.toFixed(3);
          s.heading.txt.style.filter = dissolveFactor > 0.05 ? `blur(${(dissolveFactor * 3.5).toFixed(2)}px)` : 'none';

          s.heading.sparks.forEach(sp => {
            const pq = clamp((dissolveFactor - sp.delay * 0.5) / 0.65);
            if (pq <= 0 || dissolveFactor <= 0.01) {
              sp.el.style.opacity = '0';
              return;
            }
            const a = Math.sin(pq * Math.PI);
            sp.el.style.opacity = a.toFixed(3);
            sp.el.style.transform = `translate3d(${(sp.vx * pq).toFixed(1)}px, ${(sp.vy * pq).toFixed(1)}px, 0) scale(${lerp(1.1, 0.25, pq).toFixed(3)})`;
          });
        } else {
          s.heading.wrap.style.opacity = '0';
          s.heading.sparks.forEach(sp => { sp.el.style.opacity = '0'; });
        }
      }
    },

    sfx(p) {
      const items = Array.isArray(p.items) ? p.items.slice(0, 12) : [];
      const sched = buildSchedule(items.map((it, i) => (typeof it === 'string' ? { title: it } : (it || {}))));
      const out = [{ at: 0.06, kind: 'swoosh-in', gain: 0.42 }];
      sched.forEach(st => {
        out.push({ at: Math.max(0, st.at - 0.05), kind: 'whoosh-soft', gain: 0.45 });
        out.push({ at: st.at + 0.14, kind: 'pop-soft', gain: 0.36 });
      });
      return out;
    },
  };
})();
