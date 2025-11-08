Param(
    [switch]$Host = $false
)

$ErrorActionPreference = 'Stop'

$projectRoot = Split-Path $PSScriptRoot -Parent
Set-Location $projectRoot

Write-Host "Starting House Wage dev server..."

if ($Host) {
    npm run dev -- --host
} else {
    npm run dev
}
