import { existsSync } from 'node:fs'
import { join, resolve } from 'node:path'

export interface AppConfig {
  port: number
  dbFile: string
  /** Créations de compte et essais de code autorisés par adresse et par heure. */
  attemptsPerHour: number
}

export function loadConfig(env: NodeJS.ProcessEnv = process.env): AppConfig {
  if (env === process.env && existsSync('.env')) process.loadEnvFile('.env')
  return {
    port: Number(env.PORT ?? 3000),
    dbFile: join(resolve(env.DATA_DIR ?? 'data'), 'levelup.db'),
    attemptsPerHour: Number(env.ATTEMPTS_PER_HOUR || 10),
  }
}
