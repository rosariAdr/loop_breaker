# Scènes peintes des localités jouables

Travail autorisé le 27 novembre 2026 sur `feat/v1.38_village_relooking`, après le correctif de rendu `637dc24`.

## Direction et périmètre

- Greywatch conserve son décor de référence et ses personnages. Il utilise le composant partagé avec les autres lieux.
- Millhaven possède sa place de terre, son moulin, son pont et ses routes de convois. Les implantations ménagent le passage sud même lorsque tous les bâtiments optionnels existent.
- Ironhaven possède une cour pavée, des fortifications et un arrière-plan urbain. Les bâtiments de service restent séparés du décor et les sorties correspondent aux passages peints.
- Chaque lieu dispose des fonds jour, après-midi, crépuscule et nuit. L'heure provient toujours de `world.tickCount`.
- Académie et Guilde possèdent des façades transparentes. Les commandes, horaires, verrous, panneaux et règles de génération sont conservés.
- Map 2 reste gelée. Son repli parchemin est conservé et sa géométrie testée dans une fixture isolée, sans modifier la progression ni les sauvegardes.

## Architecture

`VillageScene.jsx` remplace le composant spécifique à Greywatch. Il reçoit une scène déclarative depuis `VILLAGE_SCENES` : nom, fond, positions, décors, personnages, sorties et héros. `SafeZone.jsx` conserve l'orchestration et le repli des lieux sans scène.

Les fonds ne contiennent aucun des bâtiments de service : les sprites interactifs restent superposés par le jeu. Une option absente ne laisse donc pas un bâtiment peint inaccessible. Les marges alpha des nouvelles façades sont consignées dans `BUILDING_ART`.

Les sprites décoratifs utilisent un conteneur pour partager les identifiants et les ancres avec le puits des plans génériques. Les filtres de lumière restent séparés de la disponibilité des bâtiments et des couleurs du héros.

## Assets et provenance

Outil : skill `imagegen`, outil intégré `image_gen`. Aucune clé ni API externe ajoutée au projet. Les prompts exacts, références et révisions sont enregistrés dans [VILLAGE_SCENES_PROMPTS.json](VILLAGE_SCENES_PROMPTS.json) ; `selected` indique les sorties retenues. Les sources générées originales restent conservées dans le dossier de génération Codex.

- `public/villages/millhaven/background-{day,afternoon,dusk,night}.png` : fonds RGB 1536×1024.
- `public/villages/ironhaven/background-{day,afternoon,dusk,night}.png` : fonds RGB 1536×1024.
- `public/buildings/guild-scene.png` et `academy-scene.png` : façades RGBA 1254×1254, alpha 0–255.
- Les images Greywatch, les façades existantes et leurs sources sont conservées. Le puits, le chariot et les enfants réutilisent les sprites existants.

Une passe de nettoyage des contours a été demandée à ImageGen. L'analyse RGBA des sorties retenues montre que la couleur matte rouge des bordures est portée par des pixels d'alpha 1–2/255 ; les pixels rouges opaques restants de la Guilde appartiennent aux fleurs intérieures. Le jugement porte sur le rendu composité dans le jeu, pas sur une prévisualisation qui expose la couleur des pixels quasi transparents.

## Régressions et revues

Les tests de scènes ont d'abord constaté l'absence du rendu peint à Millhaven et Ironhaven. La revue croisée a ensuite identifié et fait reproduire avant correction :

- enseigne de forge masquée par l'entraîneuse à Millhaven ;
- enseigne de l'auberge masquée par la forge à Ironhaven ;
- maître forgeron/alchimie dans l'axe des portes sud ;
- sortie est d'Ironhaven décalée du passage peint ;
- chevauchement Académie/puits dans le repli Stonehaven, dû à la nouvelle façade partagée.

Les positions ont été ajustées après ces échecs. Les tests de composition contrôlent les enseignes réellement atteignables au centre, l'absence de bâtiment dans le couloir sud et la zone de la porte est. La fixture `e2e/support/village-fallback.html` monte le composant de Stonehaven uniquement pour son contrôle géométrique ; elle n'est pas une nouvelle entrée du produit.

### Pourquoi certains tests existants changent

