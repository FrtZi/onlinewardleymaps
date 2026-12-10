/** Statut d'un composant (CARTE-02) : mot-clé du langage, entre parenthèses comme `(build)`. */
export const COMPONENT_STATUSES = ['bottleneck', 'healthy'] as const;
export type ComponentStatus = (typeof COMPONENT_STATUSES)[number];

/**
 * Statut à dessiner pour un élément de la carte : celui de sa position actuelle seulement. La copie évoluée d'un
 * composant hérite de ses décorateurs ; sans ce filtre, le statut apparaîtrait deux fois.
 */
export const statusToShow = (element: {evolved?: boolean; decorators?: {status?: ComponentStatus}}): ComponentStatus | undefined =>
    element.evolved ? undefined : element.decorators?.status;

/** Jetons de style d'un statut, déclinés par thème dans `constants/mapstyles.ts`. */
export interface StatusStyle {
    /** Couleur de l'icône et du libellé ; contraste vérifié par le test ACCES-01. */
    color: string;
    /** Contour de la pastille, quand le thème dessine le statut en pastille. */
    border?: string;
}

export interface MapStatusTheme {
    bottleneck: StatusStyle;
    healthy: StatusStyle;
    fontSize: string;
    fontWeight: string;
    iconSize: number;
    /** Position du badge par rapport au centre du composant, sous son cercle. */
    offset: {x: number; y: number};
    /** Dessine le statut dans une pastille au contour arrondi (thèmes de la charte). */
    pill?: boolean;
}
