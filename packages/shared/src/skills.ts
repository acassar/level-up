/** Les métiers : chaque quête en nourrit un, et le perso de chacun évolue à sa façon. */
export const SKILLS = ['athlete', 'scholar', 'sage', 'artisan', 'artist', 'friend'] as const
export type Skill = (typeof SKILLS)[number]

export const SKILL_XP_PER_LEVEL = 200
/** Niveaux de métier qui débloquent quelque chose : le familier, puis deux objets. */
export const SKILL_ITEM_LEVELS = [2, 3, 6] as const

export interface SkillInfo {
  name: string
  about: string
  color: string
}

export const SKILL_INFO: Record<Skill, SkillInfo> = {
  athlete: { name: 'Athlète', about: 'Bouger, s’étirer', color: '#ff8a65' },
  scholar: { name: 'Érudit', about: 'Lire, apprendre', color: '#6cc8ff' },
  sage: { name: 'Sage', about: 'Sommeil, calme, écrans', color: '#b79bff' },
  artisan: { name: 'Artisan', about: 'Maison, cuisine', color: '#ffd166' },
  artist: { name: 'Artiste', about: 'Créer', color: '#f2739a' },
  friend: { name: 'Complice', about: 'Liens, sorties', color: '#7ac29a' },
}

export type SkillXp = Record<Skill, number>

export const noSkillXp = (): SkillXp => ({
  athlete: 0,
  scholar: 0,
  sage: 0,
  artisan: 0,
  artist: 0,
  friend: 0,
})

export const skillLevel = (xp: number): number => 1 + Math.floor(xp / SKILL_XP_PER_LEVEL)

export function rankOf(level: number): string {
  if (level >= 10) return 'Maître'
  if (level >= 6) return 'Expert'
  if (level >= 3) return 'Initié'
  return 'Apprenti'
}
