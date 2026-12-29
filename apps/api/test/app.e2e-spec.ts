import type { INestApplication } from '@nestjs/common'
import { Test } from '@nestjs/testing'
import type { State } from '@levelup/shared'
import request from 'supertest'
import type { App } from 'supertest/types.js'
import { AppModule } from '../src/app.module.js'
import { setupApp } from '../src/app.setup.js'
import { loadConfig } from '../src/config.js'
import { CLOCK, CONFIG } from '../src/tokens.js'

describe('API (e2e)', () => {
  let app: INestApplication<App>
  let now: Date

  const at = (day: string) => {
    now = new Date(`${day}T10:00:00Z`)
  }

  beforeEach(async () => {
    at('2027-01-01')
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(CONFIG)
      .useValue({ ...loadConfig(), dbFile: ':memory:', attemptsPerHour: 100 })
      .overrideProvider(CLOCK)
      .useValue(() => now)
      .compile()
    app = setupApp(moduleRef.createNestApplication())
    await app.init()
  })

  afterEach(async () => {
    await app.close()
  })

  async function player(name: string) {
    const res = await request(app.getHttpServer())
      .post('/api/players')
      .send({ name, color: '#ff8a65' })
      .expect(201)
    const auth = { authorization: `Bearer ${res.body.token}` }
    const call = async (
      method: 'get' | 'post' | 'put' | 'patch' | 'delete',
      url: string,
      body?: object,
      status?: number,
    ) => {
      const sent = request(app.getHttpServer())[method](`/api${url}`).set(auth)
      const response = await (body ? sent.send(body) : sent)
      const got = { url, status: response.status, body: response.body as unknown }
      if (status) expect(got).toMatchObject({ status })
      else expect(got).not.toMatchObject({ status: expect.toSatisfy((s: number) => s >= 300) })
      return response.body as State
    }
    return { call, state: () => call('get', '/state') }
  }

  const quest = (over: object = {}) => ({
    title: 'Marcher',
    type: 'repeat',
    difficulty: 'hard',
    skill: 'athlete',
    perWeek: 7,
    ...over,
  })

  it('refuse un lien inconnu', async () => {
    await request(app.getHttpServer()).get('/api/state').expect(401)
    await request(app.getHttpServer())
      .get('/api/state')
      .set({ authorization: `Bearer ${'x'.repeat(32)}` })
      .expect(401)
  })

  it('joue un mois en solo : paliers, XP, malle et bilan', async () => {
    const alix = await player('Alix')
    await alix.call('put', '/season/rewards', {
      bronze: 'Brunch',
      silver: 'Resto',
      gold: 'Week-end',
    })
    const { quests } = await alix.call('post', '/quests', quest())
    const id = quests[0]!.id

    let state!: State
    for (let day = 1; day <= 16; day++) {
      const date = `2027-01-${String(day).padStart(2, '0')}`
      at(date)
      state = await alix.call('put', `/quests/${id}/check`, { date, done: true })
    }
    expect(state.season).toMatchObject({ planned: 1550, damage: 800, tier: 'bronze' })
    expect(state.me).toMatchObject({ xp: 800, level: 2, chests: 1 })
    expect(state.me.streak.current).toBe(16)

    const open = await alix.call('post', '/chest/open')
    expect(open.me.offer).toHaveLength(3)
    const again = await alix.call('post', '/chest/open')
    expect(again.me.offer).toEqual(open.me.offer)
    await alix.call('post', '/chest/pick', { itemId: 'nope' }, 400)
    const picked = await alix.call('post', '/chest/pick', { itemId: open.me.offer![0]! })
    expect(picked.me).toMatchObject({ offer: null, chests: 0 })
    expect(picked.me.equipped).toEqual([open.me.offer![0]])
    await alix.call('post', '/chest/open', undefined, 409)

    at('2027-02-02')
    const later = await alix.state()
    expect(later.history[0]).toMatchObject({
      month: '2027-01',
      tier: 'bronze',
      bonus: 100,
      xp: 900,
    })
    expect(later.quests).toEqual([])
  })

  it('ne coche que le jour même ou la veille', async () => {
    const alix = await player('Alix')
    const id = (await alix.call('post', '/quests', quest())).quests[0]!.id
    at('2027-01-10')
    await alix.call('put', `/quests/${id}/check`, { date: '2027-01-08', done: true }, 400)
    await alix.call('put', `/quests/${id}/check`, { date: '2027-01-09', done: true })
    const undone = await alix.call('put', `/quests/${id}/check`, {
      date: '2027-01-09',
      done: false,
    })
    expect(undone.season.damage).toBe(0)
  })

  it('garde le 31 ouvert le 1er du mois suivant', async () => {
    const alix = await player('Alix')
    at('2027-01-31')
    const id = (await alix.call('post', '/quests', quest())).quests[0]!.id
    at('2027-02-01')
    expect((await alix.state()).yesterdayQuests).toHaveLength(1)
    const done = await alix.call('put', `/quests/${id}/check`, { date: '2027-01-31', done: true })
    expect(done.history[0]).toMatchObject({ damage: 50, closed: false })
  })

  it('joue en duo : invitation, combo, secret et départ', async () => {
    const alix = await player('Alix')
    const sam = await player('Sam')
    await sam.call('post', '/quests', quest({ title: 'Surprise', secret: true }))
    await alix.call('post', '/quests', quest({ shared: true }), 400)
    const { code } = (await alix.call('post', '/team/invite')) as unknown as { code: string }
    await alix.call('post', '/team/join', { code }, 409)
    const joined = await sam.call('post', '/team/join', { code: code.toLowerCase() })
    expect(joined.partner?.name).toBe('Alix')
    expect(joined.quests).toHaveLength(1)

    const seen = await alix.state()
    expect(seen.quests[0]).toMatchObject({ title: 'Quête secrète', skill: null })
    const secretId = seen.quests[0]!.id
    await alix.call('put', `/quests/${secretId}/check`, { date: '2027-01-01', done: true }, 404)

    const shared = (await alix.call('post', '/quests', quest({ title: 'Cuisiner', shared: true })))
      .quests[1]!
    await alix.call('put', `/quests/${shared.id}/check`, { date: '2027-01-01', done: true })
    const combo = await sam.call('put', `/quests/${shared.id}/check`, {
      date: '2027-01-01',
      done: true,
    })
    expect(combo.season.damage).toBe(75)
    expect(combo.me.xp).toBe(60)

    const left = await sam.call('post', '/team/leave')
    expect(left.partner).toBeNull()
    expect(left.quests.map((q) => q.title)).toEqual(['Surprise'])
    expect(left.me.xp).toBe(60)
  })

  it('allège et retire sans réécrire les jours passés', async () => {
    const alix = await player('Alix')
    const id = (await alix.call('post', '/quests', quest())).quests[0]!.id
    await alix.call('put', `/quests/${id}/check`, { date: '2027-01-01', done: true })
    at('2027-01-22')
    await alix.call('patch', `/quests/${id}`, { perWeek: 7 }, 400)
    const light = await alix.call('patch', `/quests/${id}`, { perWeek: 1 })
    expect(light.season).toMatchObject({ damage: 50, planned: 21 * 50 + 50, tier: 'none' })
    const removed = await alix.call('delete', `/quests/${id}`)
    expect(removed.quests).toEqual([])
    expect(removed.season).toMatchObject({ damage: 50, planned: 21 * 50, tier: 'none' })
  })

  it('additionne les saisies d’un compteur dans la journée', async () => {
    const alix = await player('Alix')
    const id = (
      await alix.call('post', '/quests', quest({ type: 'counter', target: 100, unit: 'pages' }))
    ).quests[0]!.id
    await alix.call('put', `/quests/${id}/check`, { date: '2027-01-01', done: true, amount: 20 })
    const state = await alix.call('put', `/quests/${id}/check`, {
      date: '2027-01-01',
      done: true,
      amount: 10,
    })
    expect(state.quests[0]!.progress).toBe(30)
  })

  it('ne compte qu’un bilan et un bonus après avoir quitté un duo', async () => {
    const alix = await player('Alix')
    const sam = await player('Sam')
    const { code } = (await alix.call('post', '/team/invite')) as unknown as { code: string }
    await sam.call('post', '/team/join', { code })
    const shared = (await alix.call('post', '/quests', quest({ shared: true, type: 'once' })))
      .quests[0]!
    await sam.call('put', `/quests/${shared.id}/check`, { date: '2027-01-01', done: true })
    await sam.call('post', '/team/leave')
    const own = (await sam.call('post', '/quests', quest({ type: 'once' }))).quests[0]!
    await sam.call('put', `/quests/${own.id}/check`, { date: '2027-01-01', done: true })
    at('2027-02-02')
    const later = await sam.state()
    expect(later.history).toHaveLength(1)
    expect(later.history[0]).toMatchObject({ bonus: 300, xp: 400 })
  })

  it('met le jeu en pause', async () => {
    const alix = await player('Alix')
    await alix.call('post', '/quests', quest())
    at('2027-01-20')
    const paused = await alix.call('put', '/vacation', { on: true })
    expect(paused.me.onVacation).toBe(true)
    expect(paused.season.planned).toBe(19 * 50)
    at('2027-01-25')
    const back = await alix.call('put', '/vacation', { on: false })
    expect(back.season.planned).toBe(26 * 50)
  })

  it('fait monter un métier et débloque son objet', async () => {
    const alix = await player('Alix')
    const id = (await alix.call('post', '/quests', quest({ skill: 'scholar' }))).quests[0]!.id
    await alix.call('put', '/equipment', { itemIds: ['scholar-cap'] }, 400)
    let state!: State
    for (let day = 1; day <= 10; day++) {
      const date = `2027-01-${String(day).padStart(2, '0')}`
      at(date)
      state = await alix.call('put', `/quests/${id}/check`, { date, done: true })
    }
    expect(state.me.skills).toMatchObject({ scholar: 500, athlete: 0 })
    expect(state.me.items).toEqual(['library-mouse', 'scholar-cap'])
    expect(state.me.chests).toBe(1)
    const worn = await alix.call('put', '/equipment', { itemIds: ['scholar-cap'] })
    expect(worn.me.equipped).toEqual(['scholar-cap'])
    const undone = await alix.call('put', `/quests/${id}/check`, {
      date: '2027-01-10',
      done: false,
    })
    expect(undone.me.equipped).toEqual([])
  })
})
