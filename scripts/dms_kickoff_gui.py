#!/usr/bin/env python3
"""大琰DAYAN Motion Studio — 本地交互式开工规格弹窗（dms.py kickoff --gui）
专治 Codex Default 模式及无原生提问弹窗宿主：零额外依赖（Python 内置 tkinter），
5 步暗黑卡片式点选 + 每项末位支持自定义输入 + 样张预览，确认后输出结构化 JSON 给 Agent 直接开剪。
"""
import json
import os
import subprocess
import sys
from pathlib import Path

try:
    import tkinter as tk
    from tkinter import ttk, messagebox
except Exception as exc:  # pragma: no cover
    tk = None
    _TK_ERR = exc
else:
    _TK_ERR = None

ROOT = Path(__file__).resolve().parent.parent

BG = "#0F1118"
CARD = "#171B26"
CARD_HOVER = "#1F2536"
BORDER = "#2B3245"
FG = "#F4F6FA"
MUTED = "#94A3B8"
ACCENT = "#FBBF24"
ACCENT_DARK = "#1A1204"
CYAN = "#38BDF8"
GREEN = "#34D399"
INPUT_BG = "#0B0D13"

CANVAS_MAP = {
    ("16:9", "720P"): (1280, 720), ("16:9", "1080P"): (1920, 1080), ("16:9", "2K"): (2560, 1440), ("16:9", "4K"): (3840, 2160),
    ("4:3", "720P"): (960, 720),   ("4:3", "1080P"): (1440, 1080),  ("4:3", "2K"): (1920, 1440),  ("4:3", "4K"): (2880, 2160),
    ("9:16", "720P"): (720, 1280), ("9:16", "1080P"): (1080, 1920), ("9:16", "2K"): (1440, 2560), ("9:16", "4K"): (2160, 3840),
    ("3:4", "720P"): (720, 960),   ("3:4", "1080P"): (1080, 1440),  ("3:4", "2K"): (1440, 1920),  ("3:4", "4K"): (2160, 2880),
}


def _open_file(path: Path):
    if not path.exists():
        return
    try:
        if sys.platform == "win32":
            os.startfile(str(path))
        elif sys.platform == "darwin":
            subprocess.Popen(["open", str(path)])
        else:
            subprocess.Popen(["xdg-open", str(path)])
    except Exception:
        pass


def _enable_hidpi():
    if sys.platform == "win32":
        try:
            import ctypes
            ctypes.windll.shcore.SetProcessDpiAwareness(1)
        except Exception:
            pass


class RadioCardGroup(tk.Frame):
    """单选卡片组：内置多个选项 + 末位「自定义输入」文本框，点击任意项即高亮。"""

    def __init__(self, parent, title, options, default_val=None, allow_custom=True, custom_placeholder="输入自定义内容…"):
        super().__init__(parent, bg=CARD, highlightbackground=BORDER, highlightthickness=1)
        self.options = options  # list of (value, label)
        self.allow_custom = allow_custom
        self.var = tk.StringVar(value=default_val if default_val is not None else options[0][0])
        self.custom_var = tk.StringVar(value="")
        self._btns = {}

        tk.Label(self, text=title, bg=CARD, fg=CYAN, font=("Microsoft YaHei UI", 10, "bold"), anchor="w").pack(
            fill="x", padx=14, pady=(10, 6)
        )

        grid = tk.Frame(self, bg=CARD)
        grid.pack(fill="x", padx=12, pady=(0, 8))

        all_opts = list(options)
        if allow_custom:
            all_opts.append(("__custom__", "自定义输入"))

        cols = 2 if len(all_opts) <= 4 else 3
        for idx, (val, label) in enumerate(all_opts):
            r, c = divmod(idx, cols)
            btn = tk.Button(
                grid, text=label, relief="flat", cursor="hand2",
                font=("Microsoft YaHei UI", 9, "bold"), padx=10, pady=7,
                command=lambda v=val: self._select(v)
            )
            btn.grid(row=r, column=c, sticky="ew", padx=4, pady=4)
            grid.columnconfigure(c, weight=1)
            self._btns[val] = btn

        self._custom_wrap = tk.Frame(self, bg=CARD)
        if allow_custom:
            tk.Label(self._custom_wrap, text="自定义内容：", bg=CARD, fg=MUTED, font=("Microsoft YaHei UI", 9)).pack(side="left", padx=(14, 6))
            self.custom_entry = tk.Entry(
                self._custom_wrap, textvariable=self.custom_var, bg=INPUT_BG, fg=FG,
                insertbackground=ACCENT, relief="flat", font=("Microsoft YaHei UI", 9),
                highlightbackground=ACCENT, highlightthickness=1
            )
            self.custom_entry.pack(side="left", fill="x", expand=True, padx=(0, 14), ipady=4)
            self._custom_placeholder = custom_placeholder

        self._refresh()

    def _select(self, val):
        self.var.set(val)
        self._refresh()
        if val == "__custom__" and self.allow_custom:
            self.custom_entry.focus_set()

    def _refresh(self):
        cur = self.var.get()
        for val, btn in self._btns.items():
            if val == cur:
                btn.configure(bg=ACCENT, fg=ACCENT_DARK, activebackground=ACCENT, activeforeground=ACCENT_DARK)
            else:
                btn.configure(bg=CARD_HOVER, fg=FG, activebackground="#2A3248", activeforeground=FG)
        if self.allow_custom:
            if cur == "__custom__":
                self._custom_wrap.pack(fill="x", pady=(0, 10))
            else:
                self._custom_wrap.pack_forget()

    def get_value(self):
        v = self.var.get()
        if v == "__custom__":
            txt = self.custom_var.get().strip()
            return txt if txt else self.options[0][0]
        return v


