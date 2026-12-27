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

## Video A · Fish revision v2

Review `drafts/review-v2.html` for the original and revised A side by side, or play `drafts/video-A-v2-fish.mp4`. Original A/B videos and both statics are preserved. This revision changes voice and presentation together; it is not an isolated-variable A/B test against the original B.

- Native **1080×1920**, 30 fps, H.264/AAC, 28.053 seconds. The report stage is approximately 41% taller, with components recaptured at 360 CSS pixels and DPR 3 for larger real interface text.
- Persistent report framing, 18-frame overlapping eased transitions, gentle pans and fewer interruptions allow more reading time. The public example and its December 12 observation date remain visible.
- Narration uses the owner-selected existing private Fish voice **DistroPixel UGC voice**, through Treg’s `fishaudio.tts.s2-1-pro` route. No new voice clone was created. A fresh HeyGen Avatar IV opening uses the same authorized portrait and the new Fish hook for speech synchronization. No music.
- Six short Fish takes are mixed locally by `mix-audio-v2.mjs`; captures come from `capture-v2.mjs`. Local source screenshots, audio, presenter, receipts and renders remain ignored. No private customer report is used.
- Settled incremental Treg usage for the revision and speech QA: **$0.119315**, under the quoted $0.75 cap. This is separate from v1 and earlier research.
- Full MP4 decoding passed. Desktop 1440px and mobile 390px review-page checks confirmed video/image loading, native controls, no autoplay and no horizontal overflow. Final demo and transition frames were visually inspected. Automated audio QA found no clipped/extra speech or music; this does not claim a manual listening pass or exact word alignment.

Render from `promo/`, using the existing local assets and installed Chrome:

```powershell
npx remotion render paid-ads/video-a-v2.tsx VideoARefined paid-ads/drafts/video-A-v2-fish.mp4 --scale 1 --codec h264 --crf 20 --concurrency 3 --public-dir paid-ads/assets --browser-executable "C:\Program Files\Google\Chrome\Application\chrome.exe"
```

`review-v2.template.html` is the source for the local comparison page. No site deployment or campaign release accompanies this revision.

## Video C · Data and sources draft

The owner approved the [data-and-sources concept](../../docs/internal/video-c-data-sources-plan.md) for private draft production. `video-c.tsx` targets **54 seconds**, native 1080×1920 at 30 fps. Open `drafts/review-c.html` for review and download; the source page is `review-c.template.html`. Nothing is added to the deployed website or an ad campaign.

- Eight new Fish Audio takes use the selected existing **DistroPixel UGC voice**, through Treg. The new 3.138-second HeyGen Avatar IV opening uses the same authorized glasses/white-tee portrait, synchronized to the new Fish hook. No new clone, music or substitute speech provider.
- Actual saved DistroPixel components show mobile Lighthouse, a tested AI question and answer excerpt, Perplexity citation links, selected keyword estimates, Google organic results, Moz authority comparisons, SE Ranking anchor rows, an action and export controls. `capture-c.mjs` / `capture-c-details.mjs` isolate the original DOM and CSS at 380 CSS pixels/DPR 3. Table layout wraps headers to keep fields within the frame. The Perplexity shot isolates the existing response heading, citation list and source button; its long answer paragraph is omitted from that shot. Values and URLs are not rewritten.
- Prominent provider and underlying-source labels stay above the report stage. The Google result provider is the historical sample’s Crawl4AI route via Treg. Perplexity is explicitly an API response; Moz scores are proprietary estimates. Missing fields are not filled in. Observations remain dated **December 12, 2026**.
- The illustrative comparison is Semrush Starter $199 + Ahrefs Lite $129 = $328/month, selected monthly list prices checked December 26, 2026. The $99/four-report Solo offer is labeled planned beta pricing, with live billing off. Different features/limits and conditional savings are visible. Provider-source labels are separate from these comparison vendors. Primary pricing links and interpretation are in the plan and review page.
- `mix-audio-c.mjs` verifies takes do not overlap or exceed 54 seconds, mixes locally and applies loudness normalization. `render-c.ps1` checks required local assets before rendering; it never regenerates paid media.
- Settled incremental Treg cost: **$0.171362**: Fish $0.010395, HeyGen $0.156731, speech QA $0.004236. The initial speech-QA request omitted the required model query and was rejected without charge; the corrected request succeeded. Automated transcription found no clipped/extra speech or music. Brand pronunciation remains an owner review item; model transcription is not an exact alignment or manual listening claim.
- Generation receipts, capture provenance, audio timing, media and drafts remain local/ignored. No fresh audit or private customer evidence was used. Original A/B and revised A files are preserved.
- Final draft QA: complete MP4 decode passed; H.264/AAC, 1080×1920, 30 fps, **54.058667 seconds**, 17,639,112 bytes. The 54-second picture timeline remains under the 55-second maximum including audio codec padding. Audio mix peak is −1.5 dBFS. Review-page checks passed at 1440px and 390px with correct metadata, loaded images, native controls, no autoplay and no horizontal overflow. Final source/comparison frames and a twelve-frame contact sheet were inspected. Initial render attempts stopped on a missing held-frame image; a real frame was extracted from the existing generated opening and the successful full render required no additional provider generation.

Reproduce from the repository root with existing approved assets:

```powershell
node promo/paid-ads/mix-audio-c.mjs
./promo/paid-ads/render-c.ps1
Copy-Item promo/paid-ads/review-c.template.html promo/paid-ads/drafts/review-c.html
```
