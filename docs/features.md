# Catalogue des fonctionnalités du fork

[← Retour au README](../README.md) · Pourquoi ces choix : [decisions.md](decisions.md)

Ce fork d'OnlineWardleyMaps sert à dessiner des **cartes de maturité** de départements data (cartes de
Wardley produites lors d'audits). Il ajoute au logiciel d'origine ce qui manque pour cet usage. Ce catalogue ne
liste que les ajouts du fork ; le reste est la fonctionnalité d'origine, prouvée par la suite de tests amont.

Chaque fonctionnalité a un identifiant stable `CATÉGORIE-NN`, un type, un statut et une preuve. Un test qui la
prouve porte son identifiant dans son nom (`describe('CARTE-01 …')`).

Spécification validée par Frantz le 2026-12-10 (CARTE-03 et CHARTE-01 révisées puis validées le même jour).

Statuts : **Prévu** (spécifié, pas commencé) · **En cours** · **Fait** · **Fait (amont)** (déjà dans le
logiciel d'origine) · **À couvrir** (fait, preuve manquante).

## Vue d'ensemble

| Id | Fonctionnalité | Type | Statut | Preuve |
|----|----------------|------|--------|--------|
| CARTE-01 | Groupe : sous-carte qui entoure un domaine | Fonctionnelle | Fait | Tests `CARTE-01` (`frontend/src/mapGroups/__tests__/`) |
| CARTE-02 | Statut d'un composant : goulet ou sain | Fonctionnelle | Fait | Tests `CARTE-02` (`frontend/src/componentStatus/__tests__/`) |
| IMPORT-01 | Import d'un tableau CSV vers le texte de carte | Fonctionnelle | Prévu | Tests `IMPORT-01` |
| EXPORT-01 | Export PNG double résolution et SVG | Fonctionnelle | Fait (amont), à couvrir | Manuel : voir la fiche |
| EXPORT-02 | Les groupes et statuts apparaissent dans les exports | Fonctionnelle | Prévu | Test `EXPORT-02` (SVG) + manuel (PNG) |
| CARTE-03 | Légende discrète de toute la notation utilisée sur la carte | Fonctionnelle | Prévu | Tests `CARTE-03` + manuel (export) |
| CHARTE-01 | Thèmes à la charte Altaïra, sombre et clair | Fonctionnelle | Fait, export PNG à couvrir | Tests `CHARTE-01` (`frontend/src/charter/__tests__/`) ; polices dans le PNG : manuel, avec BL-04 |
| ACCES-01 | Un statut n'est jamais porté par la seule couleur, contrastes AA | Non fonctionnelle (accessibilité) | Fait pour les thèmes existants | Tests `ACCES-01` (contrastes calculés depuis les jetons, chaque thème) |
| COMPAT-01 | Une carte valide pour l'amont s'affiche à l'identique | Non fonctionnelle (compatibilité) | En cours | Suite de tests amont verte + tests `COMPAT-01` |
| MAINT-01 | Le fork reste fusionnable avec l'amont | Non fonctionnelle (maintenabilité) | Prévu | Manuel : fusion de `upstream/main` à chaque montée |

## CARTE-01 — Groupe : sous-carte qui entoure

**Besoin.** Entourer un domaine (gouvernance, plateforme, valeur…) par un contour nommé, pour lire la carte par
blocs. Le langage d'origine n'a que les zones `pioneers` / `settlers` / `townplanners` (attitudes, sans nom), et
`submap` ne fait qu'un lien vers une autre carte.

**Syntaxe.**

```
group Plateforme data [0.62, 0.30, 0.20, 0.75]
```

- `[visibilité1, évolution1, visibilité2, évolution2]` : coin haut-gauche puis coin bas-droit, comme les
  attitudes. Valeurs entre 0 et 1.
- Le nom est tout ce qui se trouve entre `group` et `[` ; il peut contenir des espaces et des accents.
- Plusieurs groupes peuvent se chevaucher ou s'emboîter.

**Rendu.** Un rectangle aux coins arrondis, trait plein, fond très léger ; le nom en haut à gauche, à
l'intérieur. Le groupe est dessiné **derrière** les composants et les liens. Couleurs, épaisseur, rayon et taille
du texte viennent de jetons de thème, déclinés pour chaque thème existant.

**Éditeur.** `group` est coloré comme les autres mots-clés, proposé à l'autocomplétion et figure dans l'aide
de syntaxe (traduite dans les neuf langues de l'interface). Une ligne mal formée est surlignée en erreur.

**Hors périmètre (pour l'instant).** Déplacer ou redimensionner le groupe à la souris ; groupe calculé
automatiquement à partir de la liste de ses composants (l'import CSV le calcule, voir IMPORT-01).

**Critères d'acceptation.**
1. La ligne ci-dessus produit un groupe nommé « Plateforme data » aux bonnes coordonnées.
2. Une ligne mal formée (crochets absents, valeur non numérique) ne casse pas la carte et ne dessine rien.
3. Le groupe s'affiche derrière les composants, avec son nom lisible, dans chaque thème.

## CARTE-02 — Statut d'un composant

**Besoin.** Marquer un composant comme goulet d'étranglement (à traiter) ou sain.

**Syntaxe.** Un décorateur entre parenthèses, comme `(build)` ou `(market)`, combinable avec eux :

```
component Catalogue de données [0.55, 0.35] (bottleneck)
component Entrepôt [0.40, 0.70] (buy) (healthy)
```

**Rendu.** À côté du composant : une **icône** (triangle d'alerte pour goulet, coche pour sain) **et** un
**libellé** court (« goulet », « sain » ; traduit selon la langue de l'interface). La couleur s'ajoute mais ne
porte jamais seule l'information (ACCES-01). Les icônes sont des tracés SVG, pas des émojis ni une police
d'icônes, pour sortir à l'identique dans les exports.

**Critères d'acceptation.**
1. `(bottleneck)` et `(healthy)` sont lus, seuls ou avec un autre décorateur, dans n'importe quel ordre.
2. Le composant affiche icône + libellé ; sans décorateur de statut, rien ne change.

**Réalisation.** Le badge se place sous le composant et s'écarte des symboles plus grands (méthode, marché,
écosystème) avec l'espacement d'étiquette de l'amont. Le lecteur des décorateurs de l'amont ne regardait que la
première paire de parenthèses : `(healthy) (buy)` perdait le `(buy)`. Il lit désormais chacune.

## CARTE-03 — Légende

**Besoin.** Un lecteur qui ne connaît pas les cartes de Wardley doit lire **toute** la carte sans explication
orale : pas seulement les nœuds (dont la taille et la teinte disent le type, pas une quantité), mais aussi les
liens, les flèches d'évolution, l'inertie, les zones, les groupes et les statuts.

**Syntaxe.** Une ligne facultative ; sans elle, la carte ne change pas (COMPAT-01).

```
legend                 // coin bas-droit de la carte
legend [0.30, 0.02]    // ou à la position voulue (coin haut-gauche), comme une note
```

**Contenu.** Une entrée par élément de notation **présent sur la carte**, et seulement ceux-là, chacune = le
symbole dessiné en petit + un libellé court traduit :

| Famille | Éléments |
|---------|----------|
| Nœuds | composant, ancre, sous-carte, pipeline, marché, écosystème |
| Méthodes | construit (`build`), acheté (`buy`), externalisé (`outsource`) |
| Liens | dépendance, flux (avec ou sans valeur) |
| Mouvement | évolution prévue (flèche et composant évolué), inertie, accélérateur, frein |
| Zones | pionniers, colons, urbanistes ; groupe |
| Statuts | goulet, sain |
| Repères | annotation numérotée |

**Discrète par construction.**
- Petite : symboles réduits, texte plus petit que les libellés de la carte, entrées en colonnes pour rester basse
  (au plus environ un cinquième de la hauteur de la carte) ; pas de titre « Légende ».
- Légère : fond semi-transparent aux couleurs du thème, sans contour appuyé ; dessinée au-dessus des zones mais
  ne masque pas un composant qu'on peut toujours déplacer avec `legend [v, m]`.
- Les axes (genèse → commodité, chaîne de valeur) ne sont pas répétés : ils sont déjà nommés sur la carte.

**Critères d'acceptation.**
1. Sans ligne `legend`, rien n'est dessiné ; avec, une entrée par élément de notation utilisé, aucune pour les
   autres, dans un ordre fixe (celui du tableau).
2. Chaque symbole de la légende est dessiné par le même code que sur la carte : ils ne peuvent pas diverger.
3. Les libellés suivent la langue de l'interface ; contrastes AA dans chaque thème (ACCES-01).
4. La légende apparaît dans l'export SVG (test) et PNG (vérifié à la main).

## IMPORT-01 — Import d'un tableau CSV

**Besoin.** Produire la carte à partir d'un tableau tenu dans un tableur, sans écrire le texte à la main.

**Usage.**

```
yarn csv-to-owm carte.csv --titre "Département data" > carte.owm
```

**Colonnes** (en-têtes insensibles à la casse, aux accents et aux espaces) :

| Colonne | Obligatoire | Contenu |
|---------|-------------|---------|
| composant | oui | Nom unique du composant |
| visibilité | oui | 0 à 1 (virgule ou point décimal) |
| évolution | oui | 0 à 1 |
| dépend de | non | Noms de composants séparés par `;` → un lien `A->B` chacun |
| groupe | non | Nom du groupe → un `group` dont le cadre englobe ses composants, avec une marge |
| statut | non | `goulet` / `sain` (ou `bottleneck` / `healthy`) → décorateur CARTE-02 |
| note | non | Texte → une `note` placée juste sous le composant |

- Séparateur de colonnes `,` ou `;` détecté automatiquement (les exports Excel français utilisent `;`).
- Erreurs signalées avec le numéro de ligne, et le script s'arrête sans rien produire : colonne obligatoire
  absente, nom en double, valeur hors de [0, 1], dépendance vers un composant inconnu, statut inconnu.

**Critères d'acceptation.**
1. Un CSV d'exemple (données fictives, dans les tests) donne un texte `.owm` attendu, ligne pour ligne.
2. Ce texte, lu par le convertisseur de l'application, ne produit aucune erreur.
3. Chaque cas d'erreur ci-dessus a son test.

## EXPORT-01 — Export PNG et SVG

**Constat.** Déjà dans le logiciel d'origine : menu *Importer/Exporter* → PNG (rendu à l'échelle 2, donc double
résolution) et SVG. Rien à construire.

**Preuve.** Manuel pour l'instant : le code d'export est enfermé dans le composant de page (`MapEnvironment.tsx`)
et dépend d'un vrai navigateur (`html2canvas`), qu'on ne teste pas en jsdom. Vérification à la main à chaque
nouvelle fonctionnalité de rendu.

## EXPORT-02 — Groupes et statuts dans les exports

**Critère.** Une carte contenant un groupe et un composant goulet s'exporte en SVG et en PNG avec le contour, le
nom du groupe, l'icône et le libellé du statut. Test automatique sur le SVG produit ; PNG vérifié à la main.

## CHARTE-01 — Thèmes à la charte Altaïra

**Besoin.** Des cartes aux couleurs d'Altaïra pour les présentations, dans les deux options de sa charte.

**Source.** Le modèle PowerPoint officiel de la charte (dossier de la charte graphique), qui déclare deux thèmes,
*Altaira dark* et *Altaira light* ; ce sont les valeurs que le site applique déjà. Détail des couleurs : D-07.

**Syntaxe.** `style altaira` (sombre, l'option par défaut de la charte) ou `style altaira-light` (clair), comme
`style wardley`.

**Rendu.** Fond, composants, liens, texte, groupes, statuts et légende prennent les couleurs de la charte ; titre
en Jost Light, le reste en Work Sans. L'ambre reste la seule couleur vive : c'est lui qui marque ce qui doit
attirer l'œil (évolution, goulet). Le thème est proposé dans l'autocomplétion et l'aide de syntaxe.

**Critères d'acceptation.**
1. `style altaira` et `style altaira-light` changent le rendu ; les autres styles sont inchangés.
2. Chaque couleur vient de la palette de la charte ; contrastes AA vérifiés depuis les jetons (ACCES-01).
3. L'export PNG garde les polices de la charte (vérifié à la main).

**Réalisation.** Les deux thèmes sont construits par une même fonction à partir des rôles de couleur de D-07
(`frontend/src/charter/`) ; un test vérifie qu'aucune couleur ne sort de la palette. Le titre et les axes, dont
la police était écrite en dur dans l'amont, lisent des jetons facultatifs. Polices `@fontsource` 5.3.0 (la 5.3.1
n'avait que quatre jours). Rendu ajusté sur la maquette de référence (D-07) ; statuts en feu tricolore.
Défauts d'origine trouvés et corrigés en route : DEF-001 et DEF-002 ([defects.md](defects.md)).

## ACCES-01 — Accessibilité des statuts et des groupes

- Un statut = icône + libellé, jamais la couleur seule.
- Contrastes vérifiés depuis les jetons de thème, dans chaque thème : texte (libellés, nom du groupe) ≥ 4,5:1 ;
  icônes et contour de groupe ≥ 3:1 sur le fond de la carte (WCAG 1.4.3 et 1.4.11).

## COMPAT-01 — Compatibilité ascendante

Le mot-clé `group` et les décorateurs de statut sont des ajouts : aucune carte existante ne change de rendu. La
suite de tests amont (1 799 tests au 2026-12-10) reste verte à chaque commit.

Piège connu : le lecteur de liens de l'amont prend toute ligne qu'il ne connaît pas pour un lien. Chaque
nouveau mot-clé doit être ajouté à sa liste d'exclusions (`LinksExtractionStrategy.notLinks`), avec l'espace
finale pour ne pas avaler un lien partant d'un composant dont le nom commence pareil.

## MAINT-01 — Rester fusionnable avec l'amont

Les ajouts vivent autant que possible dans des fichiers nouveaux ; les fichiers amont ne reçoivent que le
branchement minimal (une stratégie de plus dans le convertisseur, un jeton de plus par thème…). Voir la décision
D-02.
