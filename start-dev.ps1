$root = Split-Path -Parent $MyInvocation.MyCommand.Path
$venvPython = "E:\ProfileGit\Enviroment\python\mediadownloader-venv\Scripts\python.exe"

if (-not (Test-Path $venvPython)) {
    Write-Host "Không tìm thấy venv tại $venvPython. Đang thử dùng python mặc định..." -ForegroundColor Yellow
    $venvPython = "python"
}

Write-Host "Đang khởi động Backend (http://localhost:8000)..." -ForegroundColor Cyan
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$root\backend'; & '$venvPython' -m uvicorn main:app --reload --port 8000"

Write-Host "Đang khởi động Frontend (http://localhost:3000)..." -ForegroundColor Green
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$root\frontend'; npm run dev"
