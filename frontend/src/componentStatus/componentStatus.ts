/** Statut d'un composant (CARTE-02) : mot-clé du langage, entre parenthèses comme `(build)`. */
export const COMPONENT_STATUSES = ['bottleneck', 'healthy'] as const;
export type ComponentStatus = (typeof COMPONENT_STATUSES)[number];

/** Jetons de style d'un statut, déclinés par thème dans `constants/mapstyles.ts`. */
export interface StatusStyle {
    /** Couleur de l'icône et du libellé ; contraste vérifié par le test ACCES-01. */
    color: string;
}

export interface MapStatusTheme {
    bottleneck: StatusStyle;
    healthy: StatusStyle;
    fontSize: string;
    fontWeight: string;
    iconSize: number;
    /** Position du badge par rapport au centre du composant, sous son cercle. */
    offset: {x: number; y: number};
}
