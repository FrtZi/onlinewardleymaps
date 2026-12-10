/** Groupe : contour nommé qui entoure un domaine de la carte (CARTE-01). */
export interface MapGroup {
    id: number;
    name: string;
    /** Coin haut-gauche. */
    visibility: number;
    maturity: number;
    /** Coin bas-droit. */
    visibility2: number;
    maturity2: number;
    line: number;
}

/** Jetons de style d'un groupe, déclinés par thème dans `constants/mapstyles.ts`. */
export interface MapGroupTheme {
    stroke: string;
    strokeWidth: number;
    fill: string;
    fillOpacity: number;
    radius: number;
    textColor: string;
    fontSize: string;
    fontWeight: string;
    /** Distance entre le bord du contour et le nom, en pixels. */
    labelPadding: number;
    strokeOpacity?: number;
    /** Nom en capitales espacées, comme les noms de zone de la charte. */
    uppercase?: boolean;
    letterSpacing?: string;
}
