import { useState } from 'react'
import { BuzzOrder } from '../components/BuzzOrder'
import { PresencePanel } from '../components/PresencePanel'
import { Shell } from '../components/Shell'
import { MessagePanel } from '../components/live/MessagePanel'
import { useBuzzes } from '../lib/buzzTest'
import {
  DOMYSLNA_PRZERWA,
  TRYB_LABEL,
  endLive,
  formatTrwa,
  goBreak,
  goLive,
  liveView,
  patchOverlay,
  returnAt,
  startCountdown,
  useHostReady,
  useLiveOverlay,
  useLiveNow,
  useLiveStan,
  type LiveOverlay,
  type LiveStan,
} from '../lib/live'
import { usePresence } from '../lib/presence'
import { useStationNames } from '../lib/stations'

const COUNTDOWNS = [5, 10, 30] as const

/** Panel realizatora (laptop z OBS / vMix na backstage'u): transmisja, overlay i komunikaty. */
export function TechPage() {
  usePresence('tech')
  const buzzes = useBuzzes()
  const names = useStationNames()
  const stan = useLiveStan()
  const overlay = useLiveOverlay() ?? {}

  return (
    <Shell title="Realizator" subtitle="Transmisja i overlay">
      <div className="grid">
        <LiveControl stan={stan} />
        <OverlayPreview />
        <OverlayControls overlay={overlay} />
        <MessagePanel od="realizator" canClear />
        <ObsCard />
        <PresencePanel />
        <section className="card">
          <h2 className="card__title">Zgłoszenia (podgląd)</h2>
          <BuzzOrder buzzes={buzzes} names={names} />
        </section>
      </div>
    </Shell>
  )
}

function useAction() {
  const [error, setError] = useState<string | null>(null)
  const run = (p: Promise<unknown>) => {
    setError(null)
    p.catch(() => setError('Nie udało się zapisać. Sprawdź połączenie.'))
  }
  return { error, run }
}

// ---------- Transmisja ----------

