import base64
import os
import re
import shutil
import tempfile
from pathlib import Path
from typing import Literal
from urllib.parse import quote

import yt_dlp
from fastapi import FastAPI, HTTPException, Query
from fastapi.concurrency import run_in_threadpool
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from pydantic import BaseModel, HttpUrl
from starlette.background import BackgroundTask

app = FastAPI(title="MazDownloader API", version="1.0.0")

raw_origins = os.getenv("ALLOWED_ORIGINS", "*")
allowed_origins = [o.strip() for o in raw_origins.split(",") if o.strip()]

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
    expose_headers=["Content-Disposition", "Content-Length"],
)


class InfoRequest(BaseModel):
    url: HttpUrl


def _format_duration(seconds: int | float | None) -> str:
    """Format duration in seconds to HH:MM:SS or MM:SS."""
    if not seconds:
        return "00:00"
    total = int(seconds)
    hrs, rem = divmod(total, 3600)
    mins, secs = divmod(rem, 60)
    if hrs > 0:
        return f"{hrs}:{mins:02d}:{secs:02d}"
    return f"{mins:02d}:{secs:02d}"


def _safe_ascii_name(name: str, fallback: str = "mazdownload") -> str:
    """Create an ASCII-safe fallback filename."""
    cleaned = re.sub(r"[^\w\s.-]", "", name, flags=re.ASCII).strip()
    cleaned = re.sub(r"\s+", "_", cleaned)
    return cleaned[:80] or fallback


def _safe_unicode_name(name: str, fallback: str = "mazdownload") -> str:
    """Sanitize a filename while preserving Unicode characters."""
    cleaned = re.sub(r'[\\/:*?"<>|]+', "", name).strip()
    return cleaned[:120] or fallback


def _get_cookie_file() -> str | None:
    """Decode optional base64-encoded cookies from YT_COOKIES_B64 env var."""
    raw = os.getenv("YT_COOKIES_B64", "").strip()
    if not raw:
        return None
    cookie_path = Path(tempfile.gettempdir()) / "mazdl_cookies.txt"
    try:
        cookie_path.write_bytes(base64.b64decode(raw))
        return str(cookie_path)
    except Exception:
        return None


def _base_ydl_opts(extra: dict | None = None, with_node: bool = False) -> dict:
    """Build common yt-dlp options with fast timeouts, optional Node.js runtime, proxy, and cookies."""
    opts: dict = {
        "quiet": True,
        "no_warnings": True,
        "noplaylist": True,
        "socket_timeout": 12,
        "retries": 2,
        "extractor_retries": 1,
    }
    if with_node:
        opts["js_runtimes"] = {"node": {}}
    proxy_url = os.getenv("YT_PROXY", "").strip()
    if proxy_url:
        opts["proxy"] = proxy_url
    cookie_file = _get_cookie_file()
    if cookie_file:
        opts["cookiefile"] = cookie_file
    if extra:
        opts.update(extra)
    return opts


def _run_ydl_with_fallback(url: str, extra_opts: dict, download: bool) -> dict:
    """Run yt-dlp with fast YouTube client ordering for low-CPU cloud containers."""
    has_cookies = bool(os.getenv("YT_COOKIES_B64", "").strip())
    if has_cookies:
        client_attempts: list[tuple[dict, bool]] = [
            ({"extractor_args": {"youtube": {"player_client": ["tv_embedded"]}}}, False),
            ({"extractor_args": {"youtube": {"player_client": ["android_vr"]}}}, False),
            ({"extractor_args": {"youtube": {"player_client": ["web"]}}}, True),
        ]
    else:
        client_attempts = [
            ({"extractor_args": {"youtube": {"player_client": ["android_vr"]}}}, False),
            ({}, True),
        ]

    last_error: Exception | None = None
    for idx, (attempt, use_node) in enumerate(client_attempts, start=1):
        opts = _base_ydl_opts({**extra_opts, **attempt}, with_node=use_node)
        try:
            print(f"[MazDownloader] Attempt {idx} (cookies={has_cookies}, node={use_node}): {attempt}", flush=True)
            with yt_dlp.YoutubeDL(opts) as ydl:
                return ydl.extract_info(url, download=download)
        except yt_dlp.utils.DownloadError as exc:
            print(f"[MazDownloader] Attempt {idx} failed: {exc}", flush=True)
            last_error = exc
            continue
    raise last_error or RuntimeError("Không thể trích xuất thông tin video.")


