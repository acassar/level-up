/** Lecture : reconstruit tout l'état d'une personne à partir des coches. */
import { Inject, Injectable } from '@nestjs/common'
import { eq, inArray } from 'drizzle-orm'
import {
  addDays,
  isMonthClosed,
  CHEST_ITEMS,
  levelOf,
  monthDays,
  monthOf,
  noSkillXp,
  occurrences,
  parisDay,
  scoreSeason,
  skillItems,
  streakOf,
  TIER_XP,
  type QuestView,
  type PlayerView,
  type SeasonScore,
  type SkillXp,
  type State,
  type SummaryView,
} from '@levelup/shared'
import type { Db } from '../db/database.js'
import { checks, players, quests, seasonPlayers, seasons, vacations } from '../db/schema.js'
import { CLOCK, DB, type Clock } from '../tokens.js'
import type { Player } from './auth.guard.js'

type SeasonRow = typeof seasons.$inferSelect

interface Scored {
  season: SeasonRow
  quests: (typeof quests.$inferSelect)[]
  checks: (typeof checks.$inferSelect)[]
  score: SeasonScore
}

@Injectable()
export class StateService {
  constructor(
    @Inject(DB) private readonly db: Db,
    @Inject(CLOCK) private readonly clock: Clock,
  ) {}

  today(): string {
    return parisDay(this.clock())
  }

  /** La saison du mois pour une équipe, créée au premier besoin. */
  season(teamId: number, month: string): SeasonRow {
    this.db.insert(seasons).values({ teamId, month }).onConflictDoNothing().run()
    const season = this.db.query.seasons
      .findFirst({ where: (s, { and, eq: is }) => and(is(s.teamId, teamId), is(s.month, month)) })
      .sync()!
    if (month === monthOf(this.today())) {
      for (const member of this.db.select().from(players).where(eq(players.teamId, teamId)).all()) {
        this.db
          .insert(seasonPlayers)
          .values({ seasonId: season.id, playerId: member.id })
          .onConflictDoNothing()
          .run()
      }
    }
    return season
  }

  vacationDays(playerIds: number[], today: string): Map<number, Set<string>> {
    const result = new Map<number, Set<string>>()
    if (!playerIds.length) return result
    const rows = this.db
      .select()
      .from(vacations)
      .where(inArray(vacations.playerId, playerIds))
      .all()
    for (const row of rows) {
      const days = result.get(row.playerId) ?? new Set<string>()
      // Une pause en cours couvre aussi le reste du mois.
      const end = row.end ?? monthDays(monthOf(today)).at(-1)!
      for (let day = row.start; day <= end; day = addDays(day, 1)) days.add(day)
      result.set(row.playerId, days)
    }
    return result
  }

  private score(season: SeasonRow, today: string): Scored {
    const list = this.db.select().from(quests).where(eq(quests.seasonId, season.id)).all()
    const done = list.length
      ? this.db
          .select()
          .from(checks)
          .where(
            inArray(
              checks.questId,
              list.map((q) => q.id),
            ),
          )
          .all()
      : []
    const members = this.db
      .select()
      .from(seasonPlayers)
      .where(eq(seasonPlayers.seasonId, season.id))
      .all()
    const memberIds = members.map((m) => m.playerId)
    const ids = [...new Set([...memberIds, ...done.map((c) => c.playerId)])]
    const score = scoreSeason(season.month, list, done, this.vacationDays(ids, today), memberIds)
    return { season, quests: list, checks: done, score }
  }

  /** Les saisons où la personne a joué, plus celles de son équipe aujourd'hui et hier. */
  private seasonsOf(player: Player, today: string): Scored[] {
    const current = this.season(player.teamId, monthOf(today))
    const yesterday = this.season(player.teamId, monthOf(addDays(today, -1)))
    const played = this.db
      .selectDistinct({ id: quests.seasonId })
      .from(checks)
      .innerJoin(quests, eq(checks.questId, quests.id))
      .where(eq(checks.playerId, player.id))
      .all()
    const ids = [current.id, yesterday.id, ...played.map((p) => p.id)]
    return this.db
      .select()
      .from(seasons)
      .where(inArray(seasons.id, ids))
      .all()
      .map((season) => this.score(season, today))
  }

  private summary(scored: Scored, playerId: number, today: string): SummaryView {
    const { season, score } = scored
    const closed = isMonthClosed(season.month, today)
    const mine = score.awards.filter((a) => a.playerId === playerId)
    const bonus = closed && mine.length ? TIER_XP[score.tier] : 0
    return {
      month: season.month,
      planned: score.planned,
      damage: score.damage,
      progress: score.progress,
      shares: score.shares,
      tier: score.tier,
      rewards: { bronze: season.bronze, silver: season.silver, gold: season.gold },
      xp: mine.reduce((sum, a) => sum + a.xp, bonus),
      bonus,
      combos: score.awards.filter((a) => a.combo).length,
      checkedDays: new Set(mine.map((a) => a.date)).size,
      closed,
    }
  }

  /**
   * Un bilan par mois. Après un changement de duo en cours de mois, on a joué dans deux
   * saisons : l'XP s'additionne, mais un seul bonus de palier et un seul trophée.
   */
  private byMonth(all: Scored[], player: Player, today: string): SummaryView[] {
    const months = new Map<string, SummaryView[]>()
    const mineFirst = all.toSorted(
      (a, b) =>
        Number(b.season.teamId === player.teamId) - Number(a.season.teamId === player.teamId),
    )
    for (const scored of mineFirst) {
      const list = months.get(scored.season.month) ?? []
      list.push(this.summary(scored, player.id, today))
      months.set(scored.season.month, list)
    }
    return [...months.values()].map((list) => {
      const main = list.find((s) => s.planned > 0) ?? list[0]!
      const bonus = Math.max(...list.map((s) => s.bonus))
      return {
        ...main,
        bonus,
        xp: list.reduce((sum, s) => sum + s.xp - s.bonus, bonus),
        checkedDays: Math.max(...list.map((s) => s.checkedDays)),
      }
    })
  }

