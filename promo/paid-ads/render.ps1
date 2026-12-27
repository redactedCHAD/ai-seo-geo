Set-Location (Join-Path $PSScriptRoot '..')
$adBrowser = 'C:\Program Files\Google\Chrome\Application\chrome.exe'
foreach ($adVariant in @('A','B')) {
  $adName = if ($adVariant -eq 'A') {'video-A-presenter'} else {'video-B-product'}
  npx remotion render paid-ads/index.tsx "Video$adVariant" "paid-ads/drafts/$adName.mp4" --scale 0.6666666667 --codec h264 --crf 21 --concurrency 2 --public-dir paid-ads/assets --browser-executable $adBrowser
  if ($LASTEXITCODE -ne 0) { throw "Video $adVariant render failed" }
  npx remotion still paid-ads/index.tsx "Static$adVariant" "paid-ads/drafts/static-$adVariant.png" --public-dir paid-ads/assets --browser-executable $adBrowser
  if ($LASTEXITCODE -ne 0) { throw "Static $adVariant render failed" }
}