- Le contrat « Millhaven garde ses chemins génériques » est remplacé par le contrat de sa scène peinte, avec les mêmes commandes.
- La Guilde et l'Académie ne sont plus des placeholders : le test de repli couvre désormais un bâtiment sans illustration, avec erreur image réelle.
- L'ancien test d'intersection exigeait une Académie strictement sous le puits. La nouvelle scène peut les séparer horizontalement : l'intersection est vérifiée en deux dimensions.
- Le fond du puits est lu sur son conteneur, et non sur l'image enfant. Les mutations temporaires ont fait échouer cette garde et celle d’une Académie volontairement déplacée sur le puits ; les sources ont ensuite été restaurées.

## Validation

Les tests dédiés de rendu, d'interaction et de structure ont été exécutés. Les captures sont produites à 1920×1080 et le stage fixe est vérifié aux résolutions de référence. Les compteurs de suite et de couverture ne sont pas consolidés depuis cette branche (AGENTS.md §0).

Porte finale verte le 27 novembre 2026, après les derniers contrôles et la restauration des mutations ; résultat vérifié à la reprise du 28 novembre. La commande séquentielle a terminé sur un rapport Playwright réussi, sans erreur :

```powershell
$env:PORT_E2E='5322'
$env:VITEST_MAX_WORKERS='2'
npm run porte
```

Les revues de composition, de couleurs/opacité et d'intégration ont été réalisées en lecture seule sur les captures et le diff finaux. Le comparatif avant/après permet de parcourir les trois lieux, les quatre heures et les compositions avec tous les bâtiments ; son chargement a été vérifié dans Chromium.

La recette manuelle de release S2–S10 reste distincte des scénarios automatisés disponibles.

## Agrandissement — version B validée le 28 novembre 2026

La scène reprend les 88 pixels réservés au bandeau : marge haute de 22 pixels, ratio 3:2 conservé, titre de 23 pixels en surimpression. Le lieu et sa zone restent indiqués dans le fil d'Ariane ; seul le sous-titre du titre local est masqué. Les messages de campagne Halric/Vaern restent affichés.

Les façades, décors, personnages et héros des scènes peintes reçoivent un coefficient commun de 1,2, en conservant leurs ancres au sol. Le gain de hauteur de la scène les agrandit également : le résultat correspond à l'aperçu B approuvé, soit environ 33 % de taille supplémentaire à 1920×1080 par rapport à `a0202b8`. Les fichiers PNG et le repli parchemin restent inchangés.

La vérification avec tous les bâtiments a reproduit avant correction les occultations du maître forgeron et du marchand à Greywatch, de l'enseigne du marchand à Millhaven et de l'auberge à Ironhaven. Les implantations ont été écartées ; le maître forgeron remplace la maison sud lorsqu'il existe. Moira et le héros de Millhaven ont été repositionnés pour rester visibles.

Les tests mesurent la taille de base d'une façade via sa largeur CSS calculée : `boundingBox()` inclut le grossissement temporaire de survol à ×1,025 et ne mesure donc pas ce contrat. Les gardes contrôlent aussi les extrémités des enseignes, le nom du héros et le couloir sud de chaque lieu. Les contrôles de hauteur et de grossissement ont d'abord échoué sur la version précédente.

Le contrôle est répété à 22h avec tous les bâtiments : les libellés « Closed » élargissent les enseignes. Cette garde a reproduit le recouvrement du maître forgeron de Millhaven et de plusieurs enseignes autour de l'Académie d'Ironhaven, puis leurs implantations ont été espacées. La garde des maisons décoratives a aussi été volontairement cassée en retirant leur remplacement par le maître forgeron : l'absence attendue échoue bien, puis la source a été restaurée.

L'analyse alpha en lecture seule du cycle idle confirme que le héros de Millhaven reste séparé du puits sur les frames existantes dans sa nouvelle position.

Porte complète verte pour ce complément : lint, formatage, tests, build et Playwright. Les revues de composition, de couleurs/opacité et d'intégration sont favorables sur les captures finales de jour et de nuit. La galerie conserve les éclairages de référence et les compositions maximales de jour/nuit.

```powershell
$env:PORT_E2E='5324'
$env:VITEST_MAX_WORKERS='3'
npm run porte
```