def run_kickoff_gui(last_brand=None, out_path=None, test_headless=False):
    if tk is None:
        raise RuntimeError(f"当前 Python 环境缺少 tkinter，无法打开本地弹窗：{_TK_ERR}")
    _enable_hidpi()

    root = tk.Tk()
    root.title("大琰DAYAN Motion Studio · 开工规格确认（v1.19.0）")
    root.configure(bg=BG)
    root.geometry("780x730")
    root.minsize(700, 620)
    try:
        root.attributes("-topmost", True)
        root.after(250, lambda: root.attributes("-topmost", False))
    except Exception:
        pass

    result = {"cancelled": True}
    step_idx = [0]

    # Top header
    hdr = tk.Frame(root, bg=BG)
    hdr.pack(fill="x", padx=22, pady=(16, 8))
    tk.Label(hdr, text="大琰DAYAN Motion Studio · 新作品规格确认", bg=BG, fg=FG, font=("Microsoft YaHei UI", 14, "bold")).pack(side="left")
    step_lbl = tk.Label(hdr, text="第 1 / 5 步", bg=BG, fg=ACCENT, font=("Microsoft YaHei UI", 11, "bold"))
    step_lbl.pack(side="right")

    sub_lbl = tk.Label(root, text="点击卡片即可快速选择，每项末位均支持「自定义输入」", bg=BG, fg=MUTED, font=("Microsoft YaHei UI", 9), anchor="w")
    sub_lbl.pack(fill="x", padx=22, pady=(0, 10))

    # Content container (scrollable canvas for safety on smaller screens)
    container = tk.Frame(root, bg=BG)
    container.pack(fill="both", expand=True, padx=22, pady=(0, 8))

    pages = [tk.Frame(container, bg=BG) for _ in range(5)]

    # ---------------- Page 0: 第 1 步 · 视频核心规格 ----------------
    p0 = pages[0]
    g_aspect = RadioCardGroup(p0, "1. 画幅比例", [
        ("4:3", "横屏 4:3（推荐）"), ("16:9", "横屏 16:9"), ("9:16", "竖屏 9:16"), ("3:4", "竖屏 3:4")
    ], default_val="4:3")
    g_aspect.pack(fill="x", pady=5)

    g_res = RadioCardGroup(p0, "2. 分辨率", [
        ("1080P", "1080P（默认）"), ("2K", "2K"), ("4K", "4K"), ("720P", "720P")
    ], default_val="1080P")
    g_res.pack(fill="x", pady=5)

    g_fps = RadioCardGroup(p0, "3. 帧率", [
        ("60", "60 fps（默认）"), ("30", "30 fps"), ("25", "25 fps"), ("24", "24 fps")
    ], default_val="60")
    g_fps.pack(fill="x", pady=5)

    g_sub = RadioCardGroup(p0, "4. 字幕语言", [
        ("zh-en", "中英双语（上中下英）"), ("zh", "纯中文（默认）"), ("none", "不要字幕")
    ], default_val="zh-en")
    g_sub.pack(fill="x", pady=5)

    g_pres = RadioCardGroup(p0, "5. 正片有没有真人出镜", [
        ("yes", "有真人出镜（默认）"), ("no", "无真人纯口播 / 纯录屏")
    ], default_val="yes")
    g_pres.pack(fill="x", pady=5)

    # ---------------- Page 1: 第 2 步 · 文字墙品牌 ----------------
    p1 = pages[1]
    wall_opts = []
    default_wall = "none"
    if last_brand and isinstance(last_brand.get("wall"), list) and len(last_brand["wall"]) >= 2:
        w0, w1 = last_brand["wall"][0], last_brand["wall"][1]
        wall_opts.append(("last", f"沿用上次：{w0} / {w1}"))
        default_wall = "last"
    wall_opts.append(("none", "先不用（中性占位 MOTION · STUDIO）"))
    wall_opts.append(("new", "输入新的品牌（下方填写主副行）"))
    g_wall = RadioCardGroup(p1, "6. 背景文字墙品牌", wall_opts, default_val=default_wall, allow_custom=False)
    g_wall.pack(fill="x", pady=6)

    brand_box = tk.Frame(p1, bg=CARD, highlightbackground=BORDER, highlightthickness=1)
    brand_box.pack(fill="x", pady=8)
    tk.Label(brand_box, text="自定义品牌主行 / 副行（选「输入新的品牌」时生效）", bg=CARD, fg=CYAN, font=("Microsoft YaHei UI", 10, "bold"), anchor="w").pack(fill="x", padx=14, pady=(10, 6))
    r1 = tk.Frame(brand_box, bg=CARD); r1.pack(fill="x", padx=14, pady=4)
    tk.Label(r1, text="主行（品牌名）：", width=16, anchor="w", bg=CARD, fg=FG, font=("Microsoft YaHei UI", 9)).pack(side="left")
    wall_main_var = tk.StringVar(value=last_brand["wall"][0] if (last_brand and last_brand.get("wall")) else "大琰DAYAN-AI")
    tk.Entry(r1, textvariable=wall_main_var, bg=INPUT_BG, fg=FG, insertbackground=ACCENT, relief="flat", font=("Microsoft YaHei UI", 10), highlightbackground=BORDER, highlightthickness=1).pack(side="left", fill="x", expand=True, ipady=4)
    r2 = tk.Frame(brand_box, bg=CARD); r2.pack(fill="x", padx=14, pady=(4, 12))
    tk.Label(r2, text="副行（英文/口号）：", width=16, anchor="w", bg=CARD, fg=FG, font=("Microsoft YaHei UI", 9)).pack(side="left")
    wall_sub_var = tk.StringVar(value=last_brand["wall"][1] if (last_brand and last_brand.get("wall") and len(last_brand["wall"]) > 1) else "DAYAN · AI STUDIO")
    tk.Entry(r2, textvariable=wall_sub_var, bg=INPUT_BG, fg=FG, insertbackground=ACCENT, relief="flat", font=("Microsoft YaHei UI", 10), highlightbackground=BORDER, highlightthickness=1).pack(side="left", fill="x", expand=True, ipady=4)

    wall_img = ROOT / "assets" / "文字墙示例.jpg"
    tk.Button(
        p1, text="👁 查看「什么是文字墙」示例图", bg=CARD_HOVER, fg=ACCENT, relief="flat", cursor="hand2",
        font=("Microsoft YaHei UI", 9, "bold"), padx=12, pady=8, command=lambda: _open_file(wall_img)
    ).pack(anchor="w", pady=6)

    # ---------------- Page 2: 第 3 步 · 要不要封面 ----------------
    p2 = pages[2]
    g_cover_on = RadioCardGroup(p2, "7. 是否随成片同时生成封面", [
        ("yes", "同时生成横竖版封面（默认推荐）"), ("no", "本次不要封面")
    ], default_val="yes")
    g_cover_on.pack(fill="x", pady=8)

    # ---------------- Page 3: 第 4 步 · 封面怎么做 ----------------
    p3 = pages[3]
    g_cover_mode = RadioCardGroup(p3, "8. 封面生成方式（cover.mode · 均出横版 + 竖版）", [
        ("ai-gen", "【主力】AI 定制生图（锁脸·同选题统一穿搭/新动作·Logo环绕/极简）"),
        ("custom", "【备用】内置免额度极简版（0额度·固定人物放大衬底·去文字墙）"),
        ("template", "内置 3 套模板（A 手账 / B 科技 / C 电影）"),
        ("both", "两种都出（AI 定制或免额度极简 + 模板）"),
        ("ref_new", "我发一张新参考封面图")
    ], default_val="ai-gen")
    g_cover_mode.pack(fill="x", pady=4)

    ai_box = tk.Frame(p3, bg=CARD, highlightbackground=BORDER, highlightthickness=1)
    ai_box.pack(fill="x", pady=4)
    tk.Label(ai_box, text="AI 定制生图可选参数（留空则由 AI 根据口播自由发挥，横竖同穿搭）", bg=CARD, fg=CYAN, font=("Microsoft YaHei UI", 9, "bold"), anchor="w").pack(fill="x", padx=12, pady=(6, 4))
    g_ai_pos = RadioCardGroup(ai_box, "人物位置（person_pos）", [
        ("auto", "AI 自适应"), ("right", "靠右"), ("left", "靠左"), ("center", "居中")
    ], default_val="auto", allow_custom=False)
    g_ai_pos.pack(fill="x", padx=8, pady=2)

    ai_person_var = tk.StringVar(value="")
    ai_title_var = tk.StringVar(value="")
    ai_visual_var = tk.StringVar(value="")
    for lbl_txt, var in [
        ("人物动作/服装：", ai_person_var),
        ("标题/副标要求：", ai_title_var),
        ("视觉元素/卡片：", ai_visual_var),
    ]:
        row = tk.Frame(ai_box, bg=CARD)
        row.pack(fill="x", padx=12, pady=2)
        tk.Label(row, text=lbl_txt, width=15, anchor="w", bg=CARD, fg=FG, font=("Microsoft YaHei UI", 9)).pack(side="left")
        tk.Entry(row, textvariable=var, bg=INPUT_BG, fg=FG, insertbackground=ACCENT, relief="flat", font=("Microsoft YaHei UI", 9), highlightbackground=BORDER, highlightthickness=1).pack(side="left", fill="x", expand=True, ipady=3)
    tk.Frame(ai_box, bg=CARD, height=4).pack()

    g_cover_tpl = RadioCardGroup(p3, "若选模板：选择模板风格", [
        ("ABC", "A/B/C 三种都出"), ("A", "A 手账贴纸"), ("B", "B 科技海报"), ("C", "C 电影海报")
    ], default_val="ABC")
    g_cover_tpl.pack(fill="x", pady=4)

    cover_img = ROOT / "assets" / "cover" / "风格样张.jpg"
    tk.Button(
        p3, text="👁 查看封面风格样张", bg=CARD_HOVER, fg=ACCENT, relief="flat", cursor="hand2",
        font=("Microsoft YaHei UI", 9, "bold"), padx=12, pady=6, command=lambda: _open_file(cover_img)
    ).pack(anchor="w", pady=4)

    # ---------------- Page 4: 第 5 步 · 封面人物 ----------------
    p4 = pages[4]
    g_cover_person = RadioCardGroup(p4, "9. 封面有没有人物", [
        ("yes", "有人物（推荐）"), ("no", "无人物（纯文字 + 语义背景）")
    ], default_val="yes")
    g_cover_person.pack(fill="x", pady=8)

    g_cover_src = RadioCardGroup(p4, "10. 若有人物：人物图来源（AI 版作锁脸底图；免额度版原图抠像）", [
        ("library_auto", "工作库人物资产 · AI 自动挑最清晰/契合照（推荐）"),
        ("library_pick", "工作库人物资产 · 我自己挑编号"),
        ("user_new", "我自己发新人物图"),
        ("video_frame", "从正片视频自动抽帧")
    ], default_val="library_auto")
    g_cover_src.pack(fill="x", pady=8)

    # Bottom navigation bar
    nav = tk.Frame(root, bg=BG)
    nav.pack(fill="x", padx=22, pady=(6, 18))

    def show_page(idx):
        for p in pages:
            p.pack_forget()
        pages[idx].pack(fill="both", expand=True)
        step_idx[0] = idx
        step_lbl.configure(text=f"第 {idx + 1} / 5 步")
        btn_prev.configure(state="normal" if idx > 0 else "disabled")
        if idx == 4 or (idx == 2 and g_cover_on.get_value() == "no"):
            btn_next.configure(text="✓ 确认并开始剪辑", bg=GREEN, fg=ACCENT_DARK)
        else:
            btn_next.configure(text="下一步 →", bg=ACCENT, fg=ACCENT_DARK)

    def collect_and_finish():
        aspect = g_aspect.get_value()
        res = g_res.get_value()
        w, h = CANVAS_MAP.get((aspect, res), (1440, 1080))
        wall_mode = g_wall.get_value()
        if wall_mode == "last" and last_brand and last_brand.get("wall"):
            wall = list(last_brand["wall"][:2])
        elif wall_mode == "new":
            wall = [wall_main_var.get().strip() or "大琰DAYAN-AI", wall_sub_var.get().strip() or "DAYAN · AI STUDIO"]
        else:
            wall = ["MOTION", "STUDIO"]

        cover_on = g_cover_on.get_value() != "no"
        answers = {
            "cancelled": False,
            "aspect": aspect,
            "resolution": res,
            "canvas": {"w": w, "h": h},
            "fps": int(g_fps.get_value()) if str(g_fps.get_value()).isdigit() else 60,
            "subtitles_lang": g_sub.get_value(),
            "has_presenter": g_pres.get_value() != "no",
            "wall_mode": wall_mode,
            "wall": wall,
            "cover": {
                "enabled": cover_on,
                "mode": g_cover_mode.get_value() if cover_on else "none",
                "styles": list(g_cover_tpl.get_value()) if (cover_on and g_cover_mode.get_value() in ("template", "both")) else [],
                "has_person": (g_cover_person.get_value() != "no") if cover_on else False,
                "person_source": g_cover_src.get_value() if (cover_on and g_cover_person.get_value() != "no") else "none",
                "ai_gen": {
                    "person_pos": g_ai_pos.get_value(),
                    "person_style": ai_person_var.get().strip(),
                    "title_spec": ai_title_var.get().strip(),
                    "visual_elements": ai_visual_var.get().strip(),
                } if (cover_on and g_cover_mode.get_value() in ("ai-gen", "both")) else None,
            },
        }
        result.clear()
        result.update(answers)
        root.destroy()

    def on_prev():
        if step_idx[0] > 0:
            show_page(step_idx[0] - 1)

    def on_next():
        i = step_idx[0]
        if i == 2 and g_cover_on.get_value() == "no":
            collect_and_finish()
            return
        if i < 4:
            show_page(i + 1)
        else:
            collect_and_finish()

    def on_cancel():
        result["cancelled"] = True
        root.destroy()

    btn_cancel = tk.Button(nav, text="取消", bg=CARD_HOVER, fg=MUTED, relief="flat", cursor="hand2", font=("Microsoft YaHei UI", 10), padx=16, pady=8, command=on_cancel)
    btn_cancel.pack(side="left")
    btn_prev = tk.Button(nav, text="← 上一步", bg=CARD_HOVER, fg=FG, relief="flat", cursor="hand2", font=("Microsoft YaHei UI", 10, "bold"), padx=16, pady=8, command=on_prev)
    btn_prev.pack(side="left", padx=10)
    btn_next = tk.Button(nav, text="下一步 →", bg=ACCENT, fg=ACCENT_DARK, relief="flat", cursor="hand2", font=("Microsoft YaHei UI", 10, "bold"), padx=22, pady=8, command=on_next)
    btn_next.pack(side="right")

    show_page(0)
    if test_headless:
        # 自动化回归测试：不阻塞，直接演练全部 5 页并模拟点击确认
        for idx in range(5):
            show_page(idx)
            root.update_idletasks()
        collect_and_finish()
    else:
        root.mainloop()

    if out_path and not result.get("cancelled"):
        Path(out_path).parent.mkdir(parents=True, exist_ok=True)
        Path(out_path).write_text(json.dumps(result, ensure_ascii=False, indent=2), encoding="utf-8")
    return result


if __name__ == "__main__":
    import argparse
    ap = argparse.ArgumentParser(description="大琰DAYAN Motion Studio 开工规格交互弹窗")
    ap.add_argument("--out", help="保存 JSON 路径")
    ap.add_argument("--test-headless", action="store_true", help="无阻塞自检模式")
    ns = ap.parse_args()
    res = run_kickoff_gui(out_path=ns.out, test_headless=ns.test_headless)
    print("=== KICKOFF_ANSWERS_JSON ===")
    print(json.dumps(res, ensure_ascii=False, indent=2))
    sys.exit(0 if not res.get("cancelled") else 2)
