#!/usr/bin/env python3
"""剪映专业版（Jianying Pro 5.9–11.9+ 实测兼容）原生可编辑草稿导出器。

生成明文标准草稿文件夹（draft_content.json + draft_meta_info.json + draft_cover.jpg）：
- V0（可选隐藏备用轨）：纯口播原片（master.mp4，有真人时可随时点亮替换局部包装）
- V1（主画面轨）：画面_无字幕.mp4，按 timeline.json scenes 精确分段上轨
- V2（透明动效轨）：若导出过透明动效层（ProRes 4444 / PNG-MOV RGBA），同样按 scenes 精确分段上轨
- A1 人声 / A2 音效 / A3 配乐（独立 48kHz WAV 音轨，随意调音量、静音或剪裁）
- T1 中文字幕 + T2 英文字幕（剪映原生可编辑文本轨道，双击直接改字/字体/样式）
- 附带 一键导入剪映.bat：自动探测本机剪映草稿目录并按当前真实路径重写素材地址，拷贝到任何目录都不丢素材
"""
from __future__ import annotations

import json
import os
import re
import shutil
import subprocess
import sys
import time
import uuid
from pathlib import Path

US = 1_000_000


def _uid() -> str:
    return uuid.uuid4().hex


def _uid_upper() -> str:
    return str(uuid.uuid4()).upper()


def _safe_name(name: str) -> str:
    s = re.sub(r'[<>:"/\\|?*\x00-\x1f]+', '_', (name or 'DAYAN').strip())
    return s.strip(' ._') or 'DAYAN'


def _to_us(sec: float) -> int:
    return max(0, int(round(float(sec) * US)))


def _default_font() -> tuple[str, str]:
    if sys.platform.startswith('win'):
        for p, n in [
            (r'C:\Windows\Fonts\msyhbd.ttc', 'Microsoft YaHei'),
            (r'C:\Windows\Fonts\msyh.ttc', 'Microsoft YaHei'),
            (r'C:\Windows\Fonts\simhei.ttf', 'SimHei'),
        ]:
            if Path(p).exists():
                return p.replace('\\', '/'), n
    elif sys.platform == 'darwin':
        for p, n in [
            ('/System/Library/Fonts/PingFang.ttc', 'PingFang SC'),
            ('/System/Library/Fonts/STHeiti Medium.ttc', 'Heiti SC'),
        ]:
            if Path(p).exists():
                return p, n
    return '', ''


def detect_jianying_drafts_dir() -> Path | None:
    """自动探测本机剪映专业版草稿根目录（优先读取 root_meta_info.json 中的真实活跃目录）。"""
    if sys.platform.startswith('win'):
        local_app = Path(os.environ.get('LOCALAPPDATA') or (Path.home() / 'AppData' / 'Local'))
        default_dir = local_app / 'JianyingPro' / 'User Data' / 'Projects' / 'com.lveditor.draft'
        rm = default_dir / 'root_meta_info.json'
        if rm.exists():
            try:
                d = json.loads(rm.read_text(encoding='utf-8'))
                stores = d.get('all_draft_store') or []
                for item in stores:
                    rp = item.get('draft_root_path')
                    if rp and Path(rp).exists():
                        return Path(rp)
                rp = d.get('root_path')
                if rp and Path(rp).exists():
                    return Path(rp)
            except Exception:
                pass
        if default_dir.exists():
            return default_dir
    elif sys.platform == 'darwin':
        mac_dir = Path.home() / 'Movies' / 'JianyingPro' / 'User Data' / 'Projects' / 'com.lveditor.draft'
        if mac_dir.exists():
            return mac_dir
    return None


