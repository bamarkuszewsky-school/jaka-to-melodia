import { useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { BreakScreen, LiveBadge, LowerThird, Ticker } from '../components/live/StreamLive'
import { useLiveOverlay, useLiveStan } from '../lib/live'
import { IntroOverlay } from '../components/intro/IntroOverlay'
import { RoundIntroOverlay } from '../components/intro/RoundIntro'
import { RankingView } from '../components/RankingView'
import { LadderBoard } from '../components/board/LadderBoard'
import { etapLine, formatDate, usePokaz } from '../lib/library/db'
import { useBuzzes } from '../lib/buzzTest'
import { useGame, useServerNow } from '../lib/game/state'
import type { Round4State } from '../lib/game/types'
import { FinalPanel } from '../components/board/FinalPanel'
import { FinalReveal } from '../components/board/FinalReveal'
import { usePresence } from '../lib/presence'
import { nut, poNutach } from '../lib/game/rules3'
import { guessedCount } from '../lib/game/rules4'
import { labelForKey, stationLabel, useStationNames } from '../lib/stations'

/**
 * Nakładka do OBS / vMix: przezroczyste tło 1920×1080, bez logowania (tylko wyświetla).
 * W grze: kto pierwszy wcisnął guzik i wynik po odsłonięciu. Poza grą: test przycisków.
 * Dodatki realizatora (/live/overlay): znaczek, podpis, pasek i plansza „Zaraz wracamy”.
 * `#/stream?podglad=1` — podgląd w panelu realizatora (nie zgłasza obecności OBS).
 */
export function StreamPage() {
  const [params] = useSearchParams()
  usePresence(params.get('podglad') ? null : 'stream')
  const overlay = useLiveOverlay() ?? {}
  const liveStan = useLiveStan()
  const buzzes = useBuzzes()
  const names = useStationNames()
  const game = useGame()
  const pokaz = usePokaz()

  useEffect(() => {
    document.documentElement.classList.add('transparent')
    return () => document.documentElement.classList.remove('transparent')
  }, [])

  const p = game.pytanie
  let lower: { label: string; value: string; key: string } | null = null

  const p3 = game.pytanie3
  const r3 = game.runda3
  const r4 = game.runda4
  if (game.runda === 4 && r4) {
    const who = labelForKey(names, r4.gracz)
    const ok = guessedCount(r4.utwory)
    const last = r4.utwory.map((s, i) => ({ ...s, i })).filter((s) => s.stan === 'odgadnieta' && s.tytul)
    if (r4.faza === 'gotowe') {
      lower = { key: 'f-start', label: 'Finał · 7 melodii w 30 sekund', value: who }
    } else if (r4.faza === 'koniec') {
      lower = {
        key: `f-end-${r4.wynik}`,
        label: r4.wynik === 'komplet' ? 'MISTRZ EDYCJI!' : r4.wynik === 'blad' ? 'Koniec finału' : 'Czas minął',
        value: `${who} · ${ok}/7 · +${r4.zdobyte} pkt`,
      }
    } else if (last.length > 0) {
      const l = last[last.length - 1]
      lower = { key: `f-ok-${l.i}`, label: `Finał · ${who} · ${ok}/7`, value: `${l.tytul} — ${l.wykonawca ?? ''}` }
    } else {
      lower = { key: 'f-play', label: 'Finał', value: who }
    }
  } else if (game.runda === 3 && r3) {
    if (p3?.faza === 'licytacja' && p3.licytacja.nuty && p3.licytacja.prowadzi) {
      lower = {
        key: `bid-${p3.haslo}-${p3.licytacja.nuty}`,
        label: `Licytacja · ${p3.wykonawca}`,
        value: `${labelForKey(names, p3.licytacja.prowadzi)}: ${p3.licytacja.nuty} ${nut(p3.licytacja.nuty)}`,
      }
    } else if ((p3?.faza === 'granie' || p3?.faza === 'odpowiedz') && p3.gra && p3.nuty) {
      lower = {
        key: `play-${p3.haslo}`,
        label: `${labelForKey(names, p3.gra)} zgaduje ${poNutach(p3.nuty)}`,
        value: `${p3.wartosc} pkt do zdobycia`,
      }
    } else if (p3?.faza === 'odslona' && p3.wynik) {
      lower = {
        key: `r3-${p3.haslo}`,
        label: p3.wynik.trafil
          ? `+${p3.wynik.punkty} pkt dla ${labelForKey(names, p3.wynik.stanowisko)}`
          : `Pudło! Punkt dla ${labelForKey(names, p3.wynik.stanowisko)}`,
        value: `${p3.wynik.tytul} — ${p3.wynik.wykonawca}`,
      }
    } else if (!p3 && r3.zwyciezca) {
      lower = { key: `final-${r3.zwyciezca}`, label: 'Do finału przechodzi', value: labelForKey(names, r3.zwyciezca) }
    }
  } else if (game.runda !== undefined) {
    if (p?.faza === 'odpowiedz' && p.odpowiada) {
      lower = {
        key: `buzz-${p.odpowiada}-${p.odpowiedzStart}`,
        label: `Przedstawiciel klasy ${labelForKey(names, p.odpowiada)} pierwszy wcisnął guzik!`,
        value: p.dogrywka ? 'Dogrywka' : `${p.wartosc} pkt do zdobycia`,
      }
    } else if (p?.faza === 'odslona' && p.wynik) {
      lower = {
        key: `reveal-${p.haslo}`,
        label: p.wynik.stanowisko
          ? p.dogrywka
            ? `${labelForKey(names, p.wynik.stanowisko)} wygrywa dogrywkę!`
            : `+${p.wynik.punkty} pkt dla ${labelForKey(names, p.wynik.stanowisko)}`
          : 'Nikt nie zgadł',
        value: `${p.wynik.tytul} — ${p.wynik.wykonawca}`,
      }
    } else if (!p && game.runda2?.odpada) {
      const out = game.runda2.odpada
      const awans = (['1', '2', '3'] as const).filter((k) => k !== out)
      lower = {
        key: `wyniki-r2-${out}`,
        label: 'Do rundy 3 przechodzą',
        value: awans.map((k) => labelForKey(names, k)).join(' i '),
      }
    }
  } else if (pokaz?.plansza?.tryb === 'sezon-start' || pokaz?.plansza?.tryb === 'sezon-koniec') {
    const pl = pokaz.plansza
    lower = {
      key: `sezon-${pl.tryb}-${pl.od}`,
      label: pl.tryb === 'sezon-start' ? `Rozpoczynamy · ${formatDate(pl.data)}` : `Koniec sezonu · ${formatDate(pl.data)}`,
      value: pl.tryb === 'sezon-koniec' && pl.mistrz ? `${pl.nazwa} · mistrz: ${pl.mistrz}` : pl.nazwa,
    }
  } else if (buzzes[0]) {
    lower = { key: `test-${buzzes[0].stanowisko}`, label: 'Zgłasza się', value: stationLabel(names, buzzes[0].stanowisko) }
  }

  // W trakcie finału: panel z numerami i zegarem na przezroczystym tle (kamera na zawodnika).
  const finalLive = game.runda === 4 && Boolean(r4) && r4?.faza !== 'koniec'
  // Po finale host może odsłonić wszystkie 7 tytułów.
  const finalReveal = game.runda === 4 && r4?.faza === 'koniec' && r4.odslon ? r4 : null

  const lowerOn = Boolean(lower) && !pokaz?.stream && !pokaz?.drabinkaStream && !finalLive && !finalReveal
  // Przerwa: plansza na cały ekran zamiast obrazu ze sceny (stan live albo ręcznie z panelu realizatora).
  const breakOn = liveStan?.tryb === 'przerwa' || Boolean(overlay.przerwa?.widoczna)
  const tickerOn = Boolean(overlay.pasek?.widoczny && overlay.pasek.tekst?.trim())

  return (
    <div className="stream">
      <IntroOverlay czolowka={game.czolowka} />
      <RoundIntroOverlay zapowiedz={game.zapowiedz} />
      <div className="stream__bug">
        Jaka to <span className="accent">melodia?</span>
      </div>
      {finalLive && r4 && <StreamFinal r4={r4} name={labelForKey(names, r4.gracz)} points={game.punkty[r4.gracz]} />}
      {pokaz?.drabinkaStream && pokaz.drabinka && <LadderBoard view={pokaz.drabinka} variant="stream" />}
      {pokaz?.stream && (
        <div className="stream__ranking">
          <RankingView lista={pokaz.lista} limit={10} variant="stream" />
        </div>
      )}
      {finalReveal && !pokaz?.stream && !pokaz?.drabinkaStream && (
        <div className="stream-reveal">
          <div className="stream-reveal__head">
            <span>Finał · {labelForKey(names, finalReveal.gracz)}</span>
            <strong>
              {guessedCount(finalReveal.utwory)}/7 · +{finalReveal.zdobyte} pkt
            </strong>
          </div>
          <FinalReveal utwory={finalReveal.utwory} variant="stream" />
        </div>
      )}
      <div className={`stream__bottom ${tickerOn ? 'has-ticker' : ''}`}>
        {lowerOn && lower && (
          <div className="stream__lower" key={lower.key}>
            <span className="stream__lower-label">{lower.label}</span>
            <span className="stream__lower-value">{lower.value}</span>
          </div>
        )}
        {overlay.podpis?.widoczny && <LowerThird gora={overlay.podpis.gora} dol={overlay.podpis.dol} />}
      </div>
      {overlay.znaczek?.widoczny && !breakOn && <LiveBadge tekst={overlay.znaczek.tekst} />}
      {breakOn && <BreakScreen przerwa={overlay.przerwa ?? {}} etap={etapLine(pokaz?.etap)} />}
      {tickerOn && <Ticker tekst={overlay.pasek?.tekst ?? ''} />}
    </div>
  )
}

function StreamFinal({ r4, name, points }: { r4: Round4State; name: string; points: number }) {
  const now = useServerNow(r4.faza === 'gra' || r4.faza === 'stop')
  const answering = r4.faza === 'stop'
  return (
    <div className="stream-final">
      <FinalPanel r={r4} now={now} />
      {/* Belka z klasą wychodzi spod panelu — część grafiki finału, bez osobnej ramki. */}
      <div className={`stream-final__band ${answering ? 'is-answering' : ''}`}>
        <span className="stream-final__label">{answering ? (r4.ostatnia ? 'ostatnia szansa' : 'odpowiada') : 'w finale'}</span>
        <span className="stream-final__name">{name}</span>
        <span className="stream-final__points">{points}</span>
      </div>
    </div>
  )
}
