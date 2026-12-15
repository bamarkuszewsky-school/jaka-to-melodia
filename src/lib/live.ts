import { limitToLast, onValue, orderByChild, push, query, ref, remove, serverTimestamp, set, update } from 'firebase/database'
import { useEffect, useState } from 'react'
import { db } from './firebase'
import { useServerOffset } from './game/state'

/**
 * Sterowanie transmisją (/live). Ustawia je realizator (konto Tech Support).
 * - stan: czy jesteśmy na antenie — widzą go host i koordynator,
 * - overlay: dodatki na nakładce OBS (podpis, pasek, znaczek, plansza przerwy),
 * - gotowosc: prowadzący zgłasza, że jest gotowy,
 * - komunikaty: krótkie wiadomości od realizatora i koordynatora do prowadzącego (nigdy na live).
 */

export type LiveTryb = 'poza' | 'odliczanie' | 'na-zywo' | 'przerwa'

export interface LiveStan {
  tryb: LiveTryb
  /** Czas serwera, od kiedy trwa ten tryb. */
  od: number
  /** Odliczanie: czas serwera, w którym wchodzimy na żywo. */
  do?: number
  /** Kiedy pierwszy raz weszliśmy na żywo w tej transmisji (do zegara „na żywo od…”). */
  start?: number
}

export interface LiveOverlay {
  podpis?: { widoczny?: boolean; gora?: string; dol?: string }
  pasek?: { widoczny?: boolean; tekst?: string }
  znaczek?: { widoczny?: boolean; tekst?: string }
  przerwa?: { widoczna?: boolean; tytul?: string; podtytul?: string; wracamy?: number | null }
}

export type Nadawca = 'realizator' | 'koordynator'

export interface Komunikat {
  id: string
  od: Nadawca
  tekst: string
  czas: number
  /** Kiedy prowadzący kliknął „OK”. */
  odczytane?: number
}

export const NADAWCA_LABEL: Record<Nadawca, string> = {
  realizator: 'Realizator',
  koordynator: 'Koordynator',
}

export const GOTOWE_KOMUNIKATY: Record<Nadawca, string[]> = {
  realizator: ['Przeciągnij', 'Przyspiesz', 'Problem z dźwiękiem', 'Problem z obrazem', 'Za minutę przerwa', 'Wracamy za minutę'],
  koordynator: ['Następna klasa gotowa', 'Klasa jeszcze niegotowa', 'Potrzebna chwila przerwy', 'Zmieniamy ustawienie sceny'],
}

export const MAX_KOMUNIKAT = 140
export const DOMYSLNA_PRZERWA = 'Zaraz wracamy'

// ---------- czyste funkcje (testowane) ----------

export interface LiveView {
  tryb: LiveTryb
  /** Odliczanie: ile pełnych sekund zostało (zaokrąglone w górę). */
  zostalo?: number
  /** Na żywo: ile ms trwa transmisja. */
  trwa?: number
}

/** Co pokazać teraz: odliczanie, które dobiegło końca, liczy się już jako „na żywo”. */
export function liveView(stan: LiveStan | null | undefined, now: number): LiveView {
  if (!stan) return { tryb: 'poza' }
  if (stan.tryb === 'odliczanie') {
    const end = stan.do ?? stan.od
    if (now < end) return { tryb: 'odliczanie', zostalo: Math.ceil((end - now) / 1000) }
    return { tryb: 'na-zywo', trwa: now - (stan.start ?? end) }
  }
  if (stan.tryb === 'na-zywo') return { tryb: 'na-zywo', trwa: now - (stan.start ?? stan.od) }
  return { tryb: stan.tryb }
}

/** 75 000 ms → „1:15”, 3 723 000 ms → „1:02:03”. */
export function formatTrwa(ms: number): string {
  const s = Math.max(0, Math.floor(ms / 1000))
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  const sec = String(s % 60).padStart(2, '0')
  return h > 0 ? `${h}:${String(m).padStart(2, '0')}:${sec}` : `${m}:${sec}`
}

/** Pasek przewijany: stała prędkość, niezależnie od długości tekstu. */
export function tickerSeconds(text: string, pxPerChar = 26, pxPerSecond = 160, screen = 1920): number {
  return Math.max(8, Math.round((screen + text.length * pxPerChar) / pxPerSecond))
}

/** Przycina i sprawdza komunikat: pusty → null. */
export function cleanMessage(text: string): string | null {
  const t = text.replace(/\s+/g, ' ').trim().slice(0, MAX_KOMUNIKAT)
  return t ? t : null
}

/** Nieodczytane komunikaty, najnowsze na górze. */
export function unread(list: Komunikat[]): Komunikat[] {
  return list.filter((k) => !k.odczytane).sort((a, b) => b.czas - a.czas)
}

/** Kiedy wracamy (czas serwera) po `minuty` od teraz; 0 lub brak → bez zegara. */
export function returnAt(now: number, minuty: number | null | undefined): number | null {
  return minuty && minuty > 0 ? now + Math.round(minuty * 60_000) : null
}