def _probe_media(path: Path, fallback_w: int, fallback_h: int, fallback_dur_us: int) -> tuple[int, int, int]:
    """用 ffprobe 读取音视频真实宽高与微秒时长，失败则回退到时间轴值。"""
    ffprobe = shutil.which('ffprobe') or 'ffprobe'
    try:
        out = subprocess.check_output(
            [
                ffprobe, '-v', 'error',
                '-show_entries', 'format=duration:stream=width,height,codec_type',
                '-of', 'json', str(path),
            ],
            text=True,
            stderr=subprocess.DEVNULL,
        )
        info = json.loads(out)
        dur = float((info.get('format') or {}).get('duration') or 0)
        dur_us = _to_us(dur) if dur > 0 else fallback_dur_us
        w, h = fallback_w, fallback_h
        for st in info.get('streams') or []:
            if st.get('codec_type') == 'video' and st.get('width') and st.get('height'):
                w, h = int(st['width']), int(st['height'])
                break
        return w, h, dur_us
    except Exception:
        return fallback_w, fallback_h, fallback_dur_us


def _make_cover(video: Path, cover_dst: Path, cover_dir: Path | None = None) -> bool:
    if cover_dir and cover_dir.exists():
        # 优先取已有横版封面或总览缩略图
        for pat in ('*4x3*.jpg', '*4x3*.png', '*16x9*.jpg', '*16x9*.png', '封面_*横*.png', '封面_总览.jpg', '*.png', '*.jpg'):
            hits = sorted(cover_dir.glob(pat))
            if hits:
                ff = shutil.which('ffmpeg') or 'ffmpeg'
                try:
                    subprocess.run([ff, '-v', 'error', '-y', '-i', str(hits[0]), '-q:v', '3', str(cover_dst)], check=True)
                    return True
                except Exception:
                    shutil.copy2(hits[0], cover_dst)
                    return True
    if video and video.exists():
        ff = shutil.which('ffmpeg') or 'ffmpeg'
        try:
            subprocess.run([ff, '-v', 'error', '-y', '-ss', '0.5', '-i', str(video), '-vframes', '1', '-q:v', '3', str(cover_dst)], check=True)
            return True
        except Exception:
            pass
    return False


def _make_speed(speeds: list) -> str:
    sid = _uid()
    speeds.append({'curve_speed': None, 'id': sid, 'mode': 0, 'speed': 1.0, 'type': 'speed'})
    return sid


def _make_video_mat(path_str: str, name: str, w: int, h: int, dur_us: int) -> dict:
    mid = _uid()
    return {
        'audio_fade': None,
        'category_id': '',
        'category_name': 'local',
        'check_flag': 63487,
        'crop': {
            'upper_left_x': 0.0, 'upper_left_y': 0.0,
            'upper_right_x': 1.0, 'upper_right_y': 0.0,
            'lower_left_x': 0.0, 'lower_left_y': 1.0,
            'lower_right_x': 1.0, 'lower_right_y': 1.0,
        },
        'crop_ratio': 'free',
        'crop_scale': 1.0,
        'duration': dur_us,
        'height': h,
        'id': mid,
        'local_material_id': '',
        'material_id': mid,
        'material_name': name,
        'media_path': '',
        'path': path_str,
        'type': 'video',
        'width': w,
    }


def _make_audio_mat(path_str: str, name: str, dur_us: int, mtype: str = 'extract_music') -> dict:
    mid = _uid()
    return {
        'app_id': 0,
        'category_id': '',
        'category_name': 'local',
        'check_flag': 3,
        'copyright_limit_type': 'none',
        'duration': dur_us,
        'effect_id': '',
        'formula_id': '',
        'id': mid,
        'local_material_id': mid,
        'music_id': mid,
        'name': name,
        'path': path_str,
        'source_platform': 0,
        'type': mtype,
        'wave_points': [],
    }


def _make_text_mat(text: str, size: float, color_rgb: list[float], font_path: str, font_name: str) -> dict:
    tid = _uid()
    style = {
        'fill': {'alpha': 1.0, 'content': {'render_type': 'solid', 'solid': {'alpha': 1.0, 'color': color_rgb}}},
        'range': [0, len(text)],
        'size': size,
        'bold': True,
        'italic': False,
        'underline': False,
        'strokes': [{'content': {'solid': {'alpha': 1.0, 'color': [0, 0, 0]}}, 'width': 0.018}],
    }
    if font_path:
        style['font'] = {'id': '', 'path': font_path}
    content_obj = {'styles': [style], 'text': text}
    return {
        'id': tid,
        'content': json.dumps(content_obj, ensure_ascii=False),
        'typesetting': 0,
        'alignment': 1,
        'letter_spacing': 0.0,
        'line_spacing': 0.02,
        'line_feed': 1,
        'line_max_width': 0.9,
        'force_apply_line_max_width': False,
        'check_flag': 15,
        'type': 'subtitle',
        'global_alpha': 1.0,
        'font_path': font_path,
        'font_name': font_name,
    }


