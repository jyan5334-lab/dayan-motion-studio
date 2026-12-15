(function () {
  'use strict';
  const DMS = window.DMS, C = DMS.components, E = DMS.ease, lerp = DMS.lerp, prog = DMS.prog, clamp = DMS.clamp;
  C['fx-agent-stuck-vs-loop'] = {
    enter: 'rise',
    build(e, p) {
      e.classList.add('fx-astk');
      e.innerHTML = `
        <div class="fx-astk-hd">
          <div class="fx-astk-ttl">LEGACY AI WORKSPACE · 复杂长任务</div>
          <div class="fx-astk-st">RUNNING 14%</div>
        </div>
        <div class="fx-astk-steps">
          <div class="fx-astk-row ok"><b>STEP 01 · 读取需求并拆解目录</b><span>✓ DONE</span></div>
          <div class="fx-astk-row ok"><b>STEP 02 · 写入前两段基础代码</b><span>✓ DONE</span></div>
          <div class="fx-astk-row fail"><b>STEP 03 · 遇到上下文断层 · 自动停摆</b><span>✗ STALLED</span></div>
        </div>
        <div class="fx-astk-bar"><div class="fx-astk-fill"></div></div>
        <div class="fx-astk-prompt">
          <b>⚠ 已停止生成：卡在原地等你继续催…</b>
          <div class="fx-astk-btn">点击“继续” ↵</div>
        </div>
      `;
      return {
        st: e.querySelector('.fx-astk-st'),
        rows: [...e.querySelectorAll('.fx-astk-row')],
        fill: e.querySelector('.fx-astk-fill'),
        prompt: e.querySelector('.fx-astk-prompt'),
        btn: e.querySelector('.fx-astk-btn'),
      };
    },
    update(e, lt, p, s) {
      const stallAt = p.stallAt != null ? p.stallAt : 3.4;
      const times = [0.25, 1.45, stallAt];
      s.rows.forEach((r, i) => {
        const q = E.outCubic(prog(lt, times[i], 0.45));
        r.style.opacity = q.toFixed(3);
        r.style.transform = `translateY(${lerp(14, 0, q).toFixed(1)}px)`;
      });
      const pct = lt < stallAt ? lerp(4, 28, E.outCubic(prog(lt, 0.2, stallAt - 0.2))) : 28;
      s.fill.style.width = pct.toFixed(1) + '%';
      if (lt < stallAt) {
        s.st.className = 'fx-astk-st';
        s.st.textContent = `RUNNING ${Math.round(pct)}%`;
        s.fill.className = 'fx-astk-fill';
      } else {
        s.st.className = 'fx-astk-st err';
        s.st.textContent = '⏸ 卡住 · 28%';
        s.fill.className = 'fx-astk-fill err';
      }
      const pq = E.outBack(prog(lt, stallAt + 0.35, 0.45));
      s.prompt.style.opacity = clamp(prog(lt, stallAt + 0.35, 0.25)).toFixed(3);
      s.prompt.style.transform = `scale(${lerp(0.92, 1.0, pq).toFixed(3)})`;
      if (lt > stallAt + 0.8) {
        const pulse = 1 + 0.05 * Math.sin((lt - stallAt) * 6.5);
        s.btn.style.transform = `scale(${pulse.toFixed(3)})`;
      }
    },
    sfx(p) {
      const st = p.stallAt != null ? p.stallAt : 3.4;
      return [{ at: 0.25, kind: 'pop-soft', gain: 0.4 }, { at: 1.45, kind: 'pop-soft', gain: 0.4 }, { at: st, kind: 'stamp', gain: 0.75 }];
    }
  };
})();
