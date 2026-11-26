"use client";

import React, { useMemo, useState } from "react";
import {
  ClipboardPaste,
  Download,
  Film,
  FolderOpen,
  History,
  Loader2,
  Music,
  Search,
  Sparkles,
  Trash2,
  X,
  CheckCircle2,
  AlertCircle,
} from "lucide-react";

type QualityOption = {
  value: string;
  label: string;
};

type VideoInfo = {
  id: string;
  title: string;
  thumbnail: string | null;
  duration: number | null;
  duration_text: string;
  uploader: string;
  webpage_url: string;
  extractor: string;
  video_qualities: QualityOption[];
  audio_qualities: QualityOption[];
};

type HistoryItem = {
  id: string;
  title: string;
  format: "mp4" | "mp3";
  quality: string;
  savedMode: "default" | "custom";
  timestamp: string;
};

const API_BASE =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, "") ||
  "http://localhost:8000";

function sanitizeFilename(name: string): string {
  return name.replace(/[\\/:*?"<>|]+/g, "").trim().slice(0, 120) || "mazdownload";
}

function formatBytes(bytes: number): string {
  if (!bytes) return "0 MB";
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function Home() {
  const [url, setUrl] = useState("");
  const [loadingInfo, setLoadingInfo] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [progress, setProgress] = useState<{
    percent: number | null;
    loadedBytes: number;
    totalBytes: number | null;
    stage: string;
  } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<VideoInfo | null>(null);
  const [format, setFormat] = useState<"mp4" | "mp3">("mp4");
  const [quality, setQuality] = useState<string>("1080");
  const [history, setHistory] = useState<HistoryItem[]>([]);

  const supportsCustomPicker = useMemo(() => {
    return typeof window !== "undefined" && "showSaveFilePicker" in window;
  }, []);

  const currentQualities = useMemo(() => {
    if (!info) return [];
    return format === "mp4" ? info.video_qualities : info.audio_qualities;
  }, [info, format]);

  const handleFormatChange = (nextFormat: "mp4" | "mp3") => {
    setFormat(nextFormat);
    if (!info) return;
    const list =
      nextFormat === "mp4" ? info.video_qualities : info.audio_qualities;
    if (list.length > 0) {
      setQuality(nextFormat === "mp3" ? "192" : list[0].value);
    }
  };

  const handlePaste = async () => {
    try {
      const text = await navigator.clipboard.readText();
      if (text) {
        setUrl(text.trim());
        setError(null);
      }
    } catch {
      setError("Không thể đọc clipboard. Bạn hãy dán link trực tiếp (Ctrl+V).");
    }
  };

  const handleAnalyze = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const trimmed = url.trim();
    if (!trimmed) {
      setError("Vui lòng nhập đường dẫn video (ví dụ link YouTube).");
      return;
    }

    setError(null);
    setLoadingInfo(true);
    setInfo(null);

    try {
      const res = await fetch(`${API_BASE}/api/info`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: trimmed }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.detail || "Không thể phân tích đường dẫn này.");
      }

      setInfo(data);
      const defaultList =
        format === "mp4" ? data.video_qualities : data.audio_qualities;
      if (defaultList?.length > 0) {
        setQuality(format === "mp3" ? "192" : defaultList[0].value);
      }
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Lỗi kết nối tới server.";
      setError(message);
    } finally {
      setLoadingInfo(false);
    }
  };

  const handleDownload = async (mode: "default" | "custom") => {
    if (!info) return;
    setError(null);

    const fileName = `${sanitizeFilename(info.title)}.${format}`;
    let fileHandle: FileSystemFileHandle | null = null;

    if (mode === "custom") {
      if (!supportsCustomPicker) {
        setError(
          "Trình duyệt này chưa hỗ trợ chọn thư mục trực tiếp. Vui lòng dùng Chrome hoặc Edge, hoặc dùng nút Tải về mặc định (Downloads)."
        );
        return;
      }

      try {
        const picker = window as unknown as {
          showSaveFilePicker: (opts: {
            suggestedName: string;
            types: { description: string; accept: Record<string, string[]> }[];
          }) => Promise<FileSystemFileHandle>;
        };
        fileHandle = await picker.showSaveFilePicker({
          suggestedName: fileName,
          types: [
            format === "mp3"
              ? {
                  description: "MP3 Audio",
                  accept: { "audio/mpeg": [".mp3"] },
                }
              : {
                  description: "MP4 Video",
                  accept: { "video/mp4": [".mp4"] },
                },
          ],
        });
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") {
          return;
        }
        setError("Không thể mở hộp thoại chọn nơi lưu file.");
        return;
      }
    }

    setDownloading(true);
    setProgress({
      percent: null,
      loadedBytes: 0,
      totalBytes: null,
      stage: "Đang xử lý & tải dữ liệu từ server...",
    });

    try {
      const params = new URLSearchParams({
        url: info.webpage_url,
        format,
        quality,
      });
      const downloadUrl = `${API_BASE}/api/download?${params.toString()}`;
      const res = await fetch(downloadUrl);

      if (!res.ok) {
        let detail = "Tải xuống thất bại.";
        try {
          const errJson = await res.json();
          detail = errJson.detail || detail;
        } catch {
          // ignore non-JSON error body
        }
        throw new Error(detail);
      }

      const contentLengthHeader = res.headers.get("Content-Length");
      const totalBytes = contentLengthHeader
        ? parseInt(contentLengthHeader, 10)
        : null;

      if (!res.body) {
        throw new Error("Trình duyệt không hỗ trợ stream dữ liệu.");
      }

      const reader = res.body.getReader();
      let loadedBytes = 0;

      if (mode === "custom" && fileHandle) {
        const writable = await fileHandle.createWritable();
        try {
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            if (value) {
              await writable.write(value);
              loadedBytes += value.byteLength;
              setProgress({
                percent: totalBytes
                  ? Math.min(100, Math.round((loadedBytes / totalBytes) * 100))
                  : null,
                loadedBytes,
                totalBytes,
                stage: "Đang ghi file vào thư mục đã chọn...",
              });
            }
          }
          await writable.close();
        } catch (writeErr) {
          await writable.abort();
          throw writeErr;
        }
      } else {
        const chunks: BlobPart[] = [];
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          if (value) {
            chunks.push(value);
            loadedBytes += value.byteLength;
            setProgress({
              percent: totalBytes
                ? Math.min(100, Math.round((loadedBytes / totalBytes) * 100))
                : null,
              loadedBytes,
              totalBytes,
              stage: "Đang tải về thư mục Downloads...",
            });
          }
        }

        const blob = new Blob(chunks, {
          type: format === "mp3" ? "audio/mpeg" : "video/mp4",
        });
        const blobUrl = URL.createObjectURL(blob);
        const anchor = document.createElement("a");
        anchor.href = blobUrl;
        anchor.download = fileName;
        document.body.appendChild(anchor);
        anchor.click();
        anchor.remove();
        setTimeout(() => URL.revokeObjectURL(blobUrl), 5000);
      }

      setHistory((prev) => [
        {
          id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          title: info.title,
          format,
          quality: format === "mp3" ? `${quality} kbps` : `${quality}p`,
          savedMode: mode,
          timestamp: new Date().toLocaleTimeString("vi-VN", {
            hour: "2-digit",
            minute: "2-digit",
          }),
        },
        ...prev,
      ]);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Đã xảy ra lỗi khi tải file.";
      setError(message);
    } finally {
      setDownloading(false);
      setProgress(null);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-rose-950/30 via-zinc-950 to-zinc-950">
      {/* Header */}
      <header className="border-b border-zinc-800/80 bg-zinc-950/70 backdrop-blur-md sticky top-0 z-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-rose-500 to-orange-500 flex items-center justify-center shadow-lg shadow-rose-500/20">
              <Download className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="font-bold text-lg tracking-tight text-white">
                MazDownloader
              </span>
              <span className="ml-2 text-xs px-2 py-0.5 rounded-full bg-zinc-800 text-zinc-300 border border-zinc-700">
                MP4 • MP3
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs text-zinc-400">
            <Sparkles className="w-3.5 h-3.5 text-rose-400" />
            <span className="hidden sm:inline">Hỗ trợ YouTube & Đa nền tảng</span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 py-10 space-y-8">
        {/* Hero & URL Input */}
        <section className="text-center space-y-4">
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-white">
            Tải Video <span className="text-rose-400">MP4</span> & Nhạc{" "}
            <span className="text-orange-400">MP3</span> Trực Tuyến
          </h1>
          <p className="text-zinc-400 text-sm sm:text-base max-w-xl mx-auto">
            Dán đường dẫn video YouTube để xem trước, chọn chất lượng mong muốn
            và lưu về thư mục Downloads hoặc tự chọn thư mục trên máy.
          </p>

          <form
            onSubmit={handleAnalyze}
            className="mt-6 flex flex-col sm:flex-row gap-2.5 max-w-2xl mx-auto"
          >
            <div className="relative flex-1">
              <input
                type="url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="Dán link video vào đây (ví dụ: https://www.youtube.com/watch?v=...)"
                className="w-full h-12 pl-4 pr-20 rounded-xl bg-zinc-900/90 border border-zinc-800 text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-rose-500/60 focus:border-rose-500 transition"
              />
              <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
                {url && (
                  <button
                    type="button"
                    onClick={() => {
                      setUrl("");
                      setError(null);
                    }}
                    title="Xóa link"
                    className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 transition"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={handlePaste}
                  title="Dán từ Clipboard"
                  className="px-2.5 py-1.5 rounded-lg text-xs font-medium bg-zinc-800 text-zinc-300 hover:bg-zinc-700 hover:text-white flex items-center gap-1 transition"
                >
                  <ClipboardPaste className="w-3.5 h-3.5" />
                  Dán
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loadingInfo}
              className="h-12 px-6 rounded-xl bg-gradient-to-r from-rose-500 to-orange-500 hover:from-rose-600 hover:to-orange-600 disabled:opacity-60 text-white font-semibold flex items-center justify-center gap-2 shadow-lg shadow-rose-500/20 transition cursor-pointer"
            >
              {loadingInfo ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Đang phân tích...
                </>
              ) : (
                <>
                  <Search className="w-4 h-4" />
                  Phân tích link
                </>
              )}
            </button>
          </form>

          {error && (
            <div className="max-w-2xl mx-auto mt-3 p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-sm flex items-start gap-2.5 text-left">
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0 text-red-400" />
              <span>{error}</span>
            </div>
          )}
        </section>

        {/* Video Preview & Download Options */}
        {info && (
          <section className="rounded-2xl bg-zinc-900/70 border border-zinc-800 p-5 sm:p-6 shadow-xl space-y-6">
            <div className="flex flex-col sm:flex-row gap-5">
              {/* Thumbnail */}
              <div className="relative sm:w-64 shrink-0 rounded-xl overflow-hidden bg-zinc-800 aspect-video">
                {info.thumbnail ? (
                  <img
                    src={info.thumbnail}
                    alt={info.title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-zinc-500">
                    <Film className="w-10 h-10" />
                  </div>
                )}
                <span className="absolute bottom-2 right-2 px-2 py-0.5 rounded-md bg-black/80 text-white text-xs font-mono">
                  {info.duration_text}
                </span>
              </div>

              {/* Metadata */}
              <div className="flex-1 flex flex-col justify-between space-y-3">
                <div>
                  <span className="inline-block text-xs font-medium px-2.5 py-0.5 rounded-full bg-rose-500/15 text-rose-300 border border-rose-500/25 mb-2">
                    {info.extractor}
                  </span>
                  <h2 className="text-lg sm:text-xl font-semibold text-white line-clamp-2">
                    {info.title}
                  </h2>
                  <p className="text-sm text-zinc-400 mt-1">
                    Kênh: <span className="text-zinc-200">{info.uploader}</span>
                  </p>
                </div>

                {/* Format Tabs */}
                <div className="flex gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => handleFormatChange("mp4")}
                    disabled={downloading}
                    className={`flex-1 py-2.5 px-4 rounded-xl font-medium text-sm flex items-center justify-center gap-2 border transition cursor-pointer ${
                      format === "mp4"
                        ? "bg-rose-500/15 border-rose-500 text-rose-300"
                        : "bg-zinc-950/60 border-zinc-800 text-zinc-400 hover:text-zinc-200"
                    }`}
                  >
                    <Film className="w-4 h-4" />
                    Video MP4
                  </button>
                  <button
                    type="button"
                    onClick={() => handleFormatChange("mp3")}
                    disabled={downloading}
                    className={`flex-1 py-2.5 px-4 rounded-xl font-medium text-sm flex items-center justify-center gap-2 border transition cursor-pointer ${
                      format === "mp3"
                        ? "bg-orange-500/15 border-orange-500 text-orange-300"
                        : "bg-zinc-950/60 border-zinc-800 text-zinc-400 hover:text-zinc-200"
                    }`}
                  >
                    <Music className="w-4 h-4" />
                    Âm thanh MP3
                  </button>
                </div>
              </div>
            </div>

            {/* Quality Selector */}
            <div className="space-y-2.5">
              <label className="text-xs font-medium uppercase tracking-wider text-zinc-400">
                Chọn chất lượng ({format.toUpperCase()})
              </label>
              <div className="flex flex-wrap gap-2">
                {currentQualities.map((q) => (
                  <button
                    key={q.value}
                    type="button"
                    disabled={downloading}
                    onClick={() => setQuality(q.value)}
                    className={`px-3.5 py-2 rounded-xl text-sm font-medium border transition cursor-pointer ${
                      quality === q.value
                        ? "bg-white text-zinc-950 border-white"
                        : "bg-zinc-950/60 text-zinc-300 border-zinc-800 hover:border-zinc-700"
                    }`}
                  >
                    {q.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Progress Bar */}
            {downloading && progress && (
              <div className="p-4 rounded-xl bg-zinc-950/80 border border-zinc-800 space-y-2">
                <div className="flex justify-between text-xs text-zinc-300">
                  <span className="flex items-center gap-2">
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-rose-400" />
                    {progress.stage}
                  </span>
                  <span className="font-mono">
                    {progress.percent !== null
                      ? `${progress.percent}% (${formatBytes(progress.loadedBytes)} / ${formatBytes(progress.totalBytes || 0)})`
                      : formatBytes(progress.loadedBytes)}
                  </span>
                </div>
                <div className="h-2 rounded-full bg-zinc-800 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-rose-500 to-orange-500 transition-all duration-200"
                    style={{
                      width:
                        progress.percent !== null
                          ? `${progress.percent}%`
                          : "100%",
                    }}
                  />
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-3 pt-1">
              <button
                type="button"
                disabled={downloading}
                onClick={() => handleDownload("default")}
                className="flex-1 h-12 px-5 rounded-xl bg-gradient-to-r from-rose-500 to-orange-500 hover:from-rose-600 hover:to-orange-600 disabled:opacity-50 text-white font-semibold flex items-center justify-center gap-2 shadow-lg shadow-rose-500/20 transition cursor-pointer"
              >
                <Download className="w-4 h-4" />
                Tải về ngay (Mặc định: Downloads)
              </button>

              <button
                type="button"
                disabled={downloading}
                onClick={() => handleDownload("custom")}
                title={
                  supportsCustomPicker
                    ? "Mở hộp thoại chọn thư mục và tên file lưu"
                    : "Chỉ hỗ trợ trên trình duyệt Chrome / Edge"
                }
                className="h-12 px-5 rounded-xl bg-zinc-800 hover:bg-zinc-700 disabled:opacity-50 text-zinc-100 font-medium flex items-center justify-center gap-2 border border-zinc-700 transition cursor-pointer"
              >
                <FolderOpen className="w-4 h-4 text-amber-400" />
                Chọn thư mục lưu...
              </button>
            </div>
          </section>
        )}

        {/* Session Download History */}
        {history.length > 0 && (
          <section className="rounded-2xl bg-zinc-900/50 border border-zinc-800/80 p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-zinc-200 flex items-center gap-2">
                <History className="w-4 h-4 text-zinc-400" />
                Lịch sử tải trong phiên ({history.length})
              </h3>
              <button
                type="button"
                onClick={() => setHistory([])}
                className="text-xs text-zinc-400 hover:text-zinc-200 flex items-center gap-1 transition cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Xóa danh sách
              </button>
            </div>

            <ul className="divide-y divide-zinc-800/80">
              {history.map((item) => (
                <li
                  key={item.id}
                  className="py-2.5 flex items-center justify-between gap-3 text-sm"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span className="truncate text-zinc-200">{item.title}</span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0 text-xs">
                    <span className="px-2 py-0.5 rounded bg-zinc-800 text-zinc-300 uppercase">
                      {item.format} • {item.quality}
                    </span>
                    <span className="text-zinc-500 hidden sm:inline">
                      {item.savedMode === "custom" ? "Thư mục tự chọn" : "Downloads"}
                    </span>
                    <span className="text-zinc-500">{item.timestamp}</span>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-zinc-900 py-5 text-center text-xs text-zinc-500">
        MazDownloader • Hỗ trợ tải video MP4 & âm thanh MP3 trực tuyến
      </footer>
    </div>
  );
}
