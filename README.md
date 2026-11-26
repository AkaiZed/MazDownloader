# MazDownloader

Cổng tải file và phần mềm trực tuyến (**`.exe`**, **`.apk`**, **`.zip`**) dành cho các dự án cá nhân — cho phép người dùng tải trực tiếp về máy hoặc chọn thư mục lưu mong muốn ngay trên trình duyệt.

- **Trang web:** [mazdownloader.vercel.app](https://mazdownloader.vercel.app)

## Mục tiêu dự án

- Tập hợp và cung cấp đường dẫn tải chính thức, an toàn cho các bản phát hành phần mềm (Windows `.exe`, Android `.apk`) từ các dự án trên GitHub.
- Hiển thị thông tin phiên bản, dung lượng và hỗ trợ người dùng chọn nơi lưu file (mặc định `Downloads` hoặc tự chọn thư mục trên Chrome / Edge).

## Cấu trúc thư mục

```text
MazDownloader/
├── frontend/          # Giao diện Web (Next.js App Router, Tailwind CSS) — Deploy trên Vercel
└── README.md
```

## Chạy ở Local

```powershell
cd frontend
npm install
npm run dev
```

Mở trình duyệt tại `http://localhost:3000`.
