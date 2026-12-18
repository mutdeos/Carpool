/**
 * Local demo store. Everything lives in localStorage so the UI is fully usable
 * before a backend exists. Swap these functions for API calls later; the
 * components only use the exported hooks and actions.
 */
import { useSyncExternalStore } from 'react'
import { KIGALI } from '../data/districts'

export type Role = 'passenger' | 'driver' | 'both'
export type Direction = 'from-kigali' | 'to-kigali'

export interface User {
  id: string
  name: string
  phone: string
  role: Role
}

export interface Ride {
  id: string
  driverId: string
  driverName: string
  phone: string
  from: string
  to: string
  date: string // YYYY-MM-DD
  time: string // HH:mm
  price: number // RWF per seat
  seats: number
  car: string
  notes: string
  createdAt: number
}

const RIDES_KEY = 'carpool.rides.v1'
const USER_KEY = 'carpool.user.v1'

const uid = () => Math.random().toString(36).slice(2, 10)

function isoDay(offset: number) {
  const d = new Date()
  d.setDate(d.getDate() + offset)
  return d.toLocaleDateString('en-CA') // YYYY-MM-DD in local time
}

function seed(): Ride[] {
  // Demo rides only — phone numbers use the unassigned 070 prefix.
  const rows: [string, string, string, number, string, number, number, string, string][] = [
    ['Aline M.', KIGALI, 'Musanze', 0, '07:30', 4000, 3, 'Toyota RAV4 · white', 'Leaving from Nyabugogo side.'],
    ['Eric N.', 'Huye', KIGALI, 0, '14:00', 5000, 2, 'Suzuki Swift · blue', ''],
    ['Diane U.', KIGALI, 'Rubavu', 1, '06:00', 6500, 3, 'Toyota Prado · black', 'Early start, quick stop in Musanze.'],
    ['Patrick H.', KIGALI, 'Rwamagana', 0, '17:30', 2000, 2, 'Hyundai Tucson · grey', 'After work, from Remera.'],
    ['Grace I.', 'Muhanga', KIGALI, 1, '08:15', 2500, 1, 'VW Polo · red', ''],
    ['Olivier K.', KIGALI, 'Huye', 1, '09:00', 5000, 3, 'Toyota Corolla · silver', 'AC, quiet ride.'],
    ['Clarisse T.', 'Rubavu', KIGALI, 2, '13:00', 6500, 2, 'Mitsubishi Pajero · white', 'Can carry small luggage.'],
    ['Jean Claude B.', KIGALI, 'Nyagatare', 2, '05:45', 6000, 3, 'Toyota Hilux · white', ''],
    ['Sandrine M.', 'Bugesera', KIGALI, 0, '07:00', 2000, 3, 'Kia Picanto · green', 'Daily commute, Nyamata → Kicukiro.'],
    ['Yves R.', KIGALI, 'Karongi', 3, '10:30', 5500, 2, 'Subaru Forester · blue', 'Lake Kivu weekend.'],
  ]
  return rows.map(([driverName, from, to, day, time, price, seats, car, notes], i) => ({
    id: uid(),
    driverId: `demo-${i}`,
    driverName,
    phone: `0700 000 0${String(i + 10)}`,
    from,
    to,
    date: isoDay(day),
    time,
    price,
    seats,
    car,
    notes,
    createdAt: Date.now() - i * 3_600_000,
  }))
}

function read<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : null
  } catch {
    return null
  }
}

let rides: Ride[] = read<Ride[]>(RIDES_KEY) ?? seed()
let user: User | null = read<User>(USER_KEY)
const listeners = new Set<() => void>()

function commit() {
  localStorage.setItem(RIDES_KEY, JSON.stringify(rides))
  if (user) localStorage.setItem(USER_KEY, JSON.stringify(user))
  else localStorage.removeItem(USER_KEY)
  listeners.forEach((l) => l())
}

function subscribe(l: () => void) {
  listeners.add(l)
  return () => listeners.delete(l)
}

export const useRides = () => useSyncExternalStore(subscribe, () => rides)
export const useUser = () => useSyncExternalStore(subscribe, () => user)

export function signIn(data: Omit<User, 'id'>) {
  user = { id: uid(), ...data }
  commit()
}

export function signOut() {
  user = null
  commit()
}

export function postRide(data: Omit<Ride, 'id' | 'driverId' | 'driverName' | 'createdAt'>) {
  if (!user) throw new Error('Sign in to post a ride')
  rides = [{ ...data, id: uid(), driverId: user.id, driverName: user.name, createdAt: Date.now() }, ...rides]
  commit()
}

export function updateSeats(id: string, seats: number) {
  rides = rides.map((r) => (r.id === id ? { ...r, seats: Math.max(0, seats) } : r))
  commit()
}

export function removeRide(id: string) {
  rides = rides.filter((r) => r.id !== id)
  commit()
}

export const directionOf = (r: Ride): Direction => (r.from === KIGALI ? 'from-kigali' : 'to-kigali')

export function departsAt(r: Ride) {
  return new Date(`${r.date}T${r.time}`)
}

/** Rides still worth showing: not departed more than 30 min ago. */
export function isUpcoming(r: Ride) {
  return departsAt(r).getTime() > Date.now() - 30 * 60_000
}

export const rwf = (n: number) => `${n.toLocaleString('en-US')} RWF`

/** Today's date as YYYY-MM-DD in local time. */
export const todayIso = () => new Date().toLocaleDateString('en-CA')

/** 'Today', 'Tomorrow', or a short date like 'Sun 20 Dec'. */
export function dayLabel(date: string) {
  const today = new Date()
  const iso = (d: Date) => d.toLocaleDateString('en-CA')
  const tomorrow = new Date(today)
  tomorrow.setDate(today.getDate() + 1)
  if (date === iso(today)) return 'Today'
  if (date === iso(tomorrow)) return 'Tomorrow'
  return new Date(`${date}T00:00`).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })
}
