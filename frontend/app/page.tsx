"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Code2,
  Cpu,
  Download,
  ExternalLink,
  FolderOpen,
  Globe,
  HardDriveDownload,
  Info,
  Mail,
  Package,
  Search,
  ShieldCheck,
  Smartphone,
  Sparkles,
  User,
} from "lucide-react";
import {
  DEMO_RELEASES,
  GITHUB_REPOS,
  PlatformType,
  ReleaseItem,
} from "@/data/releases";

type FilterType = "all" | PlatformType;

function GitHubIcon({ className = "w-4 h-4" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
    </svg>
  );
}

export default function Home() {
  const [filter, setFilter] = useState<FilterType>("all");
  const [query, setQuery] = useState("");
  const [notice, setNotice] = useState<{
    title: string;
    message: string;
  } | null>(null);

  const heroRef = useRef<HTMLElement | null>(null);
  const blackHoleLayerRef = useRef<HTMLDivElement | null>(null);
  const glowLayerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const hero = heroRef.current;
    if (!hero) return;

    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let rafId = 0;

    const handlePointerMove = (e: PointerEvent) => {
      const rect = hero.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      targetX = Math.max(-1, Math.min(1, nx));
      targetY = Math.max(-1, Math.min(1, ny));
    };

    const handlePointerLeave = () => {
      targetX = 0;
      targetY = 0;
    };

    const tick = () => {
      currentX += (targetX - currentX) * 0.065;
      currentY += (targetY - currentY) * 0.065;

      if (blackHoleLayerRef.current) {
        const tx = currentX * 26;
        const ty = currentY * 18;
        const rx = -currentY * 6;
        const ry = currentX * 8;
        blackHoleLayerRef.current.style.transform = `perspective(1200px) translate3d(${tx}px, ${ty}px, 0) rotateX(${rx}deg) rotateY(${ry}deg)`;
      }

      if (glowLayerRef.current) {
        const gx = currentX * 55;
        const gy = currentY * 40;
        glowLayerRef.current.style.transform = `translate3d(${gx}px, ${gy}px, 0)`;
      }

      rafId = requestAnimationFrame(tick);
    };

    hero.addEventListener("pointermove", handlePointerMove);
    hero.addEventListener("pointerleave", handlePointerLeave);
    rafId = requestAnimationFrame(tick);

    return () => {
      hero.removeEventListener("pointermove", handlePointerMove);
      hero.removeEventListener("pointerleave", handlePointerLeave);
      cancelAnimationFrame(rafId);
    };
  }, []);

  const supportsCustomPicker = useMemo(() => {
    return typeof window !== "undefined" && "showSaveFilePicker" in window;
  }, []);

  const filteredReleases = useMemo(() => {
    return DEMO_RELEASES.filter((item) => {
      const matchesFilter = filter === "all" || item.platform === filter;
      const q = query.trim().toLowerCase();
      const matchesQuery =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.tagline.toLowerCase().includes(q) ||
        item.fileName.toLowerCase().includes(q);
      return matchesFilter && matchesQuery;
    });
  }, [filter, query]);

  const handleDownload = async (
    item: ReleaseItem,
    mode: "default" | "custom"
  ) => {
    if (!item.downloadUrl) {
      setNotice({
        title: `Bản Demo: ${item.fileName}`,
        message:
          mode === "custom"
            ? "Đây là giao diện demo. Khi bạn gắn link file thật (.exe / .apk / GitHub Release), nút này sẽ mở hộp thoại cho người dùng chọn thư mục lưu trên máy."
            : "Đây là giao diện demo. Khi bạn gắn link file thật (.exe / .apk / GitHub Release), trình duyệt sẽ tải trực tiếp file này vào thư mục Downloads.",
      });
      return;
    }

    if (mode === "custom") {
      if (!supportsCustomPicker) {
        setNotice({
          title: "Trình duyệt chưa hỗ trợ",
          message:
            "Tính năng chọn thư mục trực tiếp chỉ hỗ trợ trên Chrome hoặc Edge. Vui lòng dùng nút Tải về mặc định.",
        });
        return;
      }

      try {
        const picker = window as unknown as {
          showSaveFilePicker: (opts: {
            suggestedName: string;
          }) => Promise<FileSystemFileHandle>;
        };
        const handle = await picker.showSaveFilePicker({
          suggestedName: item.fileName,
        });
        const res = await fetch(item.downloadUrl);
        if (!res.ok || !res.body) throw new Error("Không thể tải file.");
        const writable = await handle.createWritable();
        await res.body.pipeTo(writable);
        setNotice({
          title: "Tải xuống hoàn tất",
          message: `Đã lưu ${item.fileName} vào thư mục bạn đã chọn.`,
        });
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setNotice({
          title: "Không thể lưu file",
          message: "Có lỗi khi ghi file hoặc CORS từ nguồn tải chưa cho phép.",
        });
      }
      return;
    }

    const anchor = document.createElement("a");
    anchor.href = item.downloadUrl;
    anchor.download = item.fileName;
    anchor.target = "_blank";
    anchor.rel = "noopener noreferrer";
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
  };

  return (
    <div className="min-h-screen bg-black text-zinc-100 flex flex-col overflow-x-hidden">
      {/* Top Floating Navigation */}
      <header className="sticky top-0 z-40 bg-black/75 backdrop-blur-xl border-b border-white/5">
        <div className="max-w-6xl mx-auto px-5 h-16 flex items-center justify-between gap-4">
          {/* Brand Monogram */}
          <a
            href="#"
            className="flex items-center gap-2.5 text-white font-mono tracking-[0.2em] text-sm font-bold"
          >
            <span className="inline-flex items-center justify-center w-8 h-8 rounded-lg border border-amber-500/40 bg-amber-500/10 text-amber-300">
              M·Z
            </span>
            <span className="hidden sm:inline text-xs uppercase text-zinc-300 tracking-widest">
              MazDownloader
            </span>
          </a>

          {/* Center Pill Nav */}
          <nav className="hidden md:flex items-center gap-1 px-3 py-1.5 rounded-full bg-zinc-950/90 border border-white/15 shadow-[0_0_25px_rgba(245,158,11,0.08)]">
            <a
              href="#features"
              className="px-3 py-1 text-xs text-zinc-300 hover:text-white rounded-full hover:bg-white/5 transition"
            >
              Giới thiệu
            </a>
            <a
              href="#download"
              className="px-3 py-1 text-xs text-zinc-300 hover:text-white rounded-full hover:bg-white/5 transition"
            >
              Danh mục tải
            </a>
            <a
              href="#github"
              className="px-3 py-1 text-xs text-zinc-300 hover:text-white rounded-full hover:bg-white/5 transition"
            >
              GitHub
            </a>
            <a
              href="#portfolio"
              className="px-3 py-1 text-xs text-zinc-300 hover:text-white rounded-full hover:bg-white/5 transition"
            >
              Portfolio
            </a>
            <a
              href="#contact"
              className="px-3 py-1 text-xs text-zinc-300 hover:text-white rounded-full hover:bg-white/5 transition"
            >
              Liên hệ
            </a>
          </nav>

          {/* Right GitHub Icon */}
          <a
            href="https://github.com/AkaiZed/MazDownloader"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GitHub AkaiZed"
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-white/15 bg-white/5 hover:bg-white/10 text-xs text-zinc-200 transition"
          >
            <GitHubIcon className="w-4 h-4" />
            <span className="hidden sm:inline">AkaiZed</span>
          </a>
        </div>
      </header>

      {/* Hero Section — Black Hole Aesthetic */}
      <section
        ref={heroRef}
        className="relative min-h-[88vh] flex flex-col justify-between max-w-6xl w-full mx-auto px-5 sm:px-8 pt-10 pb-14"
      >
        {/* High-res Gargantua Black Hole Centerpiece with Mouse Parallax */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden"
        >
          {/* Interactive mouse-following ambient aura */}
          <div
            ref={glowLayerRef}
            className="absolute w-[520px] h-[520px] rounded-full bg-radial from-amber-500/18 via-orange-500/5 to-transparent blur-3xl will-change-transform"
          />

          {/* 3D tilting & breathing Black Hole layer */}
          <div
            ref={blackHoleLayerRef}
            className="relative w-full max-w-[1080px] aspect-video flex items-center justify-center will-change-transform"
          >
            <img
              src="/black-hole.jpg"
              alt=""
              className="w-full h-full object-contain mix-blend-screen opacity-95 select-none animate-blackhole-float"
            />
            {/* Seamless radial fade to #000000 */}
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_45%,#000000_92%)]" />
          </div>
        </div>

        {/* Top-left Hero Title */}
        <div className="relative z-10 pt-2">
          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-semibold tracking-tight text-white">
            MazDownloader
          </h1>
        </div>

        {/* Bottom Left + Bottom Right Hero Content */}
        <div className="relative z-10 flex flex-col md:flex-row md:items-end justify-between gap-8 pt-44 sm:pt-56">
          <div className="max-w-sm space-y-4">
            <p className="text-xl sm:text-2xl font-medium text-white leading-snug">
              Cổng phát hành &amp; tải ứng dụng
              <br />
              tập trung cho mọi dự án
            </p>
            <p className="text-sm text-zinc-400 leading-relaxed">
              Hỗ trợ tải trực tiếp các gói cài đặt Windows (.exe), Android (.apk)
              và bản nén (.zip) với tùy chọn chọn thư mục lưu ngay trên trình duyệt.
            </p>
            <div className="pt-1 flex flex-wrap items-center gap-3">
              <a
                href="#download"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-zinc-900/90 hover:bg-amber-500 hover:text-black border border-white/20 text-sm font-medium text-white transition"
              >
                Download Now
                <ArrowRight className="w-4 h-4" />
              </a>
              <a
                href="https://nguyen-dinh-manh.vercel.app"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full border border-white/10 hover:border-white/30 text-sm text-zinc-300 hover:text-white transition"
              >
                ndmanh.vercel
                <ArrowUpRight className="w-4 h-4" />
              </a>
            </div>
          </div>

          <div className="md:text-right space-y-1 shrink-0">
            <div className="inline-flex items-center gap-1.5 text-xs uppercase tracking-widest text-amber-300/90">
              <Sparkles className="w-3.5 h-3.5" />
              All-new Hub 2.0
            </div>
            <p
              className="text-5xl sm:text-6xl lg:text-7xl italic font-normal text-white leading-[0.95] pr-1"
              style={{ fontFamily: "var(--font-serif-display), Georgia, serif" }}
            >
              Release
              <br />
              Hub.
            </p>
          </div>
        </div>
      </section>

      {/* Demo / Action Notice Toast */}
      {notice && (
        <div className="fixed bottom-5 right-5 z-50 max-w-md rounded-2xl bg-zinc-950/95 border border-amber-500/40 p-4 shadow-2xl backdrop-blur-md">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-2.5">
              <Info className="w-4 h-4 text-amber-400 mt-0.5 shrink-0" />
              <div>
                <p className="text-sm font-semibold text-white">
                  {notice.title}
                </p>
                <p className="text-xs text-zinc-300 mt-1 leading-relaxed">
                  {notice.message}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setNotice(null)}
              className="text-xs text-zinc-400 hover:text-white px-2 py-1 rounded-lg hover:bg-white/5 cursor-pointer"
            >
              Đóng
            </button>
          </div>
        </div>
      )}

      {/* Section 1: Giới thiệu trang web */}
      <section
        id="features"
        className="max-w-6xl w-full mx-auto px-5 py-20 border-t border-white/10"
      >
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-amber-400 mb-2">
              Giới thiệu hệ thống
            </p>
            <h2 className="text-3xl sm:text-4xl font-semibold text-white">
              Một điểm đến cho mọi bản phát hành
            </h2>
          </div>
          <p className="text-sm text-zinc-400 max-w-md">
            Thiết kế tối giản, tốc độ cao — giúp người dùng tải đúng phiên bản
            của từng dự án mà không phải tìm kiếm rải rác trên nhiều repo.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="rounded-2xl bg-zinc-950 border border-white/10 p-6 space-y-3 hover:border-amber-500/40 transition">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-300">
              <HardDriveDownload className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-semibold text-white">
              Đa định dạng .EXE / .APK / .ZIP
            </h3>
            <p className="text-sm text-zinc-400 leading-relaxed">
              Phân loại rõ ràng cho máy tính Windows, điện thoại Android và các
              gói portable giải nén chạy ngay.
            </p>
          </div>

          <div className="rounded-2xl bg-zinc-950 border border-white/10 p-6 space-y-3 hover:border-amber-500/40 transition">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-300">
              <FolderOpen className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-semibold text-white">
              Tự chọn thư mục lưu file
            </h3>
            <p className="text-sm text-zinc-400 leading-relaxed">
              Mặc định tải vào thư mục Downloads hoặc mở hộp thoại chọn thư mục
              lưu mong muốn trên Chrome / Edge.
            </p>
          </div>

          <div className="rounded-2xl bg-zinc-950 border border-white/10 p-6 space-y-3 hover:border-amber-500/40 transition">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-300">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-semibold text-white">
              Liên kết trực tiếp GitHub Releases
            </h3>
            <p className="text-sm text-zinc-400 leading-relaxed">
              Mỗi ứng dụng đều đính kèm phiên bản, dung lượng, ngày cập nhật và
              đường dẫn mã nguồn minh bạch trên GitHub.
            </p>
          </div>
        </div>
      </section>

      {/* Section 2: Danh mục tải */}
      <section
        id="download"
        className="max-w-6xl w-full mx-auto px-5 py-20 border-t border-white/10"
      >
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-amber-400 mb-2">
              Danh mục tải xuống
            </p>
            <h2 className="text-3xl sm:text-4xl font-semibold text-white">
              Ứng dụng &amp; Gói cài đặt (Demo)
            </h2>
          </div>

          {/* Filter & Search */}
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Tìm tên app, đuôi file..."
                className="h-10 pl-9 pr-4 rounded-full bg-zinc-950 border border-white/15 text-sm text-zinc-200 placeholder:text-zinc-500 focus:outline-none focus:border-amber-400 w-full sm:w-60"
              />
            </div>

            <div className="flex flex-wrap gap-1.5 p-1 rounded-full bg-zinc-950 border border-white/15">
              {(
                [
                  { id: "all", label: "Tất cả" },
                  { id: "exe", label: "Windows (.exe)" },
                  { id: "apk", label: "Android (.apk)" },
                  { id: "zip", label: "Portable (.zip)" },
                ] as { id: FilterType; label: string }[]
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilter(tab.id)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition cursor-pointer ${
                    filter === tab.id
                      ? "bg-amber-400 text-black"
                      : "text-zinc-400 hover:text-white"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filteredReleases.map((item) => (
            <div
              key={item.id}
              className="rounded-2xl bg-zinc-950/90 border border-white/10 p-6 flex flex-col justify-between gap-5 hover:border-amber-500/40 transition"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center text-amber-300">
                      {item.platform === "apk" ? (
                        <Smartphone className="w-5 h-5" />
                      ) : item.platform === "exe" ? (
                        <Cpu className="w-5 h-5" />
                      ) : (
                        <Package className="w-5 h-5" />
                      )}
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-white">
                        {item.name}
                      </h3>
                      <p className="text-xs text-zinc-400">{item.tagline}</p>
                    </div>
                  </div>

                  <span className="px-2.5 py-1 rounded-full text-xs font-mono bg-amber-500/10 text-amber-300 border border-amber-500/30">
                    {item.version}
                  </span>
                </div>

                <p className="text-sm text-zinc-400 leading-relaxed">
                  {item.description}
                </p>

                <div className="flex flex-wrap gap-2 pt-1">
                  <span className="text-xs px-2.5 py-1 rounded-lg bg-white/5 text-zinc-300 border border-white/10">
                    {item.platformLabel}
                  </span>
                  <span className="text-xs px-2.5 py-1 rounded-lg bg-white/5 text-zinc-300 border border-white/10 font-mono">
                    {item.fileSize}
                  </span>
                  <span className="text-xs px-2.5 py-1 rounded-lg bg-white/5 text-zinc-400 border border-white/10">
                    Cập nhật: {item.updatedAt}
                  </span>
                </div>
              </div>

              <div className="pt-3 border-t border-white/10 flex flex-col sm:flex-row gap-2.5">
                <button
                  type="button"
                  onClick={() => handleDownload(item, "default")}
                  className="flex-1 h-10 px-4 rounded-xl bg-white text-black hover:bg-amber-400 font-semibold text-xs flex items-center justify-center gap-2 transition cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  Tải về ({item.platform.toUpperCase()})
                </button>
                <button
                  type="button"
                  onClick={() => handleDownload(item, "custom")}
                  className="h-10 px-4 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-zinc-200 text-xs font-medium flex items-center justify-center gap-2 transition cursor-pointer"
                >
                  <FolderOpen className="w-4 h-4 text-amber-300" />
                  Chọn nơi lưu...
                </button>
                <a
                  href={item.repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  title="Xem mã nguồn trên GitHub"
                  className="h-10 w-10 shrink-0 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-zinc-300 hover:text-white flex items-center justify-center transition"
                >
                  <GitHubIcon className="w-4 h-4" />
                </a>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Section 3: GitHub Repositories */}
      <section
        id="github"
        className="max-w-6xl w-full mx-auto px-5 py-20 border-t border-white/10"
      >
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-amber-400 mb-2">
              Mã nguồn mở
            </p>
            <h2 className="text-3xl sm:text-4xl font-semibold text-white">
              Kho lưu trữ GitHub
            </h2>
          </div>
          <a
            href="https://github.com/AkaiZed"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-sm text-amber-300 hover:text-amber-200 transition"
          >
            Xem toàn bộ trang GitHub (@AkaiZed)
            <ExternalLink className="w-4 h-4" />
          </a>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {GITHUB_REPOS.map((repo) => (
            <a
              key={repo.name}
              href={repo.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group rounded-2xl bg-zinc-950 border border-white/10 p-5 flex flex-col justify-between gap-4 hover:border-amber-500/50 transition"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Code2 className="w-4 h-4 text-amber-400" />
                  <ArrowUpRight className="w-4 h-4 text-zinc-500 group-hover:text-white transition" />
                </div>
                <h3 className="font-semibold text-white group-hover:text-amber-300 transition">
                  {repo.name}
                </h3>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  {repo.desc}
                </p>
              </div>
              <span className="text-[11px] font-mono text-zinc-500">
                {repo.lang}
              </span>
            </a>
          ))}
        </div>
      </section>

      {/* Section 4: Portfolio ndmanh.vercel */}
      <section
        id="portfolio"
        className="max-w-6xl w-full mx-auto px-5 py-20 border-t border-white/10"
      >
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-zinc-950 via-zinc-950 to-amber-950/30 border border-white/15 p-8 sm:p-12">
          <div className="absolute -right-24 -top-24 w-72 h-72 rounded-full bg-amber-500/15 blur-3xl pointer-events-none" />

          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="space-y-4 max-w-2xl">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-xs text-amber-300">
                <User className="w-3.5 h-3.5" />
                Trang cá nhân &amp; Hồ sơ năng lực
              </div>
              <h2 className="text-3xl sm:text-4xl font-semibold text-white">
                Nguyễn Đình Mạnh — Portfolio
              </h2>
              <p className="text-sm sm:text-base text-zinc-300 leading-relaxed">
                Khám phá thêm về hành trình lập trình, kỹ năng công nghệ, kinh
                nghiệm thực chiến và các sản phẩm web/app đã xây dựng tại trang
                Portfolio chính thức.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 shrink-0">
              <a
                href="https://nguyen-dinh-manh.vercel.app"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-amber-400 hover:bg-amber-300 text-black font-semibold text-sm transition"
              >
                <Globe className="w-4 h-4" />
                Mở nguyen-dinh-manh.vercel.app
                <ArrowUpRight className="w-4 h-4" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Section 5: Liên hệ */}
      <section
        id="contact"
        className="max-w-6xl w-full mx-auto px-5 py-20 border-t border-white/10"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
          <div className="space-y-3">
            <p className="text-xs uppercase tracking-[0.2em] text-amber-400">
              Liên hệ &amp; Hỗ trợ
            </p>
            <h2 className="text-3xl font-semibold text-white">
              Kết nối với tác giả
            </h2>
            <p className="text-sm text-zinc-400 leading-relaxed max-w-md">
              Nếu bạn gặp lỗi khi cài đặt file `.exe` / `.apk`, cần góp ý tính
              năng hoặc muốn hợp tác phát triển dự án, hãy liên hệ trực tiếp qua
              các kênh dưới đây.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <a
              href="https://github.com/AkaiZed"
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-2xl bg-zinc-950 border border-white/10 p-5 hover:border-amber-500/40 transition flex items-center gap-3.5"
            >
              <GitHubIcon className="w-5 h-5 text-amber-300 shrink-0" />
              <div>
                <p className="text-sm font-medium text-white">GitHub</p>
                <p className="text-xs text-zinc-400">github.com/AkaiZed</p>
              </div>
            </a>

            <a
              href="https://nguyen-dinh-manh.vercel.app"
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-2xl bg-zinc-950 border border-white/10 p-5 hover:border-amber-500/40 transition flex items-center gap-3.5"
            >
              <Globe className="w-5 h-5 text-amber-300 shrink-0" />
              <div>
                <p className="text-sm font-medium text-white">Portfolio</p>
                <p className="text-xs text-zinc-400">
                  nguyen-dinh-manh.vercel.app
                </p>
              </div>
            </a>

            <a
              href="mailto:contact@mazdownloader.local"
              className="rounded-2xl bg-zinc-950 border border-white/10 p-5 hover:border-amber-500/40 transition flex items-center gap-3.5 sm:col-span-2"
            >
              <Mail className="w-5 h-5 text-amber-300 shrink-0" />
              <div>
                <p className="text-sm font-medium text-white">
                  Email liên hệ (Demo)
                </p>
                <p className="text-xs text-zinc-400">
                  Có thể thay bằng Gmail / Facebook / Zalo chính thức của bạn
                </p>
              </div>
            </a>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/10 py-8 text-center text-xs text-zinc-500">
        <div className="max-w-6xl mx-auto px-5 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>© 2026 MazDownloader • Developed by Nguyễn Đình Mạnh</span>
          <span className="font-mono text-zinc-600">
            mazdownloader.vercel.app
          </span>
        </div>
      </footer>
    </div>
  );
}
