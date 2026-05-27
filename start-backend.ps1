# ─────────────────────────────────────────────
# GhostSwitch — Start Backend
# Just double-click or run: .\start-backend.ps1
# ─────────────────────────────────────────────

Write-Host ""
Write-Host "╔══════════════════════════════════════╗" -ForegroundColor Cyan
Write-Host "║   GhostSwitch Backend — Starting...  ║" -ForegroundColor Cyan
Write-Host "╚══════════════════════════════════════╝" -ForegroundColor Cyan
Write-Host ""

# Load .env file from project root
$envFile = Join-Path $PSScriptRoot ".env"
if (Test-Path $envFile) {
    Get-Content $envFile | ForEach-Object {
        $line = $_.Trim()
        # Skip comments and empty lines
        if ($line -and -not $line.StartsWith('#')) {
            $parts = $line -split '=', 2
            if ($parts.Length -eq 2) {
                $key = $parts[0].Trim()
                $val = $parts[1].Trim()
                [System.Environment]::SetEnvironmentVariable($key, $val, 'Process')
                Write-Host "  ✓ Loaded: $key" -ForegroundColor DarkGray
            }
        }
    }
    Write-Host ""
} else {
    Write-Host "  ⚠ .env file not found at $envFile" -ForegroundColor Yellow
    Write-Host "  Create one with DB_URL, DB_USER, DB_PASS, JWT_SECRET" -ForegroundColor Yellow
    exit 1
}

# Start Spring Boot
Set-Location (Join-Path $PSScriptRoot "ghostswitch-backend")
Write-Host "  Starting Spring Boot on port 8080..." -ForegroundColor Green
Write-Host ""
mvn spring-boot:run
