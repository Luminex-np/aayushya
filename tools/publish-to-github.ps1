# One-step publish: encrypt the local content, then optionally push it to GitHub.
# The password is asked for at runtime and never written to a file or the repo.
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
Set-Location $root

$pw = Read-Host 'Password for the online site' -MaskInput
if ([string]::IsNullOrWhiteSpace($pw)) { Write-Host 'No password entered. Nothing happened.'; Read-Host 'Press Enter to close'; exit 1 }

$env:AAYUSHYA_PASSWORD = $pw
node tools/encrypt-static.mjs
$code = $LASTEXITCODE
Remove-Item Env:AAYUSHYA_PASSWORD -ErrorAction SilentlyContinue
if ($code -ne 0) { Write-Host 'Encryption failed. Nothing was pushed.'; Read-Host 'Press Enter to close'; exit 1 }

$answer = Read-Host 'Update GitHub repo now? (Y/N)'
if ($answer -match '^[Yy]') {
  git add -A private
  git diff --cached --quiet
  if ($LASTEXITCODE -eq 0) { Write-Host 'No changes to publish - the repo is already up to date.' }
  else {
    git commit -m "Update encrypted content"
    git push origin master
    if ($LASTEXITCODE -eq 0) { Write-Host 'Pushed. GitHub Pages will update in about a minute.' }
    else { Write-Host 'Push failed. Check your Git/GitHub login and try again.' }
  }
} else { Write-Host 'Not pushed. private/ is ready whenever you want to publish.' }

Read-Host 'Press Enter to close'
