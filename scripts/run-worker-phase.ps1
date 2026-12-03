param(
    [Parameter(Mandatory = $true)]
    [string]$PhaseName,

    [Parameter(Mandatory = $true)]
    [string]$Command
)

$ErrorActionPreference = "Continue"

$RepoRoot = "C:\Users\dell\Desktop\project\Wocart-main"
$LogDir = Join-Path $RepoRoot "test-results\workers"

if (-not (Test-Path $LogDir)) {
    New-Item -ItemType Directory -Path $LogDir -Force | Out-Null
}

$SafePhase = ($PhaseName -replace '[^a-zA-Z0-9._-]', '-')
$LogFile = Join-Path $LogDir "$SafePhase.log"

Push-Location $RepoRoot
try {
    $output = & powershell.exe -NoProfile -ExecutionPolicy Bypass -Command $Command 2>&1
    $exitCode = $LASTEXITCODE
    if ($null -eq $exitCode) { $exitCode = 0 }

    $output | Out-File -FilePath $LogFile -Encoding utf8

    if ($exitCode -eq 0) {
        Write-Output "[PASS] Phase: $SafePhase | ExitCode: $exitCode | Log: test-results/workers/$SafePhase.log"
    } else {
        Write-Output "[FAIL] Phase: $SafePhase | ExitCode: $exitCode | Log: test-results/workers/$SafePhase.log"
    }

    $tailLines = Get-Content -Path $LogFile -Tail 15 -ErrorAction SilentlyContinue
    if ($tailLines) {
        Write-Output "--- Last 15 lines ---"
        $tailLines | ForEach-Object { Write-Output $_ }
    }

    exit $exitCode
}
finally {
    Pop-Location
}
