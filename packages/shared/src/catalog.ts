/** Contenu du jeu : objets des malles, boss du mois et idées de quêtes. */
import type { Difficulty, QuestType } from './rules.js'
import { skillLevel } from './levels.js'
import { SKILL_ITEM_LEVELS, SKILLS, type Skill, type SkillXp } from './skills.js'

export type ItemKind = 'outfit' | 'companion' | 'theme'
export type Slot =
  'head' | 'face' | 'neck' | 'back' | 'body' | 'hands' | 'feet' | 'companion' | 'theme'

export interface Item {
  id: string
  name: string
  kind: ItemKind
  /** Un seul objet porté par emplacement. */
  slot: Slot
  /** Version d'un autre objet, dans une autre matière. */
  variant?: Variant
}

export type Variant = 'gold' | 'star'

const VARIANT_LABEL: Record<Variant, string> = { gold: 'or', star: 'étoile' }

const variantOf = (item: Item, variant: Variant): Item => ({
  ...item,
  id: `${item.id}~${variant}`,
  name: `${item.name} · ${VARIANT_LABEL[variant]}`,
  variant,
})

/** L'objet d'origine d'une version or ou étoile. */
export const baseId = (id: string): string => id.split('~')[0]!

const outfit = (id: string, name: string, slot: Slot): Item => ({ id, name, kind: 'outfit', slot })
const companion = (id: string, name: string): Item => ({
  id,
  name,
  kind: 'companion',
  slot: 'companion',
})
const theme = (id: string, name: string): Item => ({ id, name, kind: 'theme', slot: 'theme' })

export const ITEMS: readonly Item[] = [
  outfit('explorer-hat', "Chapeau d'explorateur", 'head'),
  outfit('green-cape', 'Cape verte', 'back'),
  outfit('tilted-crown', 'Couronne de travers', 'head'),
  outfit('round-glasses', 'Lunettes rondes', 'face'),
  outfit('long-scarf', 'Écharpe interminable', 'neck'),
  outfit('league-boots', 'Bottes de sept lieues', 'feet'),
  outfit('antenna-helmet', 'Casque à antennes', 'head'),
  outfit('sandwich-bag', 'Sac à dos sandwich', 'back'),
  outfit('pompom-beanie', 'Bonnet à pompon géant', 'head'),
  outfit('cardboard-armor', 'Armure en carton', 'body'),
  outfit('garden-gloves', 'Gants de jardinier', 'hands'),
  outfit('sunday-mask', 'Masque de héros du dimanche', 'face'),
  companion('pocket-fox', 'Renard de poche'),
  companion('night-owl', 'Hibou couche-tard'),
  companion('rushed-snail', 'Escargot pressé'),
  companion('coach-frog', 'Grenouille coach'),
  companion('nap-cat', 'Chat de sieste'),
  companion('busy-octopus', 'Poulpe multitâche'),
  companion('teapot-dragon', 'Dragon de théière'),
  companion('bedside-firefly', 'Luciole de chevet'),
  companion('loyal-pebble', 'Caillou fidèle'),
  theme('aurora', 'Aurore'),
  theme('lagoon', 'Lagon'),
  theme('midnight-forest', 'Forêt de minuit'),
  theme('pink-desert', 'Désert rose'),
  theme('volcano', 'Volcan'),
  theme('ice-floe', 'Banquise'),
  theme('funfair', 'Fête foraine'),
  theme('deep-sea', 'Fond des mers'),
  theme('milky-way', 'Voie lactée'),
]

/** Familiers et objets de métier : ils se méritent à un niveau précis, jamais dans les malles. */
const BASE_SKILL_ITEMS: Record<Skill, readonly [Item, Item, Item]> = {
  athlete: [
    companion('sprint-hare', 'Lièvre de sprint'),
    outfit('champion-band', 'Bandeau de champion', 'head'),
    outfit('winged-sneakers', 'Baskets ailées', 'feet'),
  ],
  scholar: [
    companion('library-mouse', 'Souris de bibliothèque'),
    outfit('scholar-cap', 'Toque d’érudit', 'head'),
    outfit('grimoire', 'Grimoire', 'hands'),
  ],
  sage: [
    companion('zen-sloth', 'Paresseux zen'),
    outfit('calm-beads', 'Collier du calme', 'neck'),
    outfit('star-cape', 'Cape étoilée', 'back'),
  ],
  artisan: [
    companion('workshop-beaver', 'Castor bricoleur'),
    outfit('apron', 'Tablier d’atelier', 'body'),
    outfit('hammer', 'Marteau fétiche', 'hands'),
  ],
  artist: [
    companion('chameleon', 'Caméléon peintre'),
    outfit('beret', 'Béret', 'head'),
    outfit('paint-palette', 'Palette', 'hands'),
  ],
  friend: [
    companion('loyal-puppy', 'Chiot fidèle'),
    outfit('heart-badge', 'Écusson du cœur', 'body'),
    companion('messenger-dove', 'Colombe messagère'),
  ],
}