def _make_segment(
    mat_id: str,
    target_start_us: int,
    dur_us: int,
    speed_id: str,
    render_index: int,
    source_start_us: int = 0,
    is_audio: bool = False,
    is_text: bool = False,
    volume: float = 1.0,
    ty: float = 0.0,
) -> dict:
    return {
        'enable_adjust': True,
        'enable_color_correct_adjust': False,
        'enable_color_curves': True,
        'enable_color_match_adjust': False,
        'enable_color_wheels': True,
        'enable_lut': True,
        'enable_smart_color_adjust': False,
        'last_nonzero_volume': 1.0,
        'reverse': False,
        'track_attribute': 0,
        'track_render_index': 0,
        'visible': True,
        'id': _uid(),
        'material_id': mat_id,
        'target_timerange': {'start': target_start_us, 'duration': dur_us},
        'common_keyframes': [],
        'keyframe_refs': [],
        'source_timerange': None if is_text else {'start': source_start_us, 'duration': dur_us},
        'speed': 1.0,
        'volume': volume,
        'extra_material_refs': [speed_id],
        'is_tone_modify': False,
        'clip': None if is_audio else {
            'alpha': 1.0,
            'flip': {'horizontal': False, 'vertical': False},
            'rotation': 0.0,
            'scale': {'x': 1.0, 'y': 1.0},
            'transform': {'x': 0.0, 'y': ty},
        },
        'uniform_scale': None if is_audio else {'on': True, 'value': 1.0},
        'hdr_settings': None if (is_audio or is_text) else {'intensity': 1.0, 'mode': 1, 'nits': 1000},
        'render_index': render_index,
    }


def _resolve_media_path(p: Path, deliver_dir: Path, media_root: str | None) -> str:
    if media_root:
        try:
            rel = p.resolve().relative_to(deliver_dir.resolve())
            return str(Path(media_root) / rel)
        except Exception:
            pass
    return str(p.resolve())


def _scene_slices(scenes: list[dict], total_us: int) -> list[tuple[int, int]]:
    """按 timeline.json 的 scenes 生成连续无重叠、严格卡紧总时长的微秒切片列表。"""
    if not scenes:
        return [(0, total_us)] if total_us > 0 else []
    out = []
    cur = 0
    for sc in scenes:
        t0 = max(cur, _to_us(sc.get('t0', 0)))
        t1 = min(total_us, _to_us(sc.get('t1', 0)))
        if t1 - t0 >= 50_000:
            out.append((t0, t1 - t0))
            cur = t1
    if not out and total_us > 0:
        return [(0, total_us)]
    # 末尾微小误差补齐到视频总长
    last_s, last_d = out[-1]
    if total_us > last_s + last_d and total_us - (last_s + last_d) <= 250_000:
        out[-1] = (last_s, total_us - last_s)
    return out


