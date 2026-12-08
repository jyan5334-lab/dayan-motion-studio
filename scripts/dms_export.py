#!/usr/bin/env python3
"""工程导出：把一期成片整理成可继续编辑的交付包。

deliver/
  成片.mp4                 最终成片（已烧字幕、已混音）
  画面_无字幕.mp4           纯画面（字幕可在剪辑软件里重新加）
  字幕.srt / 字幕.ass        可编辑字幕
  分轨/人声.wav 音效.wav 配乐.wav 配乐_鼓/贝斯/和声/旋律.wav
  剪辑工程_Premiere_达芬奇.xml   FCP7 XML（Premiere Pro、DaVinci Resolve、Final Cut 可导入）：
                           V1 纯画面，V2 透明动效层（导出过时），A1 人声，A2 音效，A3 配乐；每段一个标记点
  剪映草稿/<标题>_剪映草稿/    剪映专业版（5.9–11.9+ 实测兼容）原生可编辑草稿（V1 分镜切段画面 + V2 透明动效 + A1/A2/A3 分轨 + T1/T2 原生双语字幕）+ 一键导入剪映.bat
  动效层_透明.mov           只有动画元素的透明视频（dms.py overlay --codec png|prores）
  段落标记.csv              每段开始时间 + 口播开头
  HTML动画工程.zip          完整动画工程（timeline.json 改文案/时间/颜色后可重新渲染）
  剪映导入说明.txt
"""
from __future__ import annotations
import json, shutil, zipfile, os
from pathlib import Path
from xml.sax.saxutils import escape

def _frames(t, fps): return int(round(t * fps))

def fcp7_xml(name, fps, W, H, dur, video, tracks, out, media_root=None, base=None, overlay=None, markers=()):
    """FCP7 XML：V1 纯画面（+ V2 透明动效层），N 条音频轨，序列上每段一个标记点（段名 + 口播开头）"""
    tb = int(round(fps)); ntsc = 'TRUE' if abs(fps - round(fps)) > 0.01 else 'FALSE'
    N = _frames(dur, fps)
    def file_el(fid, path, kind):
        if media_root and base:  # 写成用户电脑上的路径（解压位置），导入时不用重新链接
            rel = Path(path).resolve().relative_to(Path(base).resolve()).as_posix()
            root = str(media_root).replace('\\', '/').rstrip('/')
            p = 'file:///' + (root.lstrip('/') + '/' + rel).replace(' ', '%20')
        else: p = Path(path).resolve().as_uri()
        media = (f'<media><video><samplecharacteristics><width>{W}</width><height>{H}</height></samplecharacteristics></video><audio><channelcount>2</channelcount></audio></media>' if kind == 'video'
                 else '<media><audio><samplecharacteristics><samplerate>48000</samplerate><depth>16</depth></samplecharacteristics><channelcount>2</channelcount></audio></media>')
        return f'<file id="{fid}"><name>{escape(Path(path).name)}</name><pathurl>{escape(p)}</pathurl><rate><timebase>{tb}</timebase><ntsc>{ntsc}</ntsc></rate><duration>{N}</duration>{media}</file>'
    def clip(cid, fid, path, kind, track_label):
        return (f'<clipitem id="{cid}"><name>{escape(track_label)}</name><enabled>TRUE</enabled><duration>{N}</duration><rate><timebase>{tb}</timebase><ntsc>{ntsc}</ntsc></rate>'
                f'<start>0</start><end>{N}</end><in>0</in><out>{N}</out>{file_el(fid, path, kind)}'
                + ('<sourcetrack><mediatype>audio</mediatype><trackindex>1</trackindex></sourcetrack>' if kind == 'audio' else '') + '</clipitem>')
    v = f'<track>{clip("c-v1", "f-v1", video, "video", "画面")}</track>'
    if overlay: v += f'<track>{clip("c-v2", "f-v2", overlay, "video", "动效层（透明）")}</track>'
    mk = ''.join(f'<marker><name>{escape(n)}</name><comment>{escape(c)}</comment><in>{_frames(t, fps)}</in><out>-1</out></marker>' for t, n, c in markers)
    a = ''.join(f'<track>{clip(f"c-a{i}", f"f-a{i}", p, "audio", lab)}</track>' for i, (lab, p) in enumerate(tracks, 1))
    xml = (f'<?xml version="1.0" encoding="UTF-8"?>\n<!DOCTYPE xmeml>\n<xmeml version="4"><sequence id="seq-1"><name>{escape(name)}</name><duration>{N}</duration>{mk}'
           f'<rate><timebase>{tb}</timebase><ntsc>{ntsc}</ntsc></rate><media><video><format><samplecharacteristics><width>{W}</width><height>{H}</height>'
           f'<pixelaspectratio>square</pixelaspectratio><rate><timebase>{tb}</timebase><ntsc>{ntsc}</ntsc></rate></samplecharacteristics></format>{v}</video>'
           f'<audio>{a}</audio></media></sequence></xmeml>\n')
    Path(out).write_text(xml, encoding='utf-8')

