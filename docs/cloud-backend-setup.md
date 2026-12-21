# Cloud backend setup (prototype)

## What this backend does

- Searches recording metadata through MusicBrainz.
- Accepts an audio upload and submits chord analysis to Magic Chords.
- Accepts an audio upload and submits lyrics transcription to Magic Chords.
- Polls the provider job and returns its result.

MusicBrainz returns metadata only. It does not supply the audio recording. The user must provide an audio file they own or are otherwise authorised to submit for analysis.

## Why a backend is required

Magic Chords disables browser CORS by default and its job IDs act as capability tokens. The Worker keeps provider requests server-side and avoids putting provider credentials in the Even Hub client. This prototype does not use a private provider API key because the Magic Chords public API currently documents anonymous fair-use access.

## Deploy when ready

1. Create a free Cloudflare account and open Workers & Pages.
2. Create a Worker from this repository, using `cloudflare/worker.js` as the entry point, or deploy with Wrangler from a development environment.
3. Set the `ALLOWED_ORIGINS` variable to the exact origin that will call the Worker. Do not use a wildcard in production.
4. Add Cloudflare rate limiting / abuse controls before making the endpoint public.
5. Set the deployed Worker URL in the app configuration.

The Worker is not deployed by this repository commit. No API keys or Cloudflare account credentials are stored here.

## API routes

- `GET /api/search?title=...&artist=...` — MusicBrainz recording search.
- `POST /api/analyze/audio` — multipart form field `file`, chord analysis.
- `POST /api/transcribe/audio` — multipart form field `file`, lyrics transcription.
- `GET /api/jobs/{job_id}` — analysis/transcription status.
- `GET /api/jobs/{job_id}/result` — completed result.

## Current limitations

- This is a first backend adapter, not yet connected to the G2 song library UI.
- Search results do not include playable audio.
- No automatic download from Spotify, YouTube or other protected catalogues is implemented.
- Provider results still need a tested normaliser for chord timestamps, lyric words, sections and confidence.
- The 25 MB upload limit is a prototype guardrail; confirm the provider's actual upload limit before production.
- Magic Chords API currently documents anonymous limits of 12 heavy submissions per hour per client and 2 concurrent jobs. Its job IDs are bearer-like capability tokens; keep them private.
- Before public launch, add per-user authentication, stronger rate limiting, file-type validation and explicit consent/retention controls.