  private skillsOf(all: Scored[], playerId: number): SkillXp {
    const skills = noSkillXp()
    for (const { quests: list, score } of all) {
      const bySkill = new Map(list.map((q) => [q.id, q.skill]))
      for (const award of score.awards) {
        if (award.playerId === playerId) skills[bySkill.get(award.questId)!] += award.xp
      }
    }
    return skills
  }

  private xpIn(all: Scored[], player: Player, today: string): number {
    return this.byMonth(all, player, today).reduce((sum, s) => sum + s.xp, 0)
  }

  xpOf(player: Player): number {
    const today = this.today()
    return this.xpIn(this.seasonsOf(player, today), player, today)
  }

  /** Tout ce que la personne possède : objets des malles et objets de métier. */
  owned(player: Player): string[] {
    const all = this.seasonsOf(player, this.today())
    return [...player.items, ...skillItems(this.skillsOf(all, player.id))]
  }

  /** Décocher peut faire perdre un niveau : l'objet de métier n'est alors plus porté. */
  private view(player: Player, all: Scored[], today: string): PlayerView & { items: string[] } {
    const skills = this.skillsOf(all, player.id)
    const items = [...player.items, ...skillItems(skills)]
    return {
      id: player.id,
      name: player.name,
      color: player.color,
      equipped: player.equipped.filter((id) => items.includes(id)),
      level: levelOf(this.xpIn(all, player, today)),
      skills,
      items,
    }
  }

  private questViews(scored: Scored, player: Player, today: string): QuestView[] {
    const { season, score } = scored
    const away = this.vacationDays([player.id], today)
    return scored.quests
      .filter((q) => !q.retired)
      .map((quest) => {
        const mine = quest.ownerId === null || quest.ownerId === player.id
        const done = scored.checks.filter((c) => c.questId === quest.id)
        const hidden = quest.secret && !mine
        return {
          id: quest.id,
          title: hidden ? 'Quête secrète' : quest.title,
          type: quest.type,
          difficulty: quest.difficulty,
          skill: hidden ? null : quest.skill,
          perWeek: quest.perWeek,
          target: quest.target,
          unit: hidden ? '' : quest.unit,
          ownerId: quest.ownerId,
          secret: quest.secret,
          startDate: quest.startDate,
          myDates: done.filter((c) => c.playerId === player.id).map((c) => c.date),
          partnerDates: done.filter((c) => c.playerId !== player.id).map((c) => c.date),
          progress: done.reduce((sum, c) => sum + c.amount, 0),
          expected: occurrences({ ...quest, since: quest.startDate }, season.month, away),
          damage: score.awards
            .filter((a) => a.questId === quest.id)
            .reduce((sum, a) => sum + a.damage, 0),
        }
      })
  }

  state(playerId: number): State {
    const today = this.today()
    const player = this.db.select().from(players).where(eq(players.id, playerId)).get()!
    const all = this.seasonsOf(player, today)
    const month = monthOf(today)
    const current = all.find((s) => s.season.teamId === player.teamId && s.season.month === month)!
    const summaries = this.byMonth(all, player, today)
    const xp = summaries.reduce((sum, s) => sum + s.xp, 0)
    const me = this.view(player, all, today)

    const myDays = new Set(
      all.flatMap((s) => s.checks.filter((c) => c.playerId === player.id).map((c) => c.date)),
    )
    const myVacation = this.vacationDays([player.id], today).get(player.id)
    const partner = this.db
      .select()
      .from(players)
      .where(eq(players.teamId, player.teamId))
      .all()
      .find((p) => p.id !== player.id)

    const yesterday = addDays(today, -1)
    const previous = all.find(
      (s) => s.season.teamId === player.teamId && s.season.month === monthOf(yesterday),
    )
    const currentQuests = this.questViews(current, player, today)

    let mate: PlayerView | null = null
    if (partner) {
      const { items: _, ...view } = this.view(partner, this.seasonsOf(partner, today), today)
      mate = view
    }

    return {
      today,
      me: {
        ...me,
        token: player.token,
        xp,
        chests: Math.max(0, Math.min(me.level - 1, CHEST_ITEMS) - player.items.length),
        offer: player.offer,
        streak: streakOf(myDays, today, myVacation),
        onVacation: myVacation?.has(today) ?? false,
      },
      partner: mate,
      season: this.summary(current, player.id, today),
      quests: currentQuests,
      yesterdayQuests:
        previous && previous.season.month !== month ? this.questViews(previous, player, today) : [],
      feed: current.score.awards
        .toSorted((a, b) => b.date.localeCompare(a.date) || b.checkId - a.checkId)
        .slice(0, 15)
        .map((a) => {
          const quest = current.quests.find((q) => q.id === a.questId)!
          const hidden = quest.secret && quest.ownerId !== player.id
          return {
            id: a.checkId,
            playerId: a.playerId,
            title: hidden ? 'Quête secrète' : quest.title,
            date: a.date,
            damage: a.damage,
            combo: a.combo,
          }
        }),
      history: summaries
        .filter((s) => s.month < month && s.planned > 0)
        .toSorted((a, b) => b.month.localeCompare(a.month)),
    }
  }
}
