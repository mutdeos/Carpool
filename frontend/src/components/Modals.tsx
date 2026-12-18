import { useEffect, useState, type FormEvent, type ReactNode } from 'react'
import { ALL_DISTRICTS, KIGALI } from '../data/districts'
import {
  type Direction,
  type Role,
  departsAt,
  postRide,
  removeRide,
  rwf,
  signIn,
  updateSeats,
  useRides,
  todayIso,
  useUser,
} from '../lib/store'

export function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [onClose])

  return (
    <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal glass" role="dialog" aria-modal="true" aria-label={title}>
        <header className="modal-head">
          <h2 className="display-xs">{title}</h2>
          <button className="icon-btn" onClick={onClose} aria-label="Close">
            ✕
          </button>
        </header>
        {children}
      </div>
    </div>
  )
}

const PHONE_RE = /^(\+?250|0)7\d{8}$/

export function AuthModal({ onClose, onDone }: { onClose: () => void; onDone?: () => void }) {
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [role, setRole] = useState<Role>('passenger')
  const [error, setError] = useState('')

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const clean = phone.replace(/[\s-]/g, '')
    if (name.trim().length < 2) return setError('Please enter your name.')
    if (!PHONE_RE.test(clean)) return setError('Enter a Rwandan mobile number, e.g. 078 123 4567.')
    signIn({ name: name.trim(), phone: clean, role })
    onClose()
    onDone?.()
  }

  return (
    <Modal title="Join carpool" onClose={onClose}>
      <form className="form" onSubmit={submit}>
        <label className="field">
          <span>Full name</span>
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Aline Mukamana" autoFocus />
        </label>
        <label className="field">
          <span>Phone number</span>
          <input
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="078 123 4567"
            inputMode="tel"
          />
        </label>
        <fieldset className="field">
          <span>I'm here as</span>
          <div className="seg">
            {(['passenger', 'driver', 'both'] as Role[]).map((r) => (
              <button type="button" key={r} className={role === r ? 'on' : ''} onClick={() => setRole(r)}>
                {r === 'passenger' ? 'Passenger' : r === 'driver' ? 'Car owner' : 'Both'}
              </button>
            ))}
          </div>
        </fieldset>
        {error && <p className="form-error">{error}</p>}
        <button className="btn btn-primary" type="submit">
          Continue
        </button>
        <p className="fine">Demo mode: your profile is stored only in this browser. Phone verification comes with the backend.</p>
      </form>
    </Modal>
  )
}

export function PostRideModal({ onClose }: { onClose: () => void }) {
  const user = useUser()
  const [direction, setDirection] = useState<Direction>('from-kigali')
  const [district, setDistrict] = useState('')
  const [date, setDate] = useState(todayIso())
  const [time, setTime] = useState('08:00')
  const [price, setPrice] = useState('')
  const [seats, setSeats] = useState(3)
  const [car, setCar] = useState('')
  const [notes, setNotes] = useState('')
  const [error, setError] = useState('')

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!user) return
    if (!district) return setError('Choose a district.')
    const p = Number(price)
    if (!p || p < 500) return setError('Enter a price per seat (at least 500 RWF).')
    if (new Date(`${date}T${time}`).getTime() < Date.now()) return setError('Departure time is in the past.')
    postRide({
      from: direction === 'from-kigali' ? KIGALI : district,
      to: direction === 'from-kigali' ? district : KIGALI,
      date,
      time,
      price: p,
      seats,
      car: car.trim(),
      notes: notes.trim(),
      phone: user.phone,
    })
    onClose()
    document.getElementById('rides')?.scrollIntoView({ behavior: 'smooth' })
  }

  return (
    <Modal title="Offer a ride" onClose={onClose}>
      <form className="form" onSubmit={submit}>
        <div className="seg">
          <button type="button" className={direction === 'from-kigali' ? 'on' : ''} onClick={() => setDirection('from-kigali')}>
            From {KIGALI}
          </button>
          <button type="button" className={direction === 'to-kigali' ? 'on' : ''} onClick={() => setDirection('to-kigali')}>
            To {KIGALI}
          </button>
        </div>
        <label className="field">
          <span>{direction === 'from-kigali' ? 'Destination district' : 'Departure district'}</span>
          <select value={district} onChange={(e) => setDistrict(e.target.value)}>
            <option value="">Choose…</option>
            {ALL_DISTRICTS.map((d) => (
              <option key={d}>{d}</option>
            ))}
          </select>
        </label>
        <div className="row">
          <label className="field">
            <span>Date</span>
            <input type="date" value={date} min={todayIso()} onChange={(e) => setDate(e.target.value)} />
          </label>
          <label className="field">
            <span>Time</span>
            <input type="time" value={time} onChange={(e) => setTime(e.target.value)} />
          </label>
        </div>
        <div className="row">
          <label className="field">
            <span>Price per seat (RWF)</span>
            <input inputMode="numeric" value={price} onChange={(e) => setPrice(e.target.value.replace(/\D/g, ''))} placeholder="4000" />
          </label>
          <label className="field">
            <span>Seats available</span>
            <Stepper value={seats} min={1} max={7} onChange={setSeats} />
          </label>
        </div>
        <label className="field">
          <span>Car (optional)</span>
          <input value={car} onChange={(e) => setCar(e.target.value)} placeholder="Toyota RAV4 · white" />
        </label>
        <label className="field">
          <span>Notes (optional)</span>
          <input value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Pick-up point, luggage, stops…" />
        </label>
        {error && <p className="form-error">{error}</p>}
        <button className="btn btn-primary" type="submit">
          Post ride
        </button>
        <p className="fine">Passengers will call you on {user?.phone}. Update seats or remove the ride once it's full.</p>
      </form>
    </Modal>
  )
}

function Stepper({ value, min, max, onChange }: { value: number; min: number; max: number; onChange: (n: number) => void }) {
  return (
    <div className="stepper">
      <button type="button" onClick={() => onChange(Math.max(min, value - 1))} aria-label="Fewer">
        −
      </button>
      <span className="mono">{value}</span>
      <button type="button" onClick={() => onChange(Math.min(max, value + 1))} aria-label="More">
        +
      </button>
    </div>
  )
}

export function MyRidesModal({ onClose, onPost }: { onClose: () => void; onPost: () => void }) {
  const user = useUser()
  const rides = useRides()
    .filter((r) => r.driverId === user?.id)
    .sort((a, b) => departsAt(a).getTime() - departsAt(b).getTime())

  return (
    <Modal title="My rides" onClose={onClose}>
      {rides.length === 0 ? (
        <div className="form">
          <p className="muted">You haven't posted any rides yet.</p>
          <button className="btn btn-primary" onClick={onPost}>
            Offer a ride
          </button>
        </div>
      ) : (
        <ul className="my-rides">
          {rides.map((r) => (
            <li key={r.id}>
              <div>
                <p className="route-city sm">
                  {r.from} → {r.to}
                </p>
                <p className="muted mono small">
                  {r.date} · {r.time} · {rwf(r.price)}
                </p>
              </div>
              <div className="my-ride-actions">
                <Stepper value={r.seats} min={0} max={7} onChange={(n) => updateSeats(r.id, n)} />
                <button
                  className="btn btn-ghost btn-sm danger"
                  onClick={() => confirm('Remove this ride from the list?') && removeRide(r.id)}
                >
                  Remove
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
      <p className="fine">Set seats to 0 to show the ride as full, or remove it once everyone's booked.</p>
    </Modal>
  )
}
