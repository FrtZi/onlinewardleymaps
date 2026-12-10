import React from 'react';
import {Plain} from '../constants/mapstyles';
import {useI18n} from '../hooks/useI18n';
import {MapTheme} from '../types/map/styles';
import {estimateTextDimensions} from '../utils/textMeasurement';
import {ComponentStatus, MapStatusTheme} from './componentStatus';

// Libellés par défaut, en anglais comme le reste de l'interface amont ; traduits par l'i18n (map.status.*).
const DEFAULT_LABELS: Record<ComponentStatus, string> = {bottleneck: 'bottleneck', healthy: 'healthy'};

// Icônes en tracés SVG dans un carré de 12 unités, mises à l'échelle par iconSize : elles sortent à
// l'identique dans les exports PNG et SVG, ce qu'un émoji ou une police d'icônes ne garantit pas.
const ICON_BOX = 12;
const ICONS: Record<ComponentStatus, (color: string, mark: string) => React.ReactNode> = {
    bottleneck: (color, mark) => (
        <>
            <path d="M6 0.5 L11.5 11 L0.5 11 Z" fill={color} />
            <path d="M6 4 V7.5 M6 9 V9.6" stroke={mark} strokeWidth={1.4} strokeLinecap="round" />
        </>
    ),
    healthy: (color, mark) => (
        <>
            <circle cx={6} cy={6} r={5.5} fill={color} />
            <path d="M3.3 6.2 L5.2 8.1 L8.8 4.3" fill="none" stroke={mark} strokeWidth={1.5} strokeLinecap="round" />
        </>
    ),
};

// Marge intérieure de la pastille et épaisseur de son contour, en pixels.
const PILL_PADDING = {x: 7, y: 3};
const PILL_STROKE_WIDTH = 1.5;

/** Pastille au contour arrondi derrière l'icône et le libellé ; son fond masque les liens qui passent dessous. */
const Pill: React.FC<{contentWidth: number; contentHeight: number; border: string; background: string}> = ({
    contentWidth,
    contentHeight,
    border,
    background,
}) => {
    const height = contentHeight + 2 * PILL_PADDING.y;
    return (
        <rect
            x={-PILL_PADDING.x}
            y={-PILL_PADDING.y}
            width={contentWidth + 2 * PILL_PADDING.x}
            height={height}
            rx={height / 2}
            fill={background}
            stroke={border}
            strokeWidth={PILL_STROKE_WIDTH}
        />
    );
};

interface StatusBadgeProps {
    status: ComponentStatus;
    mapStyleDefs: MapTheme;
    /**
     * Espacement d'étiquette du composant (`increaseLabelSpacing` de l'amont : 2 autour d'une méthode ou d'un
     * marché, 3 autour d'un écosystème). Il écarte le badge des symboles plus grands que le simple cercle.
     */
    labelSpacing?: number;
}

/** Statut d'un composant (CARTE-02) : une icône et un libellé, jamais la couleur seule (ACCES-01). */
const StatusBadge: React.FC<StatusBadgeProps> = ({status, mapStyleDefs, labelSpacing = 0}) => {
    const {t} = useI18n();
    // Un thème personnalisé sans jetons de statut retombe sur ceux du thème de base.
    const theme = mapStyleDefs.status ?? (Plain.status as MapStatusTheme);
    const {color, border} = theme[status];
    const label = t(`map.status.${status}`, DEFAULT_LABELS[status]);
    const scale = theme.iconSize / ICON_BOX;
    const offsetY = theme.offset.y * Math.max(1, labelSpacing);
    const background = mapStyleDefs.containerBackground ?? 'white';
    const textX = theme.iconSize + theme.iconSize / 3;
    // Mesurer le texte n'a de sens que pour dimensionner la pastille.
    const textWidth = theme.pill ? estimateTextDimensions(label, parseFloat(theme.fontSize), mapStyleDefs.fontFamily).width : 0;
    return (
        <g data-testid="component-status" data-status={status} transform={`translate(${theme.offset.x}, ${offsetY})`}>
            {theme.pill && (
                <Pill contentWidth={textX + textWidth} contentHeight={theme.iconSize} border={border ?? color} background={background} />
            )}
            <g transform={`scale(${scale})`} aria-hidden="true">
                {ICONS[status](color, background)}
            </g>
            <text
                x={textX}
                y={theme.iconSize / 2}
                dominantBaseline="central"
                fill={color}
                fontSize={theme.fontSize}
                fontWeight={theme.fontWeight}
                fontFamily={mapStyleDefs.fontFamily}>
                {label}
            </text>
        </g>
    );
};

export default StatusBadge;
