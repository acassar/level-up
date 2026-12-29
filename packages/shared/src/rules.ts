/**
 * Toutes les règles du jeu, en fonctions pures. Rien de ce qui en découle (dégâts, XP,
 * niveaux, séries, paliers) n'est enregistré : tout est recalculé à partir des coches.
 */
import { addDays, monthDays, monthOf } from './dates.js'

export type Difficulty = 'easy' | 'medium' | 'hard'
export type QuestType = 'repeat' | 'once' | 'counter'
export type Tier = 'none' | 'bronze' | 'silver' | 'gold'

export const DIFFICULTY_VALUE: Record<Difficulty, number> = { easy: 10, medium: 25, hard: 50 }
export const TIER_RATIO = { bronze: 0.5, silver: 0.7, gold: 0.9 } as const
export const TIER_XP: Record<Tier, number> = { none: 0, bronze: 100, silver: 200, gold: 300 }
/** Au-delà, l'XP d'une journée compte pour moitié : des années de jeu restent comparables. */
export const DAILY_XP = 200
export const JOKERS_PER_MONTH = 2
export const COMBO_XP = 10
/** Une quête « compteur » vaut autant que quatre réussites, réparties sur sa progression. */
export const COUNTER_WEIGHT = 4

export interface RuleQuest {
  id: number
  type: QuestType
  difficulty: Difficulty
  /** Quêtes répétées : 1 à 7 fois par semaine (7 = chaque jour). */
  perWeek: number
  /** Quêtes compteur : total à atteindre. */
  target: number
  /** null : quête commune au duo. */
  ownerId: number | null
  /** Premier jour où la quête compte. */
  startDate: string
  /** Fréquence la plus haute choisie : alléger une quête ne retire rien de gagné. */
  peakPerWeek?: number
  /** Retirée en cours de mois : plus rien à prévoir pour les jours qui restent. */
  retired?: boolean
  /** Dernier changement (allègement, retrait) : il ne vaut qu'à partir de ce jour. */
  since?: string
  /** Dégâts déjà prévus pour les jours d'avant ce changement. */
  carried?: number
}

export interface RuleCheck {
  id: number
  questId: number
  playerId: number
  date: string
  amount: number
}

export interface Award {
  checkId: number
  questId: number
  playerId: number
  date: string
  damage: number
  xp: number
  combo: boolean
}

export interface SeasonScore {
  planned: number
  damage: number
  progress: number
  shares: { playerId: number; progress: number }[]
  tier: Tier
  awards: Award[]
}

/** Jours de vacances par personne. */
export type Vacations = ReadonlyMap<number, ReadonlySet<string>>

/** Rien ne se perd : passé le seuil du jour, chaque réussite rapporte encore la moitié. */
function damp(awards: Award[]): void {
  const days = new Map<string, number>()
  const effective = (xp: number) =>
    Math.min(xp, DAILY_XP) + Math.floor(Math.max(0, xp - DAILY_XP) / 2)
  // Dans l'ordre des coches : seule la nouvelle est réduite, jamais un métier déjà crédité.
  for (const award of awards.toSorted((a, b) => a.checkId - b.checkId)) {
    const key = `${award.playerId} ${award.date}`
    const before = days.get(key) ?? 0
    days.set(key, before + award.xp)
    award.xp = effective(before + award.xp) - effective(before)
  }
}

const openDays = (quest: RuleQuest, month: string, vacations: Vacations) =>
  monthDays(month).filter(
    (day) =>
      day >= (quest.since ?? quest.startDate) &&
      !(quest.ownerId === null
        ? [...vacations.values()].some((days) => days.has(day))
        : vacations.get(quest.ownerId)?.has(day)),
  )

/**
 * Dégâts prévus jusqu'à la veille de `day`, à figer avant d'alléger ou de retirer une quête :
 * un changement ne vaut que pour les jours qui restent, jamais pour ceux déjà passés.
 */
export function dueBefore(
  quest: RuleQuest,
  day: string,
  month: string,
  vacations: Vacations,
): number {
  const open = openDays(quest, month, vacations)
  const past = open.filter((d) => d < day).length
  const value = DIFFICULTY_VALUE[quest.difficulty]
  if (quest.type === 'repeat') {
    const share = quest.perWeek >= 7 ? past : Math.round((past * quest.perWeek) / 7)
    return (quest.carried ?? 0) + value * share
  }
  const full = plannedDamage(quest, month, vacations) - (quest.carried ?? 0)
  return (quest.carried ?? 0) + (open.length ? Math.round((full * past) / open.length) : 0)
}

/** Nombre de réussites attendues depuis le début (ou le dernier changement) de la quête. */
export function occurrences(quest: RuleQuest, month: string, vacations: Vacations): number {
  if (quest.type !== 'repeat') return 1
  const open = openDays(quest, month, vacations).length
  if (open === 0) return 0
  return quest.perWeek >= 7 ? open : Math.max(1, Math.round((open * quest.perWeek) / 7))
}

export function plannedDamage(quest: RuleQuest, month: string, vacations: Vacations): number {
  const value = DIFFICULTY_VALUE[quest.difficulty]
  const carried = quest.carried ?? 0
  if (quest.retired) return carried
  if (quest.type === 'counter') return value * COUNTER_WEIGHT
  return carried + value * occurrences(quest, month, vacations)
}

export function tierOf(progress: number): Tier {
  // La marge absorbe les arrondis des divisions.
  const at = progress + 1e-9
  if (at >= TIER_RATIO.gold) return 'gold'
  if (at >= TIER_RATIO.silver) return 'silver'
  if (at >= TIER_RATIO.bronze) return 'bronze'
  return 'none'
}

interface Tally {
  ownerId: number | null
  planned: number
  damage: number
}

