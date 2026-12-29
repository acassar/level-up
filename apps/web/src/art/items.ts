/**
 * Dessins des objets. Les tenues sont tracées dans le repère du personnage
 * (100 × 112), les compagnons dans un carré de 64.
 */
export interface Palette {
  bg: string
  card: string
  nav: string
  raised: string
  accent: string
}

export const DEFAULT_PALETTE: Palette = {
  bg: '#16132b',
  card: '#221e3f',
  nav: '#1d1937',
  raised: '#3a3466',
  accent: '#c8f94a',
}

const palette = (bg: string, card: string, raised: string, accent: string): Palette => ({
  bg,
  card,
  nav: card,
  raised,
  accent,
})

export const THEMES: Record<string, Palette> = {
  aurora: palette('#0f1d2e', '#173049', '#27506b', '#8ff5c8'),
  lagoon: palette('#06242b', '#0d3a43', '#155663', '#6ff2e8'),
  'midnight-forest': palette('#0e1f17', '#173226', '#27503c', '#b9ef7a'),
  'pink-desert': palette('#2a1622', '#3f2234', '#62364f', '#ffb3c7'),
  volcano: palette('#220f10', '#37191a', '#5a2a28', '#ffb347'),
  'ice-floe': palette('#122236', '#1c3452', '#2f5079', '#bfeaff'),
  funfair: palette('#23103a', '#351a56', '#542c86', '#ffe14d'),
  'deep-sea': palette('#061433', '#0d2150', '#17367d', '#5ee0ff'),
  'milky-way': palette('#0b0b1c', '#181833', '#2d2d5c', '#e6ddff'),
}

export interface Outfit {
  svg: string
  /** Derrière le corps. */
  behind?: boolean
  /** Cadrage de la vignette. */
  view: string
}

const HEAD = '20 0 60 60'
const BODY = '15 45 70 70'

