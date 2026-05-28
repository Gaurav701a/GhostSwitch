# GhostSwitch - Start Desktop Agent
# Run: .\start-agent.ps1

Write-Host ""
Write-Host "=====================================" -ForegroundColor Green
Write-Host "  GhostSwitch Agent - Starting...    " -ForegroundColor Green
Write-Host "=====================================" -ForegroundColor Green
Write-Host ""

Set-Location (Join-Path $PSScriptRoot "ghostswitch-agent")

# Install dependencies if node_modules is missing
if (-not (Test-Path "node_modules")) {
    Write-Host "  Installing dependencies..." -ForegroundColor Yellow
    npm install
    Write-Host ""
}

# Check if device is paired
$configFile = Join-Path (Join-Path $PSScriptRoot "ghostswitch-agent") "config.json"
if (-not (Test-Path $configFile)) {
    Write-Host "  Device not paired yet!" -ForegroundColor Red
    Write-Host ""
    Write-Host "  To pair, run this first:" -ForegroundColor Yellow
    Write-Host "    cd d:\GhostSwitch\ghostswitch-agent" -ForegroundColor White
    Write-Host "    node pairing.js" -ForegroundColor White
    Write-Host ""
    exit 1
}

# Start the agent
Write-Host "  Connecting to backend..." -ForegroundColor Green
Write-Host ""
node agent.js