/** Nowy stan transmisji przy wejściu na żywo z odliczaniem; zachowuje czas pierwszego wejścia. */
export function countdownState(prev: LiveStan | null | undefined, now: number, seconds: number): Omit<LiveStan, 'od'> {
  const startAt = now + seconds * 1000
  const keepStart = prev && (prev.tryb === 'na-zywo' || prev.tryb === 'przerwa' || prev.tryb === 'odliczanie') ? prev.start : undefined
  return { tryb: 'odliczanie', do: startAt, start: keepStart ?? startAt }
}

// ---------- hooki ----------

/** Czas serwera odświeżany kilka razy na sekundę (do zegarów i odliczania). */
export function useLiveNow(): number {
  const offset = useServerOffset()
  const [now, setNow] = useState(() => Date.now() + offset)
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now() + offset), 200)
    return () => clearInterval(t)
  }, [offset])
  return now
}

export const TRYB_LABEL: Record<LiveTryb, string> = {
  poza: 'Poza anteną',
  odliczanie: 'Za chwilę na żywo',
  'na-zywo': 'Na żywo',
  przerwa: 'Przerwa · poza anteną',
}


function useNode<T>(path: string, map: (v: unknown) => T): T | undefined {
  const [value, setValue] = useState<T | undefined>(undefined)
  useEffect(
    () =>
      onValue(
        ref(db, path),
        (snap) => setValue(map(snap.val())),
        () => setValue(undefined),
      ),
    [path, map],
  )
  return value
}

const asStan = (v: unknown) => (v && typeof v === 'object' ? (v as LiveStan) : null)
const asOverlay = (v: unknown) => (v && typeof v === 'object' ? (v as LiveOverlay) : {})
const asNumber = (v: unknown) => (typeof v === 'number' ? v : null)

export const useLiveStan = () => useNode('live/stan', asStan)
export const useLiveOverlay = () => useNode('live/overlay', asOverlay)
/** Kiedy prowadzący zgłosił gotowość (null = nie zgłosił). */
export const useHostReady = () => useNode('live/gotowosc/host', asNumber)

/** Ostatnie komunikaty (do 30), od najstarszego. */
export function useMessages(): Komunikat[] {
  const [list, setList] = useState<Komunikat[]>([])
  useEffect(
    () =>
      onValue(
        query(ref(db, 'live/komunikaty'), orderByChild('czas'), limitToLast(30)),
        (snap) => {
          const out: Komunikat[] = []
          snap.forEach((c) => {
            out.push({ ...(c.val() as Omit<Komunikat, 'id'>), id: c.key ?? '' })
          })
          setList(out)
        },
        () => setList([]),
      ),
    [],
  )
  return list
}

// ---------- akcje ----------

/** Realizator: odliczanie do wejścia na żywo (też po przerwie). */
export function startCountdown(prev: LiveStan | null | undefined, now: number, seconds: number): Promise<void> {
  return set(ref(db, 'live/stan'), { ...countdownState(prev, now, seconds), od: serverTimestamp() })
}

/** Realizator: od razu na żywo (bez odliczania) albo zamknięcie odliczania. */
export function goLive(prev: LiveStan | null | undefined, now: number): Promise<void> {
  const start = prev && prev.tryb !== 'poza' && prev.start ? prev.start : now
  return set(ref(db, 'live/stan'), { tryb: 'na-zywo', od: serverTimestamp(), start })
}

/** Realizator: schodzimy na chwilę (overlay OBS pokazuje planszę „Zaraz wracamy”). */
export function goBreak(prev: LiveStan | null | undefined): Promise<void> {
  const v: Record<string, unknown> = { tryb: 'przerwa', od: serverTimestamp() }
  if (prev?.start) v.start = prev.start
  return set(ref(db, 'live/stan'), v)
}

/** Realizator: koniec transmisji. */
export function endLive(): Promise<void> {
  return set(ref(db, 'live/stan'), { tryb: 'poza', od: serverTimestamp() })
}

/** Realizator: zmienia część overlayu, np. `{ 'pasek/widoczny': true }`. */
export function patchOverlay(changes: Record<string, unknown>): Promise<void> {
  return update(ref(db, 'live/overlay'), changes)
}

/** Prowadzący: zgłasza gotowość (true) albo ją cofa. */
export function setHostReady(ready: boolean): Promise<void> {
  const r = ref(db, 'live/gotowosc/host')
  return ready ? set(r, serverTimestamp()) : remove(r)
}

export async function sendMessage(od: Nadawca, text: string): Promise<boolean> {
  const tekst = cleanMessage(text)
  if (!tekst) return false
  await push(ref(db, 'live/komunikaty'), { od, tekst, czas: serverTimestamp() })
  return true
}

/** Prowadzący: „OK, przyjąłem”. */
export function ackMessage(id: string): Promise<void> {
  return set(ref(db, `live/komunikaty/${id}/odczytane`), serverTimestamp())
}

/** Realizator: czyści historię komunikatów. */
export function clearMessages(): Promise<void> {
  return remove(ref(db, 'live/komunikaty'))
}