def export_jianying_draft(
    TL: dict,
    deliver_dir: Path,
    video: Path,
    tracks_audio: list[tuple[str, Path]],
    overlay: Path | None = None,
    raw_master: Path | None = None,
    media_root: str | None = None,
    cover_dir: Path | None = None,
) -> Path:
    """在 deliver_dir/剪映草稿/<标题>_剪映草稿/ 下生成剪映 11.9+ 原生可编辑草稿，并附带一键导入脚本。"""
    deliver_dir = Path(deliver_dir).resolve()
    title = TL.get('title') or 'DAYAN'
    draft_name = f'{_safe_name(title)}_剪映草稿'
    jy_parent = deliver_dir / '剪映草稿'
    draft_dir = jy_parent / draft_name
    draft_dir.mkdir(parents=True, exist_ok=True)

    W = int(TL['canvas']['w'])
    H = int(TL['canvas']['h'])
    FPS = int(round(float(TL['canvas'].get('fps', 60))))
    dur_us = _to_us(TL.get('duration') or 0)
    scenes = TL.get('scenes') or []
    port = H > W

    now_us = int(time.time() * US)
    draft_id = _uid_upper()
    speeds: list[dict] = []
    mat_videos: list[dict] = []
    mat_audios: list[dict] = []
    mat_texts: list[dict] = []
    tracks: list[dict] = []
    total_bytes = 0
    r_idx = 0

    # V0（隐藏备用轨）：原始无包装口播底片（有需要时点亮眼睛直接露出真人）
    if raw_master and raw_master.exists():
        mw, mh, mdur = _probe_media(raw_master, W, H, dur_us)
        use_dur = min(dur_us, mdur) if dur_us > 0 else mdur
        m_raw = _make_video_mat(_resolve_media_path(raw_master, deliver_dir, media_root), raw_master.name, mw, mh, mdur)
        mat_videos.append(m_raw)
        total_bytes += raw_master.stat().st_size
        tracks.append({
            'id': _uid(), 'type': 'video', 'flag': 0, 'attribute': 1,
            'name': 'V0 备用纯口播原片（默认隐藏，点亮可替换局部包装）', 'is_default_name': False,
            'segments': [_make_segment(m_raw['id'], 0, use_dur, _make_speed(speeds), render_index=r_idx, volume=0)],
        })
        r_idx += 1

    # V1（主画面轨）：无字幕 60fps 画面，按 scenes 精确切段，每段可单独调色/裁切/替换/删除
    if video and video.exists():
        vw, vh, vdur = _probe_media(video, W, H, dur_us)
        dur_us = dur_us or vdur
        use_total = min(dur_us, vdur)
        v_path_str = _resolve_media_path(video, deliver_dir, media_root)
        total_bytes += video.stat().st_size
        v1_segs = []
        for st_us, sd_us in _scene_slices(scenes, use_total):
            mv = _make_video_mat(v_path_str, video.name, vw, vh, vdur)
            mat_videos.append(mv)
            v1_segs.append(_make_segment(mv['id'], st_us, sd_us, _make_speed(speeds), render_index=r_idx, source_start_us=st_us, volume=0))
        tracks.append({
            'id': _uid(), 'type': 'video', 'flag': 0, 'attribute': 0,
            'name': 'V1 主画面（已按分镜切段 · 无字幕）', 'is_default_name': False,
            'segments': v1_segs,
        })
        r_idx += 1

    # V2（透明动效叠层轨）：若已导出透明 .mov（ProRes 4444 / PNG-MOV RGBA），同样按分镜切段上轨
    if overlay and overlay.exists():
        ow, oh, odur = _probe_media(overlay, W, H, dur_us)
        use_total = min(dur_us or odur, odur)
        ov_path_str = _resolve_media_path(overlay, deliver_dir, media_root)
        total_bytes += overlay.stat().st_size
        v2_segs = []
        for st_us, sd_us in _scene_slices(scenes, use_total):
            mo = _make_video_mat(ov_path_str, overlay.name, ow, oh, odur)
            mat_videos.append(mo)
            v2_segs.append(_make_segment(mo['id'], st_us, sd_us, _make_speed(speeds), render_index=r_idx, source_start_us=st_us, volume=0))
        tracks.append({
            'id': _uid(), 'type': 'video', 'flag': 0, 'attribute': 0,
            'name': 'V2 透明动效层（可单段移动/缩放/隐藏/删除）', 'is_default_name': False,
            'segments': v2_segs,
        })
        r_idx += 1

    # A1 / A2 / A3 音频分轨（人声 / 音效 / 配乐）
    for idx_a, (lab, apath) in enumerate(tracks_audio, 1):
        if not apath.exists():
            continue
        _, _, adur = _probe_media(apath, 0, 0, dur_us)
        use_dur = min(dur_us or adur, adur)
        mtype = 'sound' if lab == '音效' else ('music' if lab == '配乐' else 'extract_music')
        ma = _make_audio_mat(_resolve_media_path(apath, deliver_dir, media_root), apath.name, adur, mtype=mtype)
        mat_audios.append(ma)
        total_bytes += apath.stat().st_size
        tracks.append({
            'id': _uid(), 'type': 'audio', 'flag': 0, 'attribute': 0,
            'name': f'A{idx_a} {lab}轨（独立可调音量/删改）', 'is_default_name': False,
            'segments': [_make_segment(ma['id'], 0, use_dur, _make_speed(speeds), render_index=r_idx, is_audio=True, volume=1.0)],
        })
        r_idx += 1

    # T1 中文字幕 + T2 英文字幕（剪映原生可编辑文本轨道，双击直接改字）
    sub_cfg = TL.get('subtitles') or {}
    sub_lang = sub_cfg.get('lang', 'zh')
    if sub_lang != 'none' and sub_cfg.get('enabled') is not False:
        cues = [c for c in (sub_cfg.get('cues') or []) if (c.get('t') or '').strip()]
        hide = sub_cfg.get('hide') or []
        font_path, font_name = _default_font()
        bilingual = (sub_lang == 'zh-en') and any((c.get('en') or '').strip() for c in cues)
        zh_ty = (-0.66 if port else -0.76) if bilingual else (-0.70 if port else -0.82)
        en_ty = -0.74 if port else -0.88
        zh_size = 7.8 if port else 7.2
        en_size = 4.8 if port else 4.5

        zh_segs = []
        en_segs = []
        for c in cues:
            s0, e0 = float(c.get('s', 0)), float(c.get('e', 0))
            if e0 <= s0 + 0.04:
                continue
            if any(a <= s0 < b for a, b in hide):
                continue
            st_us, sd_us = _to_us(s0), _to_us(e0 - s0)
            mt_zh = _make_text_mat(c['t'].strip(), zh_size, [1, 1, 1], font_path, font_name)
            mat_texts.append(mt_zh)
            zh_segs.append(_make_segment(mt_zh['id'], st_us, sd_us, _make_speed(speeds), render_index=r_idx, is_text=True, ty=zh_ty))
            if bilingual and (c.get('en') or '').strip():
                mt_en = _make_text_mat(c['en'].strip(), en_size, [0.86, 0.90, 0.96], font_path, font_name)
                mat_texts.append(mt_en)
                en_segs.append(_make_segment(mt_en['id'], st_us, sd_us, _make_speed(speeds), render_index=r_idx + 1, is_text=True, ty=en_ty))

        if zh_segs:
            tracks.append({
                'id': _uid(), 'type': 'text', 'flag': 0, 'attribute': 0,
                'name': 'T1 中文字幕（原生可双击修改）', 'is_default_name': False,
                'segments': zh_segs,
            })
            r_idx += 1
        if en_segs:
            tracks.append({
                'id': _uid(), 'type': 'text', 'flag': 0, 'attribute': 0,
                'name': 'T2 英文字幕（原生可双击修改）', 'is_default_name': False,
                'segments': en_segs,
            })
            r_idx += 1

    cover_path = draft_dir / 'draft_cover.jpg'
    _make_cover(video, cover_path, cover_dir=cover_dir)

    draft_content = {
        'canvas_config': {'width': W, 'height': H, 'ratio': 'original'},
        'color_space': 0,
        'config': {
            'adjust_max_index': 1, 'attachment_info': [], 'combination_max_index': 1,
            'export_range': None, 'extract_audio_last_index': 1, 'lyrics_recognition_id': '',
            'lyrics_sync': True, 'lyrics_taskinfo': [], 'maintrack_adsorb': True,
            'material_save_mode': 0, 'multi_language_current': 'none',
            'multi_language_list': [], 'multi_language_main': 'none', 'multi_language_mode': 'none',
            'original_sound_last_index': 1, 'record_audio_last_index': 1,
            'sticker_max_index': 1, 'subtitle_keywords_config': None,
            'subtitle_recognition_id': '', 'subtitle_sync': True, 'subtitle_taskinfo': [],
            'system_font_list': [], 'video_mute': False, 'zoom_info_params': None,
        },
        'cover': None,
        'create_time': now_us,
        'duration': dur_us,
        'extra_info': None,
        'fps': FPS,
        'free_render_index_mode_on': False,
        'group_container': None,
        'id': draft_id,
        'keyframe_graph_list': [],
        'keyframes': {'adjusts': [], 'audios': [], 'effects': [], 'filters': [], 'handwrites': [], 'stickers': [], 'texts': [], 'videos': []},
        'last_modified_platform': {'app_id': 3704, 'app_source': 'lv', 'app_version': '11.9.3', 'device_id': '', 'hard_disk_id': '', 'mac_address': '', 'os': 'windows', 'os_version': '10.0.22631'},
        'platform': {'app_id': 3704, 'app_source': 'lv', 'app_version': '11.9.3', 'device_id': '', 'hard_disk_id': '', 'mac_address': '', 'os': 'windows', 'os_version': '10.0.22631'},
        'materials': {
            'ai_translates': [], 'audio_balances': [], 'audio_effects': [], 'audio_fades': [],
            'audio_track_indexes': [], 'audios': mat_audios,
            'beats': [], 'canvases': [], 'chromas': [], 'color_curves': [],
            'digital_humans': [], 'drafts': [], 'effects': [], 'flowers': [],
            'green_screens': [], 'handwrites': [], 'hsl': [], 'images': [],
            'log_color_wheels': [], 'loudnesses': [], 'manual_deformations': [],
            'material_animations': [], 'material_colors': [], 'multi_language_refs': [],
            'placeholders': [], 'plugin_effects': [], 'primary_color_wheels': [],
            'realtime_denoises': [], 'shapes': [], 'smart_crops': [], 'smart_relights': [],
            'sound_channel_mappings': [], 'speeds': speeds, 'stickers': [],
            'tail_leaders': [], 'text_templates': [], 'texts': mat_texts,
            'time_marks': [], 'transitions': [], 'video_effects': [], 'video_trackings': [],
            'videos': mat_videos, 'vocal_beautifys': [], 'vocal_separations': [],
        },
        'mutable_config': None,
        'name': draft_name,
        'new_version': '110.0.0',
        'relationships': [],
        'render_index_track_mode_on': False,
        'retouch_cover': None,
        'source': 'default',
        'static_cover_image_path': '',
        'time_marks': None,
        'tracks': tracks,
        'update_time': now_us,
        'version': 360000,
    }

    draft_meta = {
        'cloud_draft_cover': False,
        'cloud_draft_sync': False,
        'cloud_package_completed_time': '',
        'draft_cloud_capcut_purchase_info': '',
        'draft_cloud_last_action_download': False,
        'draft_cloud_package_type': '',
        'draft_cloud_purchase_info': '',
        'draft_cloud_template_id': '',
        'draft_cloud_tutorial_info': '',
        'draft_cloud_videocut_purchase_info': '',
        'draft_cover': str(cover_path),
        'draft_deeplink_url': '',
        'draft_enterprise_info': {'draft_enterprise_extra': '', 'draft_enterprise_id': '', 'draft_enterprise_name': '', 'enterprise_material': []},
        'draft_fold_path': str(draft_dir).replace('\\', '/'),
        'draft_has_unfinished_aigc_video_effect': False,
        'draft_id': draft_id,
        'draft_is_ae_produce': False,
        'draft_is_ai_packaging_used': False,
        'draft_is_ai_shorts': False,
        'draft_is_ai_translate': False,
        'draft_is_article_video_draft': False,
        'draft_is_cloud_temp_draft': False,
        'draft_is_from_deeplink': 'false',
        'draft_is_infinite_canvas_draft': False,
        'draft_is_invisible': False,
        'draft_is_pippit_draft': False,
        'draft_is_web_article_video': False,
        'draft_materials': [{'type': t, 'value': []} for t in (0, 1, 2, 3, 6, 7, 8)],
        'draft_materials_copied_info': [],
        'draft_name': draft_name,
        'draft_need_rename_folder': False,
        'draft_new_version': '11.9.3',
        'draft_removable_storage_device': draft_dir.drive or '',
        'draft_root_path': str(jy_parent),
        'draft_segment_extra_info': [],
        'draft_timeline_materials_size_': total_bytes,
        'draft_type': '',
        'draft_web_article_video_enter_from': '',
        'pippit_avatar_url': '',
        'pippit_extra_info': '',
        'pippit_id': '',
        'pippit_user_name': '',
        'tm_draft_cloud_completed': '',
        'tm_draft_cloud_entry_id': -1,
        'tm_draft_cloud_modified': 0,
        'tm_draft_cloud_parent_entry_id': -1,
        'tm_draft_cloud_space_id': -1,
        'tm_draft_cloud_user_id': -1,
        'tm_draft_create': now_us,
        'tm_draft_modified': now_us,
        'tm_draft_removed': 0,
        'tm_duration': dur_us,
    }

    (draft_dir / 'draft_content.json').write_text(json.dumps(draft_content, ensure_ascii=False), encoding='utf-8')
    (draft_dir / 'draft_meta_info.json').write_text(json.dumps(draft_meta, ensure_ascii=False), encoding='utf-8')

    # 写入便携式一键导入脚本（哪怕整个工程包被移动到别的盘/别的电脑，双击也能自动定位并重写素材路径！）
    _write_portable_installer(jy_parent, draft_name, deliver_dir)
    return draft_dir


