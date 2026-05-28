# GhostSwitch - Start Frontend
# Run: .\start-frontend.ps1

Write-Host ""
Write-Host "=====================================" -ForegroundColor Magenta
Write-Host "  GhostSwitch Frontend - Starting... " -ForegroundColor Magenta
Write-Host "=====================================" -ForegroundColor Magenta
Write-Host ""

Set-Location (Join-Path $PSScriptRoot "ghostswitch-frontend")

# Install dependencies if node_modules is missing
if (-not (Test-Path "node_modules")) {
    Write-Host "  Installing dependencies..." -ForegroundColor Yellow
    npm install
    Write-Host ""
}

Write-Host "  Starting Vite dev server on port 3000..." -ForegroundColor Green
Write-Host "  Open: http://localhost:3000" -ForegroundColor Cyan
Write-Host ""
npm run dev
