import { addDays, type Difficulty, type Tier } from '@levelup/shared'

export const DIFFICULTY_LABEL: Record<Difficulty, string> = {
  easy: 'Facile',
  medium: 'Moyen',
  hard: 'Épique',
}
export const TIER_LABEL: Record<Tier, string> = {
  none: 'aucun palier',
  bronze: 'bronze',
  silver: 'argent',
  gold: 'or',
}

/** Arrondi vers le bas, pour ne pas afficher un palier pas encore atteint. */
export const percent = (ratio: number): number => Math.floor(ratio * 100 + 1e-7)

export function monthName(month: string): string {
  const name = new Intl.DateTimeFormat('fr-FR', { month: 'long', timeZone: 'UTC' }).format(
    new Date(`${month}-15T12:00:00Z`),
  )
  return name.charAt(0).toUpperCase() + name.slice(1)
}

export function frequency(quest: { type: string; perWeek: number; target: number; unit: string }) {
  if (quest.type === 'once') return 'Une fois dans le mois'
  if (quest.type === 'counter') return `${quest.target} ${quest.unit} dans le mois`.trim()
  return quest.perWeek >= 7 ? 'Chaque jour' : `${quest.perWeek} fois par semaine`
}

/** Les sept jours (lundi à dimanche) de la semaine d'un jour donné. */
export function weekOf(day: string): string[] {
  const weekday = (new Date(`${day}T12:00:00Z`).getUTCDay() + 6) % 7
  return Array.from({ length: 7 }, (_, i) => addDays(day, i - weekday))
}
