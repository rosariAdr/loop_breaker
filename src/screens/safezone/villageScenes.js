const ROOT = '/villages/greywatch'

export function villageHour(tick = 0) {
  return ((tick % 24) + 24) % 24
}

export function getVillageLighting(tick) {
  const hour = villageHour(tick)
  if (hour < 6 || hour >= 21) return 'night'
  if (hour < 14) return 'day'
  if (hour < 18) return 'afternoon'
  return 'dusk'
}

// Coordonnées des pieds des sprites, dans le fond 1536 × 1024.
export const GREYWATCH_SCENE = {
  id: 'greywatch',
  name: 'Greywatch',
  label: 'Greywatch village',
  backgroundAlt: 'Greywatch countryside and watchtower',
  root: ROOT,
  buildings: {
    inn: { x: 34, y: 43, width: 18 },
    church: { x: 70, y: 44, width: 16 },
    merchant: { x: 87, y: 62, width: 15 },
    alchemy: { x: 68, y: 79, width: 16 },
    blacksmith: { x: 12, y: 65, width: 17 },
    master_smith: { x: 30, y: 81, width: 15 },
  },
  decorations: [
    {
      id: 'well',
      src: `${ROOT}/well.png`,
      alt: 'Village well',
      x: 50,
      y: 61,
      width: 12,
      bottomInset: 5.18,
    },
    {
      id: 'cart',
      src: `${ROOT}/cart.png`,
      alt: 'Wooden cart',
      x: 58,
      y: 66,
      width: 10,
      bottomInset: 13.4,
    },
    {
      id: 'cottage-west',
      src: `${ROOT}/cottage.png`,
      alt: 'Village cottage',
      x: 18,
      y: 65,
      width: 15,
      bottomInset: 8.21,
      replacedBy: 'blacksmith',
    },
    {
      id: 'cottage-south',
      src: `${ROOT}/cottage.png`,
      alt: 'Village cottage',
      x: 30,
      y: 80,
      width: 14,
      bottomInset: 8.21,
      replacedBy: 'master_smith',
    },
  ],
  npcs: [
    {
      id: 'elder-moira',
      src: `${ROOT}/npcs/elder-moira.png`,
      alt: 'Elder Moira — Elder of Greywatch Village',
      x: 41,
      y: 72,
      width: 6,
    },
    {
      id: 'woodcutter',
      src: `${ROOT}/npcs/woodcutter.png`,
      alt: 'Village woodcutter',
      x: 21,
      y: 74,
      width: 6,
    },
    {
      id: 'children',
      src: `${ROOT}/npcs/children.png`,
      alt: 'Children playing with a wooden hoop',
      x: 54,
      y: 73,
      width: 5.5,
      hours: { from: 8, to: 18 },
    },
  ],
  exits: [
    { id: 'south', x: 49, y: 92, label: 'Leave Greywatch through the south gate' },
    { id: 'east', x: 90, y: 40, label: 'Leave Greywatch through the east gate' },
  ],
  hero: { x: '44%', y: '60%' },
}

export function isVillageNpcVisible(npc, tick) {
  if (!npc.hours) return true
  const hour = villageHour(tick)
  return hour >= npc.hours.from && hour < npc.hours.to
}

// Localités actives uniquement : les plans de Map 2 restent sur leur repli parchemin.
export const VILLAGE_SCENES = {
  greywatch: GREYWATCH_SCENE,
  millhaven: {
    id: 'millhaven',
    name: 'Millhaven',
    label: 'Millhaven village',
    backgroundAlt: 'Millhaven mill and caravan square',
    root: '/villages/millhaven',
    buildings: {
      inn: { x: 30, y: 44, width: 18 },
      church: { x: 70, y: 44, width: 16 },
      merchant: { x: 89, y: 62, width: 15 },
      alchemy: { x: 70, y: 80, width: 16 },
      blacksmith: { x: 12, y: 56, width: 15 },
      knight_trainer: { x: 22, y: 83, width: 13 },
      master_smith: { x: 37, y: 77, width: 14 },
    },
    decorations: [
      {
        id: 'well',
        src: `${ROOT}/well.png`,
        alt: 'Village well',
        x: 50,
        y: 61,
        width: 12,
        bottomInset: 5.18,
      },
      {
        id: 'cart',
        src: `${ROOT}/cart.png`,
        alt: 'Wooden cart',
        x: 61,
        y: 73,
        width: 7,
        bottomInset: 13.4,
      },
    ],
    npcs: [{ ...GREYWATCH_SCENE.npcs.find((npc) => npc.id === 'children'), x: 55, y: 72 }],
    exits: [
      { id: 'south', x: 49, y: 92 },
      { id: 'east', x: 90, y: 40 },
    ],
    hero: { x: '43%', y: '49%' },
  },
  ironhaven: {
    id: 'ironhaven',
    name: 'Ironhaven',
    label: 'Ironhaven city',
    backgroundAlt: 'Ironhaven fortified city courtyard',
    root: '/villages/ironhaven',
    buildings: {
      inn: { x: 22, y: 48, width: 16 },
      church: { x: 70, y: 50, width: 14 },
      guild: { x: 50, y: 43, width: 18 },
      merchant: { x: 90, y: 76, width: 13 },
      academy: { x: 72, y: 83, width: 15 },
      alchemy: { x: 30, y: 79, width: 14 },
      blacksmith: { x: 11, y: 81, width: 16 },
    },
    decorations: [
      {
        id: 'well',
        src: `${ROOT}/well.png`,
        alt: 'Village well',
        x: 50,
        y: 62,
        width: 10,
        bottomInset: 5.18,
      },
    ],
    npcs: [],
    exits: [
      { id: 'south', x: 49, y: 92 },
      { id: 'east', x: 82, y: 30 },
    ],
    hero: { x: '42%', y: '63%' },
  },
}
