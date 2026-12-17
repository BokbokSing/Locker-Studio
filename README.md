# Locker Studio · Weiqing Xu’s 3D portfolio

[Enter the room](https://bokboksing.github.io/XuWeiqing.github.io/) · [Read about the projects](https://bokboksing.github.io/XuWeiqing.github.io/reading/)

I studied architecture before I began building interactive systems. For my portfolio I designed a room with twelve lockers. Each door gives a hint about what is inside. A paper banana leads to a papercraft project, a pixel duck to a pair of creative tools.

[![A wall of twelve lockers with illustrated doors for voice research, papers, pixel art, architecture and other projects](docs/room.png)](https://bokboksing.github.io/XuWeiqing.github.io/)

## Two ways in

In the **3D room**, open a door, inspect the objects inside, or decorate a door yourself. Try the orange **Pixel art** locker to find [Bubble Typewriter](https://github.com/BokbokSing/Bubble-Typewriter) and [Bubble Sea](https://github.com/BokbokSing/Bubble-Sea).

The **reading view** puts the research, project summaries and CV on one page. The build renders its main content as HTML so a visitor can start reading without loading the 3D scene or running JavaScript.

## Explore the source

The room uses React, TypeScript, Three.js and React Three Fiber.

| Interaction | Implementation |
| --- | --- |
| Move around the room and open a locker | [Scene](src/Scene.tsx), [camera](src/CameraRig.tsx), [doors](src/DoorMotion.tsx) |
| Browse the pixel artwork | [Pixel cabinet](src/PixelCabinet.tsx), [gallery](src/PixelPortfolio.tsx) |
| Explore the city sound map | [Map](src/CitySoundMap.tsx), [audio engine](src/SoundMapEngine.ts) |
| Decorate a door | [Visitor state](src/VisitorState.tsx), [drawing surface](src/VisitorSurface.tsx) |
| Build the reading view | [Page](src/ReadingHome.tsx), [HTML rendering](scripts/reading-prerender.mjs) |

## Run locally

Use Git, Node.js 22.13 or newer and a WebGL 2 browser.

```sh
npm ci
npm run dev
```

Open [the room](http://localhost:4317/) or [the reading view](http://localhost:4317/reading/).

The first development run or build restores about **576 MiB** of public media and embedded demos into the ignored `public/` directory. [The restore script](scripts/assets.mjs) fetches a [fixed revision of the published site](https://github.com/BokbokSing/XuWeiqing.github.io/tree/5b1c729410afbf57cb5b91602c39dd0840cc51db). Later runs reuse those files. To use a local copy of the release repository, set `STUDIO_ASSET_REPO` to its path before running `npm run assets`.

Contact addresses are empty and letter delivery is disabled by default in this source distribution. Values in [contact.ts](src/contact.ts) are visible to the browser.

## Build and check

```sh
npm run build
npx playwright install chromium
npm test
```

The browser check starts a preview of `dist/`, reads the HTML with JavaScript disabled, opens the pixel art locker in the 3D room and returns to the wall. The optional `npm run build:pages` command prepares `dist-pages/` for the existing GitHub Pages project path. It does not deploy the site.
