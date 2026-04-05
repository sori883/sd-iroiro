param(
    [string]$InstallDir = (Get-Location).Path
)

$ErrorActionPreference = "Stop"

function Test-Command($cmd) {
    return [bool](Get-Command $cmd -ErrorAction SilentlyContinue)
}

# --- check prerequisites ---
$missing = @()
if (-not (Test-Command "git"))    { $missing += "Git (https://git-scm.com)" }
if (-not (Test-Command "python")) { $missing += "Python (https://www.python.org)" }

if ($missing.Count -gt 0) {
    Write-Host "Error: missing prerequisites" -ForegroundColor Red
    $missing | ForEach-Object { Write-Host "  - $_" -ForegroundColor Red }
    exit 1
}

$InstallDir = [System.IO.Path]::GetFullPath($InstallDir)
New-Item -ItemType Directory -Force -Path $InstallDir | Out-Null

Write-Host "==========================================" -ForegroundColor Cyan
Write-Host " Install Dir: $InstallDir" -ForegroundColor Cyan
Write-Host "==========================================" -ForegroundColor Cyan

# --- Stable Diffusion Forge ---
Write-Host ""
Write-Host "[1/2] Stable Diffusion Forge" -ForegroundColor Cyan
$forgePath = Join-Path $InstallDir "stable-diffusion-webui-forge"

if (Test-Path $forgePath) {
    Write-Host "  Already installed: $forgePath" -ForegroundColor Yellow
} else {
    Write-Host "  Cloning repository..."
    git clone https://github.com/lllyasviel/stable-diffusion-webui-forge.git "$forgePath"
    if ($LASTEXITCODE -ne 0) {
        Write-Host "  Error: clone failed." -ForegroundColor Red
        exit 1
    }
    Write-Host "  Done" -ForegroundColor Green
}

# --- Ollama ---
Write-Host ""
Write-Host "[2/2] Ollama" -ForegroundColor Cyan

if (Test-Command "ollama") {
    Write-Host "  Already installed" -ForegroundColor Yellow
} else {
    $installerPath = Join-Path $env:TEMP "OllamaSetup.exe"
    Write-Host "  Downloading..."
    Invoke-WebRequest -Uri "https://ollama.com/download/OllamaSetup.exe" -OutFile $installerPath
    Write-Host "  Running installer..."
    Start-Process -FilePath $installerPath -Wait
    Remove-Item $installerPath -ErrorAction SilentlyContinue
    # Reload PATH so that 'ollama' command is available in this session
    $env:Path = [System.Environment]::GetEnvironmentVariable("Path", "Machine") + ";" + [System.Environment]::GetEnvironmentVariable("Path", "User")
    Write-Host "  Done" -ForegroundColor Green
}

# Ollama model directory
$ollamaModelsDir = Join-Path $InstallDir "ollama-models"
New-Item -ItemType Directory -Force -Path $ollamaModelsDir | Out-Null

# --- Pull Ollama models ---
$env:OLLAMA_MODELS = $ollamaModelsDir
$ollamaModels = @("phi4-mini")

# Check if models need to be downloaded
$modelsToDownload = @()
foreach ($model in $ollamaModels) {
    $modelDir = Join-Path $ollamaModelsDir "manifests\registry.ollama.ai\library\$model"
    if (-not (Test-Path $modelDir)) {
        $modelsToDownload += $model
    }
}

if ($modelsToDownload.Count -gt 0) {
    Write-Host ""
    Write-Host "[*] Downloading Ollama models..." -ForegroundColor Cyan

    # Start ollama serve temporarily if not already running
    $alreadyRunning = [bool](Get-Process "ollama" -ErrorAction SilentlyContinue)
    if (-not $alreadyRunning) {
        $ollamaProc = Start-Process "ollama" -ArgumentList "serve" -PassThru -WindowStyle Hidden
        Start-Sleep -Seconds 3
    }

    foreach ($model in $modelsToDownload) {
        Write-Host "  Pulling $model..."
        ollama pull $model
        if ($LASTEXITCODE -eq 0) {
            Write-Host "  $model Done" -ForegroundColor Green
        } else {
            Write-Host "  $model Failed" -ForegroundColor Red
        }
    }

    # Stop ollama serve only if we started it
    if (-not $alreadyRunning) {
        Stop-Process -Id $ollamaProc.Id -ErrorAction SilentlyContinue
    }
} else {
    Write-Host ""
    Write-Host "[*] Ollama models already downloaded" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "==========================================" -ForegroundColor Green
Write-Host " Install complete!" -ForegroundColor Green
Write-Host "==========================================" -ForegroundColor Green
Write-Host ""
Write-Host "Start command:"
Write-Host "  .\start.ps1 -InstallDir `"$InstallDir`"" -ForegroundColor White
Write-Host ""
Write-Host "* First launch will take time to download Forge dependencies."
