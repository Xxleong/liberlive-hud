# Song sheet import

## Primary workflow

1. Choose a song sheet downloaded from LiberLive.
2. Identify the file type and inspect its structure.
3. Extract only fields that can be read reliably.
4. Show a review screen for title, artist, key, BPM, chords, lyrics, sections and timing.
5. Save the confirmed song to My Songs.
6. Load the saved song into the G2 HUD.

## Source-of-truth rule

The imported LiberLive sheet is the source of truth. Audio following is a later playback-position aid; it must not invent missing chords or lyrics.

## Format support status

- JSON: a cautious starter reader accepts a simple structured song object.
- Plain text / CSV: file detection and text reading are present; sheet-specific mapping is pending.
- PDF / image: detected and staged, but extraction is intentionally not implemented until a real LiberLive export is available.
- Unknown formats: reported clearly without pretending that extraction succeeded.

## Canonical song fields

See `src/song-model.ts`. Chord timing, lyric timing, syllable anchors and section boundaries are optional because the actual export may or may not contain them.

## Next implementation step

Use the first user-provided LiberLive download to confirm its exact file type and layout. Then implement and test the matching parser, including chord modifiers, numbered-to-actual chord conversion, lyrics, section boundaries and any available timing data.
