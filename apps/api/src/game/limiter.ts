import { HttpException, HttpStatus, Inject, Injectable } from '@nestjs/common'
import type { AppConfig } from '../config.js'
import { CONFIG } from '../tokens.js'

const HOUR = 3_600_000

/** Freine la création de comptes en masse et la recherche de codes au hasard. */
@Injectable()
export class Limiter {
  private readonly hits = new Map<string, number[]>()

  constructor(@Inject(CONFIG) private readonly config: AppConfig) {}

  take(key: string, now = Date.now()): void {
    const recent = (this.hits.get(key) ?? []).filter((t) => now - t < HOUR)
    if (recent.length >= this.config.attemptsPerHour) {
      throw new HttpException(
        'Trop d’essais, réessaie dans une heure.',
        HttpStatus.TOO_MANY_REQUESTS,
      )
    }
    this.hits.set(key, [...recent, now])
  }
}
