/** Contrat entre l'application et le serveur. */
import { z } from 'zod'
import type { Difficulty, QuestType, Streak, Tier } from './rules.js'
import { SKILLS, type Skill, type SkillXp } from './skills.js'

export const COLORS = ['#ff8a65', '#6cc8ff', '#b79bff'] as const

const name = z.string().trim().min(1).max(30)
const day = z.string().regex(/^\d{4}-\d{2}-\d{2}$/)
const code = z
  .string()
  .trim()
  .toUpperCase()
  .transform((value) => value.replace(/[^A-Z0-9]/g, ''))
  .pipe(z.string().length(6))

export const registerSchema = z.object({ name, color: z.enum(COLORS) })
export const joinSchema = z.object({ code })
export const rewardsSchema = z.object({
  bronze: z.string().trim().max(80),
  silver: z.string().trim().max(80),
  gold: z.string().trim().max(80),
})
export const questSchema = z.object({
  title: z.string().trim().min(1).max(80),
  type: z.enum(['repeat', 'once', 'counter']),
  difficulty: z.enum(['easy', 'medium', 'hard']),
  skill: z.enum(SKILLS),
  perWeek: z.number().int().min(1).max(7).default(1),
  target: z.number().int().min(1).max(100_000).default(1),
  unit: z.string().trim().max(20).default(''),
  shared: z.boolean().default(false),
  secret: z.boolean().default(false),
})
export const lightenSchema = z.object({ perWeek: z.number().int().min(1).max(7) })
export const checkSchema = z.object({
  date: day,
  done: z.boolean(),
  amount: z.number().int().min(1).max(100_000).default(1),
})
export const pickSchema = z.object({ itemId: z.string() })
export const equipSchema = z.object({ itemIds: z.array(z.string()).max(12) })
export const vacationSchema = z.object({ on: z.boolean() })

export type RegisterInput = z.input<typeof registerSchema>
export type QuestInput = z.input<typeof questSchema>
export type Rewards = z.infer<typeof rewardsSchema>

export interface PlayerView {
  id: number
  name: string
  color: string
  equipped: string[]
  level: number
  /** XP gagnée dans chaque métier, depuis toujours. */
  skills: SkillXp
}

export interface MeView extends PlayerView {
  xp: number
  /** Objets possédés : ceux des malles et ceux des métiers. */
  items: string[]
  /** Malles gagnées et pas encore ouvertes. */
  chests: number
  offer: string[] | null
  streak: Streak
  onVacation: boolean
  token: string
}

export interface QuestView {
  id: number
  title: string
  type: QuestType
  difficulty: Difficulty
  /** null : quête secrète de l’autre. */
  skill: Skill | null
  perWeek: number
  target: number
  unit: string
  ownerId: number | null
  secret: boolean
  startDate: string
  /** Jours cochés par moi. */
  myDates: string[]
  /** Quête commune : jours cochés par l'autre. */
  partnerDates: string[]
  progress: number
  /** Réussites attendues ce mois-ci. */
  expected: number
  damage: number
}

export interface FeedEntry {
  id: number
  playerId: number
  title: string
  date: string
  damage: number
  combo: boolean
}

export interface Share {
  playerId: number
  progress: number
}

export interface SeasonView {
  month: string
  planned: number
  damage: number
  /** Avancée vers le boss : la moyenne de la part accomplie par chacun (0 à 1 et plus). */
  progress: number
  shares: Share[]
  tier: Tier
  rewards: Rewards
}

export interface SummaryView extends SeasonView {
  /** XP gagnés par moi sur ce mois, bonus de palier compris. */
  xp: number
  bonus: number
  combos: number
  checkedDays: number
  closed: boolean
}

export interface State {
  today: string
  me: MeView
  partner: PlayerView | null
  season: SeasonView
  quests: QuestView[]
  /** Le 1er du mois : les quêtes d'hier, encore cochables. */
  yesterdayQuests: QuestView[]
  feed: FeedEntry[]
  /** Mois passés, du plus récent au plus ancien. */
  history: SummaryView[]
}

export interface RegisterResult {
  token: string
  state: State
}
export interface InviteResult {
  code: string
  expiresAt: string
}
