import {Plain} from '../constants/mapstyles';
import {MapTheme} from '../types/map/styles';
import {ALTAIRA_DARK, ALTAIRA_FONTS, ALTAIRA_LIGHT} from './altairaPalette';

/** Rôle de chaque couleur sur la carte ; les deux thèmes de la charte ne diffèrent que par ces valeurs (D-07). */
interface CharterRoles {
    className: string;
    background: string;
    surface: string;
    heading: string;
    text: string;
    muted: string;
    accent: string;
    /** Deuxième teinte des zones d'attitude, entre l'accent et le texte atténué. */
    accentSecondary: string;
    /** Noms des composants : la couleur des titres, comme sur la maquette de référence. */
    label: string;
    /** Fond des groupes et des cadres, un cran au-dessus du fond de carte. */
    raised: string;
    /** Statuts en feu tricolore : rouge pour le goulet, vert pour sain. */
    bottleneck: string;
    healthy: string;
    /** Opacité du contour des groupes : la plus faible qui garde 3:1 sur le fond (vérifiée par ACCES-01). */
    contourOpacity: number;
}

// L'ambre marque le mouvement (évolution, inertie, leviers) ; les statuts prennent les couleurs du feu tricolore.
const charterTheme = (r: CharterRoles): MapTheme => ({
    ...Plain,
    className: r.className,
    containerBackground: r.background,
    fontFamily: ALTAIRA_FONTS.text,
    fontSize: '13px',
    stroke: r.muted,
    inertia: {stroke: r.accent},
    pipelineArrowStroke: r.muted,
    evolutionSeparationStroke: r.muted,
    mapGridTextColor: r.muted,
    strokeWidth: 1,
    strokeDasharray: '2,2',
    title: {fill: r.heading, fontFamily: ALTAIRA_FONTS.heading, fontWeight: ALTAIRA_FONTS.headingWeight, fontSize: '22px'},
    axisFontFamily: ALTAIRA_FONTS.text,
    attitudes: {
        strokeWidth: '5px',
        fontSize: '14px',
        pioneers: {stroke: r.accent, fill: r.accent, fillOpacity: 0.15, strokeOpacity: 0.6},
        settlers: {stroke: r.accentSecondary, fill: r.accentSecondary, fillOpacity: 0.15, strokeOpacity: 0.6},
        townplanners: {stroke: r.muted, fill: r.muted, fillOpacity: 0.15, strokeOpacity: 0.6},
    },
    // Construit, acheté, externalisé : du plus clair au plus plein, comme dans la convention d'origine.
    methods: {
        build: {stroke: r.text, fill: r.surface},
        buy: {stroke: r.muted, fill: r.muted},
        outsource: {stroke: r.text, fill: r.text},
    },
    market: {stroke: r.accent, fill: r.background},
    // Point creux cerclé de la couleur des noms ; la position cible d'une évolution est un point ambre plein.
    component: {
        fontSize: '14px',
        fill: r.background,
        stroke: r.label,
        evolved: r.accent,
        evolvedFill: r.accent,
        strokeWidth: 2,
        pipelineStrokeWidth: 2,
        radius: 6,
        textColor: r.label,
        textOffset: 8,
        evolvedTextColor: r.accent,
        fontWeight: 'normal',
    },
    submap: {
        fontSize: '13px',
        fill: r.background,
        stroke: r.text,
        evolved: r.accent,
        evolvedFill: r.background,
        strokeWidth: 1,
        pipelineStrokeWidth: 1,
        radius: 5,
        textColor: r.text,
        textOffset: 8,
        evolvedTextColor: r.accent,
    },
    // La flèche d'évolution reste discrète (tirets atténués) : l'ambre est réservé à la position cible.
    link: {
        stroke: r.muted,
        strokeWidth: 1,
        evolvedStroke: r.muted,
        evolvedStrokeWidth: 1,
        flow: r.accent,
        flowStrokeWidth: 10,
        flowText: r.accent,
    },
    fluidLink: {stroke: r.muted, strokeDasharray: '2,2', strokeWidth: 2},
    // Annotations numérotées (les leviers de la maquette) : un disque ambre, le numéro dans la couleur du fond.
    annotation: {
        stroke: r.accent,
        strokeWidth: 1,
        fill: r.accent,
        numberColor: r.background,
        text: r.text,
        boxStroke: r.muted,
        boxStrokeWidth: 1,
        boxFill: r.raised,
        boxTextColour: r.text,
    },
    note: {fontWeight: 'bold', fontSize: '12px', fill: r.text, textColor: r.text, evolvedTextColor: r.accent},
    // Zone pleine sans contour appuyé : le trait, transparent, garde juste le contraste 3:1 (ACCES-01).
    group: {
        stroke: r.muted,
        strokeWidth: 1,
        strokeOpacity: r.contourOpacity,
        fill: r.raised,
        fillOpacity: 1,
        radius: 16,
        textColor: r.muted,
        fontSize: '12px',
        fontWeight: 'bold',
        labelPadding: 10,
        uppercase: true,
        letterSpacing: '0.08em',
    },
    // Statut en pastille : contour et texte de la couleur du statut, l'icône garde le sens sans la couleur.
    status: {
        bottleneck: {color: r.bottleneck, border: r.bottleneck},
        healthy: {color: r.healthy, border: r.healthy},
        fontSize: '11px',
        fontWeight: 'normal',
        iconSize: 11,
        offset: {x: -6, y: 13},
        pill: true,
    },
});

/** `style altaira` : l'option sombre, celle par défaut de la charte. */
export const AltairaDark = charterTheme({
    className: 'altaira',
    background: ALTAIRA_DARK.background,
    surface: ALTAIRA_DARK.card,
    heading: ALTAIRA_DARK.heading,
    text: ALTAIRA_DARK.text,
    muted: ALTAIRA_DARK.muted,
    accent: ALTAIRA_DARK.accent,
    accentSecondary: ALTAIRA_DARK.accentLight,
    label: ALTAIRA_DARK.heading,
    raised: ALTAIRA_DARK.raised,
    bottleneck: ALTAIRA_DARK.statusRed,
    healthy: ALTAIRA_DARK.statusGreen,
    contourOpacity: 0.5,
});

/** `style altaira-light` : l'option claire. */
export const AltairaLight = charterTheme({
    className: 'altaira-light',
    background: ALTAIRA_LIGHT.background,
    surface: ALTAIRA_LIGHT.card,
    heading: ALTAIRA_LIGHT.heading,
    text: ALTAIRA_LIGHT.text,
    muted: ALTAIRA_LIGHT.muted,
    accent: ALTAIRA_LIGHT.accent,
    accentSecondary: ALTAIRA_LIGHT.brandAmber,
    label: ALTAIRA_LIGHT.heading,
    raised: ALTAIRA_LIGHT.card,
    bottleneck: ALTAIRA_LIGHT.statusRed,
    healthy: ALTAIRA_LIGHT.statusGreen,
    contourOpacity: 0.8,
});

/** Thèmes de la charte par nom de style, consultés avant ceux de l'amont. */
export const CHARTER_THEMES: Record<string, MapTheme> = {
    altaira: AltairaDark,
    'altaira-light': AltairaLight,
};
