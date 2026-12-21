# Song profiles and U1 setup assistant

The Song Library now links to a per-song profile editor at `public/profile-editor.html`.

## What a profile stores

- Song key and tempo (BPM)
- U1 transpose value in semitones
- Rhythm / playing style label
- Accompaniment setting entered by the user
- Capo and other setup notes
- Performance reminders

The profile is saved into the same browser-local library record as the song. It can be included in the normal My Songs JSON backup/export.

## Important limitations

- These are saved recommendations and notes for the performer to enter on the LiberLive U1. The app does not remotely change U1 settings.
- Do not infer accompaniment modes, strumming patterns, or U1-specific option names until they are verified against the actual U1 firmware and interface.
- A profile editor does not create missing chords, lyrics, or timing. Those must come from a supported sheet import, verified AI provider conversion, or manual editing.
- Browser localStorage is scoped to the browser and origin. The iPhone Safari library is not automatically shared with the native Even Hub app. Use JSON export/import until an official G2 persistence bridge is confirmed.