def _extract_video_info(url: str) -> dict:
    """Extract media metadata and available quality options using yt-dlp."""
    try:
        info = _run_ydl_with_fallback(url, {"skip_download": True}, download=False)
    except yt_dlp.utils.DownloadError as exc:
        raise HTTPException(status_code=400, detail=f"Không thể lấy thông tin video: {exc}") from exc
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Lỗi hệ thống: {exc}") from exc

    formats = info.get("formats") or []
    heights = sorted(
        {
            int(f["height"])
            for f in formats
            if f.get("vcodec") not in (None, "none") and f.get("height")
        },
        reverse=True,
    )

    standard_heights = [2160, 1440, 1080, 720, 480, 360, 240]
    available = [h for h in standard_heights if any(ah >= h for ah in heights)]
    if not available:
        available = [1080, 720, 480, 360]

    labels = {
        2160: "4K (2160p)",
        1440: "2K (1440p)",
        1080: "Full HD (1080p)",
        720: "HD (720p)",
        480: "SD (480p)",
        360: "360p",
        240: "240p",
    }

    return {
        "id": info.get("id"),
        "title": info.get("title") or "Untitled Video",
        "thumbnail": info.get("thumbnail"),
        "duration": info.get("duration"),
        "duration_text": _format_duration(info.get("duration")),
        "uploader": info.get("uploader") or info.get("channel") or "Unknown",
        "webpage_url": info.get("webpage_url") or url,
        "extractor": info.get("extractor_key") or "Video",
        "video_qualities": [
            {"value": str(h), "label": labels.get(h, f"{h}p")} for h in available
        ],
        "audio_qualities": [
            {"value": "320", "label": "320 kbps (High)"},
            {"value": "192", "label": "192 kbps (Standard)"},
            {"value": "128", "label": "128 kbps (Compact)"},
        ],
    }


def _download_media(url: str, media_format: str, quality: str) -> tuple[Path, Path, str]:
    """Download and convert media into a temporary directory."""
    temp_dir = Path(tempfile.mkdtemp(prefix="mazdl_"))
    output_template = str(temp_dir / "%(title).100s.%(ext)s")

    ydl_opts: dict = {
        "quiet": True,
        "no_warnings": True,
        "noplaylist": True,
        "outtmpl": output_template,
    }

    if media_format == "mp3":
        bitrate = quality if quality in {"128", "192", "320"} else "192"
        ydl_opts["format"] = "bestaudio/best"
        ydl_opts["postprocessors"] = [
            {
                "key": "FFmpegExtractAudio",
                "preferredcodec": "mp3",
                "preferredquality": bitrate,
            }
        ]
    else:
        height = int(quality) if quality.isdigit() else 1080
        ydl_opts["format"] = (
            f"bestvideo[height<={height}][ext=mp4]+bestaudio[ext=m4a]/"
            f"bestvideo[height<={height}]+bestaudio/"
            f"best[height<={height}]/best"
        )
        ydl_opts["merge_output_format"] = "mp4"

    try:
        info = _run_ydl_with_fallback(url, ydl_opts, download=True)
        title = info.get("title") or "mazdownload"
    except Exception as exc:
        shutil.rmtree(temp_dir, ignore_errors=True)
        raise HTTPException(status_code=400, detail=f"Tải video thất bại: {exc}") from exc

    files = [f for f in temp_dir.iterdir() if f.is_file()]
    if not files:
        shutil.rmtree(temp_dir, ignore_errors=True)
        raise HTTPException(status_code=500, detail="Không tìm thấy file sau khi xử lý.")

    target_file = max(files, key=lambda p: p.stat().st_size)
    ext = target_file.suffix.lstrip(".") or media_format
    download_name = f"{_safe_unicode_name(title)}.{ext}"
    return temp_dir, target_file, download_name


@app.get("/api/health")
def health_check():
    """Health check endpoint."""
    return {
        "status": "ok",
        "version": "1.1.0",
        "service": "MazDownloader API",
        "cookies_configured": bool(os.getenv("YT_COOKIES_B64", "").strip()),
        "proxy_configured": bool(os.getenv("YT_PROXY", "").strip()),
        "ffmpeg_available": bool(shutil.which("ffmpeg")),
    }


@app.post("/api/info")
async def get_info(payload: InfoRequest):
    """Fetch video metadata and available download options."""
    return await run_in_threadpool(_extract_video_info, str(payload.url))


@app.get("/api/download")
async def download_video(
    url: HttpUrl = Query(..., description="Video URL"),
    format: Literal["mp4", "mp3"] = Query("mp4", description="Target format"),
    quality: str = Query("1080", description="Video height or MP3 bitrate"),
):
    """Download video/audio and stream it to the client."""
    temp_dir, file_path, download_name = await run_in_threadpool(
        _download_media, str(url), format, quality
    )

    ascii_name = f"{_safe_ascii_name(Path(download_name).stem)}.{format}"
    utf8_name = quote(download_name)
    media_type = "audio/mpeg" if format == "mp3" else "video/mp4"

    headers = {
        "Content-Disposition": f"attachment; filename=\"{ascii_name}\"; filename*=UTF-8''{utf8_name}"
    }

    return FileResponse(
        path=file_path,
        media_type=media_type,
        headers=headers,
        background=BackgroundTask(shutil.rmtree, temp_dir, ignore_errors=True),
    )
