<script setup lang="ts">
import {
  bossOf,
  TIER_RATIO,
  SKILL_INFO,
  skillLevel,
  SKILLS,
  type InviteResult,
  type SkillXp,
} from '@levelup/shared'
import { computed, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import BossArt from '@/components/BossArt.vue'
import HeroArt from '@/components/HeroArt.vue'
import SideSwitch from '@/components/SideSwitch.vue'
import TierBar from '@/components/TierBar.vue'
import { percent } from '@/format'
import { useGame } from '@/stores/game'

const game = useGame()
const route = useRoute()
const router = useRouter()
const code = ref(typeof route.query.code === 'string' ? route.query.code : '')
const invite = ref<InviteResult | null>(null)
const copied = ref(false)

async function create() {
  invite.value = (await game.invite()) ?? null
}
async function share() {
  if (!invite.value) return
  const url = `${location.origin}/duo?code=${invite.value.code}`
  if (navigator.share) await navigator.share({ title: 'Level up', url }).catch(() => {})
  else {
    await navigator.clipboard.writeText(url)
    copied.value = true
  }
}
async function join() {
  if (await game.join(code.value)) {
    code.value = ''
    await router.replace('/duo')
  }
}
const boss = computed(() => bossOf(game.state?.season.month ?? '2027-01'))
const next = computed(() => {
  const s = game.state?.season
  if (!s || !s.planned) return 'Choisis tes quêtes pour réveiller le boss.'
  const step = (
    [
      ['bronze', TIER_RATIO.bronze],
      ['argent', TIER_RATIO.silver],
      ['or', TIER_RATIO.gold],
    ] as const
  ).find(([, at]) => s.progress < at - 1e-9)
  return step
    ? `encore ${percent(step[1]) - percent(s.progress)} % pour le palier ${step[0]}`
    : 'palier or atteint !'
})

function best(xp: SkillXp) {
  const top = [...SKILLS].sort((a, b) => xp[b] - xp[a])[0]!
  return xp[top] ? `${SKILL_INFO[top].name} ${skillLevel(xp[top])}` : 'aucun métier'
}
function shareOf(id: number) {
  const found = game.state?.season.shares.find((s) => s.playerId === id)
  return found ? percent(found.progress) : null
}
const when = (date: string) => (date === game.today ? 'aujourd’hui' : `le ${Number(date.slice(8))}`)
</script>

<template>
  <main v-if="game.state" class="page">
    <SideSwitch />
    <h1 v-if="game.state.partner">{{ game.state.me.name }} et {{ game.state.partner.name }}</h1>
    <h1 v-else>Ton boss du mois</h1>
    <!-- Sans binôme, l’invitation passe devant : le code reçu doit être sous les yeux. -->
    <section class="card center" :class="{ after: !game.state.partner }" aria-label="Boss du mois">
      <BossArt :name="boss.name" :color="boss.color" />
      <h2>{{ boss.name }}</h2>
      <TierBar :progress="game.state.season.progress" />
      <p class="muted" aria-live="polite">
        {{ percent(game.state.season.progress) }} % · {{ next }}
      </p>
    </section>

    <template v-if="game.state.partner">
      <div class="pair">
        <div v-for="p in [game.state.me, game.state.partner]" :key="p.id" class="card center">
          <HeroArt :color="p.color" :equipped="p.equipped" :label="p.name" />
          <strong>{{ p.name }}</strong>
          <small class="muted">Niveau {{ p.level }} · {{ best(p.skills) }}</small>
          <small v-if="shareOf(p.id) !== null">{{ shareOf(p.id) }} % de sa part</small>
        </div>
      </div>
      <p class="muted">Le boss avance selon la moyenne de vos deux parts.</p>
      <h2>Le fil du mois</h2>
      <p v-if="!game.state.feed.length" class="muted">
        Rien pour l’instant. Qui frappe en premier ?
      </p>
      <ul>
        <li v-for="f in game.state.feed" :key="f.id" class="card">
          <strong>
            {{ f.playerId === game.state.me.id ? 'Toi' : game.state.partner.name }} : {{ f.title }}
          </strong>
          <p class="muted">
            +{{ f.damage }} dégâts · {{ when(f.date) }}<template v-if="f.combo"> · combo</template>
          </p>
        </li>
      </ul>
    </template>

    <template v-else>
      <h2>Jouer à deux</h2>
      <p>Un boss commun, des coffres communs, et un bonus quand vous agissez ensemble.</p>
      <div v-if="invite" class="card center">
        <p class="muted">Ton code d’invitation</p>
        <p class="code">{{ invite.code.slice(0, 3) }}-{{ invite.code.slice(3) }}</p>
        <p class="muted">Valable 7 jours, pour une seule personne.</p>
        <button type="button" class="second" @click="share">
          {{ copied ? 'Lien copié' : 'Partager le lien' }}
        </button>
      </div>
      <button v-else type="button" class="cta" :disabled="game.busy" @click="create">
        Inviter mon binôme
      </button>
      <form class="join" @submit.prevent="join">
        <label class="field">
          Tu as reçu un code ?
          <input v-model="code" required maxlength="12" autocapitalize="characters" />
        </label>
        <button type="submit" class="second" :disabled="game.busy">Rejoindre</button>
      </form>
      <RouterLink to="/coffres">Continuer en solo</RouterLink>
    </template>
  </main>
</template>

<style scoped>
.after {
  order: 1;
}
.pair {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}
.code {
  font-family: 'Baloo 2 Variable', system-ui, sans-serif;
  font-size: 36px;
  letter-spacing: 4px;
}
.join {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
</style>
