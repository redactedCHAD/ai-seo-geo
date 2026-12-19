# SEO GEO GO · Hero film

**V2 powers the separate `/watch/` VSL page.** See [the creative notes](REVIEW-V2.md), `src/launch.tsx` and the local `review/seogeogo-launch-v2.mp4`. The V1 workflow below is preserved. The original splash keeps its orbit and has no video.

The VSL version adds a Treg-generated Charon narration directed as an engaging, intelligent, middle-aged Australian man. Generation used `google-ai.voice-gen.gemini-3-8-flash-tts` and cost $0.003927. The waveform is retained at `public/vsl-narration.wav`; no credential is stored here. `mix-vsl.mjs` aligns its sentences to the approved visuals, lowers the original score, and exports `site/media/launch-vsl.mp4` with stream copy for the video. Set `FFMPEG` to a full FFmpeg executable before running the mix; the minimal compositor build lacks some audio filters. English captions live at `site/media/launch-vsl.en.vtt`. The new page has a transcript and user-initiated native playback.

20-second silent product promo, 1280 × 720, 30 fps. Independent Remotion workspace; the website serves a compressed MP4 without a React player bundle. Native controls support pause, seek and fullscreen; playback is user initiated.

Story: research sprawl → saved DistroPixel dashboard → prioritized canonical review → PDF and Markdown handoff → product lockup. Numbers come from `src/sample.json`, copied from the public saved dashboard. The sample date is visible; this is not a live collection.

```sh
cd promo
npm ci
npm run render
npm run still
```

Render before the website build. Outputs live under `site/media/` and are copied to `publish/` by the existing build. Rendering does not make research API calls.

Remocn components: [Kinetic Center Build](https://remocn.dev/docs/typography/kinetic-center-build) and [Focus Pull](https://remocn.dev/docs/transitions/focus-pull), fetched from their official registry with dependencies. `install-components.mjs` refreshes editable local source. Preview and customize those components at the linked pages. Preserve upstream notices in copied files.
