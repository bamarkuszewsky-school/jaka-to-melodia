import { useEffect, useState } from 'react'
import {
  NADAWCA_LABEL,
  TRYB_LABEL,
  ackMessage,
  formatTrwa,
  liveView,
  setHostReady,
  unread,
  useHostReady,
  useLiveNow,
  useLiveStan,
  useMessages,
  type Komunikat,
} from '../../lib/live'

function clockOf(ts: number): string {
  return new Date(ts).toLocaleTimeString('pl-PL', { hour: '2-digit', minute: '2-digit' })
}

/**
 * Pasek transmisji u prowadzącego i koordynatora: stan live, odliczanie na cały ekran
 * i komunikaty od realizatora / koordynatora. Nic z tego nie trafia na live.
 */
export function LiveStatus({ rola }: { rola: 'host' | 'koordynator' }) {
  const stan = useLiveStan()
  const ready = useHostReady()
  const messages = useMessages()
  const now = useLiveNow()
  const v = liveView(stan, now)

  // Po wejściu na żywo gotowość prowadzącego się zeruje — przed następnym wejściem zgłasza ją od nowa.
  const live = v.tryb === 'na-zywo'
  useEffect(() => {
    if (rola === 'host' && live && ready) setHostReady(false).catch(() => {})
  }, [rola, live, ready])

  const justLive = v.tryb === 'na-zywo' && v.trwa !== undefined && v.trwa < 2500

  return (
    <>
      <div className={`livebar livebar--${v.tryb}`} role="status">
        <span className="livebar__dot" aria-hidden />
        <span className="livebar__label">
          {v.tryb === 'odliczanie' ? `Na żywo za ${v.zostalo} s` : TRYB_LABEL[v.tryb]}
        </span>
        {v.tryb === 'na-zywo' && v.trwa !== undefined && <span className="livebar__time">{formatTrwa(v.trwa)}</span>}
        <span className="livebar__spacer" />
        {rola === 'host' ? (
          v.tryb !== 'na-zywo' && (
            <button
              type="button"
              className={`btn btn--tiny ${ready ? 'btn--ok' : 'btn--primary'}`}
              onClick={() => setHostReady(!ready).catch(() => {})}
            >
              {ready ? 'Gotowy ✓ (cofnij)' : 'Zgłaszam gotowość'}
            </button>
          )
        ) : (
          v.tryb !== 'na-zywo' && (
            <span className={`livebar__ready ${ready ? 'is-ready' : ''}`}>
              {ready ? `Prowadzący gotowy (${clockOf(ready)})` : 'Prowadzący jeszcze niegotowy'}
            </span>
          )
        )}
      </div>

      {v.tryb === 'odliczanie' && (
        <div className="live-countdown" aria-hidden>
          <span className="live-countdown__label">Wchodzimy na żywo</span>
          <span className="live-countdown__num" key={v.zostalo}>
            {v.zostalo}
          </span>
        </div>
      )}
      {justLive && (
        <div className="live-countdown live-countdown--go" aria-hidden>
          <span className="live-countdown__num">NA ŻYWO</span>
        </div>
      )}

      {rola === 'host' ? <HostMessages messages={messages} /> : <CoordinatorInbox messages={messages} now={now} />}
    </>
  )
}

/** Prowadzący: nieodczytane komunikaty z nadawcą; „OK” zamyka komunikat u wszystkich. */
function HostMessages({ messages }: { messages: Komunikat[] }) {
  const list = unread(messages)
  if (list.length === 0) return null
  const shown = list.slice(0, 3)
  return (
    <div className="live-msgs" aria-live="polite">
      {shown.map((k) => (
        <div key={k.id} className={`live-msg live-msg--${k.od}`}>
          <span className="live-msg__from">
            {NADAWCA_LABEL[k.od]} · {clockOf(k.czas)}
          </span>
          <span className="live-msg__text">{k.tekst}</span>
          <button type="button" className="btn btn--tiny btn--primary" onClick={() => ackMessage(k.id).catch(() => {})}>
            OK
          </button>
        </div>
      ))}
      {list.length > shown.length && <p className="live-msgs__more">i jeszcze {list.length - shown.length}…</p>}
    </div>
  )
}

/**
 * Koordynator: komunikaty od realizatora (nowsze niż 3 min, do zamknięcia „×”)
 * i czy prowadzący przeczytał ostatni komunikat koordynatora.
 */
function CoordinatorInbox({ messages, now }: { messages: Komunikat[]; now: number }) {
  const [hidden, setHidden] = useState<string[]>([])
  const fromCrew = messages
    .filter((k) => k.od === 'realizator' && now - k.czas < 180_000 && !hidden.includes(k.id))
    .sort((a, b) => b.czas - a.czas)
    .slice(0, 3)
  const mine = messages.filter((k) => k.od === 'koordynator').sort((a, b) => b.czas - a.czas)[0]
  if (fromCrew.length === 0 && !(mine && now - mine.czas < 180_000)) return null
  return (
    <div className="live-msgs" aria-live="polite">
      {fromCrew.map((k) => (
        <div key={k.id} className="live-msg live-msg--realizator">
          <span className="live-msg__from">
            Realizator · {clockOf(k.czas)}
          </span>
          <span className="live-msg__text">{k.tekst}</span>
          <button type="button" className="btn btn--tiny btn--ghost" aria-label="Zamknij" onClick={() => setHidden((h) => [...h, k.id])}>
            ×
          </button>
        </div>
      ))}
      {mine && now - mine.czas < 180_000 && (
        <p className="live-msgs__mine">
          Twój komunikat „{mine.tekst}” — {mine.odczytane ? 'prowadzący przeczytał ✓' : 'prowadzący jeszcze nie przeczytał'}
        </p>
      )}
    </div>
  )
}
