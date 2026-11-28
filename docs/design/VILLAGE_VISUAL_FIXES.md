# VIL-FIX01 — Corrections du rendu des villages

Correction autorisée le 27 novembre 2026 sur `feat/v1.38_village_relooking` (base `55203a0`). Reprise sélective du correctif historique `4ed4c49`, sans fusion de son ancienne branche.

Ce document décrit le correctif livré dans `637dc24`. La création ultérieure des scènes peintes de Millhaven/Ironhaven est documentée dans [VILLAGE_SCENES.md](VILLAGE_SCENES.md).

## Périmètre

Greywatch (scène peinte), Millhaven et Ironhaven (plans parchemin). Les corrections partagées s'appliquent aussi aux localités de Map 2, qui restent gelées. Les quatre fonds de Greywatch et les règles de génération, horaires, accès et sauvegardes sont conservés.

Le cadrage 3:2 avec prolongement flou est conservé. De nouvelles scènes peintes pour Millhaven/Ironhaven, les illustrations Académie/Guilde et la gestion du focus des panneaux constituent des travaux séparés.

## Corrections

- Canevas logique 1920 × 1080 non réductible par flex, puis une seule mise à l'échelle uniforme. À 1366 × 768, le canevas affiché retrouve environ 1365 px au lieu de 971 px.
- Polices chargées par un lien stylesheet HTML, ce qui évite l'import Google Fonts après l'expansion de Tailwind. Le fallback Georgia reste disponible hors ligne.
- Les états `Closed`/`Locked` affectent le traitement chromatique de l'image et leur badge, jamais l'opacité globale des murs et enseignes. Le contraste nominal des enseignes est renforcé.
- `HeroAvatar` expose un ancrage `grounded` opt-in, utilisé uniquement dans les villages. Les cycles PNG 900² ont des pieds autour de 751/900 ; la compensation est séparée de la position sur la scène. Le halo pulse sans perdre son centrage. L'avatar de la carte conserve son comportement.
- Marges basses des façades et décors de Greywatch documentées dans leurs configurations, au seuil alpha 128. Moira est dégagée de l'enseigne de forge, les enfants sont réduits, le héros a une échelle plus proche des adultes.
- Aire utile des plans génériques réservée sous l'en-tête. La guilde ne touche plus le titre ; l'Académie est placée sous le puits avec une marge.
- Éclairage commun des décors/façades à Greywatch, avec une dominante nocturne froide. Le héros possède son propre filtre sans rotation de teinte pour conserver ses couleurs bleues.
- Puits illustré dans les plans génériques. Son cadre de placeholder disparaît lorsqu'une image est présente et revient si l'image échoue.
- Deux variantes de façades avec fond transparent ; sources originales conservées.

## Assets et prompts

Outil : ImageGen intégré, mode édition `background-extraction`, `transparent_background: true`. Les variantes sont des adaptations génératives inspectées visuellement, pas une promesse de conservation pixel pour pixel. PNG livrés en RGBA 1254 × 1254, alpha 0–255.

### Entraîneuse

Source : `public/buildings/knight_trainer.png`.
Sortie : `public/buildings/knight_trainer-scene.png`.

Prompt exact :

> Use case: background-extraction. Edit target is the supplied medieval knight trainer building illustration. Produce a production game sprite PNG with truly transparent alpha background. Remove ONLY the surrounding flat beige background and the tiny white sparkle outside the bottom-right ground island. Preserve the entire building, roof, banners, weapons, straw dummy, wooden training dummies, fences, ivy and compact ground island exactly as pictured, same painterly ink style, same perspective and warm palette. Keep the full silhouette uncropped, centered with a small even transparent margin, square canvas. No new objects, no text, no redesign, no checkerboard.

### Maître forgeron

Source : `public/buildings/master_smith.png`.
Sortie : `public/buildings/master_smith-scene.png`.

Prompt exact :

