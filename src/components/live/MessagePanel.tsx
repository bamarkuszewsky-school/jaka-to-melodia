import { useState } from 'react'
import {
  GOTOWE_KOMUNIKATY,
  MAX_KOMUNIKAT,
  NADAWCA_LABEL,
  clearMessages,
  sendMessage,
  useMessages,
  type Nadawca,
} from '../../lib/live'

/** Wysyłanie komunikatów do prowadzącego (gotowe przyciski + własny tekst) i historia. */
export function MessagePanel({ od, canClear = false }: { od: Nadawca; canClear?: boolean }) {
  const messages = useMessages()
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [confirmClear, setConfirmClear] = useState(false)

  const send = async (t: string) => {
    setBusy(true)
    setError(null)
    try {
      if (await sendMessage(od, t)) setText('')
    } catch {
      setError('Nie udało się wysłać. Sprawdź połączenie i spróbuj jeszcze raz.')
    } finally {
      setBusy(false)
    }
  }

  const history = [...messages].sort((a, b) => b.czas - a.czas)

  return (
    <section className="card card--wide live-msg-panel">
      <div className="card__head">
        <h2 className="card__title">Komunikaty do prowadzącego</h2>
        {canClear && history.length > 0 && (
          <button
            type="button"
            className={`btn btn--tiny ${confirmClear ? 'btn--danger' : 'btn--ghost'}`}
            onClick={() => {
              if (!confirmClear) {
                setConfirmClear(true)
                setTimeout(() => setConfirmClear(false), 3000)
                return
              }
              setConfirmClear(false)
              clearMessages().catch(() => {})
            }}
          >
            {confirmClear ? 'Na pewno wyczyścić?' : 'Wyczyść historię'}
          </button>
        )}
      </div>
      <p className="muted">Prowadzący widzi komunikat z podpisem „{NADAWCA_LABEL[od]}”. Na live nic się nie pokazuje.</p>

      <div className="live-presets">
        {GOTOWE_KOMUNIKATY[od].map((p) => (
          <button key={p} type="button" className="btn btn--ghost" disabled={busy} onClick={() => send(p)}>
            {p}
          </button>
        ))}
      </div>

      <form
        className="live-compose"
        onSubmit={(e) => {
          e.preventDefault()
          send(text)
        }}
      >
        <input
          id={`msg-${od}`}
          className="field__input"
          value={text}
          maxLength={MAX_KOMUNIKAT}
          placeholder="Własny komunikat…"
          onChange={(e) => setText(e.target.value)}
        />
        <button type="submit" className="btn btn--primary" disabled={busy || !text.trim()}>
          Wyślij
        </button>
      </form>
      {error && <p className="error">{error}</p>}

      {history.length > 0 && (
        <ol className="live-history">
          {history.map((k) => (
            <li key={k.id} className={`live-history__item live-history__item--${k.od}`}>
              <span className="live-history__time">
                {new Date(k.czas).toLocaleTimeString('pl-PL', { hour: '2-digit', minute: '2-digit' })}
              </span>
              <span className="live-history__from">{NADAWCA_LABEL[k.od]}</span>
              <span className="live-history__text">{k.tekst}</span>
              <span className={`live-history__read ${k.odczytane ? 'is-read' : ''}`}>{k.odczytane ? 'przeczytane ✓' : 'czeka'}</span>
            </li>
          ))}
        </ol>
      )}
    </section>
  )
}
