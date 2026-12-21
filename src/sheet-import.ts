import type { ImportPreview, Song } from './song-model'

const textTypes = new Set(['text/plain', 'text/csv', 'application/json'])
const imageTypes = new Set(['image/png', 'image/jpeg', 'image/webp', 'image/heic'])

function makeId() {
  return `song-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
}

function songFromJson(value: unknown, file: File): Song | undefined {
  if (!value || typeof value !== 'object') return undefined
  const raw = value as Record<string, unknown>
  const title = typeof raw.title === 'string' ? raw.title : ''
  if (!title) return undefined

  const chords = Array.isArray(raw.chords)
    ? raw.chords.flatMap((item) => {
        if (typeof item === 'string') return [{ numbered: item }]
        if (item && typeof item === 'object') {
          const chord = item as Record<string, unknown>
          if (typeof chord.numbered === 'string') {
            return [{
              numbered: chord.numbered,
              actual: typeof chord.actual === 'string' ? chord.actual : undefined,
              beat: typeof chord.beat === 'number' ? chord.beat : undefined,
              startMs: typeof chord.startMs === 'number' ? chord.startMs : undefined,
              durationMs: typeof chord.durationMs === 'number' ? chord.durationMs : undefined,
            }]
          }
        }
        return []
      })
    : []

  const lyrics = Array.isArray(raw.lyrics)
    ? raw.lyrics.flatMap((line) => typeof line === 'string' ? [{ text: line }] : [])
    : []

  return {
    id: makeId(),
    title,
    artist: typeof raw.artist === 'string' ? raw.artist : undefined,
    source: { kind: 'liberlive-sheet', fileName: file.name, mimeType: file.type, importedAt: new Date().toISOString() },
    key: typeof raw.key === 'string' ? raw.key : undefined,
    bpm: typeof raw.bpm === 'number' ? raw.bpm : undefined,
    timeSignature: typeof raw.timeSignature === 'string' ? raw.timeSignature : undefined,
    chords,
    lyrics,
    sections: [],
    extraction: { status: 'partial', notes: ['Imported structured JSON. Check the chord and lyric mapping before using it live.'] },
  }
}

/**
 * This deliberately does not guess the layout of a LiberLive export.
 * PDF/image files are staged for a format-specific parser after a real sample is supplied.
 */
export async function inspectSongSheet(file: File): Promise<ImportPreview> {
  const mimeType = file.type || 'application/octet-stream'
  const base = { fileName: file.name, mimeType, fileSize: file.size }

  if (mimeType === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')) {
    return { ...base, format: 'pdf', status: 'needs-format-adapter', message: 'PDF detected. The actual LiberLive sheet layout must be checked before extracting chords and lyrics.' }
  }

  if (imageTypes.has(mimeType) || /\.(png|jpe?g|webp|heic)$/i.test(file.name)) {
    return { ...base, format: 'image', status: 'needs-format-adapter', message: 'Image detected. OCR and layout rules will be selected after checking a real sheet.' }
  }

  if (mimeType === 'application/json' || file.name.toLowerCase().endsWith('.json')) {
    try {
      const song = songFromJson(JSON.parse(await file.text()), file)
      return song
        ? { ...base, format: 'json', status: 'ready', message: 'Structured song data found. Review it before saving.', song }
        : { ...base, format: 'json', status: 'unsupported', message: 'JSON file found, but it does not contain a recognised song title and song structure.' }
    } catch {
      return { ...base, format: 'json', status: 'unsupported', message: 'The JSON file could not be read.' }
    }
  }

  if (textTypes.has(mimeType) || /\.(txt|csv)$/i.test(file.name)) {
    const content = await file.text()
    const format = mimeType === 'text/csv' || file.name.toLowerCase().endsWith('.csv') ? 'csv' : 'text'
    return {
      ...base,
      format,
      status: 'needs-format-adapter',
      message: content.trim()
        ? 'Readable text found. The sheet-specific structure still needs mapping; no chords or lyrics have been guessed.'
        : 'The file is empty.',
    }
  }

  return { ...base, format: 'unknown', status: 'unsupported', message: 'This file type is not recognised yet. Keep the original sheet; we can add support after checking its format.' }
}
