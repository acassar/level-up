/**
 * Courbes de niveaux, pensées pour des années : les premiers niveaux tombent vite, puis
 * chacun coûte un peu plus, jusqu'à un plafond pour ne jamais devenir hors d'atteinte.
 */
export interface Curve {
  first: number
  step: number
  max: number
}

export const HERO_CURVE: Curve = { first: 500, step: 100, max: 2000 }
export const SKILL_CURVE: Curve = { first: 200, step: 100, max: 1000 }

const costOf = (curve: Curve, level: number) =>
  Math.min(curve.first + curve.step * (level - 1), curve.max)

export interface Progress {
  level: number
  /** XP déjà acquise dans le niveau en cours, et ce qu'il coûte. */
  into: number
  need: number
}

export function progressOf(curve: Curve, xp: number): Progress {
  let level = 1
  let into = xp
  while (into >= costOf(curve, level)) {
    into -= costOf(curve, level)
    level += 1
  }
  return { level, into, need: costOf(curve, level) }
}

/** XP totale nécessaire pour atteindre un niveau. */
export function xpFor(curve: Curve, level: number): number {
  let total = 0
  for (let l = 1; l < level; l++) total += costOf(curve, l)
  return total
}

export const levelOf = (xp: number): number => progressOf(HERO_CURVE, xp).level
export const skillLevel = (xp: number): number => progressOf(SKILL_CURVE, xp).level
