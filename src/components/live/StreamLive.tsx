import { DOMYSLNA_PRZERWA, formatTrwa, tickerSeconds, useLiveNow, type LiveOverlay } from '../../lib/live'

const LOGO = `${import.meta.env.BASE_URL}logo-szkoly.png`
const NOTES = ['♪', '♫', '♩', '♬']

/** Znaczek w lewym górnym rogu, np. „NA ŻYWO”. */
export function LiveBadge({ tekst }: { tekst?: string }) {
  return (
    <div className="stream__live">
      <span className="stream__live-dot" aria-hidden />
      {tekst?.trim() || 'NA ŻYWO'}
    </div>
  )
}

/** Podpis (lower third) — imię i opis, np. gość albo klasa. */
export function LowerThird({ gora, dol }: { gora?: string; dol?: string }) {
  if (!gora?.trim() && !dol?.trim()) return null
  return (
    <div className="stream__podpis" key={`${gora}|${dol}`}>
      {gora?.trim() && <span className="stream__podpis-top">{gora}</span>}
      {dol?.trim() && <span className="stream__podpis-bottom">{dol}</span>}
    </div>
  )
}

/** Przewijany pasek informacji na samym dole. */
export function Ticker({ tekst }: { tekst: string }) {
  const sec = tickerSeconds(tekst)
  return (
    <div className="stream__ticker">
      <span className="stream__ticker-tag">Jaka to melodia?</span>
      <div className="stream__ticker-track">
        <span className="stream__ticker-text" key={tekst} style={{ animationDuration: `${sec}s` }}>
          {tekst}
        </span>
      </div>
    </div>
  )
}

/** Plansza na przerwę: zamiast obrazu ze sceny — logo, nazwa teleturnieju i „Zaraz wracamy”. */
export function BreakScreen({ przerwa, etap }: { przerwa: NonNullable<LiveOverlay['przerwa']>; etap?: string }) {
  const now = useLiveNow()
  const left = przerwa.wracamy ? przerwa.wracamy - now : null
  return (
    <div className="stream-break">
      <div className="stream-break__glow" aria-hidden />
      {NOTES.concat(NOTES, NOTES).map((n, i) => (
        <span
          key={i}
          className="stream-break__note"
          aria-hidden
          style={{ left: `${6 + ((i * 37) % 88)}%`, animationDelay: `${-i * 1.7}s`, animationDuration: `${11 + (i % 4) * 2}s` }}
        >
          {n}
        </span>
      ))}
      <div className="stream-break__content">
        <img src={LOGO} alt="" className="stream-break__logo" />
        <p className="stream-break__brand">
          Jaka to <span className="accent">melodia?</span>
        </p>
        <h1 className="stream-break__title">{przerwa.tytul?.trim() || DOMYSLNA_PRZERWA}</h1>
        {przerwa.podtytul?.trim() && <p className="stream-break__sub">{przerwa.podtytul}</p>}
        {!przerwa.podtytul?.trim() && etap && <p className="stream-break__sub">{etap}</p>}
        {left !== null && left > 0 && <p className="stream-break__clock">Wracamy za {formatTrwa(left + 999)}</p>}
      </div>
    </div>
  )
}