def export_project(P: Path, include_frames=False, media_root=None, install_jianying=False, jianying_dir=None):
    P = Path(P); TL = json.loads((P / 'timeline.json').read_text(encoding='utf-8'))
    title = TL.get('title') or 'DAYAN'
    D = P / 'deliver'; (D / '分轨').mkdir(parents=True, exist_ok=True)
    finals = sorted([p for p in P.glob('*.mp4') if p.name not in ('picture.mp4',)], key=lambda p: p.stat().st_mtime)
    lf = P / 'last_final.txt'
    if lf.exists():
        q = Path(lf.read_text(encoding='utf-8').strip())
        if q.exists(): finals = [q]
    if not finals: finals = sorted(P.parent.glob('*.mp4'), key=lambda p: p.stat().st_mtime)
    if finals: shutil.copy(finals[-1], D / f'{title}_成片.mp4')
    cov = P / 'cover'   # 封面（dms.py cover / render 时生成）
    if cov.exists() and any(cov.glob('封面_*.png')):
        (D / '封面').mkdir(exist_ok=True)
        for f in list(cov.glob('封面_*.png')) + list(cov.glob('封面_总览.jpg')): shutil.copy(f, D / '封面' / f.name)
    pic = P / 'picture.mp4'
    if pic.exists(): shutil.copy(pic, D / f'{title}_画面_无字幕.mp4')
    for src, dst in [('subtitles.srt', f'{title}_字幕.srt'), ('subtitles.ass', f'{title}_字幕.ass')]:
        if (P / src).exists(): shutil.copy(P / src, D / dst)
    stems = [('人声', 'voice.wav'), ('音效', 'sfx.wav'), ('配乐', 'bgm.wav'), ('配乐_鼓', 'bgm_drums.wav'), ('配乐_贝斯', 'bgm_bass.wav'), ('配乐_和声', 'bgm_harmony.wav'), ('配乐_旋律', 'bgm_lead.wav'), ('混音', 'mix.wav')]
    got = {}
    try: no_music = (json.loads((P / 'edit.json').read_text(encoding='utf-8')).get('music') or {}).get('mode', 'none') == 'none'
    except Exception: no_music = False
    if no_music: stems = [x for x in stems if not x[1].startswith('bgm')]
    for lab, f in stems:
        if (P / f).exists(): shutil.copy(P / f, D / '分轨' / f'{lab}.wav'); got[lab] = D / '分轨' / f'{lab}.wav'
    video = D / f'{title}_画面_无字幕.mp4' if pic.exists() else (D / f'{title}_成片.mp4')
    tracks = [(k, got[k]) for k in ('人声', '音效', '配乐') if k in got]
    ov = None; lo = P / 'last_overlay.txt'
    if lo.exists() and Path(lo.read_text(encoding='utf-8').strip()).exists():
        q = Path(lo.read_text(encoding='utf-8').strip()); ov = D / f'{title}_动效层_透明{q.suffix}'; shutil.copy(q, ov)
    markers = [(sc['t0'], sc.get('id', ''), (sc.get('say') or '')[:40]) for sc in TL.get('scenes', [])]
    if video.exists():
        fcp7_xml(title, TL['canvas']['fps'], TL['canvas']['w'], TL['canvas']['h'], TL['duration'], video, tracks, D / f'{title}_剪辑工程_Premiere_达芬奇.xml', media_root, D, overlay=ov, markers=markers)
        (D / f'{title}_段落标记.csv').write_text('时间(秒),时间码,段落,口播\n' + ''.join(f'{t:.2f},{int(t // 60):02d}:{t % 60:05.2f},{n},"{c}"\n' for t, n, c in markers), encoding='utf-8-sig')
    # HTML 动画工程（默认不带人物帧，重建命令会重新抽帧）
    z = D / f'{title}_HTML动画工程.zip'
    skip_dirs = {'deliver', 'stills', '__pycache__'} | (set() if include_frames else {'talk', 'matte', 'media'})
    with zipfile.ZipFile(z, 'w', zipfile.ZIP_DEFLATED) as zf:
        for p in P.rglob('*'):
            rel = p.relative_to(P)
            if any(part in skip_dirs for part in rel.parts[:1]) or p.is_dir(): continue
            if p.suffix in ('.mp4', '.mov', '.webm') or p.name.endswith('.wav') and p.name.startswith('bgm_'): continue
            zf.write(p, rel.as_posix())
    # 定位无包装原始剪后母版（master.mp4），供剪映草稿 V0 隐藏备用轨使用（不额外复制大文件）
    raw_master = None
    try:
        ed = json.loads((P / 'edit.json').read_text(encoding='utf-8'))
        pj = json.loads((P / 'project.json').read_text(encoding='utf-8')) if (P / 'project.json').exists() else {}
        ed_base = Path(pj['edit']).parent if pj.get('edit') else P.parent
        m_rel = ed.get('master')
        if m_rel:
            cand = (ed_base / m_rel) if not Path(m_rel).is_absolute() else Path(m_rel)
            if cand.exists() and cand.suffix.lower() in ('.mp4', '.mov', '.mkv'):
                raw_master = cand.resolve()
    except Exception:
        pass

    # 生成剪映专业版原生可编辑草稿（V0 备用原片 + V1 按分镜切段主画面 + V2 透明动效 + A1/A2/A3 分轨 + T1/T2 原生双语字幕）
    jy_draft = None
    jy_installed = None
    if video.exists():
        import dms_jianying
        jy_draft = dms_jianying.export_jianying_draft(
            TL, D, video, tracks,
            overlay=ov,
            raw_master=raw_master,
            media_root=media_root,
            cover_dir=(D / '封面') if (D / '封面').exists() else None,
        )
        if install_jianying:
            jy_installed = dms_jianying.install_draft_to_jianying(jy_draft, D, jianying_dir=jianying_dir)

    (D / '剪映导入说明.txt').write_text(
        f"""剪映专业版（5.9–11.9+ 实测兼容）一键打开可编辑草稿：
1. 【推荐】直接双击「剪映草稿/一键导入剪映.bat」：自动将「{jy_draft.name if jy_draft else title + '_剪映草稿'}」
   复制到本机剪映草稿目录，并按当前文件夹路径自动修正所有素材地址（不报素材丢失）。
   （也可在导出时直接加参数：python dms.py export 工程 --install-jianying）
2. 打开或重启剪映专业版，首页草稿列表直接点开该草稿，以下轨道已全部自动就位、可任意更改：
   - V0（默认隐藏备用轨）：无包装纯口播原片，需要去掉某段动效露出真人时点亮轨道眼睛即可；
   - V1 主画面轨：「{video.name}」已按分镜段落精准切段，可单独裁切、调色、变速、删改或替换；
   - V2 透明动效轨（导出过透明 .mov 时自动上轨）：按分镜切段，可单独拖动位置、缩放、调透明度或隐藏；
   - A1–A{len(tracks)} 独立音轨：{'、'.join('分轨/' + k + '.wav' for k, _ in tracks)}，互不干扰随意调音量或删除；
     {'本期默认无配乐；想加配乐直接拖进新音频轨即可。' if '配乐' not in got else '想换配乐直接静音或替换配乐轨即可。'}
   - T1 / T2 原生可编辑字幕轨：已自动写入剪映原生文本块（非烧死画面），双击即可直接改字、换字体、换花字样式。
3. 如需生成透明动效层给剪映叠加：运行 python dms.py overlay 工程 动效层_透明.mov --codec png（无损轻量 RGBA，剪映 11+ 实测 100% 透明且体积仅为 ProRes 4444 的 1/4），再跑一次 dms.py export 即可自动上 V2 轨。
4. 如需深度改动某个 HTML/Canvas 动画内部文案或数据：改「{title}_HTML动画工程.zip」里的 edit.json / timeline.json 后重渲对应段落替换即可。

Premiere Pro / DaVinci Resolve / Final Cut：
- 直接导入「{title}_剪辑工程_Premiere_达芬奇.xml」：画面在 V1，{'、'.join(f'{k}在 A{i}' for i, (k, _) in enumerate(tracks, 1))}；导出过透明动效层时在 V2。
- 序列上每一段口播都有标记点（段名 + 口播开头），详见「{title}_段落标记.csv」。
- 如果提示找不到媒体：选"重新链接"指向本文件夹，或用 --media-root "你的路径" 重新导出。
""", encoding='utf-8')
    if jy_installed:
        print(f'· 剪映草稿已同步安装到本机草稿目录 → {jy_installed}')
    return D
