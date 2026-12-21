# LiberLive HUD – by 小黄弟

A companion HUD for Even Realities G2 glasses, designed around LiberLive song performance.

## Development branch

The initial Even Hub scaffold is maintained on `evenhub-scaffold`. The original `main` branch remains the iPhone web preview.

## Cloud build

GitHub Actions builds and packages the Even Hub project whenever changes are pushed to `evenhub-scaffold`.

1. Open the repository's **Actions** tab.
2. Select **Build LiberLive HUD**.
3. Open the latest run and check the build result.
4. Download the `liberlive-hud-evenhub-build` artifact when the run succeeds.

The package is an early test build. It must still be installed and tested through the Even Hub developer workflow on compatible hardware.

## Current prototype scope

- G2 text display scaffold
- Tap to advance the sample chord
- Double-tap to exit
- Existing iPhone web preview retained separately

Song data is illustrative. Cloud search, LiberLive sheet import, verified lyrics/chords, automatic tracking and audio recognition are not implemented yet.
