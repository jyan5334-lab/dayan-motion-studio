(function () {
  'use strict';
  const DMS = window.DMS, C = DMS.components, E = DMS.ease, lerp = DMS.lerp, prog = DMS.prog, clamp = DMS.clamp;
  C['fx-quota-triple-ui'] = {
    enter: 'rise',
    build(e, p) {
      e.classList.add('fx-qtu');
      const tiers = [
        { name: 'ChatGPT Plus', price: '$20 / mo · 价格不变' },
        { name: 'ChatGPT Pro', price: '$200 / mo · 价格不变' },
        { name: 'ChatGPT Business', price: '$25 / seat · 价格不变' },
      ];
      e.innerHTML = `
        <div class="fx-qtu-hd">
          <div class="fx-qtu-ttl">GPT-6.3 ASTRA · 订阅额度面板</div>
          <div class="fx-qtu-tag">3× QUOTA BOOST</div>
        </div>
        <div class="fx-qtu-list">
          ${tiers.map(t => `
            <div class="fx-qtu-row">
              <div class="fx-qtu-top">
                <span class="fx-qtu-name">${t.name}</span>
                <div class="fx-qtu-meta">
                  <span class="fx-qtu-price">${t.price}</span>
                  <span class="fx-qtu-mul">1.0×</span>
                </div>
              </div>
              <div class="fx-qtu-track"><div class="fx-qtu-base"></div><div class="fx-qtu-fill"></div></div>
            </div>
          `).join('')}
        </div>
        <div class="fx-qtu-ft">
          <b>全线可用算力翻至 3 倍 · 订阅价格 0 涨幅</b>
          <div class="fx-qtu-lock">🔒 加量不加价</div>
        </div>
      `;
      return {
        fills: [...e.querySelectorAll('.fx-qtu-fill')],
        muls: [...e.querySelectorAll('.fx-qtu-mul')],
        ft: e.querySelector('.fx-qtu-ft'),
        lock: e.querySelector('.fx-qtu-lock'),
      };
    },
    update(e, lt, p, s) {
      const surgeAt = p.surgeAt != null ? p.surgeAt : 0.9;
      const lockAt = p.lockAt != null ? p.lockAt : 2.8;
      s.fills.forEach((f, i) => {
        const q = E.outExpo(prog(lt, surgeAt + i * 0.28, 1.1));
        const w = lerp(33.3, 100.0, q);
        const mul = lerp(1.0, 3.0, q);
        f.style.width = w.toFixed(1) + '%';
        s.muls[i].textContent = mul.toFixed(1) + '×';
      });
      const lq = E.outBack(prog(lt, lockAt, 0.45));
      s.ft.style.opacity = clamp(prog(lt, lockAt - 0.1, 0.35)).toFixed(3);
      s.lock.style.transform = `scale(${lerp(0.8, 1.0, lq).toFixed(3)})`;
    },
    sfx(p) {
      const sa = p.surgeAt != null ? p.surgeAt : 0.9;
      const la = p.lockAt != null ? p.lockAt : 2.8;
      return [{ at: sa, kind: 'roll', dur: 1.0, gain: 0.45 }, { at: la, kind: 'tick-ok', gain: 0.75 }];
    }
  };
})();
