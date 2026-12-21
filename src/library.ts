import { inspectSongSheet } from './sheet-import'
import type { Song } from './song-model'
const $ = (id: string) => document.getElementById(id)!
const tabs = [...document.querySelectorAll<HTMLButtonElement>('[data-tab]')]
let previewSong: Song | undefined
let selectedFile: File | undefined
function showTab(name: string) {
  for (const id of ['library', 'import', 'find']) $(id).classList.toggle('hidden', id !== name)
  tabs.forEach(tab => tab.classList.toggle('active', tab.dataset.tab === name))
}
tabs.forEach(tab => tab.addEventListener('click', () => showTab(tab.dataset.tab!)))
$('goImport').addEventListener('click', () => showTab('import'))
$('cancelImport').addEventListener('click', () => {
  selectedFile = undefined; previewSong = undefined
  $('review').classList.add('hidden')
  showTab('library')
})
function getSongs(): Song[] {
  try { return JSON.parse(localStorage.getItem('liberlive-hud-songs') || '[]') as Song[] } catch { return [] }
}
function renderSongs() {
  const list = getSongs(), host = $('songList')
  host.replaceChildren()
  if (!list.length) { host.textContent = 'No imported songs yet.'; return }
  list.forEach(song => {
    const row = document.createElement('div'); row.className = 'songrow'
    const title = document.createElement('div'); title.className = 'songtitle'; title.textContent = song.title
    const meta = document.createElement('div'); meta.className = 'hint'
    meta.textContent = [song.artist, song.key ? 'Key ' + song.key : '', song.bpm ? song.bpm + ' BPM' : '', song.source.fileName].filter(Boolean).join(' · ')
    row.append(title, meta); host.append(row)
  })
}
function setValue(id: string, value: string) { ( $(id) as HTMLInputElement).value = value }
$('sheetFile').addEventListener('change', async event => {
  const file = (event.currentTarget as HTMLInputElement).files?.[0]
  if (!file) return
  selectedFile = file; previewSong = undefined
  $('review').classList.add('hidden')
  const result = await inspectSongSheet(file)
  $('importStatus').textContent = result.message + ' (' + result.format.toUpperCase() + ', ' + Math.ceil(file.size / 1024) + ' KB)'
  $('review').classList.remove('hidden')
  $('reviewStatus').textContent = result.status === 'ready' ? 'STRUCTURED DATA FOUND · REVIEW REQUIRED' : result.status === 'needs-format-adapter' ? 'FILE IDENTIFIED · FORMAT MAPPING NEEDED' : 'FILE NOT RECOGNISED'
  previewSong = result.song
  setValue('title', result.song?.title || '')
  setValue('artist', result.song?.artist || '')
  setValue('key', result.song?.key || '')
  setValue('bpm', result.song?.bpm ? String(result.song.bpm) : '')
  $('reviewNote').textContent = result.song
    ? 'The JSON reader found a song structure. Confirm these details before saving. Chords and lyrics still need checking.'
    : 'The file is identified, but no song content has been extracted. We will add the correct parser after reviewing a real LiberLive sample.'
  ;($('saveSong') as HTMLButtonElement).disabled = !result.song
})
$('saveSong').addEventListener('click', () => {
  if (!previewSong || !selectedFile) return
  const song: Song = {
    ...previewSong,
    title: ($('title') as HTMLInputElement).value.trim() || previewSong.title,
    artist: ($('artist') as HTMLInputElement).value.trim() || undefined,
    key: ($('key') as HTMLInputElement).value.trim() || undefined,
    bpm: Number(($('bpm') as HTMLInputElement).value) || undefined,
    extraction: { ...previewSong.extraction, status: 'reviewed' },
  }
  const songs = getSongs().filter(item => item.id !== song.id)
  songs.unshift(song); localStorage.setItem('liberlive-hud-songs', JSON.stringify(songs))
  $('importStatus').textContent = 'Song saved to My Songs on this device.'
  $('review').classList.add('hidden'); renderSongs(); showTab('library')
})
renderSongs()
