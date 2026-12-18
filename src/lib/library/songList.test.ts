import { describe, expect, it } from 'vitest'
import type { Songs } from './library'
import { visibleSongs } from './songList'

const songs: Songs = {
  a: { runda: '1', tytul: 'Arahja', wykonawca: 'Kult' },
  b: { runda: '1', tytul: 'Bajka', wykonawca: 'Lady Pank', start: 12 },
  c: { runda: '2', tytul: 'Cicha noc', wykonawca: 'Kolęda' },
}

describe('lista utworów w bazie', () => {
  it('filtr „do uzupełnienia: początek” pokazuje tylko utwory bez startu z danej rundy', () => {
    expect(visibleSongs(songs, '1', 'brak-start', '', null).map((r) => r.id)).toEqual(['a'])
  })

  it('otwarty utwór zostaje na liście, gdy po ustawieniu startu przestał pasować do filtra', () => {
    const after: Songs = { ...songs, a: { ...songs.a, start: 4.5 } }
    expect(visibleSongs(after, '1', 'brak-start', '', null)).toEqual([])
    const open = visibleSongs(after, '1', 'brak-start', '', 'a')
    expect(open.map((r) => [r.id, r.kept])).toEqual([['a', true]])
  })

  it('otwarty utwór z innej rundy nie trafia na listę', () => {
    expect(visibleSongs(songs, '1', 'wszystkie', '', 'c').map((r) => r.id)).toEqual(['a', 'b'])
  })

  it('wyszukiwanie działa jak wcześniej, a utwory pasujące nie są oznaczone', () => {
    const r = visibleSongs(songs, '1', 'wszystkie', 'lady', null)
    expect(r.map((x) => [x.id, x.kept])).toEqual([['b', false]])
  })
})
