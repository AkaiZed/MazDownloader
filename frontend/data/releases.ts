export type PlatformType = "exe" | "apk" | "zip";

export type ReleaseItem = {
  id: string;
  name: string;
  tagline: string;
  description: string;
  version: string;
  platform: PlatformType;
  platformLabel: string;
  fileName: string;
  fileSize: string;
  updatedAt: string;
  /** Để trống nếu repo riêng tư; nút GitHub sẽ được ẩn */
  repoUrl?: string;
  /** Để trống nếu đang là bản demo; khi có link thật (.exe/.apk), nút Tải sẽ tải trực tiếp */
  downloadUrl?: string;
  highlights: string[];
};

export const DEMO_RELEASES: ReleaseItem[] = [
  {
    id: "konmenu-win",
    name: "KonMenu Launcher",
    tagline: "Launcher song ngữ cho bộ K-ON! Desktop Accessory",
    description:
      "Bật/tắt nhân vật, đồng hồ, lịch; đổi hình nền, con trỏ chuột, icon và giọng nói trên Windows. Cần tải thêm bộ tài nguyên K-ON! theo hướng dẫn trên GitHub để sử dụng.",
    version: "v0.1.0",
    platform: "exe",
    platformLabel: "Windows (.exe)",
    fileName: "KonMenu-Setup-0.1.0.exe",
    fileSize: "3.2 MB",
    updatedAt: "22/12/2026",
    repoUrl: "https://github.com/AkaiZed/konmenu-launcher",
    downloadUrl:
      "https://github.com/AkaiZed/konmenu-launcher/releases/download/v0.1.0/KonMenu-Setup-0.1.0.exe",
    highlights: ["Windows 10 / 11", "Song ngữ Việt / Anh", "Cần bộ tài nguyên K-ON!"],
  },
  {
    id: "remotepc-android",
    name: "RemotePC Mobile",
    tagline: "Client điều khiển PC trên Android",
    description:
      "Ứng dụng Android kết nối trực tiếp tới máy tính cài RemotePC Desktop qua mạng nội bộ hoặc Internet.",
    version: "v1.2.0",
    platform: "apk",
    platformLabel: "Android (.apk)",
    fileName: "RemotePC-Mobile-v1.2.0.apk",
    fileSize: "18.4 MB",
    updatedAt: "26/11/2026",
    highlights: ["Android 9.0+", "Touchpad & bàn phím ảo", "Demo Preview"],
  },
  {
    id: "appcar-android",
    name: "AppCar / WebCarMaz",
    tagline: "Quản lý phương tiện & hành trình thông minh",
    description:
      "Ứng dụng hỗ trợ theo dõi thông tin xe, lịch bảo dưỡng và tra cứu dữ liệu từ hệ thống WebCarMaz.",
    version: "v1.0.4",
    platform: "apk",
    platformLabel: "Android (.apk)",
    fileName: "AppCar-v1.0.4.apk",
    fileSize: "24.1 MB",
    updatedAt: "25/11/2026",
    repoUrl: "https://github.com/AkaiZed/WebCarMaz",
    highlights: ["Android 8.0+", "Đồng bộ WebCarMaz", "Demo Preview"],
  },
  {
    id: "mazgeter-win",
    name: "MazGeter",
    tagline: "Trình tải AIO đa luồng, Torrent & cắt video/sóng âm MP3/MP4",
    description:
      "Ứng dụng Windows đóng gói sẵn aria2c, yt-dlp & FFmpeg. Hỗ trợ chọn thư mục giải nén, tự tạo Windows Search, kèm Uninstall, cắt sóng âm luyện nghe & kích âm 200%.",
    version: "v1.1.1",
    platform: "exe",
    platformLabel: "Windows (.exe)",
    fileName: "MazGeter-Setup-1.1.1.exe",
    fileSize: "210.2 MB",
    updatedAt: "25/12/2026",
    repoUrl: "https://github.com/AkaiZed/MazGeter",
    downloadUrl:
      "https://github.com/AkaiZed/MazGeter/releases/download/v1.1.1/MazGeter-Setup-1.1.1.exe",
    highlights: ["Chọn thư mục cài + Uninstall", "Tự tạo Windows Search", "Nhúng sẵn FFmpeg + yt-dlp + aria2c"],
  },
];

export const GITHUB_REPOS = [
  {
    name: "MazGeter",
    desc: "Trình tải All-in-One Desktop cho Windows (aria2c + yt-dlp + FFmpeg + Waveform Trimmer).",
    lang: "TypeScript • Electron",
    url: "https://github.com/AkaiZed/MazGeter",
  },
  {
    name: "MazDownloader",
    desc: "Cổng phát hành & tải file (.exe / .apk / .zip) chính thức.",
    lang: "TypeScript • Next.js",
    url: "https://github.com/AkaiZed/MazDownloader",
  },
  {
    name: "NguyenDinhManh",
    desc: "Mã nguồn trang Portfolio cá nhân giới thiệu kỹ năng & dự án.",
    lang: "Web • Portfolio",
    url: "https://github.com/AkaiZed/NguyenDinhManh",
  },
  {
    name: "WebCarMaz",
    desc: "Hệ thống quản lý & trưng bày thông tin xe trực tuyến.",
    lang: "Fullstack Web",
    url: "https://github.com/AkaiZed/WebCarMaz",
  },
  {
    name: "flowchat",
    desc: "Ứng dụng nhắn tin thời gian thực với giao diện hiện đại.",
    lang: "Realtime App",
    url: "https://github.com/AkaiZed/flowchat",
  },
];
