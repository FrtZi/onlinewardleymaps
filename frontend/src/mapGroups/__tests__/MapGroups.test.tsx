import {render, screen} from '@testing-library/react';
import React from 'react';
import {Plain} from '../../constants/mapstyles';
import MapGroups, {groupBounds} from '../MapGroups';
import {MapGroup} from '../mapGroup';

const mapDimensions = {width: 1000, height: 500};
const plateforme: MapGroup = {id: 3, line: 3, name: 'Plateforme data', visibility: 0.6, maturity: 0.3, visibility2: 0.2, maturity2: 0.7};

const renderInSvg = (groups?: MapGroup[]) =>
    render(
        <svg>
            <MapGroups groups={groups} mapDimensions={mapDimensions} mapStyleDefs={Plain} />
        </svg>,
    );

describe('CARTE-01 rendu du groupe', () => {
    it('place le contour du coin haut-gauche au coin bas-droit', () => {
        expect(groupBounds(plateforme, mapDimensions)).toEqual({x: 300, y: 200, width: 400, height: 200});
    });

    it('tolère des coins donnés dans le désordre', () => {
        const inverse = {...plateforme, visibility: 0.2, maturity: 0.7, visibility2: 0.6, maturity2: 0.3};
        expect(groupBounds(inverse, mapDimensions)).toEqual({x: 300, y: 200, width: 400, height: 200});
    });

    it('dessine un rectangle arrondi et le nom du groupe avec les jetons du thème', () => {
        const {container} = renderInSvg([plateforme]);
        const rect = container.querySelector('#map_group_3 rect');

        expect(rect).toHaveAttribute('rx', String(Plain.group!.radius));
        expect(rect).toHaveAttribute('stroke', Plain.group!.stroke);
        expect(rect).toHaveAttribute('width', '400');
        expect(screen.getByText('Plateforme data')).toHaveAttribute('fill', Plain.group!.textColor);
    });

    it('dessine un contour par groupe', () => {
        renderInSvg([plateforme, {...plateforme, id: 4, name: 'Gouvernance'}]);
        expect(screen.getAllByTestId('map-group')).toHaveLength(2);
    });

    it("ne dessine rien quand la carte n'a pas de groupe", () => {
        const {container} = renderInSvg(undefined);
        expect(container.querySelector('#mapGroups')).toBeNull();
    });

    it('retombe sur les jetons du thème de base si le thème n’en a pas', () => {
        const {container} = render(
            <svg>
                <MapGroups groups={[plateforme]} mapDimensions={mapDimensions} mapStyleDefs={{...Plain, group: undefined}} />
            </svg>,
        );
        expect(container.querySelector('rect')).toHaveAttribute('stroke', Plain.group!.stroke);
    });
});
