param(
    [string]$CookiePath = "$PSScriptRoot\cookies.txt"
)

if (-not (Test-Path $CookiePath)) {
    Write-Host "Không tìm thấy '$CookiePath'." -ForegroundColor Yellow
    Write-Host "Đang dùng file mẫu mock '$PSScriptRoot\cookies.example.txt' để minh họa..." -ForegroundColor Cyan
    $CookiePath = "$PSScriptRoot\cookies.example.txt"
}

$bytes = [System.IO.File]::ReadAllBytes($CookiePath)
$b64 = [Convert]::ToBase64String($bytes)
$b64 | Set-Clipboard

Write-Host "Đã copy chuỗi Base64 (YT_COOKIES_B64) vào Clipboard!" -ForegroundColor Green
Write-Host "Độ dài: $($b64.Length) ký tự | Nguồn: $CookiePath" -ForegroundColor Gray
