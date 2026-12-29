$ErrorActionPreference = "Stop"

$nodeVersionText = (& node -p "process.versions.node").Trim()
$nodeVersion = [version]$nodeVersionText
if ($nodeVersion -lt [version]"22.13.0") {
    throw "Node.js 22.13.0 or later is required. Found $nodeVersionText. Update Node.js before running this test."
}

Push-Location $PSScriptRoot
try {
    Write-Host "Installing the locked API dependencies..."
    & npm ci
    if ($LASTEXITCODE -ne 0) { throw "npm ci failed with exit code $LASTEXITCODE." }

    Write-Host "Building the API..."
    & npm run build
    if ($LASTEXITCODE -ne 0) { throw "API build failed with exit code $LASTEXITCODE." }

    Write-Host "Running API safety and SQLite tests..."
    & npm test
    if ($LASTEXITCODE -ne 0) { throw "API tests failed with exit code $LASTEXITCODE." }

    $token = [Convert]::ToHexString([Security.Cryptography.RandomNumberGenerator]::GetBytes(32))
    Set-Content -NoNewline -Path ".first-test-token" -Value $token

    $env:APP_HOST = "127.0.0.1"
    $env:APP_PORT = "3001"
    $env:APP_MODE = "mock"
    $env:MOCK_ONLY = "true"
    $env:ALLOW_LIVE_PROVIDERS = "false"
    $env:ALLOW_EXTERNAL_API_CALLS = "false"
    $env:ALLOW_AI = "false"
    $env:ALLOW_OUTREACH = "false"
    $env:ALLOW_AUTOMATION = "false"
    $env:ALLOW_DATABASE_WRITES = "true"
    $env:DATABASE_ENABLED = "true"
    $env:DATABASE_WRITE_ENABLED = "true"
    $env:DATABASE_TYPE = "sqlite"
    $env:DATABASE_PATH = (Join-Path $PSScriptRoot "data\module2-first-test.sqlite")
    $env:LEAD_API_TOKEN = $token
    $env:HUMAN_REVIEW_REQUIRED = "true"
    $env:OUTREACH_APPROVAL_REQUIRED = "true"
    $env:LOG_REDACT_SECRETS = "true"
    $env:N8N_WORKFLOW_ACTIVE = "false"
    $env:DISCOVERY_ENABLED = "false"
    $env:DISCOVERY_MODE = "mock"
    $env:WEBSITE_ANALYSIS_ENABLED = "false"
    $env:SEO_AUDIT_ENABLED = "false"
    $env:EMAIL_OUTREACH_ENABLED = "false"
    $env:WHATSAPP_OUTREACH_ENABLED = "false"
    $env:SOCIAL_OUTREACH_ENABLED = "false"
    $env:CALL_OUTREACH_ENABLED = "false"

    Write-Host ""
    Write-Host "TEST DATABASE: $env:DATABASE_PATH"
    Write-Host "API URL: http://127.0.0.1:3001"
    Write-Host "TOKEN FILE: $PSScriptRoot\.first-test-token"
    Write-Host "Copy the token below into the n8n process environment. Do not send it in chat."
    Write-Host $token
    Write-Host ""
    Write-Host "Starting API in mock mode with writes limited to the disposable test database. Press Ctrl+C to stop."
    & npm run dev
}
finally {
    Pop-Location
}
