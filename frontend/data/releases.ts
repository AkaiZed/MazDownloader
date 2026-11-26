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
  repoUrl: string;
  /** Để trống nếu đang là bản demo; khi có link thật (.exe/.apk), nút Tải sẽ tải trực tiếp */
  downloadUrl?: string;
  highlights: string[];
};

export const DEMO_RELEASES: ReleaseItem[] = [
  {
    id: "remotepc-win",
    name: "RemotePC Desktop",
    tagline: "Điều khiển & giám sát máy tính từ xa",
    description:
      "Ứng dụng máy chủ Windows giúp kết nối, truyền màn hình và thao tác chuột/phím từ xa với độ trễ thấp.",
    version: "v1.2.0",
    platform: "exe",
    platformLabel: "Windows (.exe)",
    fileName: "RemotePC-Setup-v1.2.0.exe",
    fileSize: "42.5 MB",
    updatedAt: "26/11/2026",
    repoUrl: "https://github.com/AkaiZed/RemotePC",
    highlights: ["Windows 10 / 11 (x64)", "Hỗ trợ chọn thư mục cài đặt", "Demo Preview"],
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
    repoUrl: "https://github.com/AkaiZed/RemotePC",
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
    id: "mazgetter-win",
    name: "MazGetter",
    tagline: "Công cụ tải video MP4 & nhạc MP3 đa nền tảng",
    description:
      "Bản đóng gói gọn nhẹ hỗ trợ tải video và trích xuất âm thanh chất lượng cao trực tiếp trên máy tính.",
    version: "v1.0.0",
    platform: "zip",
    platformLabel: "Portable (.zip)",
    fileName: "MazGetter-Portable-v1.0.0.zip",
    fileSize: "38.5 MB",
    updatedAt: "27/11/2026",
    repoUrl: "https://github.com/AkaiZed/MazDownloader",
    highlights: ["Giải nén chạy ngay", "Hỗ trợ MP4 & MP3", "Demo Preview"],
  },
];

export const GITHUB_REPOS = [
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
