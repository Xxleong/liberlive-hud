import type { Song } from './song-model'

const STORAGE_KEY = 'liberlive-hud:songs:v1'

export type SongLibraryEntry = Song & {
  updatedAt: string
}

function isSong(value: unknown): value is Song {
  if (!value || typeof value !== 'object') return false
  const song = value as Partial<Song>
  return typeof song.id === 'string'
    && typeof song.title === 'string'
    && !!song.source && typeof song.source.kind === 'string'
    && Array.isArray(song.chords)
    && Array.isArray(song.lyrics)
    && Array.isArray(song.sections)
    && !!song.extraction && Array.isArray(song.extraction.notes)
}

function readStorage(): SongLibraryEntry[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]')
    return Array.isArray(parsed) ? parsed.filter(isSong) as SongLibraryEntry[] : []
  } catch {
    return []
  }
}

/** Return saved songs newest-updated first. */
export function listSongs(): SongLibraryEntry[] {
  return readStorage().sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
}

/** Save or replace a song by its stable id. */
export function saveSong(song: Song): SongLibraryEntry[] {
  if (!isSong(song)) throw new Error('This is not a valid LiberLive HUD song.')
  const entries = readStorage().filter((entry) => entry.id !== song.id)
  entries.push({ ...song, updatedAt: new Date().toISOString() })
  localStorage.setItem(STORAGE_KEY, JSON.stringify(entries))
  return listSongs()
}

/** Remove one saved song. */
export function deleteSong(id: string): SongLibraryEntry[] {
  const entries = readStorage().filter((entry) => entry.id !== id)
  localStorage.setItem(STORAGE_KEY, JSON.stringify(entries))
  return listSongs()
}

/** Export the complete local library as portable JSON. */
export function exportSongs(): string {
  return JSON.stringify({ format: 'liberlive-hud-library', version: 1, songs: listSongs() }, null, 2)
}

/** Import validated songs, replacing entries with matching ids. */
export function importSongs(json: string): SongLibraryEntry[] {
  const parsed: unknown = JSON.parse(json)
  const candidates = Array.isArray(parsed)
    ? parsed
    : parsed && typeof parsed === 'object' && Array.isArray((parsed as { songs?: unknown }).songs)
      ? (parsed as { songs: unknown[] }).songs
      : null
  if (!candidates) throw new Error('Choose a LiberLive HUD library JSON file.')
  const existing = readStorage()
  const byId = new Map(existing.map((song) => [song.id, song]))
  for (const candidate of candidates) {
    if (!isSong(candidate)) continue
    byId.set(candidate.id, { ...candidate, updatedAt: new Date().toISOString() })
  }
  const merged = [...byId.values()]
  localStorage.setItem(STORAGE_KEY, JSON.stringify(merged))
  return listSongs()
}
