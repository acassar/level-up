/** Contenu du jeu : objets des malles, boss du mois et idées de quêtes. */
import type { Difficulty, QuestType } from './rules.js'

export type ItemKind = 'outfit' | 'companion' | 'theme'
export type Slot =
  'head' | 'face' | 'neck' | 'back' | 'body' | 'hands' | 'feet' | 'companion' | 'theme'

export interface Item {
  id: string
  name: string
  kind: ItemKind
  /** Un seul objet porté par emplacement. */
  slot: Slot
}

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

export const itemById = (id: string): Item | undefined => ITEMS.find((item) => item.id === id)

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
  category: 'Forme' | 'Esprit' | 'Maison' | 'Duo'
  type: QuestType
  difficulty: Difficulty
  perWeek: number
  target: number
  unit: string
  shared: boolean
}

const idea = (
  category: QuestIdea['category'],
  title: string,
  difficulty: Difficulty,
  perWeek: number,
  extra: Partial<QuestIdea> = {},
): QuestIdea => ({
  category,
  title,
  difficulty,
  perWeek,
  type: 'repeat',
  target: 1,
  unit: '',
  shared: category === 'Duo',
  ...extra,
})

export const QUEST_IDEAS: readonly QuestIdea[] = [
  idea('Forme', 'Marcher 30 minutes', 'medium', 3),
  idea('Forme', 'Courir un 5 km', 'hard', 1, { type: 'once' }),
  idea('Forme', 'Se coucher avant 23 h', 'medium', 5),
  idea('Forme', "Boire 1,5 L d'eau", 'easy', 7),
  idea('Forme', 'Étirements', 'easy', 2),
  idea('Esprit', 'Lire 200 pages', 'medium', 1, { type: 'counter', target: 200, unit: 'pages' }),
  idea('Esprit', 'Méditer 10 minutes', 'easy', 4),
  idea('Esprit', 'Une soirée sans écran', 'medium', 1),
  idea('Maison', 'Ranger 15 minutes', 'easy', 3),
  idea('Maison', 'Trier un placard', 'hard', 1, { type: 'once' }),
  idea('Duo', 'Cuisiner ensemble', 'hard', 1),
  idea('Duo', 'Balade à deux', 'medium', 1),
  idea('Duo', 'Une sortie inédite', 'hard', 1, { type: 'once' }),
]
