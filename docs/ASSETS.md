# ASSETS — Loop Breaker (crédits, licences, inventaire)

> Source de vérité pour chaque asset visuel : origine, licence, attribution, usage. Lié au ticket **CONT05**. Voir `UI_HANDOFF.md §ASSETS` pour la stratégie (2 couches : chibi carte/combat + portraits pixel dialogue).

## Licence & livraison

Les sprites ci-dessous viennent de **CraftPix** (packs *Free*). Licence : <https://craftpix.net/file-licenses/>.
- ✅ Utilisables dans un jeu gratuit **ou** commercial.
- ❌ Interdiction de **redistribuer / revendre les assets bruts** en tant qu'assets.
- **Livraison (DEPLOY01, 2026-07)** : `public/` est désormais **committé** (carte, sprites héros, monstres, bâtiments, portraits, favicon) → assets **servis par Vercel**. Seules les **sources HD** `public/monsters/raw/` + `public/buildings/raw/` restent gitignorées (backups locaux ~344 Mo, jamais servis). Repo **privé** + alpha **privée** → l'usage in-game reste conforme à la licence CraftPix (un repo privé n'est pas une redistribution d'assets bruts). ⚠️ **Avant tout passage en repo/déploiement PUBLIC** : re-vérifier chaque licence et envisager de retirer les assets tiers du repo.
- Ce sont des **placeholders v0/v1** de toute façon (cf. héros ci-dessous) ; le set final pourra être CC0/sourcé proprement.

Licences brutes archivées dans `public/ASSET_LICENSES/` (committé avec les assets).

## Couche A — Sprites chibi (carte / combat)

| Asset | Fichiers | Source | Statut |
|---|---|---|---|
| **Héros** (placeholder) | `public/sprites/hero/{idle,walking,dying}/NN.png` | CraftPix — *Chibi Necromancer of the Shadow* (variant 1) | ⚠️ **Placeholder** : rend plus sinistre qu'héroïque → à remplacer par un chibi héroïque lumineux **sans toucher au layout**. Mapping : `idle` = repos/carte, `walking` = déplacement entre nodes, `dying` = mort en combat. |
| Façades de bâtiments | `public/buildings/<id>.png` | générées (figurines) | ✅ **9/9 liées** (inn/church/merchant/alchemy/blacksmith + variantes `knight_trainer-scene.png`, `master_smith-scene.png`, `academy-scene.png` et `guild-scene.png`) ; originaux conservés |
| Monstres de surface | `public/monsters/<id>.png` (+ variantes `_2/_3`) | générées (figurines sur socle) | ✅ **16/16 liés** (via `MonsterPortrait`, fallback emoji) |
| Boss / Grimspire / réserve | — | à sourcer | ❌ emoji fallback |
| Puits et décors Greywatch | `public/villages/greywatch/` | générés | ✅ Puits partagé avec les plans génériques ; autres décors propres à Greywatch |

## Couche B — Portraits pixel (dialogue UNIQUEMENT, 128×128, 6 émotions)

Dossiers `public/portraits/<rôle>/{talk,calm,smile,sadness,aggression,special}.png`. Manifeste : `src/data/portraits.js`.

| Rôle (folder) | Pack d'origine | Personnage de jeu |
|---|---|---|
| `aldric` | NPC_1 (barbu blanc) | Sir Aldric — maître guerrier |
| `smith` | NPC_2 (chauve roux) | Forgeron / Master Smith |
| `marta` | NPC_3 (rousse) | Marta — aubergiste |
| `merchant` | NPC_4 (brun) | Marchand / maître de Guilde |
| `mage` | Queen (elfe noire) | Maître mage (Académie) / PNJ spécial |

**Encore à sourcer (couche B)** : prêtre (church), chef de village, divinités → fallback emoji en attendant.

## Règle d'or (anti-clash)
**Jamais** un sprite chibi (couche A) et un portrait pixel (couche B) dans le même cadre à la même échelle. Portraits = overlays de dialogue ; chibis = carte / combat.

## Polices
Cinzel + Crimson Text (Google Fonts).

## Icônes
Emoji en stand-in (⚔ 🛡 🪙 🌙 🛏 🍺 ⛪ 🎪 🔒 ☀ ⚡ ✦) → remplacer par un set SVG (ex. game-icons.net, CC BY) recoloré à la palette.

## Variantes de façades pour les villages

Les variantes détourées `public/buildings/knight_trainer-scene.png` et `public/buildings/master_smith-scene.png` proviennent du correctif historique `4ed4c49` (ImageGen, édition avec transparence). Intégration sélective le 27 novembre 2026 ; sources originales inchangées. Prompts et limites : [corrections visuelles des villages](design/VILLAGE_VISUAL_FIXES.md#assets-et-prompts).

## Scènes peintes des localités jouables

Greywatch conserve ses assets de référence. Millhaven et Ironhaven disposent chacune des fonds `background-{day,afternoon,dusk,night}.png` sous `public/villages/<id>/` (1536×1024 RGB). L’Académie et la Guilde utilisent `public/buildings/{academy,guild}-scene.png` (1254×1254 RGBA). Génération et nettoyage des variantes : ImageGen intégré, 27 novembre 2026. [Direction et validation](design/VILLAGE_SCENES.md), [prompts exacts et sorties retenues](design/VILLAGE_SCENES_PROMPTS.json).
