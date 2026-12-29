$ErrorActionPreference = "Stop"
$AdapterDir = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $AdapterDir

if (-not (Test-Path ".venv")) {
    py -3 -m venv .venv
}
& ".\.venv\Scripts\python.exe" -m pip install --upgrade pip
& ".\.venv\Scripts\python.exe" -m pip install -r requirements.txt

if (-not $env:OVERTURE_RELEASE) {
    $env:OVERTURE_RELEASE = "2026-12-16.0"
}
if (-not $env:DATASET_ADAPTER_HOST) {
    $env:DATASET_ADAPTER_HOST = "127.0.0.1"
}
if (-not $env:DATASET_ADAPTER_PORT) {
    $env:DATASET_ADAPTER_PORT = "3002"
}

Write-Host "Starting local dataset adapters on http://127.0.0.1:3002"
Write-Host "Set FSQ_OS_TOKEN in n8n; the workflow forwards it only to the local FSQ adapter."
& ".\.venv\Scripts\python.exe" ".\dataset_adapter.py"
