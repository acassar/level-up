/** Écriture : tout ce qui change la base. */
import { randomBytes, randomInt } from 'node:crypto'
import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
} from '@nestjs/common'
import { and, eq, inArray, isNull, or, sql } from 'drizzle-orm'
import {
  addDays,
  dueBefore,
  ITEMS,
  itemById,
  levelOf,
  monthOf,
  type InviteResult,
  type QuestInput,
  type Rewards,
} from '@levelup/shared'
import type { Db } from '../db/database.js'
import {
  checks,
  invites,
  players,
  quests,
  seasonPlayers,
  seasons,
  teams,
  vacations,
} from '../db/schema.js'
import { DB } from '../tokens.js'
import type { Player } from './auth.guard.js'
import { StateService } from './state.service.js'

/** Sans 0/O ni 1/I, faciles à dicter. */
const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
const INVITE_DAYS = 7

@Injectable()
export class GameService {
  constructor(
    @Inject(DB) private readonly db: Db,
    private readonly read: StateService,
  ) {}

  register(name: string, color: string): Player {
    return this.db.transaction((tx) => {
      const team = tx.insert(teams).values({}).returning().get()
      return tx
        .insert(players)
        .values({ name, color, teamId: team.id, token: randomBytes(24).toString('base64url') })
        .returning()
        .get()
    })
  }

  private members(teamId: number): Player[] {
    return this.db.select().from(players).where(eq(players.teamId, teamId)).all()
  }

  invite(player: Player): InviteResult {
    if (this.members(player.teamId).length > 1) throw new ConflictException('Ton duo est complet.')
    const code = Array.from(
      { length: 6 },
      () => CODE_ALPHABET[randomInt(CODE_ALPHABET.length)],
    ).join('')
    const expiresAt = addDays(this.read.today(), INVITE_DAYS)
    this.db.delete(invites).where(eq(invites.teamId, player.teamId)).run()
    this.db.insert(invites).values({ code, teamId: player.teamId, expiresAt }).run()
    return { code, expiresAt }
  }

  /** Rejoint le duo d'un code : mes quêtes du mois me suivent. */
  join(player: Player, code: string): void {
    const invite = this.db.select().from(invites).where(eq(invites.code, code)).get()
    if (!invite || invite.expiresAt < this.read.today()) {
      throw new NotFoundException('Ce code n’existe pas ou a expiré.')
    }
    if (invite.teamId === player.teamId) throw new ConflictException('C’est ton propre code.')
    if (this.members(player.teamId).length > 1) {
      throw new ConflictException('Quitte d’abord ton duo actuel.')
    }
    if (this.members(invite.teamId).length !== 1) {
      throw new ConflictException('Ce duo est déjà complet.')
    }
    this.move(player, invite.teamId)
    this.db.delete(invites).where(eq(invites.code, code)).run()
  }

  leave(player: Player): void {
    if (this.members(player.teamId).length < 2)
      throw new ConflictException('Tu joues déjà en solo.')
    const team = this.db.insert(teams).values({}).returning().get()
    this.move(player, team.id)
  }

  private move(player: Player, teamId: number): void {
    const month = monthOf(this.read.today())
    const from = this.read.season(player.teamId, month)
    const to = this.read.season(teamId, month)
    this.db.transaction((tx) => {
      tx.update(quests)
        .set({ seasonId: to.id })
        .where(and(eq(quests.seasonId, from.id), eq(quests.ownerId, player.id)))
        .run()
      if (!to.bronze && !to.silver && !to.gold) {
        const { bronze, silver, gold } = from
        tx.update(seasons).set({ bronze, silver, gold }).where(eq(seasons.id, to.id)).run()
      }
      tx.update(players).set({ teamId }).where(eq(players.id, player.id)).run()
      tx.delete(seasonPlayers)
        .where(and(eq(seasonPlayers.seasonId, from.id), eq(seasonPlayers.playerId, player.id)))
        .run()
      tx.delete(invites).where(eq(invites.teamId, player.teamId)).run()
    })
  }

  setRewards(player: Player, rewards: Rewards): void {
    const season = this.read.season(player.teamId, monthOf(this.read.today()))
    this.db.update(seasons).set(rewards).where(eq(seasons.id, season.id)).run()
  }

  addQuest(player: Player, input: Required<QuestInput>): void {
    const today = this.read.today()
    const season = this.read.season(player.teamId, monthOf(today))
    if (input.shared && this.members(player.teamId).length < 2) {
      throw new BadRequestException('Les quêtes communes se jouent à deux.')
    }
    const { shared, secret, ...quest } = input
    const perWeek = quest.type === 'repeat' ? quest.perWeek : 1
    const count = this.db.select().from(quests).where(eq(quests.seasonId, season.id)).all().length
    if (count >= 40) throw new ConflictException('Trop de quêtes pour un seul mois.')
    // Choisie en début de mois, une quête compte pour le mois entier.
    const startDate = today.slice(8) <= '03' ? `${season.month}-01` : today
    this.db
      .insert(quests)
      .values({
        ...quest,
        seasonId: season.id,
        ownerId: shared ? null : player.id,
        secret: shared ? false : secret,
        perWeek,
        peakPerWeek: perWeek,
        startDate,
        since: startDate,
      })
      .run()
  }

  /** Une quête que j'ai le droit de toucher : la mienne ou une commune de mon duo. */
  private quest(player: Player, id: number) {
    const row = this.db
      .select({ quest: quests, month: seasons.month })
      .from(quests)
      .innerJoin(seasons, eq(quests.seasonId, seasons.id))
      .where(
        and(
          eq(quests.id, id),
          eq(seasons.teamId, player.teamId),
          or(isNull(quests.ownerId), eq(quests.ownerId, player.id)),
        ),
      )
      .get()
    if (!row || row.quest.retired) throw new NotFoundException('Quête introuvable.')
    return row
  }

