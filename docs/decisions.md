# Décisions techniques du fork

[← Retour au catalogue](features.md)

Chaque décision : le choix, les options écartées et pourquoi. Titre : `## D-NN · Titre (date)`.

## D-01 · Partir d'OnlineWardleyMaps plutôt que construire (2026-12-10)

**Choix.** Forker `damonsk/onlinewardleymaps` (MIT, TypeScript, Next.js) et y ajouter le strict nécessaire.

**Écarté.**
- *Construire un outil de cartes* : le langage texte, l'éditeur, le rendu et les exports existent et sont
  testés (1 799 tests) ; on ne refait pas ce qui marche.
- *Outils de dessin génériques (draw.io, Excalidraw)* : pas de langage texte, donc pas de génération depuis un
  tableau ni, plus tard, par un agent.
- *Proposer les ajouts à l'amont d'abord* : possible ensuite, mais on ne dépend pas du rythme de revue de
  l'amont pour avancer.

## D-02 · Règles d'or appliquées aux ajouts, pas au code amont (2026-12-10)

**Choix.** Le code ajouté suit les règles d'or (fichiers courts, tests portant l'identifiant, jetons, pas de
valeur en dur). Le code amont n'est pas réécrit : on n'y touche que pour brancher un ajout.

**Pourquoi.** Réécrire l'amont (fichiers de plusieurs centaines de lignes, outillage différent) rendrait chaque
fusion de `upstream/main` conflictuelle et ferait perdre les correctifs de l'amont (MAINT-01).

**Écarté.** *Aligner tout le dépôt sur les règles d'or* : coût élevé, fork impossible à maintenir.

## D-03 · Groupe à coordonnées explicites, sur le modèle des attitudes (2026-12-10)

**Choix.** `group Nom [v1, m1, v2, m2]`, lu par une nouvelle stratégie d'extraction, rendu par un nouveau
composant SVG, sur le modèle de `pioneers` (même format de coordonnées, mêmes fonctions de lecture, même
calcul de position).

