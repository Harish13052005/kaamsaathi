$ErrorActionPreference = 'Stop'
$projectRoot = Split-Path -Parent $MyInvocation.MyCommand.Path
Push-Location $projectRoot

try {
    Write-Host ''
    Write-Host 'KAAMSAATHI will be available at:'
    Write-Host '  Local: http://localhost:8080'

    $lanAddresses = @(
        Get-NetIPConfiguration |
            Where-Object { $_.IPv4DefaultGateway -and $_.IPv4Address } |
            ForEach-Object { $_.IPv4Address.IPAddress } |
            Where-Object { $_ -notlike '127.*' -and $_ -notlike '169.254.*' } |
            Sort-Object -Unique
    )

    if ($lanAddresses.Count -gt 0) {
        foreach ($address in $lanAddresses) {
            Write-Host "  Network: http://${address}:8080"
        }
        Write-Host 'Open a Network URL on a device connected to the same trusted Wi-Fi/LAN.'
    } else {
        Write-Warning 'No LAN IPv4 address was found. Check your network connection.'
    }

    Write-Host ''
    Write-Host 'Starting Docker Compose (press Ctrl+C to stop)...'
    docker compose up --build
    if ($LASTEXITCODE -ne 0) {
        exit $LASTEXITCODE
    }
} finally {
    Pop-Location
}
