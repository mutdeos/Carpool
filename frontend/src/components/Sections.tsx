import { useState } from 'react'
import { type User, signOut } from '../lib/store'

export function Nav({
  user,
  onSignIn,
  onOffer,
  onMyRides,
}: {
  user: User | null
  onSignIn: () => void
  onOffer: () => void
  onMyRides: () => void
}) {
  return (
    <nav className="nav page-gutter">
      <a href="#top" className="brand">
        <span className="logo-mark" aria-hidden="true" />
        carpool<span className="dim">.rw</span>
      </a>
      <div className="nav-links">
        <a href="#rides">Rides</a>
        <a href="#how">How it works</a>
        <a href="#safety">Safety</a>
        <a href="#faq">FAQ</a>
      </div>
      <div className="nav-actions">
        {user ? (
          <>
            <button className="btn btn-ghost btn-sm" onClick={onMyRides}>
              My rides
            </button>
            <button className="btn btn-primary btn-sm" onClick={onOffer}>
              Offer a ride
            </button>
            <button className="avatar" title={`Signed in as ${user.name} — click to sign out`} onClick={() => confirm(`Sign out ${user.name}?`) && signOut()}>
              {user.name
                .split(' ')
                .map((p) => p[0])
                .slice(0, 2)
                .join('')
                .toUpperCase()}
            </button>
          </>
        ) : (
          <>
            <button className="btn btn-ghost btn-sm" onClick={onSignIn}>
              Sign in
            </button>
            <button className="btn btn-primary btn-sm" onClick={onOffer}>
              Offer a ride
            </button>
          </>
        )}
      </div>
    </nav>
  )
}

const STEPS = [
  {
    n: '01',
    title: 'Drivers post a trip',
    body: 'Going to Musanze on Friday at 7? Post the route, time, price per seat and how many seats are free.',
  },
  {
    n: '02',
    title: 'Passengers search',
    body: 'Pick a direction — from Kigali or to Kigali — choose the district and date, and see every car going.',
  },
  {
    n: '03',
    title: 'Call & secure your seat',
    body: 'Call or WhatsApp the driver directly to agree on pick-up. No middleman, no booking fees.',
  },
  {
    n: '04',
    title: 'Full? Take it down',
    body: 'Once the car is full the driver marks it full or removes it, so the list always stays fresh.',
  },
]

export function HowItWorks() {
  return (
    <section className="section page-gutter" id="how">
      <div className="section-head">
        <p className="eyebrow">How it works</p>
        <h2 className="display-sm">
          Four steps from <em>“anyone going?”</em> to on the road.
        </h2>
      </div>
      <div className="steps">
        {STEPS.map((s) => (
          <article key={s.n} className="step glass">
            <span className="step-n mono">{s.n}</span>
            <h3>{s.title}</h3>
            <p className="muted">{s.body}</p>
          </article>
        ))}
      </div>
    </section>
  )
}

const FEATURES = [
  { title: 'Both directions', body: 'Kigali to every district, and every district back to Kigali.' },
  { title: 'Fair prices', body: 'Drivers cover fuel, passengers pay close to bus fare — everyone wins.' },
  { title: 'Comfort first', body: 'A real seat, your own space, and no waiting for a bus to fill up.' },
  { title: 'Direct contact', body: 'Call or WhatsApp the driver. You agree on the details together.' },
  { title: 'Always fresh', body: 'Past rides disappear on their own; full rides are marked by drivers.' },
  { title: 'Built for Rwanda', body: 'All 27 districts across Northern, Southern, Eastern and Western provinces.' },
]

export function Features() {
  return (
    <section className="section page-gutter">
      <div className="section-head">
        <p className="eyebrow">Why carpool</p>
        <h2 className="display-sm">
          Less crowd. More <em>connection.</em>
        </h2>
      </div>
      <div className="features">
        {FEATURES.map((f, i) => (
          <article key={f.title} className="feature">
            <span className="mono feature-i">{String(i + 1).padStart(2, '0')}</span>
            <h3>{f.title}</h3>
            <p className="muted">{f.body}</p>
          </article>
        ))}
      </div>
    </section>
  )
}

