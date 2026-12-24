# MazDownloader

> A download portal for my personal software projects.

**[Live site / Xem trang web](https://mazdownloader.vercel.app)**

![Next.js](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![FastAPI](https://img.shields.io/badge/FastAPI-009688?logo=fastapi&logoColor=white)

[English](#english) · [Tiếng Việt](#tiếng-việt)

## English

A website that collects releases (`.exe`, `.apk`, `.zip`) of my personal projects.

### Download status

| App | Platform | Status |
| --- | --- | --- |
| [MazGeter](https://github.com/AkaiZed/MazGeter) v1.1.0 | Windows | Available from GitHub Releases |
| [KonMenu Launcher](https://github.com/AkaiZed/konmenu-launcher) v0.1.0 | Windows | Available from GitHub Releases |
| RemotePC Mobile | Android | Demo entry, no file yet |
| AppCar / WebCarMaz | Android | Demo entry, no file yet |

### Structure

```text
frontend/    Next.js website, deployed on Vercel
backend/     FastAPI + yt-dlp + FFmpeg API
```

The website does not currently call `backend/`, which is a separate video and audio download API that runs on its own.

### Run locally

#### Frontend

```powershell
cd frontend
npm install
npm run dev
```

Open <http://localhost:3000>.

#### Backend (optional)

Requires Python 3.12 and FFmpeg on your `PATH`.

```powershell
cd backend
pip install -r requirements.txt
python -m uvicorn main:app --reload --port 8000
```

| Endpoint | Purpose |
| --- | --- |
| `GET /api/health` | Check service status |
| `POST /api/info` | Get video details from a URL |
| `GET /api/download` | Download as `mp4` or `mp3` |

| Environment variable | Meaning |
| --- | --- |
| `ALLOWED_ORIGINS` | Comma-separated origins allowed to call the API |
| `YT_COOKIES_B64` | Base64-encoded cookies for yt-dlp (optional) |
| `YT_PROXY` | Proxy for yt-dlp (optional) |

`YT_COOKIES_B64` contains your login session, so never commit its value. `backend/Dockerfile` and `render.yaml` are included for deployment.

### Add a release

Add an entry to [`frontend/data/releases.ts`](./frontend/data/releases.ts). Set `downloadUrl` to a GitHub Releases link; without it, the entry is shown as a demo.

Only download content you have the right to use.

---

## Tiếng Việt

Trang web tập hợp bản phát hành phần mềm (`.exe`, `.apk`, `.zip`) từ các dự án cá nhân của mình.

### Trạng thái bản tải

| Ứng dụng | Nền tảng | Tình trạng |
| --- | --- | --- |
| [MazGeter](https://github.com/AkaiZed/MazGeter) v1.1.0 | Windows | Tải được từ GitHub Releases |
| [KonMenu Launcher](https://github.com/AkaiZed/konmenu-launcher) v0.1.0 | Windows | Tải được từ GitHub Releases |
| RemotePC Mobile | Android | Mục demo, chưa có file tải |
| AppCar / WebCarMaz | Android | Mục demo, chưa có file tải |

### Cấu trúc

```text
frontend/    Trang web Next.js, triển khai trên Vercel
backend/     API FastAPI + yt-dlp + FFmpeg
```

Trang web hiện tại không gọi tới `backend/`. Đây là API tải video và âm thanh riêng, có thể chạy độc lập.

### Chạy trên máy

#### Frontend

```powershell
cd frontend
npm install
npm run dev
```

Mở <http://localhost:3000>.

#### Backend (tùy chọn)

Cần Python 3.12 và FFmpeg trong `PATH`.

```powershell
cd backend
pip install -r requirements.txt
python -m uvicorn main:app --reload --port 8000
```

| Endpoint | Chức năng |
| --- | --- |
| `GET /api/health` | Kiểm tra trạng thái dịch vụ |
| `POST /api/info` | Lấy thông tin video từ URL |
| `GET /api/download` | Tải về dạng `mp4` hoặc `mp3` |

| Biến môi trường | Ý nghĩa |
| --- | --- |
| `ALLOWED_ORIGINS` | Các origin được phép gọi API, cách nhau bằng dấu phẩy |
| `YT_COOKIES_B64` | Cookie cho yt-dlp, mã hóa Base64 (tùy chọn) |
| `YT_PROXY` | Proxy cho yt-dlp (tùy chọn) |

`YT_COOKIES_B64` chứa phiên đăng nhập của bạn, vì vậy không commit giá trị này. Repo có sẵn `backend/Dockerfile` và `render.yaml` để triển khai.

### Thêm một bản phát hành

Thêm mục mới vào [`frontend/data/releases.ts`](./frontend/data/releases.ts). Điền `downloadUrl` bằng link GitHub Releases; nếu để trống, mục đó hiển thị như bản demo.

Chỉ tải nội dung mà bạn có quyền sử dụng.
