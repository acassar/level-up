export const DB = Symbol('DB')
export const CONFIG = Symbol('CONFIG')
/** L'heure courante, remplaçable dans les tests. */
export const CLOCK = Symbol('CLOCK')
export type Clock = () => Date
