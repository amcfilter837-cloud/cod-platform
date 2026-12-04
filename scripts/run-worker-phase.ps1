param(
    [Parameter(Mandatory = $true)]
    [string]$PhaseName,

    [Parameter(Mandatory = $true)]
    [string]$Command
)

$ErrorActionPreference = "Continue"

$RepoRoot = (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
$LogDir = Join-Path $RepoRoot "test-results\workers"

if (-not (Test-Path $LogDir)) {
    New-Item -ItemType Directory -Path $LogDir -Force | Out-Null
}

$SafePhase = ($PhaseName -replace '[^a-zA-Z0-9._-]', '-')
$LogFile = Join-Path $LogDir "$SafePhase.log"

Push-Location $RepoRoot
try {
    & powershell.exe -NoProfile -ExecutionPolicy Bypass -Command $Command *> $LogFile
    $exitCode = $LASTEXITCODE
    if ($null -eq $exitCode) { $exitCode = 0 }

    if ($exitCode -eq 0) {
        Write-Output "[PASS] ExitCode: $exitCode | Log: test-results/workers/$SafePhase.log"
    } else {
        Write-Output "[FAIL] ExitCode: $exitCode | Log: test-results/workers/$SafePhase.log"
        $tailLines = Get-Content -Path $LogFile -Tail 15 -ErrorAction SilentlyContinue
        if ($tailLines) {
            $tailLines | ForEach-Object { Write-Output $_ }
        }
    }

    exit $exitCode
}
finally {
    Pop-Location
}