**Écarté.**
- *Réutiliser les attitudes en leur ajoutant un nom* : change le sens d'un mot-clé de l'amont (COMPAT-01) et
  mélange deux notions (attitude d'équipe et domaine).
- *Groupe défini par la liste de ses composants, cadre calculé au rendu* (`group Nom {A, B, C}`) : plus
  élégant, mais le cadre bouge dès qu'on déplace un composant et les chevauchements deviennent
  imprévisibles. L'import CSV calcule le cadre une fois pour toutes, ce qui couvre le besoin (YAGNI).
- *Contour irrégulier (enveloppe convexe)* : peu lisible en présentation, et pas de besoin.
- *Déplacement à la souris dès la première version* : faisable plus tard avec le mécanisme des attitudes ;
  pas nécessaire quand la carte vient d'un tableau.

## D-04 · Statut en décorateur entre parenthèses (2026-12-10)

**Choix.** `(bottleneck)` et `(healthy)`, ajoutés à la liste des décorateurs existants (`(build)`, `(buy)`,
`(market)`…). Mots-clés en anglais comme le reste du langage ; libellés affichés traduits par l'i18n existante.

**Écarté.**
- *Ligne séparée* (`bottleneck Catalogue`, comme `build Catalogue`) : deux lignes pour une seule chose, et
  l'import CSV deviendrait plus verbeux.
- *Mots-clés français* (`(goulet)`) : le langage de l'amont est en anglais ; mélanger rend la syntaxe
  imprévisible. Le CSV, lui, accepte les valeurs françaises.
- *Couleur seule* : interdit par les règles d'or et WCAG (ACCES-01).

## D-05 · Import CSV : fonction pure en TypeScript + petit script, analyse par Papa Parse (2026-12-10)

**Choix.**
- Le cœur (`lignes du tableau → texte .owm`) est une **fonction pure** dans `frontend/src/tableImport/`, testée
  avec Jest comme le reste.
- Un script `yarn csv-to-owm` lit le fichier et appelle cette fonction (Node 22 exécute le TypeScript
  directement).
- L'analyse du CSV passe par **Papa Parse** (MIT, très répandu) : il détecte seul le séparateur `,` ou `;` et
  gère les cellules entre guillemets (Excel met `"A;B"` quand la cellule contient le séparateur).
- Marge autour des groupes et décalage des notes : paramètres dans un fichier JSON du module, pas dans le code.

**Écarté.**
- *Script Python à part* : deux langages pour un seul format ; la fonction TypeScript pourra servir telle
  quelle à un bouton d'import dans l'application ou à l'agent prévu plus tard.
- *Analyse CSV écrite à la main* : les guillemets et séparateurs d'Excel sont un piège connu ; une
  bibliothèque éprouvée le règle.
- *Bouton d'import dans l'interface dès maintenant* : pas demandé (YAGNI) ; la fonction pure le rend facile
  plus tard.

## D-06 · Export : garder celui de l'amont (2026-12-10)

**Choix.** L'export PNG (échelle 2) et SVG existe déjà ; on ne le refait pas. On s'assure seulement que les
ajouts y apparaissent (EXPORT-02), d'où des icônes en tracés SVG plutôt qu'en émojis ou en police d'icônes.

**Écarté.** *Nouvel export côté serveur (navigateur sans tête)* : pas de besoin tant que l'export du
navigateur suffit ; à reconsidérer si l'agent doit produire des images sans interface.

## D-07 · Charte Altaïra : deux thèmes de carte, sombre et clair (2026-12-10)

**Choix.** Deux thèmes de plus, choisis comme les autres par la ligne `style` : `style altaira` (sombre) et
`style altaira-light` (clair). Couleurs reprises **telles quelles** des deux thèmes du modèle PowerPoint de la
charte (*Altaira dark*, *Altaira light*), identiques à celles du site :

| Rôle sur la carte | Sombre | Clair |
|-------------------|--------|-------|
| Fond | `#0A0A0A` | `#FAFAFA` |
| Titre | `#FAEDD9` (crème) | `#0A0A0A` (encre) |
| Texte, composants | `#E8E6E0` | `#3A362F` |
| Liens, axes, texte atténué | `#B8AFA0` | `#57524A` |
| Fond des groupes, de la légende | `#171310` | `#F1EEE7` |
| Bordures discrètes | `#332C22` | `#DCD5C6` |
| Accent : évolution, goulet | `#FF9A3C` (ambre) | `#A15917` (ambre lisible sur clair) |
| Sain | `#B8AFA0` | `#57524A` |

Polices de la charte : Jost Light pour le titre, Work Sans pour le reste, servies par l'application elle-même
(paquets `@fontsource`), sans appel à un service extérieur.

**Pourquoi « sain » sans vert.** La charte n'a pas de vert ; un statut n'est jamais porté par la couleur seule
(icône + libellé, ACCES-01). Le goulet prend l'ambre, seule couleur vive, et le sain reste neutre : l'œil va
d'abord à ce qui pose problème.

**Écarté.**
- *Un sélecteur de charte dans l'interface* : la ligne `style` existe déjà, est enregistrée avec la carte et
  sera écrite par l'import CSV et l'agent ; un menu n'ajoute rien (YAGNI).
- *Charger les polices depuis Google Fonts* : un appel extérieur à chaque ouverture, et rien n'est garanti
  hors ligne.
- *Ajouter un rouge et un vert pour les statuts* : hors charte, et inutile puisque l'icône et le libellé portent
  le sens.
- *Thèmes aux noms neutres* : la charte est celle d'Altaïra et le fork existe pour ses audits ; la nommer
  dit ce qu'elle est.

## D-08 · Légende calculée depuis la carte, dessinée par les mêmes symboles (2026-12-10)

**Choix.** Une fonction pure lit la carte déjà analysée et rend la liste ordonnée des éléments de notation
présents ; le rendu dessine chaque entrée avec **les composants de symbole de la carte**, réduits. La légende ne
peut donc ni oublier un élément ni montrer un symbole différent de celui de la carte (CARTE-03).

**Écarté.**
- *Légende fixe (image ou liste complète)* : trop imposante, et montre des symboles absents de la carte.
- *Légende hors du cadre de la carte* (bandeau sous l'axe) : l'export recadre sur la zone de la carte et la
  couperait ; dedans, elle sort telle quelle dans le PNG et le SVG.
- *Légende en HTML par-dessus le SVG* : absente des exports.
