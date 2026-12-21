# My Songs local library

The browser library stores canonical LiberLive HUD Song objects under `liberlive-hud:songs:v1` in localStorage.

## Included
- Save/update by stable song id via `src/song-library.ts`.
- List and delete saved songs.
- Export the library as portable JSON.
- Import a song array or a `{ songs: [...] }` backup, validating the canonical Song shape before merging.
- Standalone `public/library.html` page for iPhone Safari import/export and library review.

## Current limitation
The library stores canonical HUD songs, not arbitrary provider JSON. Magic Chords chord and transcription results still need a verified provider-specific adapter before they can be saved as performance-ready songs. Do not treat a raw analysis result as a completed LiberLive arrangement. Browser localStorage is device/browser-specific; export backups to move songs between devices.
