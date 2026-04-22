param(
    [switch]$Install
)

$scriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $scriptDir

$nodePath = 'C:\Program Files\nodejs\node.exe'
$npmPath = 'C:\Program Files\nodejs\npm.cmd'

if (-Not (Test-Path $npmPath)) {
    Write-Host "npm not found at $npmPath. Using default npm command."
    $npmPath = 'npm'
}

if ($Install) {
    Write-Host "Installing backend dependencies..."
    & $npmPath install
}

Write-Host "Starting HealthSync backend server on port 3001..."
& $npmPath run dev
