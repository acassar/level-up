/** Les jours sont des chaînes « AAAA-MM-JJ » et les mois « AAAA-MM », à l'heure de Paris. */
const PARIS = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Europe/Paris',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
})

export const parisDay = (date: Date): string => PARIS.format(date)

export const monthOf = (day: string): string => day.slice(0, 7)

export function addDays(day: string, delta: number): string {
  const date = new Date(`${day}T12:00:00Z`)
  date.setUTCDate(date.getUTCDate() + delta)
  return date.toISOString().slice(0, 10)
}

export function daysInMonth(month: string): number {
  const [year = 0, m = 1] = month.split('-').map(Number)
  return new Date(Date.UTC(year, m, 0)).getUTCDate()
}

export const lastDayOf = (month: string): string => `${month}-${daysInMonth(month)}`

export function monthDays(month: string): string[] {
  return Array.from(
    { length: daysInMonth(month) },
    (_, i) => `${month}-${String(i + 1).padStart(2, '0')}`,
  )
}

/** Un mois est définitif quand on ne peut plus cocher son dernier jour (la veille reste ouverte). */
export const isMonthClosed = (month: string, today: string): boolean =>
  today > addDays(lastDayOf(month), 1)