export function Safety() {
  return (
    <section className="section page-gutter" id="safety">
      <div className="safety glass">
        <div>
          <p className="eyebrow">A safe place</p>
          <h2 className="display-sm">
            Community first, <em>always.</em>
          </h2>
          <p className="lede">
            Carpool is about connecting people, not just moving them. These are the habits that keep it that way.
          </p>
        </div>
        <ul className="safety-list">
          <li>Contacts are only visible to signed-in members.</li>
          <li>Talk to the driver before the trip — agree on pick-up point, price and luggage.</li>
          <li>Share your ride details (car, plate, driver) with a friend or family member.</li>
          <li>Meet at public places like bus stops, petrol stations or shopping centres.</li>
          <li>Something felt wrong? Report it so we can keep the community safe.</li>
        </ul>
      </div>
    </section>
  )
}

const FAQS = [
  {
    q: 'Is carpool a taxi service?',
    a: 'No. Car owners are already making the trip and share empty seats to split costs. Prices should stay close to what the trip costs, not a commercial fare.',
  },
  {
    q: 'How do I pay?',
    a: 'You agree directly with the driver — usually cash or Mobile Money at pick-up. Carpool takes no commission.',
  },
  {
    q: 'Can I be both a passenger and a driver?',
    a: 'Yes. One account does both: search for rides when you need one, post a ride when you have free seats.',
  },
  {
    q: 'What happens when a ride is full?',
    a: 'The driver lowers the seats to zero or removes the ride from “My rides”, so nobody calls for a seat that’s gone.',
  },
  {
    q: 'Which places are covered?',
    a: 'Trips between Kigali and all 27 other districts of Rwanda, in both directions.',
  },
]

export function Faq() {
  const [open, setOpen] = useState(0)
  return (
    <section className="section page-gutter" id="faq">
      <div className="faq-grid">
        <div className="section-head">
          <p className="eyebrow">FAQ</p>
          <h2 className="display-sm">
            Questions? <em>Let's clear things up.</em>
          </h2>
        </div>
        <div className="faq">
          {FAQS.map((f, i) => (
            <div key={f.q} className={`faq-item ${open === i ? 'open' : ''}`}>
              <button onClick={() => setOpen(open === i ? -1 : i)} aria-expanded={open === i}>
                <span>{f.q}</span>
                <span className="faq-plus" aria-hidden="true" />
              </button>
              <div className="faq-a">
                <p className="muted">{f.a}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export function Cta({ onFind, onOffer }: { onFind: () => void; onOffer: () => void }) {
  return (
    <section className="cta page-gutter">
      <div className="cta-glow" aria-hidden="true" />
      <p className="eyebrow">Tugende</p>
      <h2 className="display">
        Where strangers become <em>travel friends.</em>
      </h2>
      <div className="hero-actions center">
        <button className="btn btn-primary" onClick={onFind}>
          Find a ride
        </button>
        <button className="btn btn-ghost" onClick={onOffer}>
          Offer a ride
        </button>
      </div>
    </section>
  )
}

const YEAR = new Date().getFullYear()

export function Footer() {
  return (
    <footer className="footer page-gutter">
      <div>
        <a href="#top" className="brand">
          <span className="logo-mark" aria-hidden="true" />
          carpool<span className="dim">.rw</span>
        </a>
        <p className="muted small">Connecting people across Rwanda, one shared seat at a time.</p>
      </div>
      <div className="footer-cols">
        <div>
          <h4>Product</h4>
          <a href="#rides">Find a ride</a>
          <a href="#how">How it works</a>
          <a href="#safety">Safety</a>
        </div>
        <div>
          <h4>Company</h4>
          <a href="#faq">FAQ</a>
          <a href="#top">About</a>
          <a href="#top">Contact</a>
        </div>
      </div>
      <p className="mono small dim footer-copy">© {YEAR} carpool.rw</p>
    </footer>
  )
}
