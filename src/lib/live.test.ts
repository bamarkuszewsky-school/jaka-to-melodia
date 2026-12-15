import { describe, expect, it } from 'vitest'
import { cleanMessage, countdownState, formatTrwa, liveView, returnAt, tickerSeconds, unread, type Komunikat } from './live'

describe('liveView', () => {
  it('bez stanu = poza anteną', () => {
    expect(liveView(null, 1000)).toEqual({ tryb: 'poza' })
  })

  it('odliczanie pokazuje pozostałe sekundy, zaokrąglone w górę', () => {
    expect(liveView({ tryb: 'odliczanie', od: 0, do: 10_000, start: 10_000 }, 1_200)).toEqual({ tryb: 'odliczanie', zostalo: 9 })
    expect(liveView({ tryb: 'odliczanie', od: 0, do: 10_000, start: 10_000 }, 9_999)).toEqual({ tryb: 'odliczanie', zostalo: 1 })
  })

  it('po końcu odliczania jesteśmy na żywo, czas liczy się od wejścia', () => {
    expect(liveView({ tryb: 'odliczanie', od: 0, do: 10_000, start: 10_000 }, 15_000)).toEqual({ tryb: 'na-zywo', trwa: 5_000 })
  })

  it('na żywo po przerwie liczy czas od pierwszego wejścia', () => {
    expect(liveView({ tryb: 'na-zywo', od: 90_000, start: 10_000 }, 100_000)).toEqual({ tryb: 'na-zywo', trwa: 90_000 })
  })

  it('przerwa i poza anteną nie mają zegara', () => {
    expect(liveView({ tryb: 'przerwa', od: 5, start: 1 }, 100)).toEqual({ tryb: 'przerwa' })
  })
})

describe('countdownState', () => {
  it('pierwsze wejście: start = koniec odliczania', () => {
    expect(countdownState(null, 1_000, 10)).toEqual({ tryb: 'odliczanie', do: 11_000, start: 11_000 })
  })

  it('powrót z przerwy zachowuje czas pierwszego wejścia', () => {
    expect(countdownState({ tryb: 'przerwa', od: 50_000, start: 2_000 }, 60_000, 5)).toEqual({ tryb: 'odliczanie', do: 65_000, start: 2_000 })
  })

  it('po końcu transmisji zaczyna od nowa', () => {
    expect(countdownState({ tryb: 'poza', od: 50_000, start: 2_000 }, 60_000, 5).start).toBe(65_000)
  })
})

describe('formatTrwa', () => {
  it('minuty i godziny', () => {
    expect(formatTrwa(75_000)).toBe('1:15')
    expect(formatTrwa(3_723_000)).toBe('1:02:03')
    expect(formatTrwa(-5)).toBe('0:00')
  })
})

describe('komunikaty', () => {
  it('cleanMessage przycina spacje i długość, pusty = null', () => {
    expect(cleanMessage('  Przeciągnij   trochę ')).toBe('Przeciągnij trochę')
    expect(cleanMessage('   ')).toBeNull()
    expect(cleanMessage('x'.repeat(500))?.length).toBe(140)
  })

  it('unread: tylko nieodczytane, najnowsze pierwsze', () => {
    const list: Komunikat[] = [
      { id: 'a', od: 'realizator', tekst: 'A', czas: 1 },
      { id: 'b', od: 'koordynator', tekst: 'B', czas: 3, odczytane: 4 },
      { id: 'c', od: 'koordynator', tekst: 'C', czas: 2 },
    ]
    expect(unread(list).map((k) => k.id)).toEqual(['c', 'a'])
  })
})

describe('drobiazgi', () => {
  it('returnAt: minuty → czas serwera, 0 = bez zegara', () => {
    expect(returnAt(1_000, 2)).toBe(121_000)
    expect(returnAt(1_000, 0)).toBeNull()
  })

  it('tickerSeconds: dłuższy tekst przewija się dłużej, ale nie krócej niż 8 s', () => {
    expect(tickerSeconds('a')).toBe(12)
    expect(tickerSeconds('a'.repeat(400))).toBeGreaterThan(tickerSeconds('a'.repeat(100)))
  })
})
