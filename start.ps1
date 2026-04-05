$ErrorActionPreference = "Stop"
$rootDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$pids = @()

Write-Host "==========================================" -ForegroundColor Cyan
Write-Host " Starting SD-Iroiro" -ForegroundColor Cyan
Write-Host "==========================================" -ForegroundColor Cyan

# --- Install dependencies ---
Write-Host ""
Write-Host "[0] Installing dependencies..." -ForegroundColor Cyan
$backendDir = Join-Path $rootDir "backend"
$frontendDir = Join-Path $rootDir "frontend"
Push-Location $backendDir; pnpm i --silent 2>$null; Pop-Location
Push-Location $frontendDir; pnpm i --silent 2>$null; Pop-Location
Write-Host "  Done" -ForegroundColor Green

# --- [1/4] Ollama ---
Write-Host ""
Write-Host "[1/4] Ollama..." -ForegroundColor Cyan
$ollamaModels = Join-Path $rootDir "ollama-models"

# Stop existing Ollama processes
$existing = Get-Process "ollama*" -ErrorAction SilentlyContinue
if ($existing) {
    Write-Host "  Stopping existing Ollama processes..." -ForegroundColor Yellow
    Stop-Process -Name "ollama*" -Force -ErrorAction SilentlyContinue
    Start-Sleep -Seconds 3
}

# Set env vars and start
$env:OLLAMA_MODELS = $ollamaModels
$env:OLLAMA_HOST = "0.0.0.0"
$p = Start-Process "ollama" -ArgumentList "serve" -PassThru
$pids += $p.Id
Write-Host "  PID: $($p.Id) | http://localhost:11434" -ForegroundColor Green

# Pull required models if missing
Write-Host "  Waiting for Ollama..." -ForegroundColor Yellow
for ($i = 0; $i -lt 15; $i++) {
    try {
        $null = Invoke-WebRequest -Uri "http://localhost:11434" -UseBasicParsing -TimeoutSec 2 -ErrorAction Stop
        break
    } catch {
        Start-Sleep -Seconds 2
    }
}

$requiredModels = @("phi4-mini")
foreach ($model in $requiredModels) {
    $modelDir = Join-Path $ollamaModels "manifests\registry.ollama.ai\library\$model"
    if (-not (Test-Path $modelDir)) {
        Write-Host "  Pulling $model..." -ForegroundColor Yellow
        ollama pull $model
    }
}

# --- [2/4] Forge ---
Write-Host ""
Write-Host "[2/4] Stable Diffusion Forge..." -ForegroundColor Cyan
$forgePath = Join-Path $rootDir "stable-diffusion-webui-forge"
$p = Start-Process "cmd.exe" -ArgumentList "/k", "title [Forge] && cd /d `"$forgePath`" && python launch.py --listen --port 7860 --api --xformers" -PassThru
$pids += $p.Id
Write-Host "  PID: $($p.Id) | http://localhost:7860" -ForegroundColor Green

# --- [3/4] Backend ---
Write-Host ""
Write-Host "[3/4] Backend..." -ForegroundColor Cyan
$backendDir = Join-Path $rootDir "backend"
$p = Start-Process "cmd.exe" -ArgumentList "/k", "title [Backend] && cd /d `"$backendDir`" && npm run dev" -PassThru
$pids += $p.Id
Write-Host "  PID: $($p.Id) | http://localhost:3100" -ForegroundColor Green

# --- [4/4] Frontend ---
Write-Host ""
Write-Host "[4/4] Frontend..." -ForegroundColor Cyan
$frontendDir = Join-Path $rootDir "frontend"
$p = Start-Process "cmd.exe" -ArgumentList "/k", "title [Frontend] && cd /d `"$frontendDir`" && npm run dev" -PassThru
$pids += $p.Id
Write-Host "  PID: $($p.Id) | http://localhost:5173" -ForegroundColor Green

Write-Host ""
Write-Host "==========================================" -ForegroundColor Green
Write-Host " All services started" -ForegroundColor Green
Write-Host "==========================================" -ForegroundColor Green
Write-Host ""
Write-Host "Press Enter to stop all services..." -ForegroundColor Yellow
Read-Host

Write-Host ""
Write-Host "Stopping services..." -ForegroundColor Yellow
foreach ($procId in $pids) {
    try {
        taskkill /pid $procId /t /f 2>$null | Out-Null
    } catch {}
}
Stop-Process -Name "ollama" -Force -ErrorAction SilentlyContinue
Stop-Process -Name "node" -Force -ErrorAction SilentlyContinue
Write-Host "Done." -ForegroundColor Green