def _rewrite_draft_paths(src_draft: Path, dst_draft: Path, old_deliver_str: str, new_deliver: Path, target_root: Path):
    """复制草稿文件夹到剪映草稿目录，并把草稿内素材路径与元数据路径同步指向当前真实位置。"""
    if dst_draft.exists():
        shutil.rmtree(dst_draft)
    shutil.copytree(src_draft, dst_draft)

    dc_path = dst_draft / 'draft_content.json'
    dc = json.loads(dc_path.read_text(encoding='utf-8'))
    new_root_str = str(new_deliver.resolve())
    old_norm = old_deliver_str.replace('/', '\\').rstrip('\\')

    def _remap(p_str: str) -> str:
        if not p_str:
            return p_str
        p_norm = p_str.replace('/', '\\')
        if old_norm and p_norm.lower().startswith(old_norm.lower()):
            rel = p_norm[len(old_norm):].lstrip('\\/')
            cand = new_deliver / rel
            if cand.exists():
                return str(cand.resolve())
        # 兜底按文件名在 deliver_dir 与 deliver_dir/分轨 中定位
        fname = Path(p_norm).name
        for cand in (new_deliver / fname, new_deliver / '分轨' / fname):
            if cand.exists():
                return str(cand.resolve())
        return p_str

    mats = dc.get('materials') or {}
    for k in ('videos', 'audios'):
        for item in mats.get(k) or []:
            if item.get('path'):
                item['path'] = _remap(item['path'])
    dc['update_time'] = int(time.time() * US)
    dc_path.write_text(json.dumps(dc, ensure_ascii=False), encoding='utf-8')

    dm_path = dst_draft / 'draft_meta_info.json'
    if dm_path.exists():
        dm = json.loads(dm_path.read_text(encoding='utf-8'))
        dm['draft_fold_path'] = str(dst_draft.resolve()).replace('\\', '/')
        dm['draft_root_path'] = str(target_root.resolve())
        dm['draft_cover'] = str((dst_draft / 'draft_cover.jpg').resolve())
        dm['draft_removable_storage_device'] = dst_draft.resolve().drive or ''
        dm['tm_draft_modified'] = int(time.time() * US)
        dm_path.write_text(json.dumps(dm, ensure_ascii=False), encoding='utf-8')


