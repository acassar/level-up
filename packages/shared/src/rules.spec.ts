import { describe, expect, it } from 'vitest'
import { isMonthClosed, parisDay } from './dates.js'
import { BOSSES, CHEST_ITEMS, chestPool, ITEMS } from './catalog.js'
import { levelOf, progressOf, SKILL_CURVE, skillLevel, xpFor } from './levels.js'
import {
  dueBefore,
  occurrences,
  scoreSeason,
  streakOf,
  tierOf,
  type RuleCheck,
  type RuleQuest,
} from './rules.js'

const quest = (over: Partial<RuleQuest> = {}): RuleQuest => ({
  id: 1,
  type: 'repeat',
  difficulty: 'medium',
  perWeek: 7,
  target: 1,
  ownerId: 1,
  startDate: '2027-01-01',
  ...over,
})
let nextId = 1
const check = (date: string, playerId = 1, amount = 1, questId = 1): RuleCheck => ({
  id: nextId++,
  questId,
  playerId,
  date,
  amount,
})

describe('dates', () => {
  it('compte les jours à l’heure de Paris', () => {
    expect(parisDay(new Date('2027-01-31T23:30:00Z'))).toBe('2027-02-01')
  })

  it('laisse le dernier jour du mois ouvert jusqu’au lendemain', () => {
    expect(isMonthClosed('2027-01', '2027-02-01')).toBe(false)
    expect(isMonthClosed('2027-01', '2027-02-02')).toBe(true)
  })
})

describe('occurrences', () => {
  it('suit la fréquence, la date de début et les vacances', () => {
    expect(occurrences(quest(), '2027-01', new Map())).toBe(31)
    expect(occurrences(quest({ perWeek: 3 }), '2027-01', new Map())).toBe(13)
    expect(occurrences(quest({ startDate: '2027-01-22' }), '2027-01', new Map())).toBe(10)
    const away = new Map([[1, new Set(['2027-01-01', '2027-01-02'])]])
    expect(occurrences(quest(), '2027-01', away)).toBe(29)
  })
})

describe('score du mois', () => {
  it('donne les paliers à 50, 70 et 90 %', () => {
    expect(tierOf(0.499)).toBe('none')
    expect(tierOf(0.5)).toBe('bronze')
    expect(tierOf(0.7)).toBe('silver')
    expect(tierOf(0.9)).toBe('gold')
  })

  it('ne rapporte plus rien au-delà du nombre attendu', () => {
    const once = quest({ type: 'once', difficulty: 'hard' })
    const score = scoreSeason('2027-01', [once], [check('2027-01-02'), check('2027-01-03')])
    expect(score).toMatchObject({ planned: 50, damage: 50, tier: 'gold' })
  })

  it('n’applique un allègement ou un retrait qu’aux jours qui restent', () => {
    const days = [check('2027-01-02'), check('2027-01-03'), check('2027-01-04')]
    const daily = quest()
    const carried = dueBefore(daily, '2027-01-22', '2027-01', new Map())
    expect(carried).toBe(21 * 25)
    const light = scoreSeason(
      '2027-01',
      [quest({ perWeek: 1, peakPerWeek: 7, since: '2027-01-22', carried })],
      days,
    )
    expect(light).toMatchObject({ damage: 75, planned: 21 * 25 + 25, tier: 'none' })
    const retired = scoreSeason('2027-01', [quest({ retired: true, carried })], days)
    expect(retired).toMatchObject({ damage: 75, planned: 21 * 25, tier: 'none' })
  })

  it('répartit une quête compteur sur sa progression', () => {
    const counter = quest({ type: 'counter', target: 200 })
    const score = scoreSeason(
      '2027-01',
      [counter],
      [check('2027-01-02', 1, 50), check('2027-01-03', 1, 500)],
    )
    expect(score.planned).toBe(100)
    expect(score.awards.map((a) => a.damage)).toEqual([25, 75])
  })

  it('donne le combo quand les deux cochent une quête commune le même jour', () => {
    const shared = quest({ ownerId: null, difficulty: 'hard', perWeek: 1 })
    const score = scoreSeason('2027-01', [shared], [check('2027-01-02', 1), check('2027-01-02', 2)])
    expect(score.damage).toBe(75)
    expect(score.awards.map((a) => [a.playerId, a.xp, a.combo])).toEqual([
      [1, 60, false],
      [2, 60, true],
    ])
  })
})

describe('série et niveaux', () => {
  const days = (...list: number[]) =>
    new Set(list.map((d) => `2027-01-${String(d).padStart(2, '0')}`))

  it('ne casse pas la série avec la journée en cours', () => {
    expect(streakOf(days(1, 2, 3), '2027-01-04').current).toBe(3)
  })

  it('sauve deux jours ratés par mois, pas trois', () => {
    expect(streakOf(days(1, 3, 5), '2027-01-06')).toMatchObject({ current: 3, jokersLeft: 0 })
    expect(streakOf(days(1, 3, 5), '2027-01-08')).toMatchObject({ current: 0, best: 3 })
  })

  it('ignore les vacances', () => {
    const away = days(2, 3, 4, 5)
    expect(streakOf(days(1, 6), '2027-01-06', away)).toMatchObject({ current: 2, jokersLeft: 2 })
  })

  it('fait coûter chaque niveau un peu plus, jusqu’à un plafond', () => {
    expect([levelOf(0), levelOf(499), levelOf(500), levelOf(1099), levelOf(1100)]).toEqual([
      1, 1, 2, 2, 3,
    ])
    expect(progressOf(SKILL_CURVE, 250)).toEqual({ level: 2, into: 50, need: 300 })
    expect(skillLevel(xpFor(SKILL_CURVE, 20))).toBe(20)
    expect(xpFor(SKILL_CURVE, 31) - xpFor(SKILL_CURVE, 30)).toBe(1000)
  })

  it('compte pour moitié l’XP au-delà de 200 dans la journée', () => {
    const list = [1, 2, 3, 4, 5, 6].map((id) => quest({ id, type: 'once', difficulty: 'hard' }))
    const done = scoreSeason(
      '2027-01',
      list,
      list.map((q) => check('2027-01-02', 1, 1, q.id)),
    )
    expect(done.awards.reduce((sum, a) => sum + a.xp, 0)).toBe(250)
    expect(done.damage).toBe(300)
  })
})

describe('contenu', () => {
  it('remplit les malles pendant des années, un tour après l’autre', () => {
    expect(CHEST_ITEMS).toBe(72)
    expect(chestPool([])).toHaveLength(30)
    const first = ITEMS.map((i) => i.id)
    expect(chestPool(first)).toHaveLength(21)
    expect(chestPool(first).every((id) => id.endsWith('~gold'))).toBe(true)
  })

  it('a trente objets distincts et douze boss', () => {
    expect(new Set(ITEMS.map((i) => i.id)).size).toBe(30)
    expect(BOSSES).toHaveLength(12)
  })
})

describe('part de chacun', () => {
  it('pèse autant que l’autre, quel que soit le volume', () => {
    const mine = quest({ id: 1, ownerId: 1 })
    const small = quest({ id: 2, ownerId: 2, difficulty: 'easy', type: 'once' })
    const done = scoreSeason(
      '2027-01',
      [mine, small],
      [check('2027-01-02', 2, 1, 2)],
      new Map(),
      [1, 2],
    )
    expect(done.shares).toEqual([
      { playerId: 1, progress: 0 },
      { playerId: 2, progress: 1 },
    ])
    expect(done).toMatchObject({ progress: 0.5, tier: 'bronze' })
  })
})
