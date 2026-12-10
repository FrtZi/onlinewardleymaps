import {render, screen} from '@testing-library/react';
import React from 'react';
import {Dark, Plain} from '../../constants/mapstyles';
import StatusBadge from '../StatusBadge';

const renderBadge = (status: 'bottleneck' | 'healthy', theme = Plain) =>
    render(
        <svg>
            <StatusBadge status={status} mapStyleDefs={theme} />
        </svg>,
    );

describe('CARTE-02 rendu du statut', () => {
    it.each([
        ['bottleneck', 'path'],
        ['healthy', 'circle'],
    ] as const)('%s : une icône et un libellé', (status, iconShape) => {
        const {container} = renderBadge(status);

        expect(container.querySelector(`[data-status="${status}"] ${iconShape}`)).not.toBeNull();
        expect(screen.getByText(status)).toBeInTheDocument();
    });

    it('colore icône et libellé avec le jeton du thème', () => {
        const {container} = renderBadge('bottleneck');
        const color = Plain.status!.bottleneck.color;

        expect(screen.getByText('bottleneck')).toHaveAttribute('fill', color);
        expect(container.querySelector('path')).toHaveAttribute('fill', color);
    });

    it('dessine la marque intérieure de l’icône dans la couleur du fond de carte', () => {
        const {container} = renderBadge('healthy', Dark);
        expect(container.querySelectorAll('path')[0]).toHaveAttribute('stroke', Dark.containerBackground);
    });

    it('se place sous le composant, au décalage du thème', () => {
        renderBadge('healthy');
        const {x, y} = Plain.status!.offset;
        expect(screen.getByTestId('component-status')).toHaveAttribute('transform', `translate(${x}, ${y})`);
    });

    it.each([
        [2, 'une méthode ou un marché'],
        [3, 'un écosystème'],
    ])('s’écarte d’autant sous %s (%s)', (spacing, _symbol) => {
        render(
            <svg>
                <StatusBadge status="healthy" mapStyleDefs={Plain} labelSpacing={spacing} />
            </svg>,
        );
        const {x, y} = Plain.status!.offset;
        expect(screen.getByTestId('component-status')).toHaveAttribute('transform', `translate(${x}, ${y * spacing})`);
    });

    it('retombe sur les jetons du thème de base si le thème n’en a pas', () => {
        renderBadge('bottleneck', {...Plain, status: undefined});
        expect(screen.getByText('bottleneck')).toHaveAttribute('fill', Plain.status!.bottleneck.color);
    });
});