def install_draft_to_jianying(src_draft: Path, deliver_dir: Path, jianying_dir: str | Path | None = None) -> Path:
    """将导出的剪映草稿直接安装到本机剪映草稿目录。"""
    target_root = Path(jianying_dir).resolve() if jianying_dir else detect_jianying_drafts_dir()
    if not target_root or not target_root.exists():
        raise FileNotFoundError('未自动找到本机剪映草稿目录，请使用 --jianying-dir 指定（如 D:\\全部软件\\JianyingPro Drafts）')
    dst_draft = target_root / src_draft.name
    _rewrite_draft_paths(src_draft, dst_draft, str(deliver_dir.resolve()), deliver_dir.resolve(), target_root)
    return dst_draft


def _write_portable_installer(jy_parent: Path, draft_name: str, deliver_dir: Path):
    """在 deliver/剪映草稿/ 下生成一键导入脚本（Windows 双击自动导入剪映，不丢素材）。"""
    py_script = jy_parent / '_import_to_jianying.py'
    py_code = f'''# -*- coding: utf-8 -*-
import json, os, shutil, time
from pathlib import Path

HERE = Path(__file__).resolve().parent
DELIVER = HERE.parent
SRC_DRAFT = HERE / {draft_name!r}
OLD_DELIVER = {str(deliver_dir.resolve())!r}

def detect_root():
    la = Path(os.environ.get('LOCALAPPDATA') or (Path.home() / 'AppData' / 'Local'))
    default_dir = la / 'JianyingPro' / 'User Data' / 'Projects' / 'com.lveditor.draft'
    rm = default_dir / 'root_meta_info.json'
    if rm.exists():
        try:
            d = json.loads(rm.read_text(encoding='utf-8'))
            for item in d.get('all_draft_store') or []:
                rp = item.get('draft_root_path')
                if rp and Path(rp).exists():
                    return Path(rp)
        except Exception:
            pass
    return default_dir if default_dir.exists() else None

def remap(p_str):
    if not p_str:
        return p_str
    pn = p_str.replace('/', '\\\\')
    on = OLD_DELIVER.replace('/', '\\\\').rstrip('\\\\')
    if on and pn.lower().startswith(on.lower()):
        cand = DELIVER / pn[len(on):].lstrip('\\\\/')
        if cand.exists():
            return str(cand.resolve())
    fn = Path(pn).name
    for cand in (DELIVER / fn, DELIVER / '分轨' / fn):
        if cand.exists():
            return str(cand.resolve())
    return p_str

def main():
    root = detect_root()
    if not root:
        inp = input('未自动检测到剪映草稿目录，请粘贴你的剪映草稿目录路径后回车：').strip().strip('"')
        root = Path(inp)
    if not root.exists():
        print('目录不存在：', root)
        return
    dst = root / SRC_DRAFT.name
    if dst.exists():
        shutil.rmtree(dst)
    shutil.copytree(SRC_DRAFT, dst)
    now_us = int(time.time() * 1_000_000)
    dc_p = dst / 'draft_content.json'
    dc = json.loads(dc_p.read_text(encoding='utf-8'))
    for k in ('videos', 'audios'):
        for it in (dc.get('materials') or {{}}).get(k) or []:
            if it.get('path'):
                it['path'] = remap(it['path'])
    dc['update_time'] = now_us
    dc_p.write_text(json.dumps(dc, ensure_ascii=False), encoding='utf-8')
    dm_p = dst / 'draft_meta_info.json'
    if dm_p.exists():
        dm = json.loads(dm_p.read_text(encoding='utf-8'))
        dm['draft_fold_path'] = str(dst.resolve()).replace('\\\\', '/')
        dm['draft_root_path'] = str(root.resolve())
        dm['draft_cover'] = str((dst / 'draft_cover.jpg').resolve())
        dm['draft_removable_storage_device'] = dst.resolve().drive or ''
        dm['tm_draft_modified'] = now_us
        dm_p.write_text(json.dumps(dm, ensure_ascii=False), encoding='utf-8')
    print('导入成功！草稿位置：', dst)
    print('请重新打开（或刷新）剪映专业版，在首页草稿列表打开：', SRC_DRAFT.name)

if __name__ == '__main__':
    main()
'''
    py_script.write_text(py_code, encoding='utf-8')

    bat = jy_parent / '一键导入剪映.bat'
    bat_code = (
        '@echo off\r\n'
        'chcp 65001 >nul\r\n'
        'echo 正在导入剪映可编辑草稿（自动修正素材路径）...\r\n'
        'python "%~dp0_import_to_jianying.py"\r\n'
        'echo.\r\n'
        'pause\r\n'
    )
    bat.write_text(bat_code, encoding='utf-8')