> Use case: background-extraction. Edit target is this supplied medieval master blacksmith workshop illustration. Remove only the surrounding flat beige background and the tiny white sparkle on the lower-right exterior. Output a square production game sprite with genuinely transparent alpha background. Preserve the full building, roofs, chimneys, fire and sparks, signs, weapons, tools, anvil, barrels, ivy and compact cobblestone ground island as pictured. Keep same perspective, painterly ink style, warm palette, recognizable architecture, and details. Full silhouette uncropped with small even transparent margin. No extra objects, no added text, no checkerboard, no redesign.

## Intégration sur la branche de relooking — 27 novembre 2026

Les corrections de `4ed4c49` sont reprises sélectivement sur `feat/v1.38_village_relooking`, sans fusion de l’ancienne branche. Les ajouts campagne, la protection des sauvegardes illisibles et la frontière d’erreur restent en place. `App.jsx` reçoit uniquement un identifiant de test sur le canevas.

Millhaven et Ironhaven conservent leur plan parchemin. Les illustrations spécifiques de l’Académie et de la Guilde restent des placeholders : cette correction ne crée pas une nouvelle direction artistique.

### Régressions reproduites avant correction

La nouvelle exécution Playwright a reproduit :

- largeur logique de 1366/1280 au lieu de 1920 avant mise à l’échelle ;
- haut de la Guilde à y=183,8 sous un en-tête descendant à y=218 ;
- opacité 0,55 pour les bâtiments fermés et verrouillés dans les trois lieux ;
- écart de 28,4 px entre les pieds du héros et son halo ;
- coin opaque des anciennes façades et absence d’image pour le puits générique ;
- absence de déclaration HTML des polices, avec avertissement PostCSS sur l’import tardif.

Ces constats précèdent la modification du rendu. Les erreurs de configuration ou de démarrage des outils ne constituent pas des preuves de régression.

### Validation

Tests dédiés : `e2e/villages/rendering.spec.js` et `src/screens/safezone/villageArt.test.js`. Ils complètent les tests existants des scènes, panneaux et horaires. Horloge figée, sauvegardes synthétiques isolées ; aucun accès au stockage du navigateur personnel.

Les captures sont produites par les tests pour Greywatch, Millhaven et Ironhaven, à 10h, 15h, 19h et 22h. Le canevas et les intersections sont contrôlés à 1920×1080, 1366×768 et 1280×1024 ; cela vérifie le scaler du stage fixe, sans définir un nouveau comportement responsive.

Commande de porte sur cette copie, avec un port dédié :

```powershell
$env:PORT_E2E='5322'
$env:VITEST_MAX_WORKERS='2'
npm run porte
```

**Résultat du 27 novembre 2026 : `npm run porte` terminé avec succès** sur le diff final (lint, formatage, Vitest, build et Playwright). Le build conserve l’avertissement de taille du chunk principal ; aucun découpage de bundle n’est inclus dans ce lot. Aucun compteur de tests ni de couverture n’est consolidé depuis cette branche ; cette consolidation appartient à `dev` après intégration (AGENTS.md §0). Les scénarios de release S2–S10 non portés restent à recetter séparément avant release.

### Revue croisée et preuve des gardes

Les revues composition, couleurs/opacité et intégration n’ont trouvé aucun nouveau défaut bloquant dans leur périmètre. Les captures jour/après-midi/crépuscule/nuit ont été inspectées ; cadrage flou de Greywatch et placeholders Académie/Guilde restent des limites explicites. Le test d’ancrage couvre chaque village et vérifie que toutes les sources du cycle idle sont effectivement parcourues.

Des mutations temporaires ont fait échouer les gardes sur les bons éléments : fermeture de l’auberge neutralisée, verrouillage contourné, ancrage retiré dans chaque village, cycle idle figé, héros recoloré en sépia, fond hachuré du puits réintroduit et Académie remise en collision avec le puits. Les fichiers ont ensuite été restaurés avant validation finale.

### Livraison

Les captures finales et le comparatif avant/après sont conservés hors dépôt dans le dossier de travail Codex `village-fix-2026-11-27`. Les captures de test régénérables restent dans `test-results/` (ignoré par Git). Le développeur a explicitement autorisé l’agent à créer le commit et à pousser `feat/v1.38_village_relooking`. La fusion reste une étape distincte. Message de commit : `fix(ui): corriger le rendu et l’intégration des villages`.