/** Ce que chaque métier débloque, dans l'ordre de SKILL_ITEM_LEVELS. */
export const SKILL_ITEMS = Object.fromEntries(
  SKILLS.map((skill) => [
    skill,
    [...BASE_SKILL_ITEMS[skill], ...BASE_SKILL_ITEMS[skill].map((i) => variantOf(i, 'gold'))],
  ]),
) as unknown as Record<Skill, readonly Item[]>

// Un thème est une palette : il n'a pas de version or ou étoile.
const wearable = ITEMS.filter((item) => item.kind !== 'theme')

/** Les malles : les objets d'origine, puis leurs versions or, puis étoile. */
export const CHEST_ROUNDS: readonly (readonly Item[])[] = [
  ITEMS,
  wearable.map((i) => variantOf(i, 'gold')),
  wearable.map((i) => variantOf(i, 'star')),
]
export const CHEST_ITEMS = CHEST_ROUNDS.reduce((sum, round) => sum + round.length, 0)

/** La prochaine malle pioche dans le premier tour pas encore complet. */
export const chestPool = (owned: readonly string[]): string[] =>
  CHEST_ROUNDS.map((round) => round.map((i) => i.id).filter((id) => !owned.includes(id))).find(
    (left) => left.length,
  ) ?? []

export const ALL_ITEMS: readonly Item[] = [
  ...CHEST_ROUNDS.flat(),
  ...SKILLS.flatMap((s) => SKILL_ITEMS[s]),
]

export const skillItems = (xp: SkillXp): string[] =>
  SKILLS.flatMap((skill) =>
    SKILL_ITEMS[skill]
      .filter((_, i) => skillLevel(xp[skill]) >= SKILL_ITEM_LEVELS[i]!)
      .map((item) => item.id),
  )

export const itemById = (id: string): Item | undefined => ALL_ITEMS.find((item) => item.id === id)

export interface Boss {
  name: string
  color: string
}

/** Un boss par mois, de janvier à décembre. */
export const BOSSES: readonly Boss[] = [
  { name: 'Le Grand Flemmard', color: '#9b7bff' },
  { name: 'La Brume Grise', color: '#8fa3c8' },
  { name: 'Le Roi Plus-Tard', color: '#e58bd0' },
  { name: 'La Gloutonne', color: '#ff9f68' },
  { name: 'Le Scrolleur', color: '#5fd0c5' },
  { name: 'Madame Excuse', color: '#f2739a' },
  { name: 'Le Ramollo', color: '#ffc75f' },
  { name: 'La Couette Vorace', color: '#7fb4ff' },
  { name: 'Le Bazar', color: '#b6d36a' },
  { name: 'La Trouille', color: '#a58ad6' },
  { name: 'Le Grognon', color: '#7ac29a' },
  { name: 'Le Givré', color: '#9fdcf5' },
]

export const bossOf = (month: string): Boss =>
  BOSSES[(Number(month.slice(5, 7)) - 1) % BOSSES.length] as Boss

export interface QuestIdea {
  title: string
  skill: Skill
  type: QuestType
  difficulty: Difficulty
  perWeek: number
  target: number
  unit: string
  shared: boolean
}

const idea = (
  skill: Skill,
  title: string,
  difficulty: Difficulty,
  perWeek: number,
  extra: Partial<QuestIdea> = {},
): QuestIdea => ({
  skill,
  title,
  difficulty,
  perWeek,
  type: 'repeat',
  target: 1,
  unit: '',
  shared: false,
  ...extra,
})

const once = { type: 'once' } as const
const shared = { shared: true } as const

export const QUEST_IDEAS: readonly QuestIdea[] = [
  idea('athlete', 'Marcher 30 minutes', 'medium', 3),
  idea('athlete', 'Courir un 5 km', 'hard', 1, once),
  idea('athlete', 'Étirements', 'easy', 2),
  idea('athlete', 'Balade à deux', 'medium', 1, shared),
  idea('scholar', 'Lire 200 pages', 'medium', 1, { type: 'counter', target: 200, unit: 'pages' }),
  idea('scholar', 'Apprendre une langue 10 minutes', 'easy', 4),
  idea('scholar', 'Regarder un documentaire', 'easy', 1),
  idea('sage', 'Se coucher avant 23 h', 'medium', 5),
  idea('sage', 'Méditer 10 minutes', 'easy', 4),
  idea('sage', 'Une soirée sans écran', 'medium', 1),
  idea('sage', "Boire 1,5 L d'eau", 'easy', 7),
  idea('artisan', 'Ranger 15 minutes', 'easy', 3),
  idea('artisan', 'Trier un placard', 'hard', 1, once),
  idea('artisan', 'Cuisiner ensemble', 'hard', 1, shared),
  idea('artist', 'Dessiner 20 minutes', 'medium', 2),
  idea('artist', 'Jouer de la musique', 'medium', 2),
  idea('artist', 'Écrire une page', 'easy', 2),
  idea('friend', 'Appeler un proche', 'easy', 1),
  idea('friend', 'Voir des amis', 'medium', 1),
  idea('friend', 'Une sortie inédite', 'hard', 1, { ...once, ...shared }),
]
