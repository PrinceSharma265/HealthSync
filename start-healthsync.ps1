$serverScript = Join-Path $PSScriptRoot 'server\start-server.ps1'
if (-Not (Test-Path $serverScript)) {
    Write-Error "Cannot find server startup script: $serverScript"
    exit 1
}

Write-Host "Launching HealthSync backend server..."
Start-Process powershell -ArgumentList "-NoExit", "-File", $serverScript
Start-Sleep -Seconds 2
Write-Host "Opening HealthSync front-end in browser..."
Start-Process 'http://localhost:3001' 
