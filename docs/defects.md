<!-- Fichier généré par tools/build_defects.py depuis docs/defects.toml : ne pas modifier à la main. -->
# Registre des défauts

[← Catalogue](features.md) · Source : [defects.toml](defects.toml) · Pourquoi : [decisions.md](decisions.md)

Ce qui a cassé, pourquoi, comment c'est réglé, et ce qui l'empêche de revenir. Une fiche par défaut réel
(code, configuration, outil ou façon de travailler) ; pas les retouches de forme ni ce qu'un garde-fou a
arrêté comme prévu. **2 défauts** : 2 résolus, 0 contourné, 0 ouvert.

Types : code, configuration, contenu, outil, environnement, tiers, processus. Étiquettes : accessibilite, amont, export, lecture, rendu, theme.

## Index

| ID | Date | Défaut | Type | Gravité | Statut |
|---|---|---|---|---|---|
| [DEF-001](#def-001) | 2026-12-10 | Les noms des composants restaient noirs sur un fond sombre | tiers | majeur | ✓ résolu |
| [DEF-002](#def-002) | 2026-12-10 | L'inertie et les numéros d'annotation restaient noirs sur un fond sombre | tiers | mineur | ✓ résolu |

## Fiches

<a id="def-001"></a>
### DEF-001 · Les noms des composants restaient noirs sur un fond sombre

`2026-12-10` · tiers · majeur · ✓ résolu · étiquettes : `amont`, `rendu`, `theme`

- **Constat** : Avec `style altaira`, comme déjà avec le `style dark` d'origine, les noms des composants s'affichaient en noir sur le fond sombre : presque illisibles, alors que le thème déclare une couleur de texte claire.
- **Cause** : Le libellé d'un composant (ComponentText) lisait `styles.text` et `styles.evolvedText`, alors que les thèmes déclarent `textColor` et `evolvedTextColor` ; faute de valeur, le symbole retombait sur `black`. Les tests d'origine passaient `text` à la main et ne voyaient rien.
- **Solution** : Le libellé lit `text` puis, à défaut, `textColor` (de même pour la couleur des composants évolués) : les appelants qui passent `text` sont inchangés.
- **Résultat** : Les noms des composants prennent la couleur du thème, en sombre comme en clair, et la correction profite aussi au thème dark d'origine.
- **Leçon** : Un thème se vérifie à l'écran, pas seulement par ses jetons : le test de contraste lisait des jetons justes que le rendu n'utilisait pas. Le test du libellé rend désormais le vrai composant avec un vrai thème.
- **Preuve** : `frontend/src/charter/__tests__/componentLabelColor.test.tsx`
- **Liens** : CHARTE-01

<a id="def-002"></a>
### DEF-002 · L'inertie et les numéros d'annotation restaient noirs sur un fond sombre

`2026-12-10` · tiers · mineur · ✓ résolu · étiquettes : `amont`, `rendu`, `theme`

- **Constat** : Avec `style altaira`, le trait d'inertie et le numéro des annotations s'affichaient en noir, invisibles sur le fond sombre ou sur un disque ambre foncé en clair.
- **Cause** : Le symbole d'inertie avait `black` en dur et n'était appelé avec aucune couleur ; le numéro d'annotation était dessiné sans couleur (noir par défaut). Le jeton `annotation.text`, le plus proche, colore déjà le titre du cadre des annotations : le réutiliser rendait ce titre invisible.
- **Solution** : Deux jetons facultatifs, `inertia.stroke` et `annotation.numberColor`, lus par les symboles ; sans eux, le noir d'origine reste. Les thèmes de la charte les déclarent.
- **Résultat** : Inertie ambre et numéros lisibles dans les deux thèmes de la charte ; les thèmes de l'amont sont inchangés.
- **Leçon** : Avant de réutiliser un jeton existant, chercher tout ce qui le lit : un même nom peut colorer deux éléments sur des fonds différents.
- **Preuve** : `frontend/src/charter/__tests__/inertiaColor.test.tsx`, `frontend/src/charter/__tests__/annotationNumberColor.test.tsx`
- **Liens** : CHARTE-01
