/** Kigali is treated as one hub; rides go between it and the other 27 districts. */
export const KIGALI = 'Kigali'

export type Province = 'Northern' | 'Southern' | 'Eastern' | 'Western'

export const DISTRICTS: Record<Province, string[]> = {
  Northern: ['Burera', 'Gakenke', 'Gicumbi', 'Musanze', 'Rulindo'],
  Southern: ['Gisagara', 'Huye', 'Kamonyi', 'Muhanga', 'Nyamagabe', 'Nyanza', 'Nyaruguru', 'Ruhango'],
  Eastern: ['Bugesera', 'Gatsibo', 'Kayonza', 'Kirehe', 'Ngoma', 'Nyagatare', 'Rwamagana'],
  Western: ['Karongi', 'Ngororero', 'Nyabihu', 'Nyamasheke', 'Rubavu', 'Rusizi', 'Rutsiro'],
}

export const ALL_DISTRICTS = Object.values(DISTRICTS).flat().sort()

export function provinceOf(district: string): Province | undefined {
  return (Object.keys(DISTRICTS) as Province[]).find((p) => DISTRICTS[p].includes(district))
}
