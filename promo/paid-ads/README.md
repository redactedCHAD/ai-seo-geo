# SEO GEO GO · Paid-ad draft set 01

Review-only A/B creative built from the [approved research brief](../../docs/internal/paid-ad-creative-briefs-2026-12-26.md). Nothing here is included in the website build. No ad campaign, live billing or landing-page change is authorized by these files.

Open `drafts/review.html` locally for synchronized comparison and downloads.

| File | Treatment | Review format |
| --- | --- | --- |
| `drafts/video-A-presenter.mp4` | Glasses/white-tee HeyGen opening, then real report visuals | 28 seconds, portrait 720×1280, H.264/AAC, 30 fps |
| `drafts/video-B-product.mp4` | Real report opening; same walkthrough and audio thereafter | Same |
| `drafts/static-A.png` | Know what to fix first. | 1080×1350 PNG |
| `drafts/static-B.png` | One report. Fewer tools. | Same, headline-only change |

## Provenance

- Presenter: owner-supplied portrait from the existing local SEO audit reference; dark glasses and white crew-neck tee. The Seedance route rejected the portrait and charged $0. The owner then explicitly requested HeyGen. Its documented photo-and-audio workflow was used through Treg: **HeyGen Avatar IV**, 1080p, requested four seconds; returned 2.44 seconds based on the 2.43-second supplied speech. Playback is gently slowed and the final frame held for the opening treatment. The clip is labeled as an AI presenter, not a customer testimonial.
- Speech: Treg **Gemini 3.8 Flash TTS**, prebuilt **Charon**, directed as a conversational middle-aged Australian male. No voice clone was created. The generated hook drives HeyGen; the same extracted hook and shared narration are used in both ads. There is no music.
- Screens: the deliberately public `https://seogeogo.com/app/report.html?sample=distropixel`, based on **December 12, 2026** observations. The capture script activates the real report tabs, expands the real finding and opens its real source dialog. Clean captures isolate those actual DOM components with the original CSS/font; no interface or metrics are generated. `capture-lab.mjs` isolates the actual Lighthouse panel, including the recorded mobile 92/100 score. Existing optional Google observations in the old sample are not presented as a fresh collection.
- Source labels remain visible. No private acceptance-report counts, customer evidence, account screens, credentials or F&F invitation tokens are used.
- Composition: original cream/ink/yellow layout, existing Signal Arrow assets and local DM Sans. Captions are represented in `captions.json`; timing follows the shared edited narration. Frame-driven motion is restrained so the report remains legible. These are composited captures, not a claim of a continuous live screen recording.

Generated assets, captured HTML/PNGs, downloaded speech and draft renders are ignored by Git under this folder. They remain locally available for review. Source code, scripts and this provenance document are versioned. A clean clone requires these local assets or a deliberately approved regeneration; temporary Treg media URLs are not durable source storage.

## Reproduce locally

Use the existing `promo/node_modules` installation. Do not run the website's hero render commands: those target published media. These commands target only this draft workspace.

```powershell
# From repository root; reads only the public saved example, no audit starts.
node promo/paid-ads/capture.mjs
node promo/paid-ads/capture-lab.mjs

# Ensure the previously generated presenter/audio and brand assets are in assets/.
# Never regenerate paid source media automatically.
node promo/paid-ads/mix-audio.mjs
./promo/paid-ads/render.ps1
Copy-Item promo/paid-ads/review.template.html promo/paid-ads/drafts/review.html
```

`index.tsx` defines 1080×1920 video compositions; current review renders are scaled down to 720×1280. Approved final masters can be rendered at scale 1. `render.ps1` renders the whole timeline; this Remotion version's partial-frame prestitch path rejects some fractional scales, so isolated fixes should render at native dimensions before a deliberate downscale.

Review voice, pacing, presenter fidelity and whether each shot communicates the report's value. A later ad release also needs placement previews, destination/event verification and the [launch gates](../../docs/PAID-ACQUISITION-LAUNCH.md). No conversion performance is claimed for these drafts.

## Draft QA receipt · December 26, 2026 Mountain time

- Both final MP4s decode without errors: 720×1280, 30 fps, H.264/AAC; approximately 28.01 seconds including codec padding.
- Both audio tracks decode to the same MD5 (`299b3f0b61e8fa477cb109c775f79c3a`). The video after four seconds has SSIM 0.999596; small differences reflect independent compression, not different scenes.
- Static pixel differences are confined to the headline box: x 61–636 / y 192–372. Supporting copy, actual report image, branding and CTA are identical.
- The final performance segment was corrected to show the actual captured Lighthouse panel. Original preliminary renders are retained privately under `tmp/`.
- Frames were inspected for presenter/reference consistency, legibility, the corrected Lighthouse panel, recommendation/source detail and exports. Captions are manually segmented against generated speech. A separate Treg/Gemini audio check reported no clipped/unintelligible words, extra speech or music; it transcribed the brand as `SEOGOGO`, so the owner's review should include the brand pronunciation. This is automated speech QA, not a claim of perfect word-level timing or a manual listening pass.
- The local review page passed 1440px and 390px checks: both media files and images load, no document overflow, native controls enabled and no autoplay.
- Generation plus speech QA settled at **$0.127423 in Treg usage**: $0 for the rejected Seedance call, $0.1215 for the 2.43-second HeyGen speech-driven clip, $0.003853 for speech, and $0.00207 for the audio check. The earlier category research spend is separate. No new audit was started for creative production.
- Files remain outside `site/` and `publish/`; no Netlify deployment, live-billing change or campaign launch was performed.
