/* 跨文档交叉对账激光连线（fx-cross-audit-radar）
   严格纯时间函数，零 Math.random，零 CSS transition */
(function () {
  'use strict';
  const DMS = window.DMS, C = DMS.components, E = DMS.ease, lerp = DMS.lerp, prog = DMS.prog, clamp = DMS.clamp, el = DMS.el, esc = DMS.esc;

  C['fx-cross-audit-radar'] = {
    enter: 'none',
    build(e, p) {
      e.classList.add('fx-car');
      const imgSrc = p.img || 'media/sim_amount_screenshot.png';
      const wrap = el('div', 'car-wrap', `
        <div class="car-hd">
          <div class="car-htit"><span class="car-dot"></span><span>${esc(p.title || 'AI 证据闭环引擎 · 跨文件交叉对账')}</span></div>
          <div class="car-cnt">扫描中…</div>
        </div>
        <div class="car-grid">
          <div class="car-doc d1">
            <div class="car-dbar word"><span>W 周报与备忘.docx</span><span>文件 1</span></div>
            <div class="car-dbody">
              <div class="car-blk b1a">
                <div class="car-blab">随手记 · 年底管户</div>
                <div class="car-bval">印象约 490 多户</div>
                <div class="car-bsub">口径来源：个人随手备忘</div>
              </div>
              <div class="car-blk b1b">
                <div class="car-blab">Q1 周报 · 专项立项</div>
                <div class="car-bval">启动出口退税专项</div>
                <div class="car-bsub">立项时间：2026 年 2 月</div>
              </div>
              <div class="car-dfoot">已解析：14 份年度 Word 周报 + 随手记备忘</div>
            </div>
          </div>
          <div class="car-doc d2">
            <div class="car-dbar xlsx"><span>X 核算统计表.xlsx</span><span>文件 2</span></div>
            <div class="car-dbody">
              <div class="car-blk b2a">
                <div class="car-blab">ERP 实数 · Q4 统计</div>
                <div class="car-bval">在册实数 516 户</div>
                <div class="car-bsub">小规模 374 + 一般纳税人 142</div>
              </div>
              <div class="car-blk b2b">
                <div class="car-blab">Q2–Q4 退税追踪表</div>
                <div class="car-bval">— 全年无下文</div>
                <div class="car-bsub">连续 3 季度零进度记录</div>
              </div>
              <div class="car-dfoot">已交叉校验：10 份 Excel 台账 · 4 个工作表</div>
            </div>
          </div>
          <div class="car-doc d3 dk">
            <div class="car-dbar erp"><span>PNG 财务后台打码截图</span><span>文件 3</span></div>
            <div class="car-erp-img">
              <img src="${esc(imgSrc)}">
              <div class="car-lock"><div class="car-lock-tag">⚠ 金额打码 · 严禁脑补</div></div>
            </div>
          </div>
          <div class="car-beam"></div>
          <svg class="car-svg" viewBox="0 0 1000 540" preserveAspectRatio="none">
            <path class="car-wire w1" d="M 275 150 C 315 100, 355 100, 395 150" stroke="#EF4444" pathLength="100" stroke-dasharray="100" stroke-dashoffset="100"/>
            <circle class="c1a" cx="275" cy="150" r="8" fill="#EF4444"/>
            <circle class="c1b" cx="395" cy="150" r="8" fill="#EF4444"/>
            <path class="car-wire w2" d="M 275 335 C 315 390, 355 390, 395 335" stroke="#F59E0B" pathLength="100" stroke-dasharray="100" stroke-dashoffset="100"/>
            <circle class="c2a" cx="275" cy="335" r="8" fill="#F59E0B"/>
            <circle class="c2b" cx="395" cy="335" r="8" fill="#F59E0B"/>
          </svg>
          <div class="car-pill p1">≠ 两表打架：490 vs 516</div>
          <div class="car-pill p2">⚠ 立项断尾 · 全年无下文</div>
        </div>
      `, e);

      return {
        cnt: wrap.querySelector('.car-cnt'),
        docs: [...wrap.querySelectorAll('.car-doc')],
        beam: wrap.querySelector('.car-beam'),
        b1a: wrap.querySelector('.b1a'), b2a: wrap.querySelector('.b2a'),
        b1b: wrap.querySelector('.b1b'), b2b: wrap.querySelector('.b2b'),
        w1: wrap.querySelector('.w1'), c1a: wrap.querySelector('.c1a'), c1b: wrap.querySelector('.c1b'),
        w2: wrap.querySelector('.w2'), c2a: wrap.querySelector('.c2a'), c2b: wrap.querySelector('.c2b'),
        p1: wrap.querySelector('.p1'), p2: wrap.querySelector('.p2'),
        erpImg: wrap.querySelector('.car-erp-img img'),
        lock: wrap.querySelector('.car-lock'),
      };
    },

    update(e, lt, p, s) {
      const scanAt = p.scanAt == null ? 0.8 : Number(p.scanAt);
      const scanDur = p.scanDur == null ? 3.2 : Number(p.scanDur);
      const cAt = p.conflictAt == null ? 5.6 : Number(p.conflictAt);
      const dAt = p.dropAt == null ? 7.4 : Number(p.dropAt);
      const rAt = p.redactAt == null ? 9.4 : Number(p.redactAt);

      // 3 份文档依次滑入
      s.docs.forEach((d, i) => {
        const k = E.outExpo(prog(lt, i * 0.16, 0.52));
        d.style.opacity = clamp(k * 2.5).toFixed(3);
        d.style.transform = `translateY(${lerp(28, 0, k).toFixed(1)}px)`;
      });

      // 青色激光横扫
      const sk = prog(lt, scanAt, scanDur);
      if (sk > 0 && sk < 1) {
        s.beam.style.opacity = String(Math.sin(Math.PI * sk).toFixed(3));
        s.beam.style.left = (sk * 100).toFixed(2) + '%';
      } else {
        s.beam.style.opacity = '0';
      }

      // 漏洞 1：两表数字打架（红线连起 490 vs 516）
      const k1 = E.inOutCubic(prog(lt, cAt, 0.55));
      s.b1a.classList.toggle('hit', k1 > 0.2);
      s.b2a.classList.toggle('hit', k1 > 0.5);
      s.w1.style.strokeDashoffset = ((1 - k1) * 100).toFixed(2);
      s.c1a.style.opacity = k1 > 0.05 ? '1' : '0';
      s.c1b.style.opacity = k1 > 0.85 ? '1' : '0';
      const p1k = E.outBack(prog(lt, cAt + 0.35, 0.38), 1.4);
      s.p1.style.opacity = clamp(p1k * 3).toFixed(3);
      s.p1.style.transform = `translate(-50%, -50%) scale(${lerp(0.6, 1, p1k).toFixed(4)})`;

      // 漏洞 2：Q1 立项全年无下文
      const k2 = E.inOutCubic(prog(lt, dAt, 0.55));
      s.b1b.classList.toggle('warn', k2 > 0.2);
      s.b2b.classList.toggle('warn', k2 > 0.5);
      s.w2.style.strokeDashoffset = ((1 - k2) * 100).toFixed(2);
      s.c2a.style.opacity = k2 > 0.05 ? '1' : '0';
      s.c2b.style.opacity = k2 > 0.85 ? '1' : '0';
      const p2k = E.outBack(prog(lt, dAt + 0.35, 0.38), 1.4);
      s.p2.style.opacity = clamp(p2k * 3).toFixed(3);
      s.p2.style.transform = `translate(-50%, -50%) scale(${lerp(0.6, 1, p2k).toFixed(4)})`;

      // 漏洞 3：财务后台马赛克金额放大 + 红框锁定
      const rk = E.inOutCubic(prog(lt, rAt, 0.65));
      s.erpImg.style.transform = `scale(${lerp(1.0, 2.35, rk).toFixed(4)})`;
      const lk = E.outBack(prog(lt, rAt + 0.45, 0.38), 1.35);
      s.lock.style.opacity = clamp(lk * 3).toFixed(3);
      s.lock.style.transform = `scale(${lerp(1.18, 1.0, lk).toFixed(4)})`;

      // 顶栏实时漏洞计数
      const hits = (lt >= cAt + 0.3 ? 1 : 0) + (lt >= dAt + 0.3 ? 1 : 0) + (lt >= rAt + 0.4 ? 1 : 0);
      s.cnt.textContent = hits === 0 ? '交叉对账激光扫描中…' : `已揪出 ${hits} 处证据缺口 · 全部标黄`;
    },

    sfx(p) {
      const scanAt = p.scanAt == null ? 0.8 : Number(p.scanAt);
      const cAt = p.conflictAt == null ? 5.6 : Number(p.conflictAt);
      const dAt = p.dropAt == null ? 7.4 : Number(p.dropAt);
      const rAt = p.redactAt == null ? 9.4 : Number(p.redactAt);
      return [
        { at: scanAt, kind: 'rise', dur: 1.8, gain: 0.35 },
        { at: cAt + 0.25, kind: 'pop-big', gain: 0.55 },
        { at: dAt + 0.25, kind: 'pop-big', gain: 0.55 },
        { at: rAt, kind: 'zoom-in', gain: 0.45 },
        { at: rAt + 0.45, kind: 'pop-big', gain: 0.55 },
      ];
    },
  };
})();
