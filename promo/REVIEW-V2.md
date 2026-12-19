# Launch film · V2 review

Status: owner approved use for the separate VSL page at `/watch/`. The original splash remains without a video.

24 seconds, 1280 × 800, 30 fps, H.264 with an original stereo electronic score. V1 is preserved in `src/index.tsx` and the existing site media; the live splash has no video.

## Creative direction

“From noise to signal”: oversized type, a dimensional wall of recognizable source tiles converging to one mark, a selection snap, a website field opening into the audit, a finding pulled into focus, PDF/Markdown sheets and a calm brand lockup. Yellow, cream and ink; one variable font; restrained grain. The soundtrack is synthesized locally at 120 BPM, with drum accents, pitched bass, paper sweeps and interface contacts aligned to the edits. No stock music or voice is used.

| Time | Beat |
| --- | --- |
| 0–3s | Your next move shouldn't be buried in tabs |
| 3–7s | Sources gather, then collapse to the product mark |
| 7–10s | One connected view → DistroPixel website |
| 10–16s | Saved audit → canonical review finding |
| 16–20.5s | Client PDF and developer Markdown handoff |
| 20.5–24s | SEO GEO GO lockup and URL |

All metrics and the daily chart come from the public saved DistroPixel sample in `src/sample.json`. No new research calls or private Google data. Recommendations remain proposals for review. Provider marks identify sources covered by the workflow, not endorsements.

Remocn [Selection Snap](https://remocn.dev/docs/typography/selection-snap), [Speed Lines](https://remocn.dev/docs/motion-graphics/speed-lines) and [Trim Burst](https://remocn.dev/docs/motion-graphics/trim-burst) are copied from the official registry. Selection Snap uses the local DM variable font instead of fetching Inter.

## Reproduce

```powershell
cd promo
python make-score.py
npm exec remotion -- render src/launch.tsx Launch review/seogeogo-launch-v2.mp4 --codec h264 --crf 18 --concurrency 2 --browser-executable "C:/Program Files/Google/Chrome/Application/chrome.exe"
```

The custom browser flag is a Windows fallback; use an available browser on another machine. Render logs and review exports stay out of the site build. `make-score.py` uses only Python's standard library.