  /** Alléger ne vaut que pour les jours qui restent. */
  lighten(player: Player, id: number, perWeek: number): void {
    const today = this.read.today()
    const { quest, month } = this.quest(player, id)
    if (month !== monthOf(today) || quest.type !== 'repeat' || perWeek >= quest.perWeek) {
      throw new BadRequestException('On ne peut qu’alléger une quête répétée du mois.')
    }
    this.db
      .update(quests)
      .set({ perWeek, ...this.freeze(quest, month, today) })
      .where(eq(quests.id, id))
      .run()
  }

  /** Ajoutée le jour même et jamais cochée, la quête disparaît ; sinon le passé reste compté. */
  removeQuest(player: Player, id: number): void {
    const today = this.read.today()
    const { quest, month } = this.quest(player, id)
    if (month !== monthOf(today)) throw new BadRequestException('Cette saison est terminée.')
    const used = this.db.select().from(checks).where(eq(checks.questId, id)).get()
    const carried = this.freeze(quest, month, today)
    if (!used && carried.carried === 0) this.db.delete(quests).where(eq(quests.id, id)).run()
    else {
      this.db
        .update(quests)
        .set({ retired: true, ...carried })
        .where(eq(quests.id, id))
        .run()
    }
  }

  private freeze(quest: typeof quests.$inferSelect, month: string, today: string) {
    const ids = quest.ownerId === null ? this.memberIds(quest.seasonId) : [quest.ownerId]
    const vacations = this.read.vacationDays(ids, today)
    return { carried: dueBefore(quest, today, month, vacations), since: today }
  }

  private memberIds(seasonId: number): number[] {
    return this.db
      .select()
      .from(seasonPlayers)
      .where(eq(seasonPlayers.seasonId, seasonId))
      .all()
      .map((m) => m.playerId)
  }

  check(player: Player, id: number, date: string, done: boolean, amount: number): void {
    const today = this.read.today()
    if (date !== today && date !== addDays(today, -1)) {
      throw new BadRequestException('On ne peut cocher qu’aujourd’hui ou hier.')
    }
    const { quest, month } = this.quest(player, id)
    if (monthOf(date) !== month || date < quest.startDate) {
      throw new BadRequestException('Cette quête ne comptait pas ce jour-là.')
    }
    if (!done) {
      this.db
        .delete(checks)
        .where(and(eq(checks.questId, id), eq(checks.playerId, player.id), eq(checks.date, date)))
        .run()
      return
    }
    const value = quest.type === 'counter' ? amount : 1
    this.db
      .insert(checks)
      .values({ questId: id, playerId: player.id, date, amount: value })
      .onConflictDoUpdate({
        target: [checks.questId, checks.playerId, checks.date],
        // Un compteur s'additionne au fil de la journée.
        set: { amount: quest.type === 'counter' ? sql`${checks.amount} + ${value}` : 1 },
      })
      .run()
  }

  /** Ouvre une malle : trois objets pas encore possédés, les mêmes jusqu'au choix. */
  openChest(player: Player): void {
    if (player.offer) return
    if (levelOf(this.read.xpOf(player)) - 1 <= player.items.length) {
      throw new ConflictException('Pas de malle à ouvrir.')
    }
    const pool = ITEMS.map((i) => i.id).filter((id) => !player.items.includes(id))
    if (!pool.length) throw new ConflictException('Tu as déjà tous les objets.')
    const offer: string[] = []
    while (offer.length < 3 && pool.length) offer.push(...pool.splice(randomInt(pool.length), 1))
    this.db.update(players).set({ offer }).where(eq(players.id, player.id)).run()
  }

  pick(player: Player, itemId: string): void {
    if (!player.offer?.includes(itemId)) {
      throw new BadRequestException('Cet objet n’est pas dans la malle.')
    }
    this.db
      .update(players)
      .set({
        items: [...player.items, itemId],
        equipped: wear(player.equipped, itemId),
        offer: null,
      })
      .where(eq(players.id, player.id))
      .run()
  }

  equip(player: Player, itemIds: string[]): void {
    const owned = this.read.owned(player)
    if (itemIds.some((id) => !owned.includes(id))) {
      throw new BadRequestException('Tu ne possèdes pas cet objet.')
    }
    this.db
      .update(players)
      .set({ equipped: itemIds.reduce(wear, [] as string[]) })
      .where(eq(players.id, player.id))
      .run()
  }

  vacation(player: Player, on: boolean): void {
    const today = this.read.today()
    const open = this.db
      .select()
      .from(vacations)
      .where(and(eq(vacations.playerId, player.id), isNull(vacations.end)))
      .get()
    if (on && !open) {
      this.db
        .insert(vacations)
        .values({ playerId: player.id, start: today })
        .onConflictDoUpdate({
          target: [vacations.playerId, vacations.start],
          set: { end: null },
        })
        .run()
    } else if (!on && open) {
      const where = and(eq(vacations.playerId, player.id), inArray(vacations.start, [open.start]))
      // Reprise le jour même : la pause n'a pas eu lieu.
      if (open.start === today) this.db.delete(vacations).where(where).run()
      else
        this.db
          .update(vacations)
          .set({ end: addDays(today, -1) })
          .where(where)
          .run()
    }
  }
}

/** Porte un objet à la place de celui du même emplacement. */
function wear(equipped: string[], itemId: string): string[] {
  const slot = itemById(itemId)?.slot
  return [...equipped.filter((id) => itemById(id)?.slot !== slot), itemId]
}