/**
 * Chaque personne compte autant : on mesure la part accomplie de ses propres quêtes, plus
 * une part égale des quêtes communes, puis on fait la moyenne. Cocher beaucoup de petites
 * choses ne pèse donc pas plus lourd que les quêtes de l'autre.
 */
function sharesOf(tallies: readonly Tally[], members: readonly number[]) {
  const ids = members.length
    ? members
    : [...new Set(tallies.flatMap((t) => (t.ownerId === null ? [] : [t.ownerId])))]
  const common = tallies.filter((t) => t.ownerId === null)
  const sum = (list: readonly Tally[], key: 'planned' | 'damage') =>
    list.reduce((total, t) => total + t[key], 0)
  return (ids.length ? ids : [0]).flatMap((playerId) => {
    const own = tallies.filter((t) => t.ownerId === playerId)
    const n = ids.length || 1
    const planned = sum(own, 'planned') + sum(common, 'planned') / n
    if (planned <= 0) return []
    const damage = sum(own, 'damage') + sum(common, 'damage') / n
    // Plafonné : le surplus de l’un (combos) ne comble pas ce que l’autre n’a pas fait.
    return [{ playerId, progress: Math.min(1, damage / planned) }]
  })
}

/**
 * Score d'un mois. Les coches sont rejouées dans l'ordre : au-delà du nombre attendu,
 * une quête ne rapporte plus rien. Sur une quête commune répétée ou unique, la première
 * coche du jour vaut la réussite ; la seconde, d'une autre personne, déclenche le combo.
 */
export function scoreSeason(
  month: string,
  quests: readonly RuleQuest[],
  checks: readonly RuleCheck[],
  vacations: Vacations = new Map(),
  members: readonly number[] = [],
): SeasonScore {
  const awards: Award[] = []
  const tallies: Tally[] = []
  for (const quest of quests) {
    const firstAward = awards.length
    const value = DIFFICULTY_VALUE[quest.difficulty]
    const own = checks
      .filter((c) => c.questId === quest.id && monthOf(c.date) === month)
      .toSorted((a, b) => a.date.localeCompare(b.date) || a.id - b.id)
    const award = (check: RuleCheck, damage: number, xp: number, combo = false): Award => {
      const entry = {
        checkId: check.id,
        questId: quest.id,
        playerId: check.playerId,
        date: check.date,
        damage,
        xp,
        combo,
      }
      awards.push(entry)
      return entry
    }

    if (quest.type === 'counter') {
      const total = value * COUNTER_WEIGHT
      let done = 0
      let given = 0
      for (const check of own) {
        done += check.amount
        const reached = Math.floor((Math.min(done, quest.target) / quest.target) * total)
        award(check, reached - given, reached - given)
        given = reached
      }
    } else replay()
    const dealt = awards.slice(firstAward).reduce((sum, a) => sum + a.damage, 0)
    tallies.push({
      ownerId: quest.ownerId,
      damage: dealt,
      planned: quest.retired
        ? Math.max(dealt, plannedDamage(quest, month, vacations))
        : plannedDamage(quest, month, vacations),
    })

    function replay(): void {
      // Le plafond ignore vacances et allègement : on ne perd jamais une réussite.
      const max = occurrences(
        { ...quest, perWeek: Math.max(quest.perWeek, quest.peakPerWeek ?? 0) },
        month,
        new Map(),
      )
      let count = 0
      const byDay = new Map<string, { first: Award; counted: boolean; combo: boolean }>()
      for (const check of own) {
        const day = quest.ownerId === null ? byDay.get(check.date) : undefined
        if (day) {
          const combo = day.counted && !day.combo && day.first.playerId !== check.playerId
          if (combo) {
            day.combo = true
            day.first.xp += COMBO_XP
            award(check, Math.floor(value / 2), value + COMBO_XP, true)
          } else award(check, 0, 0)
          continue
        }
        const counted = count < max
        if (counted) count += 1
        const first = award(check, counted ? value : 0, counted ? value : 0)
        byDay.set(check.date, { first, counted, combo: false })
      }
    }
  }
  damp(awards)
  const damage = awards.reduce((sum, a) => sum + a.damage, 0)
  const shares = sharesOf(tallies, members)
  const progress = shares.length
    ? shares.reduce((sum, s) => sum + s.progress, 0) / shares.length
    : 0
  return {
    planned: tallies.reduce((sum, t) => sum + t.planned, 0),
    damage,
    progress,
    shares,
    tier: tierOf(progress),
    awards,
  }
}

export interface Streak {
  current: number
  best: number
  jokersLeft: number
  /** Jours sauvés par un joker. */
  jokerDays: string[]
}

/**
 * Série de jours avec au moins une coche. Un jour raté consomme un joker du mois ;
 * les vacances et la journée en cours ne cassent rien.
 */
export function streakOf(
  days: ReadonlySet<string>,
  today: string,
  vacation: ReadonlySet<string> = new Set(),
): Streak {
  const used = new Map<string, number>()
  const jokerDays: string[] = []
  let current = 0
  let best = 0
  const first = [...days].toSorted()[0]
  for (let day = first ?? today; day <= today; day = addDays(day, 1)) {
    if (days.has(day)) {
      current += 1
      best = Math.max(best, current)
    } else if (day !== today && !vacation.has(day) && current > 0) {
      const month = monthOf(day)
      const spent = used.get(month) ?? 0
      if (spent < JOKERS_PER_MONTH) {
        used.set(month, spent + 1)
        jokerDays.push(day)
      } else current = 0
    }
  }
  return {
    current,
    best,
    jokersLeft: JOKERS_PER_MONTH - (used.get(monthOf(today)) ?? 0),
    jokerDays,
  }
}
