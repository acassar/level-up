import {
  createParamDecorator,
  Inject,
  Injectable,
  UnauthorizedException,
  type CanActivate,
  type ExecutionContext,
} from '@nestjs/common'
import { eq } from 'drizzle-orm'
import type { Db } from '../db/database.js'
import { players } from '../db/schema.js'
import { DB } from '../tokens.js'

export type Player = typeof players.$inferSelect

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(@Inject(DB) private readonly db: Db) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<{
      headers: { authorization?: string }
      player?: Player
    }>()
    const token = /^Bearer ([\w-]{20,})$/.exec(request.headers.authorization ?? '')?.[1]
    const player = token
      ? this.db.select().from(players).where(eq(players.token, token)).get()
      : undefined
    if (!player) throw new UnauthorizedException('Lien personnel inconnu.')
    request.player = player
    return true
  }
}

export const Me = createParamDecorator(
  (_: unknown, context: ExecutionContext) =>
    context.switchToHttp().getRequest<{ player: Player }>().player,
)
