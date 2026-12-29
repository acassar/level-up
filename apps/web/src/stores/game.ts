import {
  SKILLS,
  skillLevel,
  type InviteResult,
  type QuestInput,
  type RegisterResult,
  type Rewards,
  type Skill,
  type State,
} from '@levelup/shared'
import { defineStore } from 'pinia'
import { computed, ref } from 'vue'
import { api, ApiError, session } from '@/api'

export interface Hit {
  damage: number
  xp: number
  combo: boolean
  tier: State['season']['tier'] | null
  level: number | null
  /** Ta part est déjà complète : le boss n’avance plus avec ce coup. */
  full: boolean
  skill: { id: Skill; level: number } | null
}

export const useGame = defineStore('game', () => {
  const state = ref<State | null>(null)
  const error = ref('')
  const hit = ref<Hit | null>(null)
  const busy = ref(false)
  /** Numéro de la dernière demande : une réponse en retard n'écrase pas une plus récente. */
  let latest = 0

  const hasSession = () => session.token !== null

  async function run<T>(work: () => Promise<T>): Promise<T | undefined> {
    error.value = ''
    busy.value = true
    try {
      return await work()
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) {
        session.token = null
        state.value = null
        location.assign('/bienvenue')
      }
      error.value = e instanceof Error ? e.message : String(e)
      return undefined
    } finally {
      busy.value = false
    }
  }

  async function send(method: string, url: string, body?: unknown): Promise<boolean> {
    const mine = ++latest
    const next = await run(() => api<State>(method, url, body))
    if (next && mine === latest) state.value = next
    return next !== undefined
  }

  const load = () => send('GET', '/state')

  async function register(name: string, color: string): Promise<boolean> {
    const result = await run(() => api<RegisterResult>('POST', '/players', { name, color }))
    if (!result) return false
    session.token = result.token
    state.value = result.state
    return true
  }

  /** Le lien est vérifié avant de remplacer le compte ouvert sur l'appareil. */
  async function recover(token: string): Promise<boolean> {
    error.value = ''
    try {
      const found = await api<State>('GET', '/state', undefined, token)
      latest += 1
      session.token = token
      state.value = found
      return true
    } catch (e) {
      error.value = e instanceof Error ? e.message : String(e)
      return false
    }
  }

  async function check(id: number, date: string, done: boolean, amount = 1): Promise<void> {
    const before = state.value
    if (!(await send('PUT', `/quests/${id}/check`, { date, done, amount }))) return
    const after = state.value
    if (!done || !before || !after) return
    // Les dégâts de cette quête seulement : ni ceux du binôme, ni une autre saison.
    const dealt = (s: State) =>
      [...s.quests, ...s.yesterdayQuests].find((q) => q.id === id)?.damage ?? 0
    const damage = Math.max(0, dealt(after) - dealt(before))
    const xp = after.me.xp - before.me.xp
    if (damage <= 0 && xp <= 0) return
    hit.value = {
      damage,
      xp,
      combo: isCombo(before, after),
      tier:
        after.season.month === before.season.month && after.season.tier !== before.season.tier
          ? after.season.tier
          : null,
      level: after.me.level > before.me.level ? after.me.level : null,
      skill: skillUp(before, after),
      full: shareOf(before) >= 1 && shareOf(after) >= 1,
    }
  }

  return {
    state,
    error,
    hit,
    busy,
    today: computed(() => state.value?.today ?? ''),
    hasSession,
    load,
    register,
    recover,
    check,
    join: (code: string) => send('POST', '/team/join', { code }),
    leave: () => send('POST', '/team/leave'),
    invite: () => run(() => api<InviteResult>('POST', '/team/invite')),
    setRewards: (rewards: Rewards) => send('PUT', '/season/rewards', rewards),
    addQuest: (quest: QuestInput) => send('POST', '/quests', quest),
    lighten: (id: number, perWeek: number) => send('PATCH', `/quests/${id}`, { perWeek }),
    removeQuest: (id: number) => send('DELETE', `/quests/${id}`),
    openChest: () => send('POST', '/chest/open'),
    pick: (itemId: string) => send('POST', '/chest/pick', { itemId }),
    equip: (itemIds: string[]) => send('PUT', '/equipment', { itemIds }),
    vacation: (on: boolean) => send('PUT', '/vacation', { on }),
  }
})

const shareOf = (s: State) =>
  s.season.shares.find((share) => share.playerId === s.me.id)?.progress ?? 0

function skillUp(before: State, after: State): Hit['skill'] {
  const id = SKILLS.find((s) => skillLevel(after.me.skills[s]) > skillLevel(before.me.skills[s]))
  return id ? { id, level: skillLevel(after.me.skills[id]) } : null
}

/** Un combo vient de tomber quand le fil en compte un de plus. */
function isCombo(before: State, after: State): boolean {
  const combos = (s: State) => s.feed.filter((f) => f.combo).length
  return combos(after) > combos(before)
}