export const OUTFITS: Record<string, Outfit> = {
  'champion-band': {
    view: HEAD,
    svg: '<rect x="27" y="27" width="46" height="8" rx="4" fill="#ff5d73"/><path d="M72 30l12-4-6 8 9 5-15-2z" fill="#ff5d73"/>',
  },
  'winged-sneakers': {
    view: '14 80 72 40',
    svg: '<g fill="#fff"><path d="M33 100h12v11H27q0-6 6-6z"/><path d="M55 100h12v5q6 0 6 6H55z"/><path d="M29 104q-14 0-12-10 8 0 14 6zM71 104q14 0 12-10-8 0-14 6z"/></g>',
  },
  'scholar-cap': {
    view: HEAD,
    svg: '<path d="M22 20L50 8l28 12-28 12z" fill="#2d2a6e"/><path d="M36 26v9q14 7 28 0v-9L50 32z" fill="#2d2a6e"/><path d="M72 22v16" stroke="#ffd166" stroke-width="3"/><circle cx="72" cy="39" r="3" fill="#ffd166"/>',
  },
  grimoire: {
    view: BODY,
    svg: '<rect x="62" y="72" width="22" height="28" rx="3" fill="#8d4fd1"/><path d="M66 72v28" stroke="#ffd166" stroke-width="2"/><circle cx="75" cy="86" r="4" fill="#ffd166"/>',
  },
  'calm-beads': {
    view: BODY,
    svg: '<g fill="#7ac29a"><circle cx="35" cy="66" r="3.5"/><circle cx="41" cy="72" r="3.5"/><circle cx="50" cy="75" r="4.5"/><circle cx="59" cy="72" r="3.5"/><circle cx="65" cy="66" r="3.5"/></g>',
  },
  'star-cape': {
    view: BODY,
    behind: true,
    svg: '<path d="M32 58L12 108h76L68 58z" fill="#3b2f7a"/><g fill="#ffd166"><circle cx="24" cy="98" r="2.5"/><circle cx="76" cy="90" r="2"/><circle cx="21" cy="84" r="1.5"/><circle cx="80" cy="102" r="2.5"/></g>',
  },
  apron: {
    view: BODY,
    svg: '<path d="M39 64h22v12h7v26H32V76h7z" fill="#c79a64"/><rect x="42" y="84" width="16" height="10" rx="2" fill="#8d6a40"/>',
  },
  hammer: {
    view: BODY,
    svg: '<path d="M74 70v32" stroke="#a5683a" stroke-width="6" stroke-linecap="round"/><rect x="62" y="64" width="24" height="12" rx="3" fill="#9aa7c7"/>',
  },
  beret: {
    view: HEAD,
    svg: '<ellipse cx="46" cy="22" rx="28" ry="11" fill="#ef5b6b"/><path d="M46 12l3-8" stroke="#ef5b6b" stroke-width="4" stroke-linecap="round"/>',
  },
  'paint-palette': {
    view: BODY,
    svg: '<ellipse cx="73" cy="84" rx="15" ry="12" fill="#d9c9a3"/><circle cx="68" cy="80" r="3" fill="#ff5d73"/><circle cx="76" cy="78" r="3" fill="#6cc8ff"/><circle cx="81" cy="85" r="3" fill="#c8f94a"/><circle cx="68" cy="89" r="3" fill="#8d4fd1"/>',
  },
  'heart-badge': {
    view: BODY,
    svg: '<path d="M50 88l-10-10q-5-9 4-10 4 0 6 4 2-4 6-4 9 1 4 10z" fill="#ff5d73" stroke="#fff" stroke-width="2"/>',
  },
  'explorer-hat': {
    view: HEAD,
    svg: '<path d="M30 28Q50-6 70 28z" fill="#ffd166"/><rect x="22" y="26" width="56" height="7" rx="3.5" fill="#e0a93f"/>',
  },
  'green-cape': {
    view: BODY,
    behind: true,
    svg: '<path d="M32 58L14 108h72L68 58z" fill="#7ccf4a"/>',
  },
  'tilted-crown': {
    view: HEAD,
    svg: '<path d="M34 24l-3-20 12 9 9-13 7 14 13-5-7 21z" fill="#ffd166" stroke="#c9921d" stroke-width="2" transform="rotate(8 50 18)"/>',
  },
  'round-glasses': {
    view: HEAD,
    svg: '<g fill="none" stroke="#2d2a6e" stroke-width="2.5"><circle cx="41" cy="44" r="7.5"/><circle cx="59" cy="44" r="7.5"/><path d="M48.5 43h3"/></g>',
  },
  'long-scarf': {
    view: BODY,
    svg: '<g fill="#ef5b6b"><rect x="30" y="60" width="40" height="10" rx="5"/><path d="M58 66h11l5 40H62z"/></g><path d="M62 80h9M63 92h9" stroke="#fff" stroke-width="3"/>',
  },
  'league-boots': {
    view: '20 80 60 40',
    svg: '<g fill="#a5683a"><path d="M33 96h12v15H27q0-7 6-8z"/><path d="M55 96h12v7q6 1 6 8H55z"/></g>',
  },
  'antenna-helmet': {
    view: HEAD,
    svg: '<path d="M27 36a23 23 0 0146 0z" fill="#9aa7c7"/><path d="M38 18L30 3M62 18l8-15" stroke="#9aa7c7" stroke-width="3"/><circle cx="30" cy="3" r="3.5" fill="#ff5d73"/><circle cx="70" cy="3" r="3.5" fill="#6cc8ff"/>',
  },
  'sandwich-bag': {
    view: BODY,
    behind: true,
    svg: '<g><rect x="16" y="58" width="68" height="12" rx="6" fill="#e8b96a"/><rect x="16" y="70" width="68" height="6" fill="#7ccf4a"/><rect x="16" y="76" width="68" height="6" fill="#ef5b6b"/><rect x="16" y="82" width="68" height="12" rx="6" fill="#e8b96a"/></g>',
  },
  'pompom-beanie': {
    view: HEAD,
    svg: '<path d="M29 33q0-24 21-24t21 24z" fill="#4f8ef7"/><rect x="28" y="29" width="44" height="8" rx="4" fill="#fff"/><circle cx="50" cy="8" r="9" fill="#fff"/>',
  },
  'cardboard-armor': {
    view: BODY,
    svg: '<rect x="31" y="66" width="38" height="30" rx="3" fill="#c79a64"/><path d="M31 76h38M50 66v30" stroke="#8d6a40" stroke-width="2"/><rect x="44" y="71" width="12" height="7" fill="#d9c9a3"/>',
  },
  'garden-gloves': {
    view: BODY,
    svg: '<g fill="#ffd166" stroke="#c9921d" stroke-width="1.5"><circle cx="28" cy="82" r="8"/><circle cx="72" cy="82" r="8"/></g>',
  },
  'sunday-mask': {
    view: HEAD,
    svg: '<path d="M30 40q20-9 40 0-2 12-12 11l-8-4-8 4q-10 1-12-11z" fill="#2d2a6e"/><circle cx="42" cy="44" r="3.5" fill="#fff"/><circle cx="58" cy="44" r="3.5" fill="#fff"/>',
  },
}

