// Palette de la charte Altaïra (CHARTE-01), reprise telle quelle des deux thèmes du modèle PowerPoint de la
// charte, « Altaira dark » et « Altaira light », qui sont aussi ceux du site. Seule source de ces couleurs ici.
// En plus : le fond des zones (raised), relevé sur la maquette de référence d'une carte de maturité, et les
// couleurs de statut en feu tricolore demandées par Frantz (2026-12-10), absentes de la charte : rouge rosé et
// vert doux sur fond sombre, bordeaux et vert soutenu sur fond clair.

export const ALTAIRA_DARK = {
    background: '#0a0a0a',
    card: '#171310',
    heading: '#faedd9',
    text: '#e8e6e0',
    muted: '#b8afa0',
    border: '#332c22',
    accent: '#ff9a3c',
    accentLight: '#ffc37b',
    raised: '#1f1d19',
    statusRed: '#ff8fa3',
    statusGreen: '#7fd69b',
} as const;

export const ALTAIRA_LIGHT = {
    background: '#fafafa',
    card: '#f1eee7',
    heading: '#0a0a0a',
    text: '#3a362f',
    muted: '#57524a',
    border: '#dcd5c6',
    // L'ambre de marque manque de contraste en texte sur fond clair : la charte l'assombrit pour le texte.
    accent: '#a15917',
    accentDeep: '#8a4712',
    brandAmber: '#ff9a3c',
    statusRed: '#8b1e3f',
    statusGreen: '#2e6b3f',
} as const;

/** Polices de la charte : Jost pour les titres, Work Sans pour le texte (servies par l'application). */
export const ALTAIRA_FONTS = {
    heading: '"Jost", "Work Sans", sans-serif',
    // La charte dit Jost Light ; la maquette de référence met le titre en demi-gras, plus lisible en grand.
    headingWeight: '600',
    text: '"Work Sans", "Helvetica Neue", Helvetica, Arial, sans-serif',
} as const;
