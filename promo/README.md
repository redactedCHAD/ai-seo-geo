# SEO GEO GO · Hero film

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
