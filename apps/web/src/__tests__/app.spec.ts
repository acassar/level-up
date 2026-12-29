import type { State } from '@levelup/shared'
import { flushPromises, mount } from '@vue/test-utils'
import { createPinia } from 'pinia'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { createMemoryHistory } from 'vue-router'
import App from '../App.vue'
import { frequency, monthName, weekOf } from '../format'
import { createAppRouter } from '../router'

const state: State = {
  today: '2027-01-13',
  me: {
    id: 1,
    name: 'Alix',
    color: '#ff8a65',
    equipped: ['explorer-hat'],
    token: 't'.repeat(32),
    xp: 240,
    level: 1,
    skills: { athlete: 240, scholar: 0, sage: 0, artisan: 0, artist: 0, friend: 0 },
    items: ['explorer-hat'],
    chests: 0,
    offer: null,
    streak: { current: 6, best: 6, jokersLeft: 2, jokerDays: [] },
    onVacation: false,
  },
  partner: null,
  season: {
    month: '2027-01',
    planned: 1000,
    damage: 320,
    progress: 0.32,
    shares: [{ playerId: 1, progress: 0.32 }],
    tier: 'none',
    rewards: { bronze: '', silver: '', gold: '' },
  },
  quests: [
    {
      id: 7,
      title: 'Marcher 30 minutes',
      type: 'repeat',
      difficulty: 'medium',
      skill: 'athlete',
      perWeek: 3,
      target: 1,
      unit: '',
      ownerId: 1,
      secret: false,
      startDate: '2027-01-01',
      myDates: [],
      partnerDates: [],
      progress: 0,
      expected: 13,
      damage: 0,
    },
  ],
  yesterdayQuests: [],
  feed: [],
  history: [],
}

afterEach(() => {
  localStorage.clear()
  vi.unstubAllGlobals()
})

async function open(path: string) {
  const router = createAppRouter(createMemoryHistory())
  await router.push(path)
  const wrapper = mount(App, { global: { plugins: [createPinia(), router] } })
  await flushPromises()
  // Les écrans sont chargés à la demande.
  await vi.dynamicImportSettled()
  await flushPromises()
  return { wrapper, router }
}

describe('app', () => {
  it('envoie à l’accueil sans compte', async () => {
    const { router, wrapper } = await open('/perso')
    expect(router.currentRoute.value.path).toBe('/bienvenue')
    expect(wrapper.text()).toContain('Créer mon perso')
  })

  it('montre le boss et coche une quête', async () => {
    localStorage.setItem('levelup.token', state.me.token)
    const after = {
      ...state,
      season: { ...state.season, damage: 345, progress: 0.345 },
      quests: [{ ...state.quests[0]!, myDates: [state.today], damage: 25 }],
    }
    const fetch = vi.fn<(url: string) => Promise<Response>>((url) =>
      Promise.resolve(Response.json(url.endsWith('/check') ? after : state)),
    )
    vi.stubGlobal('fetch', fetch)
    const { wrapper } = await open('/')
    // Solo : mon perso et la prochaine récompense d'abord.
    expect(wrapper.text()).toContain('Bandeau de champion') // le Lièvre est déjà là
    expect(wrapper.text()).toContain('encore 260 XP en Athlète')

    await wrapper.get('button[aria-label="Marcher 30 minutes : à faire"]').trigger('click')
    await flushPromises()
    expect(wrapper.get('[role="dialog"]').text()).toContain('+25 dégâts')
  })

  it('montre le boss côté Duo', async () => {
    localStorage.setItem('levelup.token', state.me.token)
    vi.stubGlobal('fetch', () => Promise.resolve(Response.json(state)))
    const { wrapper } = await open('/duo')
    expect(wrapper.text()).toContain('Le Grand Flemmard')
    expect(wrapper.text()).toContain('encore 18 % pour le palier bronze')
  })
})

describe('textes', () => {
  it('dit les mois, les fréquences et les semaines', () => {
    expect(monthName('2027-02')).toBe('Février')
    expect(frequency({ type: 'repeat', perWeek: 7, target: 1, unit: '' })).toBe('Chaque jour')
    expect(weekOf('2027-01-13')).toEqual([11, 12, 13, 14, 15, 16, 17].map((d) => `2027-01-${d}`))
  })
})
