import React from 'react';
import {Plain} from '../constants/mapstyles';
import {MapTheme} from '../types/map/styles';
import ModernPositionCalculator from '../components/map/ModernPositionCalculator';
import {MapGroup, MapGroupTheme} from './mapGroup';

interface MapGroupsProps {
    groups?: MapGroup[];
    mapDimensions: {width: number; height: number};
    mapStyleDefs: MapTheme;
}

const positionCalc = new ModernPositionCalculator();

/** Rectangle du groupe en pixels ; tolère des coins donnés dans le désordre. */
export const groupBounds = (group: MapGroup, {width, height}: {width: number; height: number}) => {
    const xs = [group.maturity, group.maturity2].map(m => positionCalc.maturityToX(m, width));
    const ys = [group.visibility, group.visibility2].map(v => positionCalc.visibilityToY(v, height));
    return {
        x: Math.min(...xs),
        y: Math.min(...ys),
        width: Math.abs(xs[1] - xs[0]),
        height: Math.abs(ys[1] - ys[0]),
    };
};

const MapGroupBox: React.FC<{group: MapGroup; bounds: ReturnType<typeof groupBounds>; theme: MapGroupTheme; fontFamily?: string}> = ({
    group,
    bounds,
    theme,
    fontFamily,
}) => (
    <g id={`map_group_${group.id}`} data-testid="map-group">
        <rect
            {...bounds}
            rx={theme.radius}
            ry={theme.radius}
            fill={theme.fill}
            fillOpacity={theme.fillOpacity}
            stroke={theme.stroke}
            strokeWidth={theme.strokeWidth}
            strokeOpacity={theme.strokeOpacity}
        />
        <text
            x={bounds.x + theme.labelPadding}
            y={bounds.y + theme.labelPadding}
            dominantBaseline="hanging"
            fill={theme.textColor}
            fontSize={theme.fontSize}
            fontWeight={theme.fontWeight}
            fontFamily={fontFamily}
            letterSpacing={theme.letterSpacing}>
            {theme.uppercase ? group.name.toLocaleUpperCase() : group.name}
        </text>
    </g>
);

/** Contours nommés autour des domaines (CARTE-01), dessinés derrière tout le reste. */
const MapGroups: React.FC<MapGroupsProps> = ({groups = [], mapDimensions, mapStyleDefs}) => {
    if (groups.length === 0) return null;
    // Un thème personnalisé sans jetons de groupe retombe sur ceux du thème de base.
    const theme = mapStyleDefs.group ?? (Plain.group as MapGroupTheme);
    return (
        <g id="mapGroups">
            {groups.map(group => (
                <MapGroupBox
                    key={group.id}
                    group={group}
                    bounds={groupBounds(group, mapDimensions)}
                    theme={theme}
                    fontFamily={mapStyleDefs.fontFamily}
                />
            ))}
        </g>
    );
};

export default MapGroups;
