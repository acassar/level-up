import { SKILLS } from '@levelup/shared'
import { integer, primaryKey, sqliteTable, text, uniqueIndex } from 'drizzle-orm/sqlite-core'

export const teams = sqliteTable('teams', {
  id: integer('id').primaryKey({ autoIncrement: true }),
})

export const players = sqliteTable('players', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull(),
  color: text('color').notNull(),
  token: text('token').notNull().unique(),
  teamId: integer('team_id')
    .notNull()
    .references(() => teams.id),
  items: text('items', { mode: 'json' }).$type<string[]>().notNull().default([]),
  equipped: text('equipped', { mode: 'json' }).$type<string[]>().notNull().default([]),
  /** Les trois objets de la malle ouverte : gardés jusqu'au choix, pour ne pas retirer au sort. */
  offer: text('offer', { mode: 'json' }).$type<string[]>(),
})

export const invites = sqliteTable('invites', {
  code: text('code').primaryKey(),
  teamId: integer('team_id')
    .notNull()
    .references(() => teams.id),
  expiresAt: text('expires_at').notNull(),
})

export const seasons = sqliteTable(
  'seasons',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    teamId: integer('team_id')
      .notNull()
      .references(() => teams.id),
    month: text('month').notNull(),
    bronze: text('bronze').notNull().default(''),
    silver: text('silver').notNull().default(''),
    gold: text('gold').notNull().default(''),
  },
  (t) => [uniqueIndex('seasons_team_month').on(t.teamId, t.month)],
)

export const quests = sqliteTable('quests', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  seasonId: integer('season_id')
    .notNull()
    .references(() => seasons.id),
  /** null : quête commune. */
  ownerId: integer('owner_id').references(() => players.id),
  title: text('title').notNull(),
  skill: text('skill', { enum: SKILLS }).notNull(),
  type: text('type', { enum: ['repeat', 'once', 'counter'] }).notNull(),
  difficulty: text('difficulty', { enum: ['easy', 'medium', 'hard'] }).notNull(),
  perWeek: integer('per_week').notNull(),
  peakPerWeek: integer('peak_per_week').notNull(),
  target: integer('target').notNull(),
  unit: text('unit').notNull(),
  secret: integer('secret', { mode: 'boolean' }).notNull(),
  retired: integer('retired', { mode: 'boolean' }).notNull().default(false),
  startDate: text('start_date').notNull(),
  since: text('since').notNull(),
  carried: integer('carried').notNull().default(0),
})

/** Qui faisait partie de la saison : un duo qui change ne réécrit pas le passé. */
export const seasonPlayers = sqliteTable(
  'season_players',
  {
    seasonId: integer('season_id')
      .notNull()
      .references(() => seasons.id),
    playerId: integer('player_id')
      .notNull()
      .references(() => players.id),
  },
  (t) => [primaryKey({ columns: [t.seasonId, t.playerId] })],
)

export const checks = sqliteTable(
  'checks',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    questId: integer('quest_id')
      .notNull()
      .references(() => quests.id, { onDelete: 'cascade' }),
    playerId: integer('player_id')
      .notNull()
      .references(() => players.id),
    date: text('date').notNull(),
    amount: integer('amount').notNull(),
  },
  (t) => [uniqueIndex('checks_once_a_day').on(t.questId, t.playerId, t.date)],
)

export const vacations = sqliteTable(
  'vacations',
  {
    playerId: integer('player_id')
      .notNull()
      .references(() => players.id),
    start: text('start').notNull(),
    /** Dernier jour inclus ; null tant que la pause dure. */
    end: text('end'),
  },
  (t) => [primaryKey({ columns: [t.playerId, t.start] })],
)
