$ErrorActionPreference = 'Stop'
$promoDir = Split-Path -Parent $PSScriptRoot
$assetDir = Join-Path $PSScriptRoot 'assets/c'
$required = 'fish-mix.wav','presenter.mp4','presenter-last.png','performance.png','ai-question.png','ai-answer.png','perplexity.png','keyword-table.png','serp.png','moz.png','anchors.png','action.png','downloads.png','dataforseo.png','cloro.png','serpstat.png','crawl4ai.png','se-ranking.png'
foreach ($assetName in $required) {
  if (-not (Test-Path -LiteralPath (Join-Path $assetDir $assetName))) { throw "Missing local asset: $assetName. This script never regenerates paid media." }
}
Push-Location $promoDir
try {
  npx remotion render paid-ads/video-c.tsx VideoC paid-ads/drafts/video-C-data-sources.mp4 --scale 1 --codec h264 --crf 20 --concurrency 3 --public-dir paid-ads/assets --browser-executable 'C:\Program Files\Google\Chrome\Application\chrome.exe'
  if ($LASTEXITCODE -ne 0) { throw 'Video C render failed.' }
} finally { Pop-Location }
