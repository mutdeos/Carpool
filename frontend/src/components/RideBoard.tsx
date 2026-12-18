import { useMemo, useState } from 'react'
import { ALL_DISTRICTS, KIGALI, provinceOf } from '../data/districts'
import { type Direction, type Ride, departsAt, directionOf, isUpcoming, rwf, useRides, useUser, todayIso, dayLabel } from '../lib/store'

export function RideBoard({ onSignIn }: { onSignIn: () => void }) {
  const rides = useRides()
  const user = useUser()
  const [direction, setDirection] = useState<Direction>('from-kigali')
  const [district, setDistrict] = useState('')
  const [date, setDate] = useState('')

  const results = useMemo(
    () =>
      rides
        .filter(isUpcoming)
        .filter((r) => directionOf(r) === direction)
        .filter((r) => !district || r.from === district || r.to === district)
        .filter((r) => !date || r.date === date)
        .sort((a, b) => departsAt(a).getTime() - departsAt(b).getTime()),
    [rides, direction, district, date],
  )

  return (
    <section className="section page-gutter" id="rides">
      <div className="section-head">
        <p className="eyebrow">Find a ride</p>
        <h2 className="display-sm">
          Where are you <em>headed?</em>
        </h2>
      </div>

      <div className="search glass">
        <div className="seg" role="tablist" aria-label="Direction">
          <button
            role="tab"
            aria-selected={direction === 'from-kigali'}
            className={direction === 'from-kigali' ? 'on' : ''}
            onClick={() => setDirection('from-kigali')}
          >
            From {KIGALI}
          </button>
          <button
            role="tab"
            aria-selected={direction === 'to-kigali'}
            className={direction === 'to-kigali' ? 'on' : ''}
            onClick={() => setDirection('to-kigali')}
          >
            To {KIGALI}
          </button>
        </div>

        <label className="field">
          <span>{direction === 'from-kigali' ? 'Going to' : 'Leaving from'}</span>
          <select value={district} onChange={(e) => setDistrict(e.target.value)}>
            <option value="">Any district</option>
            {ALL_DISTRICTS.map((d) => (
              <option key={d} value={d}>
                {d} · {provinceOf(d)}
              </option>
            ))}
          </select>
        </label>

        <label className="field">
          <span>Date</span>
          <input
            type="date"
            value={date}
            min={todayIso()}
            onChange={(e) => setDate(e.target.value)}
          />
        </label>

        {(district || date) && (
          <button
            className="btn btn-ghost btn-sm"
            onClick={() => {
              setDistrict('')
              setDate('')
            }}
          >
            Clear
          </button>
        )}
      </div>

      <p className="result-count mono">
        {results.length} ride{results.length === 1 ? '' : 's'} available
      </p>

      {results.length === 0 ? (
        <div className="empty glass">
          <p className="display-xs">No rides posted for that yet.</p>
          <p className="muted">Try another date or “Any district” — new rides appear here as drivers post them.</p>
        </div>
      ) : (
        <div className="ride-grid">
          {results.map((r) => (
            <RideCard key={r.id} ride={r} signedIn={!!user} onSignIn={onSignIn} />
          ))}
        </div>
      )}
    </section>
  )
}

function RideCard({ ride, signedIn, onSignIn }: { ride: Ride; signedIn: boolean; onSignIn: () => void }) {
  const full = ride.seats === 0
  const tel = ride.phone.replace(/\s/g, '')
  const wa = tel.replace(/^0/, '250')

  return (
    <article className={`ride-card ${full ? 'is-full' : ''}`}>
      <header>
        <span className="pill mono">
          {dayLabel(ride.date)} · {ride.time}
        </span>
        <span className="price">{rwf(ride.price)}</span>
      </header>

      <div className="route">
        <div>
          <p className="route-city">{ride.from}</p>
          <p className="route-sub">{ride.from === KIGALI ? 'City' : provinceOf(ride.from)}</p>
        </div>
        <div className="route-line" aria-hidden="true">
          <span />
        </div>
        <div className="right">
          <p className="route-city">{ride.to}</p>
          <p className="route-sub">{ride.to === KIGALI ? 'City' : provinceOf(ride.to)}</p>
        </div>
      </div>

      <dl className="ride-facts">
        <div>
          <dt>Driver</dt>
          <dd>{ride.driverName}</dd>
        </div>
        <div>
          <dt>Seats</dt>
          <dd>{full ? 'Full' : `${ride.seats} left`}</dd>
        </div>
        <div>
          <dt>Car</dt>
          <dd>{ride.car || '—'}</dd>
        </div>
      </dl>
      {ride.notes && <p className="ride-notes">“{ride.notes}”</p>}

      <footer>
        {full ? (
          <span className="muted">This ride is full.</span>
        ) : signedIn ? (
          <>
            <a className="btn btn-primary btn-sm" href={`tel:${tel}`}>
              Call {ride.phone}
            </a>
            <a className="btn btn-ghost btn-sm" href={`https://wa.me/${wa}`} target="_blank" rel="noreferrer">
              WhatsApp
            </a>
          </>
        ) : (
          <button className="btn btn-ghost btn-sm" onClick={onSignIn}>
            Sign in to see contact
          </button>
        )}
      </footer>
    </article>
  )
}