function LiveControl({ stan }: { stan: LiveStan | null | undefined }) {
  const now = useLiveNow()
  const ready = useHostReady()
  const [secs, setSecs] = useState<number>(10)
  const { error, run } = useAction()
  const v = liveView(stan, now)
  // Odliczanie po przerwie: anulowanie wraca do przerwy, a nie kończy transmisji.
  const returning = Boolean(stan?.tryb === 'odliczanie' && stan.start && stan.do && stan.start < stan.do)

  return (
    <section className={`card card--wide live-control live-control--${v.tryb}`}>
      <div className="card__head">
        <h2 className="card__title">Transmisja</h2>
        <span className={`live-control__ready ${ready ? 'is-ready' : ''}`}>
          {ready
            ? `Prowadzący gotowy (${new Date(ready).toLocaleTimeString('pl-PL', { hour: '2-digit', minute: '2-digit' })})`
            : 'Prowadzący jeszcze nie zgłosił gotowości'}
        </span>
      </div>

      <div className="live-control__state">
        <span className="live-control__dot" aria-hidden />
        <span className="live-control__label">
          {v.tryb === 'odliczanie' ? `Na żywo za ${v.zostalo} s` : TRYB_LABEL[v.tryb]}
        </span>
        {v.tryb === 'na-zywo' && v.trwa !== undefined && <span className="live-control__time">{formatTrwa(v.trwa)}</span>}
      </div>

      {(v.tryb === 'poza' || v.tryb === 'przerwa') && (
        <div className="live-control__row">
          <span className="muted">Odliczanie:</span>
          <div className="segmented" role="group" aria-label="Długość odliczania">
            {COUNTDOWNS.map((s) => (
              <button key={s} type="button" className={secs === s ? 'is-on' : ''} onClick={() => setSecs(s)}>
                {s} s
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="live-control__actions">
        {v.tryb === 'poza' && (
          <>
            <button type="button" className="btn btn--big btn--danger" onClick={() => run(startCountdown(stan, now, secs))}>
              Wchodzimy na live ({secs} s)
            </button>
            <button type="button" className="btn btn--ghost" onClick={() => run(goLive(stan, now))}>
              Od razu na żywo
            </button>
          </>
        )}
        {v.tryb === 'odliczanie' && (
          <>
            <button type="button" className="btn btn--big btn--danger" onClick={() => run(goLive(stan, now))}>
              Już teraz na żywo
            </button>
            <button type="button" className="btn btn--ghost" onClick={() => run(returning ? goBreak(stan) : endLive())}>
              Anuluj odliczanie
            </button>
          </>
        )}
        {v.tryb === 'na-zywo' && (
          <>
            <button type="button" className="btn btn--big btn--primary" onClick={() => run(goBreak(stan))}>
              Schodzimy na chwilę (przerwa)
            </button>
            <EndButton onEnd={() => run(endLive())} />
          </>
        )}
        {v.tryb === 'przerwa' && (
          <>
            <button type="button" className="btn btn--big btn--danger" onClick={() => run(startCountdown(stan, now, secs))}>
              Wracamy na live ({secs} s)
            </button>
            <EndButton onEnd={() => run(endLive())} />
          </>
        )}
      </div>
      <p className="muted">
        Prowadzący i koordynator widzą stan transmisji i odliczanie na swoich ekranach. W przerwie overlay OBS pokazuje
        planszę „{DOMYSLNA_PRZERWA}” (tekst zmienisz niżej).
      </p>
      {error && <p className="error">{error}</p>}
    </section>
  )
}

function EndButton({ onEnd }: { onEnd: () => void }) {
  const [sure, setSure] = useState(false)
  return (
    <button
      type="button"
      className={`btn ${sure ? 'btn--danger' : 'btn--ghost'}`}
      onClick={() => {
        if (!sure) {
          setSure(true)
          setTimeout(() => setSure(false), 3000)
          return
        }
        setSure(false)
        onEnd()
      }}
    >
      {sure ? 'Na pewno zakończyć?' : 'Koniec live'}
    </button>
  )
}

// ---------- Overlay ----------

function Toggle({ on, onChange, disabled }: { on: boolean; onChange: (v: boolean) => void; disabled?: boolean }) {
  return (
    <button type="button" className={`btn btn--tiny ${on ? 'btn--ok' : 'btn--ghost'}`} disabled={disabled} onClick={() => onChange(!on)}>
      {on ? 'Widoczne · schowaj' : 'Pokaż'}
    </button>
  )
}

/** Pole tekstowe z wersją roboczą: zmiany trafiają na live dopiero po „Zapisz” albo „Pokaż”. */
function useDraft(saved: string | undefined) {
  const [edit, setEdit] = useState<string | null>(null)
  const value = edit ?? saved ?? ''
  return { value, dirty: edit !== null && edit !== (saved ?? ''), set: setEdit, reset: () => setEdit(null) }
}

function OverlayControls({ overlay }: { overlay: LiveOverlay }) {
  const { error, run } = useAction()
  const now = useLiveNow()

  const badge = useDraft(overlay.znaczek?.tekst)
  const top = useDraft(overlay.podpis?.gora)
  const bottom = useDraft(overlay.podpis?.dol)
  const ticker = useDraft(overlay.pasek?.tekst)
  const title = useDraft(overlay.przerwa?.tytul)
  const sub = useDraft(overlay.przerwa?.podtytul)
  const [minutes, setMinutes] = useState('')

  const save = (changes: Record<string, unknown>, ...drafts: { reset: () => void }[]) =>
    run(patchOverlay(changes).then(() => drafts.forEach((d) => d.reset())))

  const podpisOn = Boolean(overlay.podpis?.widoczny)
  const paskOn = Boolean(overlay.pasek?.widoczny)
  const badgeOn = Boolean(overlay.znaczek?.widoczny)
  const breakOn = Boolean(overlay.przerwa?.widoczna)
  const backAt = overlay.przerwa?.wracamy

  return (
    <section className="card card--wide overlay-controls">
      <h2 className="card__title">Overlay na live</h2>
      <p className="muted">Wygląd rund się nie zmienia — tu dodajesz napisy i elementy na nakładce OBS.</p>

      <div className="overlay-item">
        <div className="overlay-item__head">
          <h3>Podpis (pasek z imieniem)</h3>
          <Toggle
            on={podpisOn}
            disabled={!podpisOn && !top.value.trim() && !bottom.value.trim()}
            onChange={(v) => save({ 'podpis/widoczny': v, 'podpis/gora': top.value, 'podpis/dol': bottom.value }, top, bottom)}
          />
        </div>
        <div className="overlay-item__fields">
          <label className="field">
            <span className="field__label">Górna linia (duża)</span>
            <input id="ov-top" className="field__input" value={top.value} maxLength={50} placeholder="np. Pani Dyrektor" onChange={(e) => top.set(e.target.value)} />
          </label>
          <label className="field">
            <span className="field__label">Dolna linia</span>
            <input id="ov-bottom" className="field__input" value={bottom.value} maxLength={70} placeholder="np. gość specjalny" onChange={(e) => bottom.set(e.target.value)} />
          </label>
        </div>
        {podpisOn && (top.dirty || bottom.dirty) && (
          <button type="button" className="btn btn--tiny btn--primary" onClick={() => save({ 'podpis/gora': top.value, 'podpis/dol': bottom.value }, top, bottom)}>
            Zmień na live
          </button>
        )}
      </div>

      <div className="overlay-item">
        <div className="overlay-item__head">
          <h3>Przewijany pasek informacji</h3>
          <Toggle
            on={paskOn}
            disabled={!paskOn && !ticker.value.trim()}
            onChange={(v) => save({ 'pasek/widoczny': v, 'pasek/tekst': ticker.value }, ticker)}
          />
        </div>
        <label className="field">
          <span className="field__label">Tekst paska</span>
          <textarea
            id="ov-ticker"
            className="field__input"
            rows={2}
            maxLength={300}
            value={ticker.value}
            placeholder="np. Następna edycja: 7b · 8a · 8c — czwartek 12:30"
            onChange={(e) => ticker.set(e.target.value)}
          />
        </label>
        {paskOn && ticker.dirty && (
          <button type="button" className="btn btn--tiny btn--primary" onClick={() => save({ 'pasek/tekst': ticker.value }, ticker)}>
            Zmień na live
          </button>
        )}
      </div>

      <div className="overlay-item">
        <div className="overlay-item__head">
          <h3>Znaczek w rogu</h3>
          <Toggle on={badgeOn} onChange={(v) => save({ 'znaczek/widoczny': v, 'znaczek/tekst': badge.value }, badge)} />
        </div>
        <label className="field">
          <span className="field__label">Tekst znaczka (pusty = „NA ŻYWO”)</span>
          <input id="ov-badge" className="field__input" value={badge.value} maxLength={30} placeholder="NA ŻYWO" onChange={(e) => badge.set(e.target.value)} />
        </label>
        {badgeOn && badge.dirty && (
          <button type="button" className="btn btn--tiny btn--primary" onClick={() => save({ 'znaczek/tekst': badge.value }, badge)}>
            Zmień na live
          </button>
        )}
      </div>

      <div className="overlay-item">
        <div className="overlay-item__head">
          <h3>Plansza „Zaraz wracamy”</h3>
          <Toggle on={breakOn} onChange={(v) => save({ 'przerwa/widoczna': v })} />
        </div>
        <p className="muted">Pojawia się sama, gdy klikniesz „Schodzimy na chwilę”. Tu możesz ją też pokazać ręcznie.</p>
        <div className="overlay-item__fields">
          <label className="field">
            <span className="field__label">Napis</span>
            <input id="ov-title" className="field__input" value={title.value} maxLength={40} placeholder={DOMYSLNA_PRZERWA} onChange={(e) => title.set(e.target.value)} />
          </label>
          <label className="field">
            <span className="field__label">Pod spodem (pusty = etap i edycja)</span>
            <input id="ov-sub" className="field__input" value={sub.value} maxLength={70} placeholder="np. Za chwilę półfinał" onChange={(e) => sub.set(e.target.value)} />
          </label>
        </div>
        {(title.dirty || sub.dirty) && (
          <button type="button" className="btn btn--tiny btn--primary" onClick={() => save({ 'przerwa/tytul': title.value, 'przerwa/podtytul': sub.value }, title, sub)}>
            Zapisz napisy
          </button>
        )}
        <div className="overlay-item__row">
          <label className="field field--inline">
            <span className="field__label">Zegar „Wracamy za” (min)</span>
            <input
              id="ov-minutes"
              className="field__input"
              type="number"
              min={1}
              max={60}
              value={minutes}
              onChange={(e) => setMinutes(e.target.value)}
            />
          </label>
          <button
            type="button"
            className="btn btn--tiny btn--primary"
            disabled={!Number(minutes)}
            onClick={() => run(patchOverlay({ 'przerwa/wracamy': returnAt(now, Number(minutes)) }))}
          >
            Ustaw zegar
          </button>
          {backAt && backAt > now && (
            <button type="button" className="btn btn--tiny btn--ghost" onClick={() => run(patchOverlay({ 'przerwa/wracamy': null }))}>
              Bez zegara ({formatTrwa(backAt - now + 999)})
            </button>
          )}
        </div>
      </div>
      {error && <p className="error">{error}</p>}
    </section>
  )
}

// ---------- Podgląd i adres OBS ----------

function streamUrl(preview = false): string {
  return `${location.origin}${location.pathname}#/stream${preview ? '?podglad=1' : ''}`
}

function OverlayPreview() {
  return (
    <section className="card card--wide">
      <h2 className="card__title">Podgląd overlayu</h2>
      <div className="overlay-preview">
        <iframe title="Podgląd overlayu" src={streamUrl(true)} className="overlay-preview__frame" />
      </div>
    </section>
  )
}

function ObsCard() {
  const [copied, setCopied] = useState(false)
  const url = streamUrl()
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      /* brak dostępu do schowka — adres jest widoczny do ręcznego skopiowania */
    }
  }
  return (
    <section className="card card--wide">
      <h2 className="card__title">Nakładka do OBS / vMix</h2>
      <p className="muted">
        Dodaj w OBS źródło „Przeglądarka” (vMix: „Web Browser”) z tym adresem, rozmiar 1920×1080. Tło jest
        przezroczyste. Nakładka nie wymaga hasła — tylko wyświetla.
      </p>
      <div className="copy-row">
        <code className="copy-row__url">{url}</code>
        <button type="button" className="btn btn--primary" onClick={copy}>
          {copied ? 'Skopiowano' : 'Kopiuj'}
        </button>
      </div>
    </section>
  )
}
