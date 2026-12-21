/**
 * Canonical song data used by the Song Library and G2 HUD.
 * Timing fields remain optional until a real LiberLive sheet or verified AI result provides them.
 */
export type ChordEvent = {
  beat?: number
  startMs?: number
  durationMs?: number
  numbered: string
  actual?: string
  lyricAnchor?: string
}
export type LyricLine = {
  text: string
  startMs?: number
  endMs?: number
  syllableStartsMs?: number[]
}
export type SongSection = {
  name: string
  startMs?: number
  endMs?: number
  firstChordIndex?: number
  lastChordIndex?: number
}
export type GuitarProfile = {
  key?: string
  transpose?: number
  bpm?: number
  rhythm?: string
  accompaniment?: string
  capo?: string
  notes?: string
}
export type Song = {
  id: string
  title: string
  artist?: string
  source: {
    kind: 'liberlive-sheet' | 'ai-audio' | 'manual' | 'demo'
    fileName?: string
    mimeType?: string
    importedAt?: string
  }
  key?: string
  bpm?: number
  timeSignature?: string
  chords: ChordEvent[]
  lyrics: LyricLine[]
  sections: SongSection[]
  guitarProfile?: GuitarProfile
  extraction: {
    status: 'needs-sample' | 'partial' | 'reviewed'
    notes: string[]
  }
}
export type ImportPreview = {
  fileName: string
  mimeType: string
  fileSize: number
  format: 'json' | 'text' | 'csv' | 'pdf' | 'image' | 'unknown'
  status: 'ready' | 'needs-format-adapter' | 'unsupported'
  message: string
  song?: Song
}