const eyes = (x1: number, x2: number, y: number) =>
  `<circle cx="${x1}" cy="${y}" r="3.5" fill="#16132b"/><circle cx="${x2}" cy="${y}" r="3.5" fill="#16132b"/>`

export const COMPANIONS: Record<string, string> = {
  'sprint-hare':
    '<g fill="#e8b96a"><ellipse cx="24" cy="14" rx="6" ry="14"/><ellipse cx="40" cy="14" rx="6" ry="14"/><circle cx="32" cy="40" r="19"/></g><circle cx="25" cy="37" r="3" fill="#16132b"/><circle cx="39" cy="37" r="3" fill="#16132b"/><circle cx="32" cy="47" r="3" fill="#ff5d73"/>',
  'library-mouse':
    '<g fill="#b9b6d6"><circle cx="17" cy="20" r="11"/><circle cx="47" cy="20" r="11"/><ellipse cx="32" cy="40" rx="19" ry="18"/></g><circle cx="25" cy="37" r="3" fill="#16132b"/><circle cx="39" cy="37" r="3" fill="#16132b"/><circle cx="32" cy="48" r="3" fill="#ff5d73"/><rect x="20" y="52" width="24" height="8" rx="2" fill="#6cc8ff"/>',
  'zen-sloth':
    '<circle cx="32" cy="34" r="24" fill="#a9855c"/><ellipse cx="32" cy="37" rx="18" ry="15" fill="#f0ddba"/><path d="M18 33l10 3M46 33l-10 3" stroke="#6b4b2c" stroke-width="7" stroke-linecap="round"/><path d="M22 34q3 3 6 0M36 34q3 3 6 0" fill="none" stroke="#16132b" stroke-width="2.5"/><path d="M27 45q5 4 10 0" fill="none" stroke="#16132b" stroke-width="2.5"/>',
  'workshop-beaver':
    '<g fill="#a5683a"><circle cx="17" cy="18" r="7"/><circle cx="47" cy="18" r="7"/><circle cx="32" cy="35" r="21"/></g><circle cx="24" cy="31" r="3" fill="#16132b"/><circle cx="40" cy="31" r="3" fill="#16132b"/><ellipse cx="32" cy="41" rx="6" ry="4" fill="#16132b"/><path d="M27 46h10v10H27zM32 46v10" fill="#fff" stroke="#8d6a40" stroke-width="1"/>',
  chameleon:
    '<path d="M10 44q0-30 28-28 18 2 18 18l-10 4q-2 14-22 14-10 0-14-8z" fill="#7ccf4a"/><circle cx="40" cy="27" r="8" fill="#ffd166"/><circle cx="41" cy="27" r="3" fill="#16132b"/><path d="M14 50q-10 2-8-8 6-4 7 2" fill="none" stroke="#7ccf4a" stroke-width="5" stroke-linecap="round"/><circle cx="24" cy="30" r="4" fill="#f2739a"/><circle cx="22" cy="42" r="3" fill="#6cc8ff"/>',
  'loyal-puppy':
    '<circle cx="32" cy="35" r="20" fill="#f0ddba"/><g fill="#a5683a"><ellipse cx="13" cy="30" rx="7" ry="15"/><ellipse cx="51" cy="30" rx="7" ry="15"/></g><circle cx="25" cy="32" r="3" fill="#16132b"/><circle cx="39" cy="32" r="3" fill="#16132b"/><ellipse cx="32" cy="41" rx="5" ry="4" fill="#16132b"/><path d="M29 49q3 8 6 0z" fill="#ff5d73"/>',
  'messenger-dove':
    '<path d="M12 36q8 18 30 12l12 6-4-16q6-4 4-12l8-4-10-4q-10-6-14 6-8-16-24-14 2 14 14 18z" fill="#fff"/><circle cx="48" cy="20" r="2.5" fill="#16132b"/><rect x="24" y="38" width="12" height="9" rx="1" fill="#ffd166"/>',
  'pocket-fox': `<path d="M10 10l14 10h16L54 10l-4 28-18 18-18-18z" fill="#ff8a65"/>${eyes(24, 40, 32)}<circle cx="32" cy="46" r="4" fill="#16132b"/>`,
  'night-owl': `<path d="M12 8l10 8h20l10-8v34q0 16-20 16T12 42z" fill="#a9805b"/><circle cx="23" cy="28" r="10" fill="#fff"/><circle cx="41" cy="28" r="10" fill="#fff"/>${eyes(23, 41, 29)}<path d="M27 38h10l-5 8z" fill="#ffd166"/>`,
  'rushed-snail': `<path d="M6 52h50q4-14-4-22l-8 14z" fill="#ffd9a0"/><circle cx="26" cy="34" r="18" fill="#e58bd0"/><path d="M26 34a5 5 0 115 5 11 11 0 11-12-12" fill="none" stroke="#8a3f7a" stroke-width="3"/><path d="M50 32V20M58 34l3-12" stroke="#ffd9a0" stroke-width="3"/>${eyes(50, 61, 19)}`,
  'coach-frog': `<ellipse cx="32" cy="42" rx="24" ry="17" fill="#6fcf6f"/><circle cx="19" cy="22" r="10" fill="#6fcf6f"/><circle cx="45" cy="22" r="10" fill="#6fcf6f"/>${eyes(19, 45, 22)}<path d="M20 44q12 9 24 0" fill="none" stroke="#16132b" stroke-width="3"/><rect x="10" y="29" width="44" height="6" fill="#ef5b6b"/>`,
  'nap-cat': `<path d="M12 26l2-16 12 8h12l12-8 2 16v20q-20 16-40 0z" fill="#b9b3d9"/><path d="M19 33q5 4 10 0M35 33q5 4 10 0M27 44q5 3 10 0" fill="none" stroke="#16132b" stroke-width="3" stroke-linecap="round"/>`,
  'busy-octopus': `<path d="M12 36a20 22 0 0140 0l6 20-9-7-5 11-6-10-6 12-6-12-6 10-5-11-9 7z" fill="#f2739a"/>${eyes(25, 39, 32)}`,
  'teapot-dragon': `<path d="M8 34q-6-2-4-14l12 10zM48 28q14-2 10 14t-14 10" fill="#5fd0c5"/><ellipse cx="30" cy="40" rx="22" ry="18" fill="#5fd0c5"/><path d="M20 22l4-12 6 10 6-10 4 12z" fill="#ffd166"/>${eyes(23, 37, 36)}<path d="M24 48h12" stroke="#16132b" stroke-width="3"/>`,
  'bedside-firefly': `<circle cx="32" cy="42" r="18" fill="#ffe14d" opacity=".3"/><ellipse cx="20" cy="24" rx="12" ry="7" fill="#bfeaff"/><ellipse cx="44" cy="24" rx="12" ry="7" fill="#bfeaff"/><ellipse cx="32" cy="38" rx="11" ry="15" fill="#4a4478"/><circle cx="32" cy="46" r="8" fill="#ffe14d"/><circle cx="28" cy="31" r="2.5" fill="#fff"/><circle cx="36" cy="31" r="2.5" fill="#fff"/>`,
  'loyal-pebble': `<path d="M8 46q0-26 24-28t26 22q0 14-26 14T8 46z" fill="#9aa1ab"/>${eyes(25, 41, 36)}<path d="M28 45q5 4 10 0" fill="none" stroke="#16132b" stroke-width="3"/>`,
}
