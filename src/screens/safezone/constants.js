// Positions (%) des bâtiments autour de la place du village
export const BLD_POS = {
  inn: { x: 28, y: 30 },
  church: { x: 72, y: 30 },
  blacksmith: { x: 20, y: 58 },
  merchant: { x: 80, y: 58 },
  knight_trainer: { x: 30, y: 82 },
  alchemy: { x: 70, y: 82 },
  master_smith: { x: 50, y: 88 },
  guild: { x: 50, y: 16 }, // GLD01 — au centre de la place, en ville
  academy: { x: 50, y: 75 }, // Sous le puits, avec une marge même aux petites résolutions.
}

// Façades détourées, affichées sans cadre ; ArtSlot garde son repli si une image échoue.
// bottomInset = marge basse du contenu alpha >= 128, en % de la hauteur PNG.
export const BUILDING_ART = {
  inn: { src: '/buildings/inn.png', bottomInset: 7.52 },
  church: { src: '/buildings/church.png', bottomInset: 5.57 },
  merchant: { src: '/buildings/merchant.png', bottomInset: 8.79 },
  alchemy: { src: '/buildings/alchemy.png', bottomInset: 6.64 },
  blacksmith: { src: '/buildings/blacksmith.png', bottomInset: 5.66 },
  knight_trainer: { src: '/buildings/knight_trainer-scene.png', bottomInset: 10.45 },
  master_smith: { src: '/buildings/master_smith-scene.png', bottomInset: 4.94 },
  guild: { src: '/buildings/guild-scene.png', bottomInset: 7.74 },
  academy: { src: '/buildings/academy-scene.png', bottomInset: 5.42 },
}
export const BLD_FACADES = new Set(Object.keys(BUILDING_ART))
