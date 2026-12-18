import { KIGALI } from '../data/districts'
import { isUpcoming, rwf, useRides, dayLabel } from '../lib/store'

export function Hero({ onFind, onOffer }: { onFind: () => void; onOffer: () => void }) {
  const rides = useRides()
  const latest = rides.filter(isUpcoming).slice(0, 8)

  return (
    <section className="hero" id="top">
      <div className="hero-atmosphere" aria-hidden="true" />

      <div className="hero-grid page-gutter">
        <div className="hero-copy">
          <p className="eyebrow">Private cars · shared seats</p>
          <h1 className="display hero-title">
            Skip the bus park.
            <br />
            <em>Ride with people</em>
            <br />
            going your way.
          </h1>
          <p className="lede">
            Car owners heading between Kigali and any district post their trip, time and price. You find a seat, call the
            driver, and go — comfortably.
          </p>
          <div className="hero-actions">
            <button className="btn btn-primary" onClick={onFind}>
              Find a ride
            </button>
            <button className="btn btn-ghost" onClick={onOffer}>
              Offer a ride
            </button>
          </div>
        </div>

        <div className="hero-orb-wrap" aria-hidden="true">
          <div className="ring r1" />
          <div className="ring r2" />
          <div className="ring r3" />
          <div className="ring r4 faint" />
          <div className="orbit">
            <span className="orbit-car" />
          </div>
          <div className="orbit orbit-2">
            <span className="orbit-car small" />
          </div>
          <div className="orb">
            <div className="orb-glow" />
            <div className="bars">
              {Array.from({ length: 7 }, (_, i) => (
                <span key={i} style={{ animationDelay: `${i * 0.12}s` }} />
              ))}
            </div>
            <span className="orb-label">KIGALI ⇄ 27 DISTRICTS</span>
          </div>
        </div>

        <aside className="hero-rail">
          <h3>On the road soon</h3>
          <div className="rail-window">
            <div className="rail-scroll">
              {[...latest, ...latest].map((r, i) => (
                <div className="rail-item" key={`${r.id}-${i}`}>
                  <p className="rail-route">
                    {r.from} → {r.to}
                  </p>
                  <p className="rail-meta">
                    {dayLabel(r.date)} · {r.time} ·{' '}
                    {r.seats > 0 ? `${r.seats} seat${r.seats > 1 ? 's' : ''}` : 'full'} · {rwf(r.price)}
                  </p>
                </div>
              ))}
              {latest.length === 0 && <p className="rail-meta">No rides yet — be the first from {KIGALI}.</p>}
            </div>
          </div>
        </aside>
      </div>
    </section>
  )
}

export function Ticker({ items, reverse = false }: { items: string[]; reverse?: boolean }) {
  const row = [...items, ...items, ...items, ...items]
  return (
    <div className={`ticker ${reverse ? 'reverse' : ''}`} aria-hidden="true">
      <div className="ticker-track">
        {row.map((t, i) => (
          <span key={i}>
            {t}
            <i>✦</i>
          </span>
        ))}
      </div>
    </div>
  )
}
