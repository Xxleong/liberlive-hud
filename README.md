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

The workflow produces an Even Hub `.ehpk` package (not a standard Android `.apk`). It is an early test build and must still be installed and tested through the Even Hub developer workflow on compatible hardware.

## AI Song Lab prototype

After the Vite build, open `/ai-lab.html` to test the cloud song workflow. It requires a deployed Cloudflare Worker URL. The page searches recording metadata through MusicBrainz and submits user-provided audio to the Magic Chords API through the Worker. Search metadata does not include audio. The Worker is not deployed yet; see `docs/cloud-backend-setup.md`.

## Current prototype scope

- G2 text display scaffold
- Tap to advance the sample chord
- Double-tap to exit
- Existing iPhone web preview retained separately

Song data is illustrative. Cloud search, LiberLive sheet import, verified lyrics/chords, automatic tracking and audio recognition are not implemented yet.


## Latest development additions

- [My Songs local library](public/library.html), [per-song U1 profile editor](public/profile-editor.html), [storage helpers](src/song-library.ts), and [profile notes](docs/song-profiles-and-u1-setup.md): import/export backups and save each song's key, BPM, transpose, rhythm, accompaniment notes, capo and performance reminders.
- [AI Song Lab](public/ai-lab.html): separate chord and lyric jobs, retain both results, and export a combined raw analysis bundle for schema mapping.
- [Cloud backend deployment checklist](docs/cloudflare-deployment-checklist.md): configure the Worker origin allow-list and private access token before use.
- [Cloudflare Worker route tests](cloudflare/worker.test.mjs): exercised by the GitHub Actions workflow.

The AI Lab still requires a deployed Worker and an actual completed provider result before the provider-specific song converter can be finalised. G2 microphone tracking and live song playback remain separate integration work.
