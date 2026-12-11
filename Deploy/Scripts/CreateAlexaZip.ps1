# Refuse to package local secrets into the deploy zip.
$secrets = @(Get-ChildItem -Path VGMAlexa,VGMCore -Recurse -Force -File -Include '.env','.env.*' -ErrorAction SilentlyContinue |
    Where-Object { $_.FullName -notmatch '\\node_modules\\' })
if (Test-Path 'VGMCore/src/config/config.js') { $secrets += Get-Item 'VGMCore/src/config/config.js' }
if ($secrets.Count -gt 0) {
    Write-Error ("Secret files found, not building:`n" + ($secrets.FullName -join "`n"))
    exit 1
}
remove-item CodeByVoiceAlexa.zip -ErrorAction SilentlyContinue
Compress-Archive -Path VGMAlexa,VGMCore -DestinationPath CodeByVoiceAlexa.zip -CompressionLevel Fastest
