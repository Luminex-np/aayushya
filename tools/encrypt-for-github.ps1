# Encrypt your local content for the GitHub Pages copy.
# The password is only held in this terminal session and is never written to a file.
$ErrorActionPreference = 'Stop'
Set-Location (Split-Path -Parent $PSScriptRoot)

$secure = Read-Host 'Password for the online site' -AsSecureString
$pw = [System.Net.NetworkCredential]::new('', $secure).Password
if ([string]::IsNullOrWhiteSpace($pw)) { Write-Host 'No password entered. Nothing was encrypted.'; Read-Host 'Press Enter to close'; exit 1 }

$env:AAYUSHYA_PASSWORD = $pw
node tools/encrypt-static.mjs
$code = $LASTEXITCODE
Remove-Item Env:AAYUSHYA_PASSWORD -ErrorAction SilentlyContinue

if ($code -eq 0) { Write-Host ''; Write-Host 'Done. private/ is ready - commit and push it.' }
else { Write-Host 'Encryption failed.' }
Read-Host 'Press Enter to close'
