# MazDownloader

Ứng dụng web tải video **MP4** chất lượng cao và trích xuất âm thanh **MP3** trực tuyến, hỗ trợ YouTube và sẵn sàng mở rộng đa nền tảng.

## Tính năng chính

- **Phân tích link nhanh:** Dán URL để xem trước thumbnail, tiêu đề, kênh và thời lượng video.
- **Lựa chọn định dạng & chất lượng:**
  - **MP4:** 4K (2160p), 2K (1440p), Full HD (1080p), HD (720p), SD (480p), 360p...
  - **MP3:** 320 kbps, 192 kbps, 128 kbps.
- **Tùy chọn nơi lưu file:**
  - **Mặc định:** Lưu thẳng vào thư mục `Downloads` của trình duyệt.
  - **Tự chọn thư mục lưu:** Hỗ trợ hộp thoại chọn thư mục & đổi tên file trực tiếp (qua File System Access API trên Chrome / Edge).
- **Theo dõi tiến trình & lịch sử tải:** Hiển thị `%` và dung lượng đã tải trong phiên làm việc.

## Kiến trúc dự án

```text
MazDownloader/
├── frontend/          # Next.js (App Router, Tailwind CSS) — Deploy trên Vercel
├── backend/           # FastAPI + yt-dlp + FFmpeg — Xử lý & stream media
├── start-dev.ps1      # Script khởi chạy nhanh cả Backend & Frontend ở local
└── README.md
```

## Cài đặt & chạy ở Local

### Yêu cầu môi trường
- **Node.js** >= 20
- **Python** >= 3.11
- **FFmpeg** (đã cài trên máy và có trong `PATH`)

### 1. Chạy Backend (`backend/`)

```powershell
cd backend
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

> Nếu bạn dùng môi trường ảo dùng chung (ví dụ `E:\ProfileGit\Enviroment\python\mediadownloader-venv`), chỉ cần kích hoạt trực tiếp venv đó thay vì tạo `.venv` mới.

### 2. Chạy Frontend (`frontend/`)

```powershell
cd frontend
copy .env.example .env.local
npm install
npm run dev
```

Mở trình duyệt tại `http://localhost:3000`.

### Khởi chạy nhanh bằng 1 lệnh (Windows)

```powershell
.\start-dev.ps1
```

## Triển khai trực tuyến (Deploy)

1. **Backend (`backend/`) — Chọn 1 trong 2 nền tảng miễn phí:**
   - **Hugging Face Spaces (Khuyên dùng - 2 vCPU, 16GB RAM Free):**
     1. Tạo Space mới trên Hugging Face -> chọn **SDK: Docker** -> **Blank**.
     2. Tạo `README.md` trong Space với phần đầu:
        ```yaml
        ---
        title: MazDownloader API
        sdk: docker
        app_port: 7860
        ---
        ```
     3. Upload thư mục `backend/` (hoặc kết nối GitHub) và đặt biến môi trường `PORT=7860`, `ALLOWED_ORIGINS=https://mazdownloader.vercel.app`.
   - **Render (Free):**
     - Import repo bằng `render.yaml`.
   - **Biến môi trường tùy chọn cho YouTube trên Cloud:**
     - `YT_COOKIES_B64`: Chuỗi Base64 của file `cookies.txt` (xem mẫu mock tại `backend/cookies.example.txt`, tạo chuỗi bằng `backend/encode_cookies.ps1`).
     - `YT_PROXY`: URL proxy dân cư (nếu có), ví dụ `http://user:pass@host:port`.
2. **Frontend (`frontend/`):**
   - Deploy trên **Vercel** với Root Directory là `frontend`.
   - Thêm biến môi trường `NEXT_PUBLIC_API_URL` trỏ tới URL của Backend đã deploy.
