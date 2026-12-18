import { isPlayed, missingFor, needsRefren, needsStart, type LibRound, type SongRecord, type Songs } from './library'

export type SongFilter = 'wszystkie' | 'braki' | 'brak-start' | 'brak-refren' | 'gotowe' | 'zagrane'

export const SONG_FILTERS: Record<SongFilter, string> = {
  wszystkie: 'Wszystkie',
  braki: 'Do uzupełnienia',
  'brak-start': 'Do uzupełnienia: początek',
  'brak-refren': 'Do uzupełnienia: refren',
  gotowe: 'Gotowe do losowania',
  zagrane: 'Zagrane',
}

/** Niezagrane utwory bez ustawionego startu / refrenu — w rundzie 3 tych pól nie ma. */
export const NO_ROUND3: SongFilter[] = ['brak-start', 'brak-refren']

export function matchesFilter(filter: SongFilter, s: SongRecord): boolean {
  switch (filter) {
    case 'braki':
      return missingFor(s).length > 0 && !isPlayed(s)
    case 'brak-start':
      return needsStart(s) && !isPlayed(s)
    case 'brak-refren':
      return needsRefren(s) && !isPlayed(s)
    case 'gotowe':
      return missingFor(s).length === 0 && !isPlayed(s)
    case 'zagrane':
      return isPlayed(s)
    default:
      return true
  }
}

function matchesQuery(q: string, s: SongRecord): boolean {
  return !q || `${s.tytul} ${s.wykonawca} ${s.haslo ?? ''}`.toLowerCase().includes(q)
}

export interface VisibleSong {
  id: string
  song: SongRecord
  /** Utwór jest na liście tylko dlatego, że jest otwarty — po zmianie przestał pasować do filtra. */
  kept: boolean
}

/**
 * Utwory widoczne w zakładce rundy. Otwarty utwór zostaje na liście, nawet jeśli po ustawieniu
 * startu czy refrenu przestał pasować do filtra — inaczej znikałby razem z odtwarzaczem w trakcie słuchania.
 */
export function visibleSongs(songs: Songs, round: LibRound, filter: SongFilter, query: string, open: string | null): VisibleSong[] {
  const q = query.trim().toLowerCase()
  return Object.entries(songs)
    .filter(([, s]) => s.runda === round)
    .map(([id, s]) => {
      const fits = matchesQuery(q, s) && matchesFilter(filter, s)
      return { id, song: s, fits }
    })
    .filter((r) => r.fits || r.id === open)
    .map(({ id, song, fits }) => ({ id, song, kept: !fits }))
    .sort((a, b) => a.song.wykonawca.localeCompare(b.song.wykonawca, 'pl') || a.song.tytul.localeCompare(b.song.tytul, 'pl'))
}
