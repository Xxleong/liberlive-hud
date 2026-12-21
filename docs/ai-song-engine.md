# AI Song-to-Sheet Engine — design proposal

## Product direction

LiberLive HUD should not depend on LiberLive's private sharing service or on a manually exported sheet. The primary workflow is:

1. Search by song title and artist.
2. Select the correct recording/arrangement.
3. Supply an audio source that the service is authorised to process (user upload or a provider-supported public audio URL).
4. Run cloud music analysis.
5. Retrieve or transcribe lyrics separately, then align words to the song timeline.
6. Normalise the result into the HUD song model.
7. Review uncertain sections, save to My Songs, and perform on G2.

The LiberLive share ID remains an optional song-identification shortcut, not a required data source.

## Important distinction

A song search result is not the same as an audio file. Music catalog search can identify title, artist, album and recording, but it does not automatically grant access to the recording's audio. Do not scrape or download protected audio from Spotify, YouTube or other services. Use a user-provided audio file or a source/API whose terms explicitly permit analysis.

Lyrics are a separate data problem. Prefer user-provided lyrics or a properly licensed lyrics/transcription source. If speech-to-text is used on an audio file, treat its output as a draft and verify language, words and timing.

## Cloud analysis providers to evaluate

These are candidates for a proof of concept, not selected production dependencies:

- **Magic Chords API**: documents asynchronous chord analysis and audio transcription endpoints, returning chord/key/tempo/structure and transcription results. Its public API page says browser CORS is disabled by default, so calls should go through a backend rather than directly from the Even Hub plugin. It also publishes anonymous fair-use limits; re-check terms, quotas, privacy and reliability before production use.
- **Klangio API**: documents chord recognition, beat/downbeat/BPM/meter detection, source separation and exports to MIDI/MusicXML/PDF. Lyrics support was not established from the reviewed API page.
- **ACE Music score transcription**: documents beats, bars, chord progression, key, sections and BPM, but explicitly says it does not recognise lyrics. It requires an API key and paid per-request processing.

Use a provider adapter so we can swap services without changing the HUD display model. Run the same small test set through at least two providers before choosing one.

## Proposed architecture

### Even Hub plugin (phone + G2)
- Search UI, result selection, upload/URL hand-off, review and song library.
- Calls our backend over HTTPS; no provider API secrets in client code.
- Stores approved song JSON locally for offline performance.
- Receives the G2 microphone stream through the Even Hub SDK when supported by the installed SDK/firmware.
- Performs live position tracking locally where practical; do not upload continuous performance audio by default.

### Small cloud backend
- Song metadata search adapter.
- Secure audio upload / provider submission and asynchronous job polling.
- Provider-specific response normalisation.
- Lyrics/transcription and word-alignment stage.
- Validation, confidence scoring, caching and deletion controls.
- API keys stored only as server secrets.

GitHub Pages alone is static hosting and cannot safely hold private API keys or run the required server-side job workflow. A small serverless backend (for example, a Cloudflare Worker or equivalent) will be needed for real cloud analysis.

## Normalised song model

Each saved song should support:
- title, artist, recordingId, source, sourceUrl
- key, bpm, timeSignature, durationMs
- sections[] with names and start/end times
- chords[] with chord symbol, scale degree, start/end times and confidence
- lyrics[] with line text, word/syllable timing anchors and confidence
- arrangement / U1 profile (key/transpose, rhythm/style, tempo and optional notes)
- reviewStatus, provider, createdAt

Keep actual chord names and scale-degree names together so the HUD can display both.

## Accuracy and user experience

- Never silently invent missing chords or lyrics. Mark uncertain spans and allow correction.
- Keep song selection simple: search → select → prepare → review only if needed → save → play.
- Allow manual key/tempo/transpose and lyric/chord corrections as optional controls.
- AI-generated arrangements are estimates, not guaranteed to match LiberLive's own arrangement or the user's chosen performance style.
- Preserve the original analysis alongside user edits so the song can be reprocessed without losing corrections.

## Live performance tracking

The imported timeline is the reference. During performance, compare the G2 microphone signal against that reference to estimate the current position and correct drift. Use confidence thresholds; hold the playhead rather than jumping to a wrong lyric or chord. Guitar and singing may both contribute to tracking. This is a separate stage from cloud song preparation.

## Proof-of-concept acceptance test

Use a small test set with English and Mandarin songs, including a slow ballad and a song with a key change. For each, compare:
- correct recording match
- key and BPM
- chord labels and transition timestamps
- section boundaries
- lyric language and word alignment
- time to process and cost
- whether results can be saved and replayed offline

Do not claim production-ready AI generation until these tests pass and the result has been checked against a known reference.

## Implemented conversion foundation

The scaffold now contains:
- `src/song-model.ts`: the existing shared Song type used by the HUD and sheet-import work.
- `src/ai-song-adapter.ts`: a provider-neutral converter from a deliberately small, typed analysis input into the shared Song shape. It preserves actual chord names, derives major-key numbered chords where possible, retains available chord/lyric timing, and leaves unknown timing blank.
- `toNumberedChord()` and `transposeChordName()`: reusable chord display helpers.

Important: this is the conversion foundation, not yet a verified Magic Chords response adapter. The public API documentation confirms that completed results contain chord/word data plus tempo, key and other analysis, but the page does not publish a stable field-by-field result example in its readable documentation. We must inspect a real completed result or the raw OpenAPI schema before mapping provider JSON. This avoids silently reading the wrong fields or inventing timestamps. The AI Lab still displays raw provider JSON and does not yet save AI results into My Songs.
